import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { ShopKategorie, StandardArticle } from '@/lib/types';
import { HINWEIS_PRODUKTE_FOLGEN } from '@/lib/data/defaults/kategorien';
import { GZ_KONFIGURATOR_PFAD } from '@/components/shop/zylinder-kauf-abschnitt';

/* Artikelliste je Kategorie (FA-10-10, FA-10-11): nur die Artikel der Kategorie samt Unterkategorien,
 * ohne Artikel noindex und Anfrage, die erste Artikel-Kategorie leitet auf /artikel. Erfundene Testdaten (G4). */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/artikel/kategorie/test-technik',
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('notFound');
  },
  permanentRedirect: (ziel: string) => {
    throw new Error(`redirect ${ziel}`);
  },
}));

const zustand: { artikel: StandardArticle[]; kategorien: ShopKategorie[]; ohneZylinder: boolean } = {
  artikel: [],
  kategorien: [],
  // Verbirgt die Konfigurator-Kategorie „Gleichschließende Zylinder“: dann keine Zylinderkarten.
  ohneZylinder: false,
};

vi.mock('@/lib/data', () => ({
  getCollection: async (name: string) =>
    name === 'cylinderCatalog' ? (await import('@/lib/data/defaults')).defaults.cylinderCatalog() : zustand.artikel,
  getKategorien: async () => zustand.kategorien,
  // Passende Zylinder je Kategorie (A-118, A-120): Kategorien, BKS PZ 88, ABUS Magtec und Bildstellen aus den Vorgaben.
  getShopKategorien: async () => {
    const { defaults } = await import('@/lib/data/defaults');
    return (await import('@/lib/data/shop')).sichtbareKategorien(
      defaults.kategorien().map((k) => (zustand.ohneZylinder && k.slug === 'gleichschliessende-zylinder' ? { ...k, sichtbar: false } : k)),
    );
  },
  getBksPz88: async () => (await import('@/lib/data/defaults')).defaults.bksPz88(),
  getAbusMagtec: async () => (await import('@/lib/data/defaults')).defaults.abusMagtec(),
  getBildstellen: async () => ({}),
  // Kontaktkarte im Kopf (Dokument 10, Abschnitt 4.1): Erreichbarkeit und Nummer aus den Einstellungen.
  getSettings: async () => (await import('@/lib/data/defaults')).defaults.settings(),
}));

const { defaults } = await import('@/lib/data/defaults');
const seite = await import('./page');

const ZUBEHOER = defaults.kategorien().find((k) => k.id === 'schliesstechnik-und-zubehoer')!;
const TECHNIK: ShopKategorie = {
  ...ZUBEHOER,
  id: 'test-technik',
  slug: 'test-technik',
  name: 'Test Technik',
  beschreibung: 'Erfundene Kategorie für den Test.',
  reihenfolge: 95,
  ziel: '',
  fruehereAdressen: ['test-alt'],
};
const UNTER: ShopKategorie = { ...TECHNIK, id: 'test-unter', slug: 'test-unter', name: 'Test Unter', eltern: 'test-technik', fruehereAdressen: [] };

