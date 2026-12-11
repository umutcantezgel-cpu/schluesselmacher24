import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import type { StandardArticle } from '@/lib/types';

/*
 * Seiten BKS PZ 88 (Paket B28-PZ88-01): Übersicht und beide Bestellwege, gerendert wie auf dem Server.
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
const { default: Sperr, generateMetadata: sperrMetadaten } = await import('./sperrschliessung/page');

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

  it('zeigt Titel, Untertitel, Preis ab dem kleinsten Variantenpreis und die drei Auswahlfelder in Reihenfolge', async () => {
    const t = await text(Uebersicht);
    expect(t).toContain('BKS PZ88 Profilzylinder');
    expect(t).toContain('Doppelzylinder · Original BKS');
    expect(t).toContain(`ab ${euro(1690)}`);
    const i1 = t.indexOf('1. Zylindergröße');
    const i2 = t.indexOf('2. Schließart');
    const i3 = t.indexOf('3. Gefahrenfunktion');
    expect(i1).toBeGreaterThan(-1);
    expect(i2).toBeGreaterThan(i1);
    expect(i3).toBeGreaterThan(i2);
    expect(t).toContain('In den Warenkorb');
  });

  it('bietet alle 29 Größen zur Wahl und erst nach der Größe einen Stückpreis', async () => {
    const h = await html(Uebersicht);
    for (const g of artikel().merkmale![0].werte) expect(h).toContain(`<option value="${g}">${g}</option>`);
    expect(artikel().merkmale![0].werte).toHaveLength(29);
    expect(h).toContain('Bitte Größe wählen');
  });

  it('zeigt alle Preise der Preisliste in der Tabelle, 27er nur ohne Gefahrenfunktion', async () => {
    const t = await text(Uebersicht);
    for (const v of artikel().varianten!) expect(t).toContain(euro(v.priceCents));
    const h = await html(Uebersicht);
    const zeile27 = h.match(/<tr[^>]*><th scope="row"[^>]*>27\/27<\/th>[\s\S]*?<\/tr>/)?.[0] ?? '';
    expect(zeile27).toContain(euro(1690).replace(' ', '\u00a0'));
    expect((zeile27.match(/nicht angeboten/g) ?? []).length).toBe(2);
  });

  it('erklärt Schließart, Gefahrenfunktion und Messen mit dem Wortlaut der Vorgabe', async () => {
    const t = await text(Uebersicht);
    expect(t).toContain('Jeder Zylinder hat eigene Schlüssel. Andere Zylinder lassen sich damit normalerweise nicht öffnen.');
    expect(t).toContain('Ein innen steckender Schlüssel kann das Aufschließen von außen verhindern.');
    expect(t).toContain('Die Tür kann auch dann von außen aufgeschlossen werden, wenn innen ein Schlüssel steckt.');
    expect(t).toContain('Beispiel 31/40 mm: Gesamtlänge 71 mm.');
    expect(t).toContain('Matt vernickelt, ohne Sicherungskarte.');
    expect(t).toContain(PZ88_NACHBESTELLUNG);
  });

  it('führt Zusatzschlüssel als Feld 4 und nennt Schlüssel und Lieferzeit der Preisliste vom 11.12.2026 (A-129)', async () => {
    const t = await text(Uebersicht);
    const h = await html(Uebersicht);
    expect(h.indexOf('>4. Zusatzschlüssel<')).toBeGreaterThan(h.indexOf('>3. Gefahrenfunktion<'));
    expect(h.indexOf('>3. Gefahrenfunktion<')).toBeGreaterThan(-1);
    expect(h).toContain('<option value="0" selected="">Keine (3 Schlüssel inklusive)</option>');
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

  it('führt für Knauf-, Halbzylinder und Gruppen weiter zu den Servicezylinder-Wegen', async () => {
    const h = await html(Uebersicht);
    expect(h).toContain('href="/bks-pz-88/einzelschliessung"');
    expect(h).toContain('href="/bks-pz-88/sperrschliessung"');
    expect(h).toContain('href="/schliessanlagen"');
  });

  it('liefert 404, wenn der Artikel fehlt', async () => {
    zustand.artikel = [];
    await expect(Uebersicht()).rejects.toThrow();
  });
});

describe('Bestellwege', () => {
  it('Einzelschließung: Bauform, Funktion, Maße, Schlüssel je Zylinder und Live-Preis', async () => {
    const t = await text(Einzel);
    for (const teil of ['Bauform', 'Doppelzylinder', 'Knaufzylinder', 'Halbzylinder', 'Funktion', 'Gefahrenfunktion heißt', 'Außenmaß A', 'Innenmaß B']) {
      expect(t).toContain(teil);
    }
    expect(t).toContain('Schlüssel für diesen Zylinder');
    expect(t).toContain(`3 sind enthalten, jeder weitere kostet ${euro(1490)}`);
    expect(t).toContain('Tür (freiwillig)');
    expect(t).toContain(euro(2990));
    expect(t).toContain('BKS-Servicetyp 8890');
    expect((await einzelMetadaten()).alternates?.canonical).toBe('/bks-pz-88/einzelschliessung');
  });

  it('Sperrschließung: Gruppe mit Name, Schlüssel je Gruppe und Live-Preis', async () => {
    const t = await text(Sperr);
    expect(t).toContain('Schließgruppe 1');
    expect(t).toContain('Name der Gruppe (freiwillig)');
    expect(t).toContain('Schlüssel für diese Gruppe');
    expect(t).toContain('Jeder Schlüssel schließt alle Zylinder dieser Gruppe.');
    expect(t).toContain('Weitere Schließgruppe anlegen');
    expect(t).toContain('Summe der Gruppe');
    expect(t).toContain(euro(2990));
    expect((await sperrMetadaten()).alternates?.canonical).toBe('/bks-pz-88/sperrschliessung');
  });

  it('bietet je Bauform nur die angebotenen Funktionen an', async () => {
    const t = await text(Einzel);
    // Vorbelegt ist der Doppelzylinder: seine drei Funktionen, nicht die des Knaufzylinders.
    for (const f of ['Standard', 'Einseitige Gefahrenfunktion außen', 'Beidseitige Gefahrenfunktion']) expect(t).toContain(f);
    expect(t).not.toContain('Einseitige Gefahrenfunktion inklusive');
    expect(t).not.toMatch(/Freilauf/);
  });
});

/* Produktbild der Übersicht (A-119): Ohne Foto des Betriebs steht das Symbolbild der Bauform (bks-pz-88 → SYSTEM_BILD)
 * mit der Zeile „Symbolbild“, statt einer leeren Bildstelle; ein Foto der Bildstelle „bks-pz-88-produkt“ geht vor. */
