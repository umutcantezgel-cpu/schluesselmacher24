// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Warenkorbseite (A-119): „Passend dazu“ führt zuerst die Wege in den Warenkorb, und im Schaufenster steht vor dem
 * Weg zur Kasse der Hinweis im Wortlaut der Ablehnung (V-10). Daten aus den Vorgaben, Abweichungen erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand = vi.hoisted(() => ({ annehmen: true }));

vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenvorgaengeAnnehmen: () => zustand.annehmen,
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => defaults.settings(),
    getCodeLines: async () => [],
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    getBildstellen: async () => ({}),
  };
});

const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');
const { PZ88_POSITION } = await import('@/lib/bks-pz88/kern');
const { OHNE_ANNAHME_TITEL } = await import('@/components/shop/ohne-annahme-hinweis');
const { CODE_ANFRAGE_PFAD } = await import('@/lib/wege/code-anfrage');
const { default: Seite } = await import('./page');

/** Ziele der Liste „Passend dazu“ in ihrer Reihenfolge. */
function passendDazu(html: string): string[] {
  const start = html.indexOf('Passend dazu');
  expect(start).toBeGreaterThan(-1);
  return [...html.slice(start).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
}

beforeEach(() => {
  zustand.annehmen = true;
});

describe('/warenkorb: „Passend dazu“ (REQ-36)', () => {
  it('nennt die Zylinderwege, danach Schlüssel nach Code; Schließanlagen haben keinen Warenkorb', async () => {
    const ziele = passendDazu(renderToStaticMarkup(await Seite()));
    expect(ziele.slice(0, 4)).toEqual([
      PZ88_POSITION.einzel.konfigurator,
      PZ88_POSITION.sperr.konfigurator,
      '/gleichschliessende-zylinder/konfigurator',
      CODE_ANFRAGE_PFAD,
    ]);
    expect(ziele.filter((ziel) => ziel.startsWith('/schliessanlagen'))).toEqual([]);
  });
});

describe('/warenkorb: Hinweis vor dem Absenden im Schaufenster (A-119, V-10)', () => {
  it('nimmt die Seite nichts an, steht der Hinweis mit dem Wortlaut der Ablehnung über dem Warenkorb', async () => {
    zustand.annehmen = false;
    const html = renderToStaticMarkup(await Seite());
    expect(html).toContain(OHNE_ANNAHME_TITEL);
    expect(html).toContain(OHNE_SPEICHER);
    expect(html.indexOf(OHNE_SPEICHER)).toBeLessThan(html.indexOf('Passend dazu'));
  });

  it('im vollen Betrieb ohne Hinweis', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain(OHNE_ANNAHME_TITEL);
    expect(html).not.toContain(OHNE_SPEICHER);
  });
});
