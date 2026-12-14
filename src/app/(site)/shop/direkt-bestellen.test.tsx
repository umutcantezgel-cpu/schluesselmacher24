import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { bildAusRegister } from '@/bilder/register';
import { defaults } from '@/lib/data/defaults';
import { formatCents } from '@/lib/format';
import { PREISE_IN_ABSTIMMUNG } from '@/lib/zylindersystem/kern';

import { GZ_KONFIGURATOR_PFAD, SCHLIESSPLAN_PFAD } from '@/components/shop/zylinder-kauf-abschnitt';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';

import { HINWEIS_ZYLINDER, TEILELISTE_PFAD, abPreisJeSystem } from './kategorie-weg';

/*
 * Shop „Direkt bestellen“ (A-110, Plan E1-11): Kaufwege als Kacheln, Anfrage als Liste, Band „Sofort lieferbar“
 * mit Zähler. Erfundene Testdaten (G4): Artikel und Codelinie entstehen im Test.
 */

const daten = vi.hoisted(() => ({
  artikel: [] as unknown[],
  codes: [] as unknown[],
  // Verbirgt die Konfigurator-Kategorie „Gleichschließende Zylinder“ (wie die Inhaberin es im Shop kann).
  ohneZylinder: false,
  // Ein erfundener Hersteller im Zylinderkatalog: Der Schließplan wird dann ein Angebot (A-119).
  mitHersteller: false,
  // Seit A-121 sind die Magtec-Preise in den Daten freigegeben; der gesperrte Zustand nur im Test.
  magtecGesperrt: false,
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/shop',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/data', async () => {
  const { defaults: d } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getShopKategorien: async () =>
      sichtbareKategorien(
        d.kategorien().map((k) => (daten.ohneZylinder && k.slug === 'gleichschliessende-zylinder' ? { ...k, sichtbar: false } : k)),
      ),
    getKategorien: async () => d.kategorien(),
    getCodeLines: async () => daten.codes,
    getCollection: async (name: string) =>
      name === 'standardArticles'
        ? daten.artikel
        : name === 'cylinderCatalog'
          ? {
              ...d.cylinderCatalog(),
              ...(daten.mitHersteller
                ? { manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }] }
                : {}),
            }
          : [],
    getRubrik: async (id: string) => d.rubriken().find((r) => r.id === id) ?? null,
    getSettings: async () => d.settings(),
    getBksPz88: async () => d.bksPz88(),
    getAbusMagtec: async () => ({ ...d.abusMagtec(), ...(daten.magtecGesperrt ? { preiseBestaetigt: false } : {}) }),
    // Fotos der Zylinderkarten (A-120): ohne Eintrag die Symbolbilder.
    getBildstellen: async () => ({}),
  };
});

const { default: Seite } = await import('./page');

function artikel(i: number, felder: Record<string, unknown> = {}) {
  return {
    id: `a${i}`,
    slug: `a${i}`,
    name: `Testartikel ${String(i).padStart(2, '0')}`,
    description: 'Erfundener Artikel für den Test.',
    manufacturer: 'Testfirma',
    priceCents: 1000 + i,
    bulkPrices: [],
    maxQty: 5,
    image: { motif: 'Testartikel', ratio: '1/1' },
    tags: [],
    example: false,
    shippingClass: 'brief',
    availability: 'lieferbar',
    ...felder,
  };
}

/** Abschnitt des Markups von `von` bis `bis` (oder bis zum Ende). */
function abschnitt(html: string, von: string, bis?: string): string {
  const start = html.indexOf(von);
  expect(start).toBeGreaterThan(-1);
  const ende = bis ? html.indexOf(bis, start) : -1;
  return ende > -1 ? html.slice(start, ende) : html.slice(start);
}

beforeEach(() => {
  daten.artikel = [];
  daten.codes = [];
  daten.ohneZylinder = false;
  daten.mitHersteller = false;
  daten.magtecGesperrt = false;
});

