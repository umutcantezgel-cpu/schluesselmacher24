import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MEDIENSTELLEN } from '@/bilder/medienstellen';
import { bildAusRegister } from '@/bilder/register';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import type { StandardArticle } from '@/lib/types';

/*
 * Seiten BKS PZ 88 (Paket B28-PZ88-01): Übersicht und beide Bestellwege (Einzelschließung, Gleichschließung),
 * gerendert wie auf dem Server.
 * Preise stehen nur so, wie die Formel sie aus der Preisliste rechnet; die Hinweise der Preisliste
 * erscheinen wortgleich; beide Wege nennen „ohne Sicherungskarte“ und die Berechtigungsprüfung.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/bks-pz-88',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { daten: BksPz88Daten | null; fotos: Record<string, unknown>; artikel: StandardArticle[] } = {
  daten: null,
  fotos: {},
  artikel: [],
};

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    // Für die Bildprüfung (A-119) lässt sich ein erfundenes Foto zuordnen.
    getBildstellen: async () => zustand.fotos,
    getPageContent: async () => null,
    getBksPz88: async () => zustand.daten,
    // Festartikel (A-124): die BKS-PZ88-Produktseite liest ihren Artikel aus der Sammlung „standardArticles“.
    getCollection: async (name: keyof typeof defaults) =>
      name === 'standardArticles' ? zustand.artikel : defaults[name](),
    getSettings: async () => defaults.settings(),
  };
});

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { PZ88_NACHBESTELLUNG } = await import('@/lib/bks-pz88/kern');
const { FESTARTIKEL } = await import('@/lib/festartikel');
const { default: Uebersicht, generateMetadata } = await import('./page');
const { default: Einzel, generateMetadata: einzelMetadaten } = await import('./einzelschliessung/page');
const { default: Gleich, generateMetadata: gleichMetadaten } = await import('./gleichschliessend/page');

/** Text ohne Tags, Leerraum vereinheitlicht (auch geschützte Leerzeichen der Beträge). */
async function text(seite: () => Promise<React.ReactElement>): Promise<string> {
  return renderToStaticMarkup(await seite()).replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
}
async function html(seite: () => Promise<React.ReactElement>): Promise<string> {
  return renderToStaticMarkup(await seite());
}
const euro = (cents: number) => formatCents(cents).replace(/\s/g, ' ');

beforeEach(() => {
  zustand.daten = defaults.bksPz88();
  zustand.fotos = {};
  zustand.artikel = [...FESTARTIKEL];
});