function artikel(id: string, felder: Partial<StandardArticle> = {}): StandardArticle {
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

const params = (slug: string) => ({ params: Promise.resolve({ slug }) });
const html = async (slug: string) => renderToStaticMarkup(await seite.default(params(slug))).replace(/\s+/g, ' ');

describe('Artikelliste einer Kategorie', () => {
  beforeEach(() => {
    zustand.kategorien = [...defaults.kategorien(), TECHNIK, UNTER];
    zustand.artikel = [];
    zustand.ohneZylinder = false;
  });

  it('zeigt nur die Artikel der Kategorie und ihrer Unterkategorien, Brotkrumen über den Shop', async () => {
    zustand.artikel = [
      artikel('eigen', { categoryId: 'test-technik' }),
      artikel('unter', { categoryId: 'test-unter' }),
      artikel('zubehoer', { categoryId: 'schliesstechnik-und-zubehoer' }),
      artikel('ohne'),
    ];
    const text = await html('test-technik');
    expect(text).toContain('Testartikel eigen');
    expect(text).toContain('Testartikel unter');
    expect(text).not.toContain('Testartikel zubehoer');
    expect(text).not.toContain('Testartikel ohne');
    expect(text).toContain('href="/shop"');
    // Die Unterkategorie mit Artikeln ist verlinkt.
    expect(text).toContain('href="/artikel/kategorie/test-unter"');
    const meta = await seite.generateMetadata(params('test-technik'));
    expect(meta.robots).toBeUndefined();
    expect(meta.alternates?.canonical).toBe('/artikel/kategorie/test-technik');
    expect(String(meta.description).length).toBeLessThanOrEqual(160);
    expect(String(meta.description).length).toBeGreaterThanOrEqual(120);
    expect(await seite.generateStaticParams()).toEqual([{ slug: 'test-technik' }, { slug: 'test-unter' }]);
  });

  it('ohne Artikel: Hinweis, Anfrage mit dem Namen und noindex', async () => {
    const text = await html('test-technik');
    expect(text).toContain('Bitte fragen Sie bei uns an.');
    expect(text).toContain('artikel=Test%20Technik');
    expect((await seite.generateMetadata(params('test-technik'))).robots).toEqual({ index: false, follow: true });
    expect(await seite.generateStaticParams()).toEqual([]);
  });

  it('nur Artikel auf Anfrage: keine Preisangabe über der Liste; gemischt nennt sie beide Wege (REQ-48)', async () => {
    zustand.artikel = [artikel('a', { categoryId: 'test-technik', availability: 'auf-anfrage' })];
    const nurAnfrage = await html('test-technik');
    expect(nurAnfrage).not.toContain('Alle Preise inkl.');
    expect(nurAnfrage).toContain('artikel=Testartikel%20a');
    zustand.artikel.push(artikel('b', { categoryId: 'test-technik' }));
    const gemischt = await html('test-technik');
    expect(gemischt).toContain('Alle Preise inkl.');
    expect(gemischt).toContain('bestellen ihn direkt oder fragen ihn an.');
  });

  it('nur Beispiele: noindex', async () => {
    zustand.artikel = [artikel('muster', { categoryId: 'test-technik', example: true })];
    expect((await seite.generateMetadata(params('test-technik'))).robots).toEqual({ index: false, follow: true });
  });

  it('die erste Artikel-Kategorie leitet auf /artikel, frühere Adressen auf die neue, Unbekanntes auf 404', async () => {
    await expect(seite.default(params('schliesstechnik-und-zubehoer'))).rejects.toThrow('redirect /artikel');
    await expect(seite.default(params('test-alt'))).rejects.toThrow('redirect /artikel/kategorie/test-technik');
    await expect(seite.default(params('gibt-es-nicht'))).rejects.toThrow('notFound');
    // Kategorien anderer Art haben keine Artikelliste.
    await expect(seite.default(params('autoschluesselgehaeuse'))).rejects.toThrow('notFound');
  });
  it('der Rückweg nennt die Zahl der Artikel der übergeordneten Liste, aus denselben Daten (E2-07)', async () => {
    zustand.artikel = [
      artikel('eigen', { categoryId: 'test-technik' }),
      artikel('unter', { categoryId: 'test-unter' }),
      artikel('zubehoer', { categoryId: 'schliesstechnik-und-zubehoer' }),
    ];
    const text = await html('test-unter');
    // Die übergeordnete Liste umfasst ihre eigenen Artikel und die der Unterkategorie: zwei.
    expect(text).toMatch(/Zurück zu Test Technik<span[^>]*> \(2\)<\/span>/);
    // Der Weg zur Shop-Übersicht hat keine Artikelzahl; dem Text folgt direkt der Pfeil (A-177).
    expect(text).toContain('Alle Shop-Kategorien<span class="whitespace-nowrap">\u2060<svg');
  });

  it('ohne Artikel: Kategorien ohne passenden Zylinder bekommen keine Karte und den Standardhinweis (R4)', async () => {
    for (const slug of ['panikschloesser', 'tuergarnituren', 'elektronische-zutrittsloesungen', 'test-technik']) {
      const text = await html(slug);
      expect(text, slug).not.toContain('id="sofort"');
      expect(text, slug).not.toContain(GZ_KONFIGURATOR_PFAD);
      expect(text, slug).not.toContain('ABUS Magtec');
      expect(text, slug).toContain(HINWEIS_PRODUKTE_FOLGEN);
    }
  });
});

/* Passende Zylinder je Kategorie (A-120): nur, was fachlich passt, mit und ohne Artikel. */
describe('Artikelliste einer Kategorie: passende Zylinder', () => {
  beforeEach(() => {
    zustand.kategorien = [...defaults.kategorien(), TECHNIK, UNTER];
    zustand.artikel = [];
    zustand.ohneZylinder = false;
  });

  const abschnitt = (text: string) => {
    const start = text.indexOf('id="sofort"');
    expect(start).toBeGreaterThan(-1);
    return text.slice(start, text.indexOf('</section>', start));
  };

  it('Sicherheitsbeschläge ohne Artikel: der Konfigurator mit wählbarem Ziehschutz, kein BKS und kein ABUS; der Hinweis stimmt', async () => {
    const text = await html('sicherheitsbeschlaege');
    const teil = abschnitt(text);
    expect(teil).toContain(`href="${GZ_KONFIGURATOR_PFAD}"`);
    expect(teil).toContain('Aufbohr- und Ziehschutz ist wählbar');
    expect(teil).toContain('Alle Preise inkl.');
    expect(teil).not.toContain('BKS PZ 88');
    expect(teil).not.toContain('ABUS');
    expect(text).toContain('Sicherheitsbeschläge fragen Sie bei uns an. Den passenden Zylinder bestellen Sie direkt.');
    expect(text).not.toContain(HINWEIS_PRODUKTE_FOLGEN);
    // Die Anfrage für Beschläge bleibt.
    expect(text).toContain('artikel=Sicherheitsbeschl%C3%A4ge');
  });

  it('ohne Artikel stehen die Karten vor dem Kasten, und der Kasten nennt die Lage richtig (A-120)', async () => {
    const text = await html('sicherheitsbeschlaege');
    const karten = text.indexOf('id="sofort"');
    const kasten = text.indexOf('Beschläge fragen Sie bei uns an.');
    expect(karten).toBeGreaterThan(-1);
    expect(kasten).toBeGreaterThan(karten);
    expect(text).not.toContain('Hier gibt es gerade keine Artikel.');
  });

  it('ein Hinweis gleich dem Standardsatz weicht dem Satz der Zylinder; ein eigener Hinweis geht vor', async () => {
    zustand.kategorien = zustand.kategorien.map((k) => (k.id === 'sicherheitsbeschlaege' ? { ...k, hinweis: HINWEIS_PRODUKTE_FOLGEN } : k));
    expect(await html('sicherheitsbeschlaege')).toContain('Sicherheitsbeschläge fragen Sie bei uns an. Den passenden Zylinder bestellen Sie direkt.');
    zustand.kategorien = zustand.kategorien.map((k) => (k.id === 'sicherheitsbeschlaege' ? { ...k, hinweis: 'Erfundener eigener Hinweis.' } : k));
    const text = await html('sicherheitsbeschlaege');
    expect(text).toContain('Erfundener eigener Hinweis.');
    expect(text).not.toContain('Den passenden Zylinder bestellen Sie direkt.');
  });

  it('Sicherheitsbeschläge mit Artikeln: der passende Zylinder steht nach der Liste', async () => {
    zustand.artikel = [artikel('beschlag', { categoryId: 'sicherheitsbeschlaege' })];
    const text = await html('sicherheitsbeschlaege');
    const teil = abschnitt(text);
    expect(teil).toContain('Passende Zylinder');
    expect(teil).toContain(`href="${GZ_KONFIGURATOR_PFAD}"`);
    expect(text.indexOf('Testartikel beschlag')).toBeLessThan(text.indexOf('id="sofort"'));
  });

  it('ohne bestellbaren Zylinder weder Karte noch geänderter Hinweis', async () => {
    zustand.ohneZylinder = true;
    const text = await html('sicherheitsbeschlaege');
    expect(text).not.toContain('id="sofort"');
    expect(text).toContain(HINWEIS_PRODUKTE_FOLGEN);
  });
});
