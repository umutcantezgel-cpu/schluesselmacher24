import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Paket B28-PZ88-01: Oben auf der Rubrikseite steht ein deutlicher Abschnitt mit beiden Bestellwegen für
 * BKS PZ 88. Er kommt ohne Daten und ohne Preise aus; der bestehende Konfigurator und alle Abschnitte
 * darunter bleiben, wie sie sind.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder',
  useSearchParams: () => new URLSearchParams(),
}));

/** Seit A-121 sind die Magtec-Preise in den Daten freigegeben; der gesperrte Zustand nur im Test. */
const zustand = vi.hoisted(() => ({ magtecGesperrt: false }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => ({}),
    getRubrik: async () => null,
    getPageContent: async () => null,
    getCollection: async () => defaults.cylinderCatalog(),
    getCodeLines: async () => defaults.codeLines(),
    getHersteller: async () => defaults.hersteller(),
    // Ab-Preis an den BKS-Wegen (A-118) aus der Preisliste der Vorgaben.
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => ({ ...defaults.abusMagtec(), ...(zustand.magtecGesperrt ? { preiseBestaetigt: false } : {}) }),
    getTutorialsFuer: async () => [],
    // Abschlussband am Seitenende (Fusionslauf, Dokument 09): Erreichbarkeit aus den Einstellungen.
    getSettings: async () => defaults.settings(),
  };
});

const { default: Seite } = await import('./page');

describe('Rubrikseite Gleichschließende Zylinder: Abschnitt BKS PZ 88', () => {
  it('zeigt beide Wege oben, vor dem Grundprinzip, und verweist auf die Übersicht', async () => {
    const html = renderToStaticMarkup(await Seite());
    const abschnitt = html.indexOf('id="bks-pz-88"');
    expect(abschnitt).toBeGreaterThan(-1);
    expect(abschnitt).toBeLessThan(html.indexOf('Mehrere Zylinder, ein Schlüssel'));
    expect(html).toContain('href="/bks-pz-88/einzelschliessung"');
    expect(html).toContain('href="/bks-pz-88/gleichschliessend"');
    expect(html).toContain('href="/bks-pz-88"');
    expect(html).toContain('Die Bürotür öffnet nicht mit dem Kellerschlüssel.');
    // Der bestehende Konfigurator bleibt erreichbar.
    expect(html).toContain('href="/gleichschliessende-zylinder/konfigurator"');
  });

  it('trennt die Begriffe: BKS PZ 88 gleichschließend ohne Karte, ABUS Magtec als Sperrschließung mit Karte (REQ-22)', async () => {
    const html = renderToStaticMarkup(await Seite());
    const bks = html.slice(html.indexOf('id="bks-pz-88"'), html.indexOf('id="abus-magtec"'));
    const magtec = html.slice(html.indexOf('id="abus-magtec"'), html.indexOf('id="grundprinzip-titel"'));
    expect(bks).toContain('BKS PZ 88: Einzelschließung / Gleichschließung');
    expect(bks).toContain('Jede Tür mit eigenem Schlüssel');
    expect(bks).toContain('Mehrere Türen mit einem Schlüssel');
    expect(bks).toContain('Gleichschließung zusammenstellen');
    expect(bks).not.toMatch(/Weg [12]/);
    // Die Erklärung für Laien steht vor den Wegen; sonst fällt das Wort „Sperrschließung“ bei BKS nicht.
    const erklaerung = bks.indexOf('Haben Sie eine Sperrschließung mit Sicherungskarte?');
    const wege = bks.indexOf('Jede Tür mit eigenem Schlüssel');
    expect(erklaerung).toBeGreaterThan(-1);
    expect(erklaerung).toBeLessThan(wege);
    expect(bks.slice(wege)).not.toContain('Sperrschließung');
    // „Sperrschließung“ gibt es nur mit Sicherungskarte (E-04); die Seite selbst heißt darum nicht mehr so.
    expect(bks.slice(erklaerung, wege).replace(/\s+/g, ' ')).toContain('zu den Zylindern gehört eine Sicherungskarte, etwa bei ABUS Magtec.');
    expect(bks.slice(erklaerung, wege).replace(/\s+/g, ' ')).toContain('Ohne Karte heißt das Gleichschließung.');
    expect(html.slice(html.indexOf('<h1'), html.indexOf('</h1>')).replaceAll('\u00ad', '')).toMatch(/Gleichschließende Zylinder$/);
    expect(html.slice(0, html.indexOf('id="bks-pz-88"'))).not.toContain('Sperrschließung');
    expect(bks.slice(erklaerung, wege)).toContain('artikel=Schl%C3%BCssel%20zur%20Sicherungskarte');
    expect(bks).not.toContain('artikel=ABUS');
    expect(magtec).toContain('Sperrschließung zusammenstellen');
    expect(magtec).toContain('href="/abus-magtec/sperrschliessung"');
    expect(magtec).not.toContain('ruppe');
  });

  it('nennt bei ABUS Magtec ohne bestätigte Preise den Hinweis wie im Shop (A-120, R9)', async () => {
    zustand.magtecGesperrt = true;
    try {
      const html = renderToStaticMarkup(await Seite());
      const magtec = html.indexOf('id="abus-magtec"');
      expect(magtec).toBeGreaterThan(-1);
      const hinweis = html.indexOf('Preise in Abstimmung, Bestellung bald möglich.', magtec);
      expect(hinweis).toBeGreaterThan(magtec);
      expect(hinweis).toBeLessThan(html.indexOf('href="/abus-magtec/einzelschliessung"', magtec));
    } finally {
      zustand.magtecGesperrt = false;
    }
  });

  it('mit freigegebenen Magtec-Preisen (A-121) entfällt der Hinweis, die Wege bleiben', async () => {
    const html = renderToStaticMarkup(await Seite());
    const magtec = html.indexOf('id="abus-magtec"');
    expect(magtec).toBeGreaterThan(-1);
    expect(html.indexOf('Preise in Abstimmung', magtec)).toBe(-1);
    expect(html.indexOf('href="/abus-magtec/einzelschliessung"', magtec)).toBeGreaterThan(magtec);
  });
});
