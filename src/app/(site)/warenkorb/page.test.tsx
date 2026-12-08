// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { CylinderCatalog } from '@/lib/types';

/*
 * Warenkorbseite (A-119): „Passend dazu“ führt den Schließplan, wenn er eine Kaufkarte ergibt (L-05), und im
 * Schaufenster steht vor dem Weg zur Kasse der Hinweis im Wortlaut der Ablehnung (V-10). Daten aus den Vorgaben,
 * Abweichungen erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand = vi.hoisted(() => ({ annehmen: true, katalog: null as CylinderCatalog | null }));

vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenvorgaengeAnnehmen: () => zustand.annehmen,
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => defaults.settings(),
    getCodeLines: async () => [],
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? zustand.katalog : []),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    getBildstellen: async () => ({}),
  };
});

const { defaults } = await import('@/lib/data/defaults');
const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');
const { SCHLIESSPLAN_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
const { OHNE_ANNAHME_TITEL } = await import('@/components/shop/ohne-annahme-hinweis');
const { default: Seite } = await import('./page');

/** Ziele der Liste „Passend dazu“ in ihrer Reihenfolge. */
function passendDazu(html: string): string[] {
  const start = html.indexOf('Passend dazu');
  expect(start).toBeGreaterThan(-1);
  return [...html.slice(start).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
}

beforeEach(() => {
  zustand.annehmen = true;
  zustand.katalog = defaults.cylinderCatalog();
});

describe('/warenkorb: Schließplan als weiterer Weg (A-119, L-05)', () => {
  it('steht direkt nach dem Zylinder-Konfigurator, wenn er eine Kaufkarte ergibt', async () => {
    const ziele = passendDazu(renderToStaticMarkup(await Seite()));
    const gz = ziele.indexOf('/gleichschliessende-zylinder/konfigurator');
    expect(gz).toBeGreaterThan(-1);
    expect(ziele[gz + 1]).toBe(SCHLIESSPLAN_PFAD);
    expect(renderToStaticMarkup(await Seite())).toContain('Schließplan selbst anlegen');
  });

  it('entfällt, wenn der Katalog Hersteller führt (dann macht der Planer ein Angebot)', async () => {
    zustand.katalog = {
      ...defaults.cylinderCatalog(),
      manufacturers: [{ id: 'h-test', name: 'Testhersteller', active: true, description: '', surchargeCentsPerCylinder: 500, forms: [], components: [] }],
    };
    expect(passendDazu(renderToStaticMarkup(await Seite()))).not.toContain(SCHLIESSPLAN_PFAD);
  });

  it('entfällt ohne bestellbare Bauform', async () => {
    const katalog = defaults.cylinderCatalog();
    zustand.katalog = { ...katalog, forms: katalog.forms.map((f) => ({ ...f, priceUnconfirmed: true })) };
    expect(passendDazu(renderToStaticMarkup(await Seite()))).not.toContain(SCHLIESSPLAN_PFAD);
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
