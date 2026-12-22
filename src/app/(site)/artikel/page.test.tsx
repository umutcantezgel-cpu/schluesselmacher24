import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { StandardArticle, Verfuegbarkeit } from '@/lib/types';
import { defaults } from '@/lib/data/defaults';
import { formatCents } from '@/lib/format';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import { PREISE_IN_ABSTIMMUNG } from '@/lib/zylindersystem/kern';
import { GZ_KONFIGURATOR_PFAD, SCHLIESSPLAN_PFAD } from '@/components/shop/zylinder-kauf-abschnitt';
import { abPreisJeSystem } from '../shop/kategorie-weg';

/* Artikelübersicht (FA-INHALT-03I, L-17): Direktkauf in Kopfzeile, Unterzeile und Abschnitt nur mit
 * mindestens einem bestellbaren Artikel (kein Beispiel, lieferbar). Seit A-120 stehen die sofort bestellbaren
 * Zylinder immer auf der Liste, mit und ohne Artikel; ohne sie (Zylinder-Kategorie verborgen) gilt die Anfrage-Fassung.
 * Erfundene Testdaten (G4). */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/artikel',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { artikel: StandardArticle[]; ohneZylinder: boolean; magtecGesperrt: boolean } = {
  artikel: [],
  // Verbirgt die Konfigurator-Kategorie „Gleichschließende Zylinder“: dann keine Zylinderkarten (wie im Shop).
  ohneZylinder: false,
  // Erfundene Freigabe der Magtec-Preise, nur im Test (G9: die Daten bleiben unverändert).
  magtecGesperrt: false,
};

vi.mock('@/lib/data', () => ({
  getPageContent: async () => null,
  getCollection: async (name: string) =>
    name === 'cylinderCatalog' ? (await import('@/lib/data/defaults')).defaults.cylinderCatalog() : zustand.artikel,
  // „Sofort bestellbar“ (A-118, A-120): Kategorien, BKS PZ 88, ABUS Magtec und Bildstellen aus den Vorgaben.
  getShopKategorien: async () => {
    const { defaults } = await import('@/lib/data/defaults');
    return (await import('@/lib/data/shop')).sichtbareKategorien(
      defaults.kategorien().map((k) => (zustand.ohneZylinder && k.slug === 'gleichschliessende-zylinder' ? { ...k, sichtbar: false } : k)),
    );
  },
  getBksPz88: async () => (await import('@/lib/data/defaults')).defaults.bksPz88(),
  getAbusMagtec: async () => {
    const magtec = (await import('@/lib/data/defaults')).defaults.abusMagtec();
    // Seit A-121 sind die Magtec-Preise in den Daten freigegeben; der gesperrte Zustand nur im Test.
    return zustand.magtecGesperrt ? { ...magtec, preiseBestaetigt: false } : magtec;
  },
  getBildstellen: async () => ({}),
  getKategorien: async () => (await import('@/lib/data/defaults')).defaults.kategorien(),
  // Kontaktkarte im Kopf (Dokument 10, Abschnitt 4.1): Erreichbarkeit und Nummer aus den Einstellungen.
  getSettings: async () => (await import('@/lib/data/defaults')).defaults.settings(),
}));

const { default: Seite } = await import('./page');

function artikel(
  id: string,
  felder: { availability?: Verfuegbarkeit; example?: boolean; categoryId?: string; fahrzeugteil?: unknown } = {},
): StandardArticle {
  return {
    id,
    slug: id,
    name: `Testartikel ${id}`,
    description: 'Erfundener Artikel für den Test.',
    manufacturer: '',
    priceCents: 1000,
    bulkPrices: [],
    maxQty: 5,
    image: { motif: 'Testartikel', ratio: '1/1' },
    gallery: [],
    tags: [],
    properties: [],
    scope: '',
    shippingClass: 'brief',
    example: false,
    seo: { title: '', description: '', internalLinks: [] },
    ...felder,
  } as unknown as StandardArticle;
}

async function seite(): Promise<string> {
  return renderToStaticMarkup(await Seite()).replace(/\s+/g, ' ');
}

const DIREKT = 'Artikel rund um Schlüssel, Schloss und Tür zum direkten Bestellen.';
const GEMISCHT = 'Artikel rund um Schlüssel, Schloss und Tür. Artikel mit Preis bestellen Sie direkt, alle anderen fragen Sie bei uns an.';
const ANFRAGE = 'Artikel rund um Schlüssel, Schloss und Tür. Zurzeit fragen Sie Artikel bei uns an.';
const ZYLINDER = 'Artikel rund um Schlüssel, Schloss und Tür. Zylinder nach Maß bestellen Sie direkt, weiteres Zubehör fragen Sie bei uns an.';

