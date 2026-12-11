import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Startseite, Abschnitt „Direkt bestellen“ (A-119, V-03): Die Karte „Schließplan selbst anlegen“ kommt aus
 * kaufkarten(['schliessplan']) mit den Daten der Seite und steht ohne Betrag nach dem Konfigurator. Mit einem
 * Hersteller im Zylinderkatalog (der Planer macht dann ein Angebot) entfällt sie. Daten aus den Vorgaben,
 * Abweichungen erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand = vi.hoisted(() => ({ mitHersteller: false }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getPageContent: async () => null,
    getSettings: async () => defaults.settings(),
    getGuides: async () => [],
    getRubriken: async () => defaults.rubriken(),
    getCodeLines: async () => [],
    getHersteller: async () => defaults.hersteller(),
    getBildstellen: async () => ({}),
    getShopKategorien: async () => sichtbareKategorien(defaults.kategorien()),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    getCollection: async (name: string) => {
      if (name !== 'cylinderCatalog') return [];
      const katalog = defaults.cylinderCatalog();
      return zustand.mitHersteller
        ? {
            ...katalog,
            manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }],
          }
        : katalog;
    },
  };
});

const { SCHLIESSPLAN_PFAD, GZ_KONFIGURATOR_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
const { default: Startseite } = await import('./page');

beforeEach(() => {
  zustand.mitHersteller = false;
});

describe('Startseite: Schließplan in „Direkt bestellen“ (A-119, V-03)', () => {
  it('zeigt die Karte nach dem Konfigurator, ohne Betrag', async () => {
    const html = renderToStaticMarkup(await Startseite());
    const plan = html.indexOf(`href="${SCHLIESSPLAN_PFAD}"`);
    expect(plan).toBeGreaterThan(html.indexOf(`href="${GZ_KONFIGURATOR_PFAD}"`));
    const karte = html.slice(html.lastIndexOf('<article', plan), html.indexOf('</article>', plan));
    expect(karte).toContain('Schließplan selbst anlegen');
    expect(karte).not.toMatch(/\d,\d{2}\s*€/);
  });

  it('mit Hersteller im Zylinderkatalog keine Karte', async () => {
    zustand.mitHersteller = true;
    expect(renderToStaticMarkup(await Startseite())).not.toContain(`href="${SCHLIESSPLAN_PFAD}"`);
  });
});