describe('Produktseite /bks-pz-88 (Shopvorgabe 10.12.2026, A-124)', () => {
  const artikel = () => FESTARTIKEL.find((a) => a.id === 'bks-pz88-profilzylinder')!;

  it('zeigt Titel, Untertitel, Preis ab dem kleinsten Variantenpreis und die Auswahlfelder in Reihenfolge', async () => {
    const t = await text(Uebersicht);
    expect(t).toContain('BKS PZ88 Profilzylinder');
    expect(t).toContain(`Doppelzylinder · Original BKS · 29 Größen ab ${euro(1690)}`);
    const i1 = t.indexOf(' 1. Zylindergröße ');
    const i2 = t.indexOf(' 2. Schließart ');
    const i3 = t.indexOf(' 3. Gefahrenfunktion ');
    const i4 = t.indexOf(' 4. Zusatzschlüssel ');
    expect(i1).toBeGreaterThan(-1);
    expect(i2).toBeGreaterThan(i1);
    expect(i3).toBeGreaterThan(i2);
    expect(i4).toBeGreaterThan(i3);
    expect(t).toContain('In den Warenkorb');
  });

  it('bietet die Gefahrenfunktion zur Wahl und verspricht sie nicht mehr für jeden Zylinder (Vorgabe vom 30.12.2026)', async () => {
    const h = await html(Uebersicht);
    const t = await text(Uebersicht);
    for (const wert of ['Ohne Gefahrenfunktion', 'Mit beidseitiger Gefahrenfunktion']) expect(h).toMatch(new RegExp(`<option value="${wert}"[^>]*>`));
    expect(t).not.toMatch(/immer (dabei|mit beidseitiger|mit Not-)/);
  });

  it('erklärt 27 mm und führt für die einseitige Funktion zum Servicezylinder', async () => {
    const t = await text(Uebersicht);
    expect(t).toContain('Größen mit 27 mm gibt es hier nur ohne Gefahrenfunktion.');
    expect(t).toContain('Bei 27 mm Außenseite ist die beidseitige Gefahrenfunktion technisch nicht möglich.');
    expect(t).toContain('27 mm außen und 31 bis 80 mm innen');
    expect(t).toContain('Servicezylinder mit 27 mm zusammenstellen');
  });

  it('bietet alle 29 Größen zur Wahl und erst nach der Größe einen Stückpreis', async () => {
    const h = await html(Uebersicht);
    for (const g of artikel().merkmale![0].werte) expect(h).toContain(`<option value="${g}">${g}</option>`);
    expect(artikel().merkmale![0].werte).toHaveLength(29);
    expect(h).toContain('Bitte Größe wählen');
  });

  it('zeigt alle 104 Preise der Preisliste in der Tabelle, je Größe Schließart und Gefahrenfunktion', async () => {
    const t = await text(Uebersicht);
    for (const v of artikel().varianten!) expect(t).toContain(euro(v.priceCents));
    const h = await html(Uebersicht);
    const zellen = (mass: string) =>
      [...(h.match(new RegExp(`<tr[^>]*><th scope="row"[^>]*>${mass}</th>[\\s\\S]*?</tr>`))?.[0] ?? '').matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) =>
        m[1].replace(/<[^>]+>/g, '').replace(/\s/g, ' '),
      );
    expect(zellen('31/40')).toEqual([2590, 2790, 2990, 3190].map(euro));
    expect(zellen('27/27')).toEqual([euro(1690), '–nicht angeboten', euro(2090), '–nicht angeboten']);
    expect(h.split('nicht angeboten</span>').length - 1).toBe(12);
  });

  it('nennt in Kopf, Suchbeschreibung und Beschreibung dieselben Größen wie die Daten', async () => {
    const groessen = artikel().merkmale![0].werte;
    expect((await generateMetadata()).description).toContain(`in ${groessen.length} Größen von 27/27 bis 50/50 mm`);
  });

  it('erklärt Schließart, Gefahrenfunktion und Messen mit dem Wortlaut der Vorgabe', async () => {
    const t = await text(Uebersicht);
    expect(t).toContain('Jeder Zylinder hat eigene Schlüssel. Andere Zylinder lassen sich damit normalerweise nicht öffnen.');
    expect(t).toContain('Ein innen steckender Schlüssel kann das Aufschließen von außen verhindern.');
    expect(t).toContain('lässt sich der Zylinder mit einem passenden Schlüssel auch dann betätigen, wenn auf der anderen Seite ein Schlüssel steckt.');
    expect(t).toContain('Beispiel 31/40 mm: Gesamtlänge 71 mm.');
    expect(t).toContain('Matt vernickelt, ohne Sicherungskarte.');
    expect(t).toContain(PZ88_NACHBESTELLUNG);
  });

  it('zeigt die Schnittansicht statt der früheren Erklärgrafiken: zwei Bilder mit eigenem Alternativtext (REQ-33)', async () => {
    const h = await html(Uebersicht);
    // Eigene 3D-Bilder statt der Zeichnungen (E-19), immer beide Ansichten zusammen.
    const [aussen, schnitt] = (['Z01', 'Z01-X'] as const).map((id) => bildAusRegister(MEDIENSTELLEN[id].bildId)!.alt);
    expect(h).toContain(`alt="${aussen}"`);
    expect(h).toContain(`alt="${schnitt}"`);
    expect(aussen).not.toBe(schnitt);
    expect(h).toContain('data-schnittansicht');
    expect(h).not.toContain('Drei Zylinder');
    // Die alte Trennlinie ist weg: weder gestrichelt noch als Wort, auch nicht in Unterschrift und Alternativtext.
    const start = h.indexOf('data-schnittansicht');
    const ansicht = h.slice(start, h.indexOf('</figcaption>', start));
    expect(ansicht).toContain('Schema, nicht maßstäblich.');
    expect(ansicht).not.toContain('stroke-dasharray');
    expect(h).not.toMatch(/Trennlinie/i);
    // Die Messzeichnung zeigt das Beispiel 31/40 mm der Vorgabe.
    expect(h).toContain('aria-label="Maßzeichnung Profilzylinder von der Seite: Von der Mitte der Befestigungsschraube 31 mm nach außen und 40 mm nach innen."');
  });

  it('nennt für mehr als 20 Stück E-Mail und WhatsApp erst, wenn die Menge erreicht ist (REQ-30)', async () => {
    expect(await html(Uebersicht)).not.toContain('data-mengen-hinweis');
  });

  it('führt Zusatzschlüssel als Feld 4 und nennt Schlüssel und Lieferzeit der Preisliste vom 11.12.2026 (A-129)', async () => {
    const t = await text(Uebersicht);
    const h = await html(Uebersicht);
    expect(h.indexOf('>4. Zusatzschlüssel<')).toBeGreaterThan(h.indexOf('>3. Gefahrenfunktion<'));
    expect(h.indexOf('>3. Gefahrenfunktion<')).toBeGreaterThan(-1);
    expect(h).toContain('<option value="0" selected="">Keine (3 Schlüssel inkl.)</option>');
    expect(t).toContain(`2 Zusatzschlüssel (+${euro(1580)}) · 5 Schlüssel je Zylinder`);
    expect(h).toContain('<option value="10">');
    expect(h).not.toContain('<option value="11">');
    expect(t).toContain(`3 Schlüssel je Zylinder sind im Preis enthalten, jeder Zusatzschlüssel kostet ${euro(790)}.`);
    expect(t).toContain(`3 Schlüssel je Zylinder inklusive, jeder Zusatzschlüssel ${euro(790)}`);
    expect(t).toContain('Lieferzeit 2 bis 5 Werktage');
    expect(t).toContain('Die Lieferzeit beträgt 2 bis 5 Werktage.');
    expect(t).toContain('Wie viele Schlüssel bekomme ich, und kann ich mehr bestellen?');
    expect(t).not.toContain('Zusätzliche Schlüssel oder eine Größe, die hier fehlt?');
  });

  it('hat Abschnittsanker, Fragen und Produkt in den Strukturdaten und eine eigene canonical', async () => {
    const h = await html(Uebersicht);
    for (const id of ['beschreibung', 'messen', 'preise', 'fragen']) {
      expect(h).toContain(`id="${id}"`);
      expect(h).toContain(`href="#${id}"`);
    }
    expect(h).toContain('"@type":"FAQPage"');
    expect(h).toContain('"@type":"AggregateOffer"');
    expect(h).toContain('"lowPrice":"16.90"');
    const meta = await generateMetadata();
    expect(meta.alternates?.canonical).toBe('/bks-pz-88');
  });

  it('führt für Knauf-, Halbzylinder und 27 mm weiter zu den Servicezylinder-Wegen', async () => {
    const h = await html(Uebersicht);
    expect(h).toContain('href="/bks-pz-88/einzelschliessung"');
    expect(h).toContain('href="/bks-pz-88/gleichschliessend"');
    expect(h).toContain('href="/schliessanlagen"');
  });

  it('erklärt die Sperrschließung mit Sicherungskarte vor den Wegen und nennt BKS PZ 88 nie so (REQ-22)', async () => {
    const h = await html(Uebersicht);
    const erklaerung = h.indexOf('Haben Sie eine Sperrschließung mit Sicherungskarte?');
    expect(erklaerung).toBeGreaterThan(-1);
    expect(erklaerung).toBeLessThan(h.indexOf('Einzelschließung zusammenstellen'));
    const t = await text(Uebersicht);
    expect(t).toContain('BKS PZ 88 liefern wir ohne Sicherungskarte.');
    expect(t).toContain('Gleichschließung zusammenstellen');
    // Der Weg zur vorhandenen Karte belegt keinen Hersteller vor: Die Karte kann von jedem sein.
    expect(h).toContain('href="/service-und-termin/anfrage?thema=gleichschliessende-zylinder&amp;artikel=Schl%C3%BCssel%20zur%20Sicherungskarte"');
    expect(h).not.toContain('artikel=ABUS');
    // Das Wort steht nur in der Erklärung, nie als Name eines BKS-Wegs.
    expect(t).not.toMatch(/Sperrschließung (zusammenstellen|bestellen)|als Sperrschließung/);
    expect(h).not.toContain('/bks-pz-88/sperrschliessung');
    // Karten gibt es bei geschützten Einzelprofilen und bei Schließanlagen, wie auf „Schlüssel nach Code“ erklärt (REQ-18).
    expect(t).toContain('Dann gehört sie zu einem Zylinder mit geschütztem Profil oder zu einer Schließanlage, nicht zu BKS PZ 88.');
    // Wer schon eine Karte hat, findet den Weg dorthin schon im Kaufbereich, vor den Beschreibungen.
    const verweis = h.indexOf('href="#sicherungskarte"');
    expect(h.indexOf('Ohne Sicherungskarte')).toBeLessThan(verweis);
    expect(verweis).toBeGreaterThan(-1);
    expect(verweis).toBeLessThan(h.indexOf('id="beschreibung"'));
    expect(h.indexOf('id="sicherungskarte"')).toBeGreaterThan(verweis);
    expect(h.indexOf('id="sicherungskarte"')).toBeLessThan(erklaerung);
  });

  it('liefert 404, wenn der Artikel fehlt', async () => {
    zustand.artikel = [];
    await expect(Uebersicht()).rejects.toThrow();
  });
});