/** Markup des Abschnitts mit der Kennung `id` (ohne verschachtelte Abschnitte darin). */
function abschnitt(html: string, id: string): string {
  const start = html.indexOf(`<section id="${id}"`);
  expect(start, id).toBeGreaterThan(-1);
  return html.slice(start, html.indexOf('</section>', start));
}

describe('Artikelübersicht', () => {
  beforeEach(() => {
    zustand.artikel = [];
    zustand.ohneZylinder = false;
    zustand.magtecGesperrt = false;
  });

  it('mit einem bestellbaren Artikel: Direktkauf', async () => {
    zustand.artikel = [artikel('a', { availability: 'nicht-lieferbar' }), artikel('b')];
    const html = await seite();
    expect(html).toContain('Direkt kaufen');
    expect(html).toContain(DIREKT);
    expect(html).toContain('wählen die Stückzahl');
  });

  it('bestellbare Artikel neben Artikeln auf Anfrage: Kopf, Abschnitt und Suchbeschreibung nennen beide Wege (REQ-48)', async () => {
    const { generateMetadata } = await import('./page');
    zustand.artikel = [artikel('a'), artikel('b', { availability: 'auf-anfrage' })];
    const html = await seite();
    expect(html).toContain(GEMISCHT);
    expect(html).toContain('bestellen ihn direkt oder fragen ihn an.');
    expect(html).not.toContain(DIREKT);
    expect(html).not.toContain('Staffelpreise');
    expect((await generateMetadata()).description).toBe(GEMISCHT);
    // Ein Beispiel auf Anfrage zählt nicht als Artikel.
    zustand.artikel = [artikel('a'), artikel('b', { availability: 'auf-anfrage', example: true })];
    expect(await seite()).toContain(DIREKT);
  });

  it('nur Beispiele, nur „auf Anfrage“ oder „nicht lieferbar“, ohne bestellbare Zylinder: Kopf „Auf Anfrage“, ohne Stückzahl', async () => {
    zustand.ohneZylinder = true;
    const faelle = [
      [artikel('a', { example: true }), artikel('b', { example: true })],
      [artikel('a', { availability: 'auf-anfrage' }), artikel('b', { availability: 'nicht-lieferbar' })],
      [artikel('a', { availability: 'lieferbar', example: true }), artikel('b', { availability: 'auf-anfrage' })],
    ];
    for (const [i, fall] of faelle.entries()) {
      zustand.artikel = fall;
      const html = await seite();
      expect(html, String(i)).toContain('Auf Anfrage');
      expect(html, String(i)).toContain(ANFRAGE);
      expect(html, String(i)).toContain('Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften und Lieferumfang.');
      expect(html, String(i)).not.toContain(DIREKT);
      expect(html, String(i)).not.toContain('wählen die Stückzahl');
      expect(html, String(i)).not.toContain('Direkt kaufen');
      // Kein Sackgassen-Kopf: der Weg zur Anfrage steht auf der Seite.
      expect(html, String(i)).toContain('Individuelle Anfrage');
      expect(html, String(i)).toMatch(/href="[^"]*artikel=Schlie%C3%9Ftechnik/);
    }
  });

  it('Suchbeschreibung: Direktkauf nur mit bestellbarem Artikel, sonst Anfrage-Fassung in geprüfter Länge', async () => {
    const { generateMetadata } = await import('./page');
    zustand.artikel = [artikel('a', { availability: 'nicht-lieferbar' }), artikel('b')];
    expect(String((await generateMetadata()).description)).toContain('direkt bestellen');
    // Ohne bestellbare Zylinder (Kategorie verborgen) die Anfrage-Fassung wie bisher.
    zustand.ohneZylinder = true;
    for (const fall of [[], [artikel('a', { example: true })], [artikel('a', { availability: 'nicht-lieferbar' })]]) {
      zustand.artikel = fall;
      const beschreibung = String((await generateMetadata()).description);
      expect(beschreibung).toContain('Zurzeit fragen Sie Artikel bei uns an.');
      expect(beschreibung).not.toMatch(/bestellen|Staffelpreis/);
      expect([...beschreibung].length).toBeGreaterThanOrEqual(120);
      expect([...beschreibung].length).toBeLessThanOrEqual(160);
    }
  });

  it('Suchbeschreibung mit bestellbaren Zylindern: wortgleich mit dem Kopf, ohne Staffelpreise, in geprüfter Länge (A-120, R1)', async () => {
    const { generateMetadata } = await import('./page');
    for (const fall of [[], [artikel('a', { example: true })], [artikel('a', { availability: 'nicht-lieferbar' })]]) {
      zustand.artikel = fall;
      const beschreibung = String((await generateMetadata()).description);
      expect(beschreibung).toBe(ZYLINDER);
      expect(beschreibung).not.toMatch(/Staffelpreis/);
      expect([...beschreibung].length).toBeGreaterThanOrEqual(120);
      expect([...beschreibung].length).toBeLessThanOrEqual(160);
      // Dieselbe Fassung in den Strukturdaten der Seite (R1).
      expect(await seite()).toContain(`"description":"${ZYLINDER}"`);
    }
  });

  it('mit bestellbarem Artikel: kein zusätzlicher Anfrage-Knopf über der Liste', async () => {
    zustand.artikel = [artikel('b')];
    const html = await seite();
    expect(html).not.toContain('Individuelle Anfrage');
  });

  it('ohne Artikel und ohne bestellbare Zylinder: dieselbe Anfrage-Fassung im Kopf', async () => {
    zustand.ohneZylinder = true;
    const html = await seite();
    expect(html).toContain('Auf Anfrage');
    expect(html).toContain(ANFRAGE);
    expect(html).not.toContain('Direkt kaufen');
    expect(html).not.toContain('id="sofort"');
    expect(html).toContain('Hier gibt es gerade keine Artikel.');
  });

  it('nicht bestellbare Artikel neben bestellbaren Zylindern: Kopf nennt beides, Anfrage bleibt, keine Stückzahl (A-120)', async () => {
    zustand.artikel = [artikel('a', { availability: 'auf-anfrage' }), artikel('b', { example: true })];
    const html = await seite();
    expect(html).toContain('Direkt kaufen');
    expect(html).toContain(ZYLINDER);
    expect(html).not.toContain(ANFRAGE);
    expect(html).not.toContain(DIREKT);
    expect(html).not.toContain('wählen die Stückzahl');
    expect(html).toContain('Individuelle Anfrage');
    // Die Zylinder stehen nach der Artikelliste unter eigenem Titel.
    expect(html.indexOf('Testartikel a')).toBeLessThan(html.indexOf('<section id="sofort"'));
    expect(abschnitt(html, 'sofort')).toContain('Zylinder nach Maß');
  });

  it('ohne Artikel: Kopf mit den Zylindern, „Sofort bestellbar“ vor dem Anfragekasten (A-120)', async () => {
    const html = await seite();
    expect(html).toContain('Direkt kaufen');
    expect(html).toContain(ZYLINDER);
    expect(html).not.toContain(ANFRAGE);
    expect(html).not.toContain('Hier gibt es gerade keine Artikel.');
    expect(html).toContain('Weiteres Zubehör fragen Sie bei uns an.');
    expect(html.indexOf('<section id="sofort"')).toBeLessThan(html.indexOf('Weiteres Zubehör fragen Sie bei uns an.'));
    expect(html).toMatch(/href="[^"]*artikel=Schlie%C3%9Ftechnik/);
  });

  it('„Sofort bestellbar“ zeigt jeden bestellbaren Zylinderweg mit Ziel, eigenem Ab-Preis und Pflichtzusatz (A-120, A-121)', async () => {
    const teil = abschnitt(await seite(), 'sofort');
    expect(teil).not.toContain('data-bald-bestellbar');
    const kauf = teil;
    for (const titel of [
      PZ88_POSITION.einzel.label,
      PZ88_POSITION.sperr.label,
      'BKS PZ 88 mit Gefahrenfunktion',
      'Gleichschließende Zylinder',
      'Gleichschließende Zylinder mit Gefahrenfunktion',
      'Schließplan selbst anlegen',
      MAGTEC_POSITION.einzel.label,
      MAGTEC_POSITION.sperr.label,
    ]) {
      expect(kauf, titel).toContain(`>${titel}</a>`);
    }
    for (const ziel of [
      PZ88_POSITION.einzel.konfigurator,
      PZ88_POSITION.sperr.konfigurator,
      GZ_KONFIGURATOR_PFAD,
      SCHLIESSPLAN_PFAD,
      MAGTEC_POSITION.einzel.konfigurator,
      MAGTEC_POSITION.sperr.konfigurator,
    ]) {
      expect(kauf, ziel).toContain(`href="${ziel}"`);
    }
    // Ab-Preise aus der Preisliste und dem Katalog; mit Gefahrenfunktion je ein eigener (R9).
    const preise = [...kauf.matchAll(/ab (\d+,\d{2}) €/g)].map((m) => m[1]);
    // ABUS Magtec.1500: Ab-Preis aus den Regeln der Inhaberin (Halbzylinder 39,90 €), je Weg einmal.
    expect(preise).toEqual(['19,90', '19,90', '34,90', '29,00', '51,00', '39,90', '39,90']);
    expect(kauf.split('Alle Preise inkl.').length - 1).toBe(preise.length);
    // Keine Strukturdaten für die Karten (R8).
    expect(teil).not.toContain('application/ld+json');
  });

  it('ABUS Magtec ohne Freigabe: getrennt unter „Bald bestellbar“, ohne Betrag, Weg in den Konfigurator (A-120, G9)', async () => {
    zustand.magtecGesperrt = true;
    const teil = abschnitt(await seite(), 'sofort');
    const start = teil.indexOf('data-bald-bestellbar');
    expect(start).toBeGreaterThan(-1);
    const kauf = teil.slice(0, start);
    const bald = teil.slice(start);
    expect(kauf).not.toContain('ABUS');
    expect(bald).toContain('Bald bestellbar');
    expect(bald).toContain(`>${MAGTEC_POSITION.einzel.label}</a>`);
    expect(bald).toContain(`>${MAGTEC_POSITION.sperr.label}</a>`);
    expect(bald).toContain(`href="${MAGTEC_POSITION.einzel.konfigurator}"`);
    expect(bald).toContain(`href="${MAGTEC_POSITION.sperr.konfigurator}"`);
    expect(bald.split(`${PREISE_IN_ABSTIMMUNG}.`).length - 1).toBe(2);
    expect(bald).toContain('Zusammenstellen und anfragen');
    expect(bald).not.toMatch(/\d,\d{2}/);
    expect(bald).not.toContain('Alle Preise inkl.');
    expect(bald).not.toContain('/warenkorb');
  });

  it('ABUS Magtec mit Freigabe (Daten seit A-121): ohne Codeänderung eine Kaufkarte mit Ab-Preis aus den Regeln', async () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    const teil = abschnitt(await seite(), 'sofort');
    expect(teil).not.toContain('data-bald-bestellbar');
    expect(teil).not.toContain(PREISE_IN_ABSTIMMUNG);
    const ab = abPreisJeSystem(defaults.abusMagtec());
    expect(ab).not.toBeNull();
    const karte = teil.slice(teil.indexOf(`>${MAGTEC_POSITION.einzel.label}</a>`));
    expect(karte.slice(0, karte.indexOf('</article>'))).toContain(`ab ${formatCents(ab!)}`.replace(/\s+/g, ' '));
  });

  it('ohne bestellbare Zylinder kein Abschnitt, auch nicht für ABUS Magtec allein', async () => {
    zustand.ohneZylinder = true;
    const html = await seite();
    expect(html).not.toContain('id="sofort"');
    expect(html).not.toContain('Bald bestellbar');
    expect(html).not.toContain('ABUS Magtec');
  });

  it('zeigt nur Artikel ihrer Kategorie und ohne Kategorie, keine Gehäuseteile (FA-10-10)', async () => {
    zustand.artikel = [
      artikel('ohne'),
      artikel('zubehoer', { categoryId: 'schliesstechnik-und-zubehoer' }),
      artikel('teil', { fahrzeugteil: { teileart: 'gehaeuse' } }),
      artikel('fremd', { categoryId: 'autoschluesselgehaeuse' }),
    ];
    const html = await seite();
    expect(html).toContain('Testartikel ohne');
    expect(html).toContain('Testartikel zubehoer');
    expect(html).not.toContain('Testartikel teil');
    expect(html).not.toContain('Testartikel fremd');
  });

  it('Überschrift und Brotkrume nennen die Kategorie, wie Artikel- und Unterkategorie-Seiten', async () => {
    const html = await seite();
    expect(html).toMatch(/<h1[^>]*>[^<]*Schließtechnik und Zubehör/);
    expect(html).toContain('"name":"Schließtechnik und Zubehör"');
  });

  it('nur Gehäuseteile: Leerzustand mit Anfrage, keine Suchmaschinen', async () => {
    const { generateMetadata } = await import('./page');
    zustand.artikel = [artikel('teil', { fahrzeugteil: { teileart: 'gehaeuse' } })];
    // Mit bestellbaren Zylindern darüber heißt der Kasten, was stimmt (A-120); die Anfrage steht gleich darin.
    const mitZylinder = await seite();
    expect(mitZylinder).toContain('Weiteres Zubehör fragen Sie bei uns an.');
    expect(mitZylinder).not.toContain('Hier gibt es gerade keine Artikel.');
    expect(mitZylinder).not.toContain('Testartikel teil');
    expect(mitZylinder).toMatch(/href="[^"]*artikel=Schlie%C3%9Ftechnik/);
    expect((await generateMetadata()).robots).toEqual({ index: false, follow: true });
    zustand.ohneZylinder = true;
    const ohneZylinder = await seite();
    expect(ohneZylinder).toContain('Hier gibt es gerade keine Artikel.');
    expect(ohneZylinder).toMatch(/href="[^"]*artikel=Schlie%C3%9Ftechnik/);
    expect((await generateMetadata()).robots).toEqual({ index: false, follow: true });
  });
});
