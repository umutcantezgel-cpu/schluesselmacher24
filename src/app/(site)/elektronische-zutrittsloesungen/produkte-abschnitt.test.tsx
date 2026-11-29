import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { StandardArticle } from '@/lib/types';

/*
 * Paket B28-SHOP-01: Abschnitt „Produkte mit Preisen“ auf /elektronische-zutrittsloesungen. Er zeigt die
 * veröffentlichten Artikel der Shop-Kategorie „Elektronische Zutrittslösungen“; ohne Artikel erscheint er nicht.
 * Projekte bleiben Anfrage. Der Artikel ist erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen',
  useSearchParams: () => new URLSearchParams(),
}));

let artikel: StandardArticle[] = [];

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => ({}),
    getRubrik: async () => null,
    getPageContent: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getKategorien: async () => defaults.kategorien(),
    getCollection: async () => artikel,
    getSystemerklaerungen: async () => defaults.systemerklaerungen(),
  };
});

vi.mock('@/components/seo/verweise', () => ({ gegenrichtung: async () => [] }));

const { default: Seite } = await import('./page');

const LESER: StandardArticle = {
  id: 'test-wandleser',
  slug: 'test-wandleser',
  name: 'Testwandleser',
  description: 'Erfundener Testartikel für den Abschnitt.',
  manufacturer: '',
  scope: '',
  properties: [],
  deliveryTime: '',
  priceCents: 19900,
  maxQty: 5,
  shippingClass: 'zubehoer',
  image: { motif: 'Wandleser', ratio: '1/1' },
  gallery: [],
  tags: [],
  seo: { title: '', description: '', internalLinks: [] },
  example: false,
  categoryId: 'elektronische-zutrittsloesungen',
};

beforeEach(() => {
  artikel = [];
});

describe('Elektronische Zutrittslösungen: Produkte mit Preisen', () => {
  it('ohne veröffentlichte Artikel kein Abschnitt; die Nummern bleiben', async () => {
    artikel = [{ ...LESER, categoryId: 'tuergarnituren' }];
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain('Produkte mit Preisen');
    expect(html).not.toContain('id="produkte"');
    expect(html).toMatch(/>01<[\s\S]*Elf Bausteine/);
  });

  it('mit Artikeln: Abschnitt vor den Bausteinen, Preis, Verweis auf Artikel und Kategorie, Projekte bleiben Anfrage', async () => {
    artikel = [LESER];
    const html = renderToStaticMarkup(await Seite());
    const abschnitt = html.indexOf('id="produkte"');
    expect(abschnitt).toBeGreaterThan(-1);
    expect(abschnitt).toBeLessThan(html.indexOf('Elf Bausteine'));
    expect(html).toContain('Produkte mit Preisen');
    expect(html).toContain('href="/artikel/test-wandleser"');
    expect(html).toContain('199,00');
    expect(html).toContain('href="/artikel/kategorie/elektronische-zutrittsloesungen"');
    expect(html).toContain('keinen Gesamtpreis vorab');
    // Die folgenden Abschnitte rücken um eins nach.
    expect(html).toMatch(/>02<[\s\S]*Elf Bausteine/);
    // Der Weg für Projekte bleibt die Anfrage.
    expect(html).toContain('href="/elektronische-zutrittsloesungen/konfigurator"');
  });
});
