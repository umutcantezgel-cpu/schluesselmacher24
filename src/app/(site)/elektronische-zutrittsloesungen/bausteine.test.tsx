import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Erklaertexte } from '@/lib/data/systemerklaerungen';

/*
 * Die elf Bausteine auf /elektronische-zutrittsloesungen (Paket FA-INHALT-06): Titel, Text und Stichpunkte aus der
 * Datenschicht, Symbol und Reihenfolge aus dem Code. Die Strukturdaten nennen nur Sichtbares (R8); die Bausteine
 * stehen nicht darin. Lange gepflegte Texte brechen um (A-068). Die Texte sind erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { texte: Erklaertexte | null } = { texte: null };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => ({}),
    getRubrik: async () => null,
    getPageContent: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getSettings: async () => defaults.settings(),
    getKategorien: async () => defaults.kategorien(),
    getCollection: async () => [],
    getSystemerklaerungen: async () => zustand.texte ?? defaults.systemerklaerungen(),
  };
});

vi.mock('@/components/seo/verweise', () => ({ gegenrichtung: async () => [] }));

const { defaults } = await import('@/lib/data/defaults');
const { ZUTRITTSBAUSTEIN_KENNUNGEN, erklaertexteMitStandard } = await import('@/lib/data/systemerklaerungen');
const { default: Seite } = await import('./page');

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/\s+/g, ' ');

/** Inhalt aller Strukturdaten-Blöcke der Seite. */
function strukturdaten(html: string): string {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
}

/** Die Liste der Bausteine: vom Abschnitt mit id="bausteine" bis zum Hinweis zur Protokollierung darunter. */
function bausteinListe(html: string): string {
  const ab = html.indexOf('id="bausteine"');
  const bis = html.indexOf('Protokollierung betrifft personenbezogene Daten', ab);
  expect(ab).toBeGreaterThan(0);
  expect(bis).toBeGreaterThan(ab);
  return html.slice(ab, bis);
}

const LANG =
  'Erfundener langer Testtext mit vielen Wörtern, der in der schmalen Spalte mehrfach umbrechen muss, dazu das '
  + 'Testwort Zutrittsberechtigungsverwaltungsoberflächeneinstellungsassistent.';

beforeEach(() => {
  zustand.texte = null;
});

describe('Bausteine aus der Datenschicht', () => {
  it('zeigt ohne gepflegte Texte alle elf Bausteine mit den Standardtexten, in der Reihenfolge des Codes', async () => {
    const html = renderToStaticMarkup(await Seite());
    const t = text(bausteinListe(html));
    // Die Reihenfolge trägt die Liste (geordnete Liste); Zählungen je Baustein stehen nicht mehr da.
    expect(bausteinListe(html)).toMatch(/<ol\b/);
    const standard = defaults.systemerklaerungen().zutrittsbausteine;
    let zuletzt = -1;
    for (const [index, b] of standard.entries()) {
      expect(html, b.id).toContain(`id="${ZUTRITTSBAUSTEIN_KENNUNGEN[index]}"`);
      const stelle = t.indexOf(b.title);
      expect(stelle, b.id).toBeGreaterThan(zuletzt);
      zuletzt = stelle;
      expect(t, b.id).toContain(b.body);
      for (const punkt of b.points) expect(t, b.id).toContain(punkt);
    }
    expect(t).not.toMatch(/Baustein \d/);
  });

  it('zeigt gepflegte Titel, Texte und Stichpunkte; leere Felder und leere Listen zeigen den Standard', async () => {
    zustand.texte = erklaertexteMitStandard({
      zutrittsbausteine: [
        { id: 'pin', title: 'Erfundener Tastaturtitel', body: 'Erfundener Tastaturtext.', points: ['Erfundener Punkt', ' '] },
        { id: 'sperren', title: '', body: '   ', points: [] },
      ],
    });
    const t = text(bausteinListe(renderToStaticMarkup(await Seite())));
    const standard = defaults.systemerklaerungen().zutrittsbausteine;
    const pin = standard.find((b) => b.id === 'pin')!;
    const sperren = standard.find((b) => b.id === 'sperren')!;
    expect(t).toContain('Erfundener Tastaturtitel');
    expect(t).toContain('Erfundener Tastaturtext.');
    expect(t).toContain('Erfundener Punkt');
    expect(t).not.toContain(pin.title);
    expect(t).not.toContain(pin.points[0]);
    expect(t).toContain(sperren.title);
    expect(t).toContain(sperren.body);
    for (const punkt of sperren.points) expect(t).toContain(punkt);
    // Symbol und Hinweis hängen an der Kennung, nicht am Titel.
    expect(bausteinListe(renderToStaticMarkup(await Seite()))).toContain('id="pin"');
  });

  it('die Strukturdaten nennen keine Bausteintexte, weder Standard noch gepflegt (R8)', async () => {
    zustand.texte = erklaertexteMitStandard({ zutrittsbausteine: [{ id: 'rfid', title: 'Erfundener Kartentitel', body: 'Erfundener Kartentext.' }] });
    const daten = strukturdaten(renderToStaticMarkup(await Seite()));
    expect(daten).toContain('"@context"');
    for (const b of zustand.texte.zutrittsbausteine) {
      expect(daten, b.id).not.toContain(b.title);
      expect(daten, b.id).not.toContain(b.body);
    }
  });

  it('lange gepflegte Texte stehen vollständig da und brechen um (A-068)', async () => {
    zustand.texte = erklaertexteMitStandard({
      zutrittsbausteine: [{ id: 'protokoll', title: LANG, body: LANG, points: [LANG] }, { id: 'kombination', body: LANG }],
    });
    const liste = bausteinListe(renderToStaticMarkup(await Seite()));
    expect(text(liste).split(LANG).length - 1).toBe(4);
    expect(liste).not.toMatch(/whitespace-nowrap|truncate|line-clamp|text-ellipsis/);
    // Jede Zelle darf schrumpfen und bricht lange Wörter um.
    const zellen = [...liste.matchAll(/<li id="([^"]+)" class="([^"]*)"/g)];
    expect(zellen.map((z) => z[1])).toEqual([...ZUTRITTSBAUSTEIN_KENNUNGEN]);
    for (const [, id, klassen] of zellen) {
      expect(klassen, id).toContain('min-w-0');
      expect(klassen, id).toContain('[overflow-wrap:anywhere]');
    }
  });
});