describe('Shop „Direkt bestellen“ (A-110)', () => {
  it('die Kaufwege stehen als Kacheln, die Anfrage als Liste darunter', async () => {
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    expect(direkt).toContain('href="/gleichschliessende-zylinder/konfigurator"');
    expect(direkt).toContain('href="/bks-pz-88"');
    expect(direkt).toContain('href="/abus-magtec"');
    expect(direkt).toContain('Symbolbild');
    // Ohne Codelinien ist „Schlüssel nach Code“ eine Anfrage: nicht in der Kachelreihe, sondern in der Liste.
    expect(direkt).not.toContain('id="schluessel-nach-code"');
    const anfrage = abschnitt(html, 'id="anfrage-titel"');
    expect(anfrage).toContain('id="schluessel-nach-code"');
    expect(anfrage).toContain('id="elektronische-zutrittsloesungen"');
  });

  it('BKS PZ 88 und ABUS Magtec tragen je ein eigenes Formbild, die Einleitung verspricht keine Bestellung (Gegenprüfung P9)', async () => {
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    for (const id of ['K19', 'K20']) expect(direkt).toContain(`alt="${bildAusRegister(id)?.alt}"`);
    expect(direkt).toContain('Diese Kategorien und Systeme wählen Sie direkt im Shop aus.');
    expect(direkt).not.toContain('bestellen Sie direkt');
  });

  it('ohne sichtbare Konfigurator-Kategorie entfallen BKS PZ 88 und ABUS Magtec (Gegenprüfung P9)', async () => {
    daten.ohneZylinder = true;
    daten.codes = [
      {
        id: 'c1',
        slug: 'c1',
        name: 'Testcode',
        manufacturer: 'Testfirma',
        application: 'Test',
        keyType: 'Test',
        description: 'Erfundene Codelinie.',
        priceCents: 490,
        example: false,
        lines: [],
      },
    ];
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    expect(direkt).toContain('id="schluessel-nach-code"');
    expect(html).not.toContain('href="/bks-pz-88"');
    expect(html).not.toContain('href="/abus-magtec"');
    expect(html).not.toContain('href="/gleichschliessende-zylinder/konfigurator"');
    expect(direkt).toContain('Diese Kategorien wählen Sie direkt im Shop aus.');
  });

  it('der Schließplan steht ohne Betrag direkt hinter dem Zylinder-Konfigurator (A-119, L-05)', async () => {
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    const kachel = abschnitt(direkt, 'id="schliessplan"', '</li>');
    expect(kachel).toContain(`href="${SCHLIESSPLAN_PFAD}"`);
    expect(kachel).toContain('Schließplan selbst anlegen');
    expect(kachel).toContain('Symbolbild');
    // Kein Betrag und kein Pflichtzusatz: Der Preis entsteht erst im Plan (R9).
    expect(kachel).not.toMatch(/\d,\d{2}/);
    expect(kachel).not.toContain('Alle Preise inkl.');
    const ziele = [...direkt.matchAll(/<li[^>]*>[\s\S]*?href="([^"]+)"/g)].map((m) => m[1]);
    expect(ziele.indexOf(SCHLIESSPLAN_PFAD)).toBe(ziele.indexOf('/gleichschliessende-zylinder/konfigurator') + 1);
  });

  it('ohne Kaufkarte kein Schließplan: mit Herstellern im Katalog oder ohne sichtbare Konfigurator-Kategorie (A-119)', async () => {
    daten.mitHersteller = true;
    expect(renderToStaticMarkup(await Seite())).not.toContain(`href="${SCHLIESSPLAN_PFAD}"`);
    daten.mitHersteller = false;
    daten.ohneZylinder = true;
    expect(renderToStaticMarkup(await Seite())).not.toContain(`href="${SCHLIESSPLAN_PFAD}"`);
  });

  it('die Liste der Gehäuse und Ersatzteile steht mit bestellbaren Teilen bei den Kaufwegen (Gegenprüfung P9)', async () => {
    daten.artikel = [artikel(7, { fahrzeugteil: { teileart: 'gehaeuse', bauformen: [], reihen: [] } })];
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    const kachel = abschnitt(direkt, 'id="autoschluesselgehaeuse"', '</li>');
    expect(kachel).toContain(`href="${TEILELISTE_PFAD}"`);
    expect(kachel).toContain('1 Artikel');
    expect(abschnitt(html, 'id="anfrage-titel"')).not.toContain('id="autoschluesselgehaeuse"');
  });

  it('die Kachelreihe hat 2 Spalten mobil und 4 ab 1024 px', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"')).toContain('grid grid-cols-2 gap-kachel lg:grid-cols-4 lg:gap-6');
  });

  it('BKS PZ 88 und ABUS Magtec (A-121) zeigen den Ab-Preis mit Pflichtzusatz, ohne Satz zur Abstimmung', async () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    for (const ab of [abPreisJeSystem(defaults.bksPz88()), abPreisJeSystem(defaults.abusMagtec())]) {
      expect(ab).not.toBeNull();
      expect(direkt).toContain(formatCents(ab as number));
    }
    expect(direkt).not.toContain(PREISE_IN_ABSTIMMUNG);
  });

  it('BKS PZ 88 zeigt den Ab-Preis aus der Preisliste mit Pflichtzusatz; ABUS Magtec ohne Freigabe nur den Satz', async () => {
    daten.magtecGesperrt = true;
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    const bks = abPreisJeSystem(defaults.bksPz88());
    expect(bks).not.toBeNull();
    expect(direkt).toContain(formatCents(bks as number));
    expect(direkt).toContain('Alle Preise inkl.');
    expect(direkt).toContain(PREISE_IN_ABSTIMMUNG);
    // Der Zusatz mit Link liegt über dem Kartenlink.
    expect(direkt).toContain('class="relative z-10 mt-3"');
  });

  it('die Zahl der Produkte kommt aus den Daten: eine Codelinie macht „Schlüssel nach Code“ zum Kaufweg', async () => {
    const kategorien = defaults.kategorien();
    const code = kategorien.find((k) => k.slug === 'schluessel-nach-code');
    expect(code).toBeDefined();
    daten.codes = [
      {
        id: 'c1',
        slug: 'c1',
        name: 'Testcode',
        manufacturer: 'Testfirma',
        application: 'Test',
        keyType: 'Test',
        description: 'Erfundene Codelinie.',
        priceCents: 490,
        categoryId: code?.id,
        example: false,
        lines: [],
      },
    ];
    const html = renderToStaticMarkup(await Seite());
    const direkt = abschnitt(html, 'id="direkt-titel"', 'id="anfrage-titel"');
    expect(direkt).toContain('id="schluessel-nach-code"');
    expect(direkt).toContain('1 Produkt');
  });

  it('ohne lieferbare Standardartikel entfällt das Band „Sofort lieferbar“ ganz', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain('Sofort lieferbar');
    expect(html).not.toContain('Alle Artikel');
  });

  it('das Band zeigt nur öffentliche, lieferbare Artikel ohne Fahrzeugteile, mit Zähler', async () => {
    daten.artikel = [
      artikel(1),
      artikel(2, { example: true }),
      artikel(3, { fahrzeugteil: { typ: 'gehaeuse' } }),
      artikel(4, { availability: 'auf-anfrage' }),
      artikel(5),
    ];
    const html = renderToStaticMarkup(await Seite());
    const band = abschnitt(html, 'id="sofort-titel"', 'id="anfrage-titel"');
    expect(band).toContain('Testartikel 01');
    expect(band).toContain('Testartikel 05');
    expect(band).not.toContain('Testartikel 02');
    expect(band).not.toContain('Testartikel 03');
    expect(band).not.toContain('Testartikel 04');
    // Der Zähler nennt die Zahl der Liste, zu der „Alle Artikel“ führt (/artikel, A-110): dort zählen Beispiele und
    // nicht lieferbare Artikel mit, Fahrzeugteile nicht. Der Zähler steht am Telefon unter dem Inhalt und am Desktop
    // im Kopf: zweimal derselbe Text.
    expect(html.split('Alle Artikel (4)').length - 1).toBe(2);
    // Mobil eine Wischleiste, ab 1024 px ein Raster mit vier Spalten.
    expect(band).toContain('lg:grid-cols-4');
    // Pflichtzusatz zu den Artikelpreisen im Band (R9, G9).
    expect(band).toContain('Alle Preise inkl.');
  });

  it('das Band und sein Zähler nehmen nur die erste Artikel-Kategorie, wie die Liste /artikel', async () => {
    const kategorien = defaults.kategorien();
    const zutritt = kategorien.find((k) => k.slug === 'elektronische-zutrittsloesungen');
    const panik = kategorien.find((k) => k.slug === 'panikschloesser');
    expect(zutritt?.art).toBe('artikel');
    expect(panik?.art).toBe('artikel');
    daten.artikel = [artikel(1), artikel(2, { categoryId: zutritt?.id }), artikel(3, { categoryId: panik?.id })];
    const html = renderToStaticMarkup(await Seite());
    const band = abschnitt(html, 'id="sofort-titel"', 'id="anfrage-titel"');
    // Zutritt ist eine weitere Artikel-Kategorie mit eigener Liste: ihr Artikel gehört nicht in das Band und nicht in
    // die Zahl von „Alle Artikel“. Unterkategorien der ersten Artikel-Kategorie zählen dazu.
    expect(band).toContain('Testartikel 01');
    expect(band).toContain('Testartikel 03');
    expect(band).not.toContain('Testartikel 02');
    expect(html.split('Alle Artikel (2)').length - 1).toBe(2);
    expect(band).toContain('href="/artikel"');
  });

  it('das Band zeigt höchstens acht Artikel, der Zähler nennt die ganze Zahl der lieferbaren Artikel', async () => {
    daten.artikel = Array.from({ length: 10 }, (_, i) => artikel(i + 1));
    const html = renderToStaticMarkup(await Seite());
    const band = abschnitt(html, 'id="sofort-titel"', 'id="anfrage-titel"');
    expect(new Set(band.match(/Testartikel \d+/g)).size).toBe(8);
    expect(html).toContain('Alle Artikel (10)');
  });
});

