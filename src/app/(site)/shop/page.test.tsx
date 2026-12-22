import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Shopübersicht als Ziel der 15. Kachel „Onlineshop“ (Paket B28-SHOP-01): Ablauf aus den Rubrikdaten, die zwei
 * Wege für BKS PZ 88 als eigene Einstiege neben dem Zylinder-Konfigurator und die neue Hauptkategorie ohne
 * leeres Regal (ehrlicher Hinweis und Anfrage).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/shop',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getShopKategorien: async () => sichtbareKategorien(defaults.kategorien()),
    getKategorien: async () => defaults.kategorien(),
    getCodeLines: async () => [],
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
    getRubrik: async (id: string) => defaults.rubriken().find((r) => r.id === id) ?? null,
    getSettings: async () => defaults.settings(),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    // Fotos der Zylinderkarten (A-120): ohne Eintrag die Symbolbilder.
    getBildstellen: async () => ({}),
  };
});

const { default: Seite } = await import('./page');

describe('Shopübersicht /shop (B28-SHOP-01)', () => {
  it('zeigt den Ablauf der Rubrik „Onlineshop“ aus den Daten', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).toContain('So bestellen Sie im Shop');
    expect(html).toContain('Kategorie wählen');
    expect(html).toContain('Warenkorb und Kasse');
  });

  it('führt die zwei Wege für BKS PZ 88 als eigene Einstiege neben dem Zylinder-Konfigurator', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).toContain('href="/gleichschliessende-zylinder/konfigurator"');
    expect(html).toContain('href="/bks-pz-88/einzelschliessung"');
    expect(html).toContain('href="/bks-pz-88/gleichschliessend"');
    expect(html).toContain('BKS PZ 88 gleichschließend');
    // „Sperrschließung“ heißt nur das System mit Sicherungskarte (REQ-22).
    expect(html).not.toContain('BKS PZ 88 Sperrschließung');
    expect(html).toContain('ABUS Magtec.1500 Sperrschließung');
  });

  it('die neue Hauptkategorie ohne Artikel: kein leeres Regal, sondern Hinweis und Anfrage; Unterkategorien erscheinen nicht', async () => {
    const html = renderToStaticMarkup(await Seite());
    const start = html.indexOf('id="elektronische-zutrittsloesungen"');
    expect(start).toBeGreaterThan(-1);
    const zeile = html.slice(start, html.indexOf('</li>', start));
    expect(zeile).toContain('Direkt bestellen können Sie hier derzeit nicht.');
    expect(zeile).toContain('Individuelle Anfrage');
    for (const name of ['Panikschlösser', 'Türgarnituren', 'Sicherheitsbeschläge']) expect(html).not.toContain(name);
  });
});
