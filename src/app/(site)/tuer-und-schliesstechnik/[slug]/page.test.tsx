import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Leistungsseite /tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder (A-119, V-09): Neben den Zylindern zum
 * Bestellen stehen veröffentlichte Artikel der Kategorie „Schließtechnik und Zubehör“, sobald es welche gibt. Ohne
 * Artikel bleibt die Seite wie bisher (kein leeres Regal, R4). Erfundene Testdaten (G4).
 */

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand = vi.hoisted(() => ({ mitArtikel: true }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { kategorienSortiert, sichtbareKategorien } = await import('@/lib/data/shop');
  const seiten = () => defaults.servicePages().filter((s) => s.active);
  return {
    getServicePage: async (area: string, slug: string) => seiten().find((s) => s.area === area && s.slug === slug) ?? null,
    getServicePages: async (area: string) => seiten().filter((s) => s.area === area),
    getSettings: async () => defaults.settings(),
    getBildstellen: async () => ({}),
    getKategorien: async () => kategorienSortiert(defaults.kategorien()),
    getShopKategorien: async () => sichtbareKategorien(defaults.kategorien()),
    getBksPz88: async () => defaults.bksPz88(),
    getCollection: async (name: string) => {
      if (name === 'cylinderCatalog') return defaults.cylinderCatalog();
      if (name !== 'standardArticles' || !zustand.mitArtikel) return [];
      // Ein erfundener, veröffentlichter Artikel der Kategorie (kein Beispiel).
      const [vorlage] = defaults.standardArticles();
      return [{ ...vorlage, id: 'test-zubehoer', slug: 'test-zubehoer', name: 'Testartikel Zubehör', example: false, categoryId: 'schliesstechnik-und-zubehoer' }];
    },
  };
});

const { default: Seite } = await import('./page');

const seite = async () =>
  renderToStaticMarkup(await Seite({ params: Promise.resolve({ slug: 'profilzylinder-und-spezialzylinder' }) } as Parameters<typeof Seite>[0]));

beforeEach(() => {
  zustand.mitArtikel = true;
});

describe('/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder: Artikel aus „Schließtechnik und Zubehör“ (A-119, V-09)', () => {
  it('zeigt veröffentlichte Artikel der Kategorie nach den Zylindern zum Bestellen', async () => {
    const html = await seite();
    const start = html.indexOf('id="artikel"');
    expect(start).toBeGreaterThan(-1);
    expect(html.slice(start)).toContain('Testartikel Zubehör');
    expect(html.indexOf('id="kaufen"')).toBeLessThan(start);
  });

  it('zeigt auch die Zylinder mit Gefahrenfunktion und den Schließplan zum Bestellen (A-120)', async () => {
    const html = await seite();
    const start = html.indexOf('id="kaufen"');
    expect(start).toBeGreaterThan(-1);
    const teil = html.slice(start, html.indexOf('</section>', start));
    expect(teil).toContain('mit Gefahrenfunktion');
    expect(teil).toContain('Gleichschließende Zylinder mit Gefahrenfunktion');
    expect(teil).toContain('Schließplan selbst anlegen');
  });

  it('ohne veröffentlichten Artikel kein Abschnitt', async () => {
    zustand.mitArtikel = false;
    const html = await seite();
    expect(html).not.toContain('id="artikel"');
    expect(html).toContain('id="kaufen"');
  });
});
