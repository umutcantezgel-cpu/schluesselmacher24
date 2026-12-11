import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Übersicht /sicherheitstechnik mit dem Kaufabschnitt „Direkt bestellen“ (A-119, L-01): Der Grundsatz „Mechanik hält
 * auf“ nennt Zylinder als Grundschutz, darum stehen hier die gleichschließenden Zylinder mit wählbarem Ziehschutz.
 * Kein BKS PZ 88 (ohne Sicherungskarte, R4). Die Flächen wechseln lückenlos (Dokument 09, Abschnitt 2.2).
 * Daten aus den Vorgaben, Abweichungen erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/sicherheitstechnik',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand = vi.hoisted(() => ({ ohneZylinder: false, ohneBauform: false }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getBildstellen: async () => ({}),
    getPageContent: async () => null,
    getRubrik: async () => null,
    getServicePages: async (area?: string) => defaults.servicePages().filter((s) => s.active && (!area || s.area === area)),
    getSettings: async () => defaults.settings(),
    // Kaufabschnitt: Kategorien, BKS PZ 88 und Zylinderkatalog aus den Vorgaben; die Kategorie lässt sich verbergen.
    getShopKategorien: async () =>
      sichtbareKategorien(
        defaults.kategorien().map((k) => (zustand.ohneZylinder && k.slug === 'gleichschliessende-zylinder' ? { ...k, sichtbar: false } : k)),
      ),
    getBksPz88: async () => defaults.bksPz88(),
    getCollection: async (name: string) => {
      if (name !== 'cylinderCatalog') return [];
      const katalog = defaults.cylinderCatalog();
      return zustand.ohneBauform ? { ...katalog, forms: katalog.forms.map((f) => ({ ...f, priceUnconfirmed: true })) } : katalog;
    },
  };
});
vi.mock('@/components/seo/verweise', () => ({ gegenrichtung: async () => [] }));

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { abPreisKatalog } = await import('@/app/(site)/shop/kategorie-weg');
const { GZ_KONFIGURATOR_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
const { default: Seite } = await import('./page');

/** Töne der Abschnitte nach ihrer Überschrift, in der Reihenfolge der Seite. */
function flaechen(html: string): Array<{ id: string; muted: boolean }> {
  return [...html.matchAll(/<section([^>]*)>/g)]
    .map((m) => ({ id: /aria-labelledby="([^"]+)"/.exec(m[1])?.[1] ?? '', muted: m[1].includes('bg-surface-muted') }))
    .filter((f) => ['einordnung-titel', 'bereiche-titel', 'recht-titel', 'kaufen-titel', 'weiter-titel'].includes(f.id));
}

beforeEach(() => {
  zustand.ohneZylinder = false;
  zustand.ohneBauform = false;
});

describe('/sicherheitstechnik: Direkt bestellen (A-119, L-01)', () => {
  it('zeigt die gleichschließenden Zylinder mit Ab-Preis, Pflichtzusatz und wählbarem Ziehschutz', async () => {
    const html = renderToStaticMarkup(await Seite());
    const start = html.indexOf('id="kaufen"');
    expect(start).toBeGreaterThan(-1);
    const kauf = html.slice(start, html.indexOf('</section>', start));
    expect(kauf).toContain(`href="${GZ_KONFIGURATOR_PFAD}"`);
    expect(kauf).toContain(`ab ${formatCents(abPreisKatalog(defaults.cylinderCatalog())!)}`);
    expect(kauf).toContain('Alle Preise inkl.');
    expect(kauf).toContain('Aufbohr- und Ziehschutz ist wählbar');
    // Kein BKS PZ 88 auf der Sicherheitstechnik (ohne Sicherungskarte, R4).
    expect(html).not.toContain('/bks-pz-88');
    // Der Abschnitt steht zwischen „Recht und Verantwortung“ und „Passende Seiten“.
    expect(html.indexOf('id="recht-titel"')).toBeLessThan(start);
    expect(start).toBeLessThan(html.indexOf('id="weiter-titel"'));
  });

  it('bringt keine Strukturdaten für die Kaufkarte mit (R8)', async () => {
    const html = renderToStaticMarkup(await Seite());
    const daten = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(' ');
    expect(daten.length).toBeGreaterThan(0);
    expect(daten).not.toContain(GZ_KONFIGURATOR_PFAD);
    expect(daten).not.toContain('"Offer"');
  });

  it('ohne bestellbare Bauform oder ohne sichtbare Kategorie entfällt der Abschnitt', async () => {
    zustand.ohneBauform = true;
    expect(renderToStaticMarkup(await Seite())).not.toContain('id="kaufen"');
    zustand.ohneBauform = false;
    zustand.ohneZylinder = true;
    expect(renderToStaticMarkup(await Seite())).not.toContain('id="kaufen"');
  });

  it('die Flächen wechseln lückenlos, mit und ohne Kaufabschnitt (Dokument 09, Abschnitt 2.2)', async () => {
    const mit = flaechen(renderToStaticMarkup(await Seite()));
    expect(mit.map((f) => f.id)).toEqual(['einordnung-titel', 'bereiche-titel', 'recht-titel', 'kaufen-titel', 'weiter-titel']);
    expect(mit.map((f) => f.muted)).toEqual([false, true, false, true, false]);

    zustand.ohneZylinder = true;
    const ohne = flaechen(renderToStaticMarkup(await Seite()));
    expect(ohne.map((f) => f.id)).toEqual(['einordnung-titel', 'bereiche-titel', 'recht-titel', 'weiter-titel']);
    expect(ohne.map((f) => f.muted)).toEqual([false, true, false, true]);
  });
});
