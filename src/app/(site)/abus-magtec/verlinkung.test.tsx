import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { WEICHER_TRENNSTRICH } from '@/lib/wortfugen';

/*
 * Verlinkung ABUS Magtec.1500 (Paket B28-MAGTEC-01): auf der Rubrikseite der gleichschließenden Zylinder neben
 * BKS PZ 88, in der Shop-Kategorie „Gleichschließende Zylinder“ als eigene Einstiege und
 * in der Sitemap. Die Abschnitte kommen ohne Daten und ohne Preise aus; Startseiten-Kacheln bleiben unberührt.
 * Seit dem Shop-Umbau (A-110) stehen die Einstiege als eigene Kacheln direkt nach der Kategorie; die Shop-Seite
 * liest dafür die Daten beider Systeme (Ab-Preis, Freigabe).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/tutorials/erreichbar', () => ({ tutorialsVerlinkt: () => false }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => ({}),
    getRubrik: async () => null,
    getRubriken: async () => defaults.rubriken().map((r) => ({ ...r, status: 'live' as const })),
    getPageContent: async () => null,
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
    getCodeLines: async () => [],
    getHersteller: async () => defaults.hersteller(),
    getTutorialsFuer: async () => [],
    getTutorials: async () => [],
    getShopKategorien: async () => sichtbareKategorien(defaults.kategorien()),
    getKategorien: async () => defaults.kategorien(),
    getVehicleMakes: async () => [],
    getServicePages: async () => [],
    getGuides: async () => [],
    getCities: async () => [],
    getSettings: async () => defaults.settings(),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
  };
});

const { default: Rubrikseite } = await import('../gleichschliessende-zylinder/page');
const { default: Shop } = await import('../shop/page');
const { default: sitemap } = await import('../../sitemap');

describe('Verlinkung ABUS Magtec.1500', () => {
  it('Rubrikseite: eigener Abschnitt mit beiden Wegen neben BKS PZ 88, vor dem Grundprinzip', async () => {
    const html = renderToStaticMarkup(await Rubrikseite());
    const pz88 = html.indexOf('id="bks-pz-88"');
    const magtec = html.indexOf('id="abus-magtec"');
    expect(magtec).toBeGreaterThan(pz88);
    expect(magtec).toBeLessThan(html.indexOf('Mehrere Zylinder, ein Schlüssel'));
    expect(html).toContain('href="/abus-magtec/einzelschliessung"');
    expect(html).toContain('href="/abus-magtec/sperrschliessung"');
    expect(html).toContain('href="/abus-magtec"');
    expect(html).toContain('Keine elektronische Schließanlage.');
    // Der bestehende Konfigurator und die Wege für BKS PZ 88 bleiben.
    expect(html).toContain('href="/gleichschliessende-zylinder/konfigurator"');
    expect(html).toContain('href="/bks-pz-88/gleichschliessend"');
  });

  it('Shop: eigene Einstiege in der Kategorie der gleichschließenden Zylinder', async () => {
    // Kacheltitel tragen weiche Trennstriche an der Wortfuge (A-177); verglichen wird der sichtbare Text.
    const html = renderToStaticMarkup(await Shop()).replaceAll(WEICHER_TRENNSTRICH, '');
    const magtec = html.indexOf('href="/abus-magtec/sperrschliessung"');
    // Der Name steht auch an anderen Stellen des Shops; gemeint ist der Titel dieser Kategorie, der letzte vor dem Einstieg.
    const start = html.lastIndexOf('Gleichschließende Zylinder', html.indexOf('href="/bks-pz-88/einzelschliessung"'));
    expect(start).toBeGreaterThan(-1);
    const zeile = html.slice(start, html.indexOf('</li></ul>', magtec));
    for (const href of ['/bks-pz-88/einzelschliessung', '/bks-pz-88/gleichschliessend', '/abus-magtec/einzelschliessung', '/abus-magtec/sperrschliessung']) {
      expect(zeile).toContain(`href="${href}"`);
    }
    expect(zeile).toContain('ABUS Magtec.1500 Sperrschließung');
  });

  it('Sitemap: Übersicht und beide Wege', async () => {
    const pfade = (await sitemap()).map((e) => new URL(e.url).pathname);
    for (const pfad of ['/abus-magtec', '/abus-magtec/einzelschliessung', '/abus-magtec/sperrschliessung']) expect(pfade).toContain(pfad);
    // Die alten Adressen leiten weiter und stehen nicht mehr in der Sitemap (REQ-22).
    for (const alt of ['/abus-magtec/gleichschliessend', '/bks-pz-88/sperrschliessung']) expect(pfade).not.toContain(alt);
  });
});
