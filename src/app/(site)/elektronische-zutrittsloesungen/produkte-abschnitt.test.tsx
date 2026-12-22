import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FESTARTIKEL } from '@/lib/festartikel';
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
    getSettings: async () => defaults.settings(),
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

/** Texte aller H2 der Seite in ihrer Reihenfolge (Sektionsköpfe ohne Nummer, Dokument 07, Abschnitt 17). */
const ueberschriften = (html: string) => [...html.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').trim());

describe('Elektronische Zutrittslösungen: Produkte mit Preisen', () => {
  it('ohne veröffentlichte Artikel kein Abschnitt; die Bausteine bleiben der erste Abschnitt', async () => {
    artikel = [{ ...LESER, categoryId: 'tuergarnituren' }];
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain('Produkte mit Preisen');
    expect(html).not.toContain('id="produkte"');
    // Die Bausteine sind der erste Abschnitt nach dem Einstieg: Davor steht kein Produktabschnitt.
    const h2 = ueberschriften(html);
    const bausteine = h2.findIndex((t) => t.startsWith('Elf Bausteine'));
    expect(bausteine, h2.join(' | ')).toBeGreaterThan(0);
    expect(h2[bausteine - 1]).not.toMatch(/^Produkte mit Preisen/);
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
    // Die folgenden Abschnitte rücken um eins nach: Produkte ist der erste, die Bausteine der zweite Abschnitt.
    const h2 = ueberschriften(html);
    const bausteine = h2.findIndex((t) => t.startsWith('Elf Bausteine'));
    expect(bausteine, h2.join(' | ')).toBeGreaterThan(0);
    expect(h2[bausteine - 1]).toMatch(/^Produkte mit Preisen/);
    // Der Weg für Projekte bleibt die Anfrage.
    expect(html).toContain('href="/elektronische-zutrittsloesungen/konfigurator"');
  });

  it('nur Artikel auf Anfrage: kein Versprechen von Preisen, jede Karte führt mit dem Artikel in die Anfrage (REQ-48, REQ-51)', async () => {
    artikel = FESTARTIKEL.filter((a) => a.categoryId === 'elektronische-zutrittsloesungen');
    const html = renderToStaticMarkup(await Seite());
    const start = html.indexOf('id="produkte"');
    const abschnitt = html.slice(start, html.indexOf('id="bausteine"', start));
    expect(abschnitt).toContain('Produkte auf Anfrage');
    expect(html).not.toContain('Produkte mit Preisen');
    expect(abschnitt).not.toMatch(/\d,\d{2}|USt\./);
    for (const name of ['ABUS HomeTec Pro CFA3100 Türschlossantrieb', 'BURG-WÄCHTER secuENTRY home 5000 CYL']) {
      expect(abschnitt).toContain(`href="/service-und-termin/anfrage?artikel=${encodeURIComponent(name)}"`);
    }
  });
});