/* Zylinder als einzelne Produkte (A-120): Band „Sofort bestellbar“ und der ehrliche Weg von „Schließtechnik und Zubehör“. */
describe('Shop: Zylinder sofort bestellbar (A-120)', () => {
  it('das Band zeigt jeden bestellbaren Zylinderweg mit eigenem Ab-Preis, Pflichtzusatz und Weg in den Konfigurator', async () => {
    const html = renderToStaticMarkup(await Seite());
    const band = abschnitt(html, '<section id="zylinder"', '</section>');
    expect(band).toContain('Sofort bestellbar');
    for (const ziel of [PZ88_POSITION.einzel.konfigurator, PZ88_POSITION.sperr.konfigurator, GZ_KONFIGURATOR_PFAD]) {
      expect(band, ziel).toContain(`href="${ziel}"`);
    }
    const preise = [...band.replace(/\s+/g, ' ').matchAll(/ab (\d+,\d{2}) €/g)].map((m) => m[1]);
    expect(preise).toEqual(['19,90', '19,90', '34,90', '29,00', '51,00']);
    expect(band.split('Alle Preise inkl.').length - 1).toBe(preise.length);
    // Schließplan und ABUS Magtec haben ihre Kachel in „Direkt bestellen“: nicht noch einmal im Band.
    expect(band).not.toContain(SCHLIESSPLAN_PFAD);
    expect(band).not.toContain('ABUS');
    expect(band).not.toContain('Bald bestellbar');
    // Das Band steht nach den Kacheln und vor der Anfrage.
    expect(html.indexOf('id="direkt-titel"')).toBeLessThan(html.indexOf('<section id="zylinder"'));
    expect(html.indexOf('<section id="zylinder"')).toBeLessThan(html.indexOf('id="anfrage-titel"'));
  });

  it('ohne sichtbare Konfigurator-Kategorie kein Band und der Anfrageweg wie bisher', async () => {
    daten.ohneZylinder = true;
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain('id="zylinder"');
    const zeile = abschnitt(html, 'id="schliesstechnik-und-zubehoer"', '</li>');
    expect(zeile).toContain('Individuelle Anfrage');
    expect(zeile).toContain('Direkt bestellen können Sie hier derzeit nicht.');
  });

  it('„Schließtechnik und Zubehör“ ohne Artikel führt zu den Zylindern auf /artikel und sagt, was eine Anfrage bleibt', async () => {
    const html = renderToStaticMarkup(await Seite());
    const zeile = abschnitt(html, 'id="schliesstechnik-und-zubehoer"', '</li>');
    expect(zeile).toContain('href="/artikel#sofort"');
    expect(zeile).toContain('Zu den Zylindern');
    expect(zeile).toContain(HINWEIS_ZYLINDER);
    expect(zeile).not.toContain('Direkt bestellen können Sie hier derzeit nicht.');
    // Elektronische Zutrittslösungen bleiben eine Anfrage (keine Zylinder, A-119 V-13).
    const zutritt = abschnitt(html, 'id="elektronische-zutrittsloesungen"', '</li>');
    expect(zutritt).toContain('Direkt bestellen können Sie hier derzeit nicht.');
  });
});