describe('Bestellwege', () => {
  it('Einzelschließung: Bauform, Funktion, Maße, zusätzliche Schlüssel und Live-Preis', async () => {
    const t = await text(Einzel);
    for (const teil of ['Bauform', 'Doppelzylinder', 'Knaufzylinder', 'Halbzylinder', 'Funktion', 'Not- und Gefahrenfunktion', 'Außenmaß A', 'Innenmaß B']) {
      expect(t).toContain(teil);
    }
    // 0 zusätzliche Schlüssel sind möglich, jeder weitere kostet 7,90 € (REQ-26, REQ-27).
    expect(t).toContain('bereits 3 Schlüssel inklusive');
    expect(t).toContain(`0 ist möglich. Jeder weitere Schlüssel kostet ${euro(790)}`);
    expect(t).toContain('Tür (freiwillig)');
    // Startzylinder 31/31 mit beidseitiger Gefahrenfunktion (REQ-23).
    expect(t).toContain(euro(3490));
    expect(t).toContain('BKS-Servicetyp 8893');
    expect((await einzelMetadaten()).alternates?.canonical).toBe('/bks-pz-88/einzelschliessung');
  });

  it('Gleichschließung: eine Schließung für alle Zylinder, zusätzliche Schlüssel und Live-Preis (REQ-22, REQ-29)', async () => {
    const t = await text(Gleich);
    expect(t).toContain('Alle Zylinder hier schließen mit demselben Schlüssel.');
    expect(t).toContain('Name der Schließung (freiwillig)');
    expect(t).toContain('passt zu allen Zylindern dieser Zusammenstellung');
    expect(t).toContain('Weiteren Zylinder hinzufügen');
    expect(t).not.toMatch(/Schließgruppe|Sperrschließung/);
    expect(t).toContain(euro(3490));
    expect((await gleichMetadaten()).alternates?.canonical).toBe('/bks-pz-88/gleichschliessend');
  });

  it('bietet je Bauform nur die angebotenen Funktionen an, beim Doppelzylinder nie ohne Gefahrenfunktion (REQ-23)', async () => {
    const t = await text(Einzel);
    // Vorbelegt ist der Doppelzylinder: seine zwei Funktionen, nicht die des Knaufzylinders.
    for (const f of ['Einseitige Gefahrenfunktion außen', 'Beidseitige Gefahrenfunktion']) expect(t).toContain(f);
    expect(t).not.toMatch(/Standard|ohne Gefahrenfunktion/i);
    expect(t).not.toContain('Einseitige Gefahrenfunktion inklusive');
    expect(t).not.toMatch(/Freilauf/);
  });

  it('nennt auf keiner PZ-88-Seite den Nachbestellpreis von ABUS Magtec (REQ-28)', async () => {
    for (const seite of [Uebersicht, Einzel, Gleich]) expect(await text(seite)).not.toContain('ab dem 6. Monat');
  });
});

