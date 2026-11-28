// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Warenkorb mit einer Position BKS PZ 88 (Paket B28-PZ88-01): Preis aus der Preisliste statt aus dem
 * Browser, alle Zylinder mit Servicetyp und Maßen, Versandklasse wie Zylinder. Eine Position, die nicht mehr
 * bestellbar ist, sperrt den Weg zur Kasse.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { availableShipping } = await import('@/lib/pricing');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

type Bestellung = Parameters<ReturnType<typeof useCartStore.getState>['addPz88']>[0];

const daten = defaults.bksPz88();
const settings = defaults.settings();
const SPERR: Bestellung = {
  weg: 'sperr',
  gruppen: [
    {
      uid: 'g1',
      name: 'Haus',
      schluessel: 5,
      zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, tuer: 'Haustür', menge: 2 }],
    },
  ],
};

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  useCartStore.getState().clear();
});

function rendern() {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <WarenkorbAnsicht
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={daten}
      />,
    );
  });
}

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const euro = (cents: number) => formatCents(cents).replace(/\s+/g, ' ');

describe('Warenkorb mit BKS PZ 88', () => {
  it('zeigt die Zusammenstellung mit dem Preis aus der Preisliste, nicht aus dem Browser', () => {
    useCartStore.getState().addPz88(SPERR, 1);
    rendern();
    expect(text()).toContain('BKS PZ 88 Sperrschließung');
    expect(text()).toContain('2 Zylinder · eine Schließgruppe · 5 Schlüssel');
    expect(text()).toContain('Haus · Haustür');
    expect(text()).toContain('BKS-Servicetyp 8890');
    expect(text()).toContain('außen 31 mm / innen 31 mm');
    expect(text()).toContain(euro(2 * 2990 + 2 * 1490));
    expect(behaelter.querySelector('a[href="/kasse"]')).not.toBeNull();
  });

  it('Versandklasse wie Zylinder', () => {
    const item = { kind: 'bks-pz88' as const, uid: 'p', bestellung: SPERR, unitPriceCents: 0, qty: 1 as const };
    const zylinder = { kind: 'zylinder-schliessung' as const, uid: 'z', unitPriceCents: 0, qty: 1 as const, draft: { items: [], keyCount: 3, extraIds: [], expandable: false } };
    expect(availableShipping([item], settings.shipping).map((s) => s.id)).toEqual(availableShipping([zylinder], settings.shipping).map((s) => s.id));
  });

  it('sperrt die Kasse, wenn die Zusammenstellung so nicht mehr bestellbar ist', () => {
    useCartStore.getState().addPz88({ weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-gf-einseitig', aussenMm: 31, innenMm: 31, menge: 1, schluessel: 3 }] }, 3490);
    rendern();
    expect(text()).toContain('Diese Zusammenstellung ist so nicht bestellbar');
    expect(text()).toContain('Eine Position ist derzeit nicht bestellbar');
    expect(behaelter.querySelector('a[href="/kasse"]')).toBeNull();
  });
});