describe('Übersicht /bks-pz-88: Produktbild', () => {
  it('zeigt ohne Foto das Symbolbild mit der Zeile „Symbolbild“', async () => {
    const { SYSTEM_BILD } = await import('@/lib/shop/kategorie-bild');
    const { bildAusRegister } = await import('@/bilder/register');
    const eintrag = bildAusRegister(SYSTEM_BILD['bks-pz-88']);
    expect(eintrag?.symbolbild).toBe(true);
    const h = await html(() => Uebersicht());
    const figur = (h.match(/<figure\b[\s\S]*?<\/figure>/g) ?? []).find((f) => f.includes(`alt="${eintrag!.alt}"`));
    expect(figur).toBeDefined();
    expect(figur).toMatch(/<figcaption[^>]*>Symbolbild<\/figcaption>/);
    expect(h).not.toMatch(/data-bild-id="E0[34]"/);
  });

  it('ein Foto der Bildstelle hat Vorrang, dann ohne Zeile „Symbolbild“', async () => {
    const { SYSTEM_BILD } = await import('@/lib/shop/kategorie-bild');
    const { bildAusRegister } = await import('@/bilder/register');
    zustand.fotos = { 'bks-pz-88-produkt': { url: '/api/medien/file/test-produkt.png', alt: 'Erfundenes Testfoto BKS PZ 88', width: 800, height: 600 } };
    const h = await html(() => Uebersicht());
    expect(h).toContain('alt="Erfundenes Testfoto BKS PZ 88"');
    expect(h).not.toContain(`alt="${bildAusRegister(SYSTEM_BILD['bks-pz-88'])!.alt}"`);
  });
});