/* Produktbild der Übersicht (A-119, A-130): Ohne Foto des Betriebs steht das Symbolbild des Artikels (K22, Lieferumfang)
 * mit der Zeile „Symbolbild“, statt einer leeren Bildstelle; ein Foto der Bildstelle „bks-pz-88-produkt“ geht vor. */
describe('Übersicht /bks-pz-88: Produktbild', () => {
  it('zeigt ohne Foto das Symbolbild mit der Zeile „Symbolbild“', async () => {
    const { bildAusRegister } = await import('@/bilder/register');
    expect(FESTARTIKEL.find((a) => a.id === 'bks-pz88-profilzylinder')!.image.bildId).toBe('K22');
    const eintrag = bildAusRegister('K22');
    expect(eintrag?.symbolbild).toBe(true);
    const h = await html(() => Uebersicht());
    const figur = (h.match(/<figure\b[\s\S]*?<\/figure>/g) ?? []).find((f) => f.includes(`alt="${eintrag!.alt}"`));
    expect(figur).toBeDefined();
    expect(figur).toMatch(/<figcaption[^>]*>Symbolbild<\/figcaption>/);
    expect(h).not.toMatch(/data-bild-id="E0[34]"/);
  });

  it('ein Foto der Bildstelle hat Vorrang, dann ohne Zeile „Symbolbild“', async () => {
    const { bildAusRegister } = await import('@/bilder/register');
    zustand.fotos = { 'bks-pz-88-produkt': { url: '/api/medien/file/test-produkt.png', alt: 'Erfundenes Testfoto BKS PZ 88', width: 800, height: 600 } };
    const h = await html(() => Uebersicht());
    expect(h).toContain('alt="Erfundenes Testfoto BKS PZ 88"');
    expect(h).not.toContain(`alt="${bildAusRegister('K22')!.alt}"`);
  });
});
