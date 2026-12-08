import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BksPz88Daten } from '@/lib/bks-pz88/typen';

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

const zustand: { daten: BksPz88Daten | null; fotos: Record<string, unknown> } = { daten: null, fotos: {} };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    // Für die Bildprüfung (A-119) lässt sich ein erfundenes Foto zuordnen.
    getBildstellen: async () => zustand.fotos,
    getPageContent: async () => null,
    getBksPz88: async () => zustand.daten,
    getCollection: async (name: keyof typeof defaults) => defaults[name](),
    getSettings: async () => defaults.settings(),
  };
});

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { PZ88_NACHBESTELLUNG } = await import('@/lib/bks-pz88/kern');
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
});

describe('Übersicht /bks-pz-88', () => {
  it('nennt die Preisbeispiele aus der Formel', async () => {
    const t = await text(Uebersicht);
    for (const cents of [2990, 4790, 5290, 6290, 1990]) expect(t).toContain(euro(cents));
    // Gruppe mit 2 × Doppel 31/31 und 5 Schlüsseln: 2 × 29,90 € + 2 × 14,90 €.
    expect(t).toContain(euro(2 * 2990 + 2 * 1490));
    expect(t).toContain('Die Schlüssel zählen einmal für die ganze Gruppe.');
  });

  it('rechnet mit der Preisliste, nicht mit festen Zahlen', async () => {
    zustand.daten = { ...defaults.bksPz88(), regeln: { ...defaults.bksPz88().regeln, doppelzylinderCents: 98_765 } };
    const t = await text(Uebersicht);
    expect(t).toContain(euro(98_765));
    expect(t).not.toContain(euro(2990));
  });

  it('erklärt PZ 88 nur mit Angaben aus den Daten', async () => {
    const daten = defaults.bksPz88();
    const t = await text(Uebersicht);
    expect(t).toContain('Messing vernickelt, ohne Sicherungskarte');
    expect(t).toContain(daten.lieferumfang);
    expect(t).toContain(daten.technischeGrundlage);
    for (const hinweis of Object.values(daten.hinweise)) expect(t).toContain(hinweis);
    for (const a of daten.ausfuehrungen) expect(t).toContain(`BKS-Servicetyp ${a.servicetyp}`);
    expect(t).toContain(PZ88_NACHBESTELLUNG);
  });

  it('zeigt den Unterschied mit beiden Beispielen und zwei gleich großen Wegkarten', async () => {
    const h = await html(Uebersicht);
    const t = await text(Uebersicht);
    expect(t).toContain('Die Bürotür öffnet nicht mit dem Kellerschlüssel.');
    expect(t).toContain('Haustür, Garage und Nebentür mit einem Schlüssel.');
    expect(h).toMatch(/<h3[^>]*>Einzelschließung<\/h3>/);
    expect(h).toMatch(/<h3[^>]*>Sperrschließung<\/h3>/);
    expect(h).toContain('href="/bks-pz-88/einzelschliessung"');
    expect(h).toContain('href="/bks-pz-88/sperrschliessung"');
    expect(t).toContain('Einzelschließung zusammenstellen');
    expect(t).toContain('Sperrschließung zusammenstellen');
    // Über den Grenzen: die kostenlose Anfrage für Schließanlagen.
    expect(h).toContain('href="/schliessanlagen"');
  });

  it('hat Messhilfe, Fragen in den Strukturdaten und eine eigene canonical', async () => {
    const h = await html(Uebersicht);
    expect(h).toContain('id="messen"');
    expect(h).toContain('"@type":"FAQPage"');
    expect(h).toContain('Wie viele Schlüssel sind dabei?');
    const meta = await generateMetadata();
    expect(meta.alternates?.canonical).toBe('/bks-pz-88');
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
