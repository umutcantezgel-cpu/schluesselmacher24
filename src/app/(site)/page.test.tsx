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

/* Klassen des `<section>`-Elements, das zur Überschrift mit dieser Kennung gehört (Section, `labelledBy`). */
function flaechenKlassen(html: string, labelledBy: string): string[] {
  const tag = html.match(new RegExp(`<section[^>]*aria-labelledby="${labelledBy}"[^>]*>`))?.[0] ?? '';
  return (tag.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/);
}

describe('Startseite: Reihenfolge „Leistungen und Produkte“ vor „Direkt bestellen“ (REQ-01)', () => {
  it('steht im Markup vor „Direkt bestellen“ und vor den Autoschlüsseln', async () => {
    const html = renderToStaticMarkup(await Startseite());
    const leistungen = html.indexOf('id="kategorien-titel"');
    const direkt = html.indexOf('id="direkt-titel"');
    expect(leistungen).toBeGreaterThan(-1);
    expect(direkt).toBeGreaterThan(leistungen);
    expect(html.indexOf('id="autoschluessel-titel"')).toBeGreaterThan(direkt);
  });

  it('wechselt die Flächen: Leistungen hell, Direkt bestellen getönt, Autoschlüssel wieder hell', async () => {
    const html = renderToStaticMarkup(await Startseite());
    expect(flaechenKlassen(html, 'kategorien-titel')).toContain('bg-surface');
    expect(flaechenKlassen(html, 'direkt-titel')).toContain('bg-surface-muted');
    expect(flaechenKlassen(html, 'autoschluessel-titel')).toContain('bg-surface');
  });
});
