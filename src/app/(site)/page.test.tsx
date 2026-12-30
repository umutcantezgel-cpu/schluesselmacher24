import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Startseite: Die Schließanlage hat keinen Kaufweg unter „Direkt bestellen“ (REQ-36), und der Abschnitt für
 * Hausverwaltung und Gewerbe nennt die gemeinsame Planung großer Projekte (REQ-46). Daten aus den Vorgaben (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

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
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
  };
});

const { GZ_KONFIGURATOR_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
const { default: Startseite } = await import('./page');

/** Abschnitt mit dieser Kennung der Überschrift, bis zu seinem Ende. */
async function abschnitt(titelId: string): Promise<string> {
  const html = renderToStaticMarkup(await Startseite());
  const start = html.indexOf(`<section aria-labelledby="${titelId}"`);
  expect(start, titelId).toBeGreaterThan(-1);
  return html.slice(start, html.indexOf('</section>', start));
}

describe('Startseite: Schließanlagen', () => {
  it('„Direkt bestellen“ führt den Konfigurator für Zylinder, aber keinen Weg zu den Schließanlagen (REQ-36)', async () => {
    const direkt = await abschnitt('direkt-titel');
    expect(direkt).toContain(`href="${GZ_KONFIGURATOR_PFAD}"`);
    expect(direkt).not.toContain('href="/schliessanlagen');
  });

  it('nennt für große Projekte die Planung mit den Werken, ohne Partnerstatus und ohne Zahl (REQ-46)', async () => {
    const text = (await abschnitt('gewerbe-titel')).replace(/<[^>]+>/g, ' ');
    const satz = 'Große Projekte planen wir auf Wunsch gemeinsam mit den Werken von BKS und ABUS.';
    expect(text).toContain(satz);
    expect(satz).not.toMatch(/Partner|Rabatt|%|\d/);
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

describe('Startseite: kurz, ohne die 3D-Bühnen (A-203)', () => {
  it('zeigt keine Bühne und keinen Film; sie stehen unter „Technik zum Anfassen“', async () => {
    const html = renderToStaticMarkup(await Startseite());
    expect(html).not.toMatch(/sm24-(weg|halt|wand|tueren|werkbank|marken|plakat|symbolbild)|\/schau\//);
    expect(html).toContain('id="konfiguratoren-weitere"');
  });

  it('die Schließanlage führt die Konfiguratoren mit der großen Bildkarte an', async () => {
    const teil = await abschnitt('konfiguratoren-titel');
    expect(teil.indexOf('href="/schliessanlagen/konfigurator"')).toBeGreaterThan(-1);
    expect(teil.indexOf('href="/schliessanlagen/konfigurator"')).toBeLessThan(teil.indexOf('id="konfiguratoren-weitere"'));
  });
});

describe('Startseite: Bilder', () => {
  it('kein leerer Bildrahmen, auch solange F01 fehlt (REQ-64)', async () => {
    expect(renderToStaticMarkup(await Startseite())).not.toContain('data-bild-id');
  });
});
