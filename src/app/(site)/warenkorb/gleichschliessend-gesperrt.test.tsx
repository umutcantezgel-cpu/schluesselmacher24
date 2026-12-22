// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { CylinderOrderDraft } from '@/lib/types';

/*
 * Warenkorb mit einer Position aus dem allgemeinen Konfigurator (REQ-23): Ein älterer Korb kann 27 mm mit
 * Gefahrenfunktion oder mit der Angabe ABUS (REQ-24) tragen. Der Warenkorb prüft mit derselben Regel wie die Kasse und sagt es vor dem Ausfüllen.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { ABUS_OHNE_KURZMASS, KURZMASS_OHNE_GEFAHRENFUNKTION } = await import('@/lib/cylinder-rules');
const { defaults } = await import('@/lib/data/defaults');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const settings = defaults.settings();
const entwurf = (measureAMm: number, functionId: string): CylinderOrderDraft => ({
  items: [{ uid: 'z-1', form: 'doppelzylinder', measureAMm, measureBMm: 30, functionId, qty: 1 }],
  keyCount: 3,
  extraIds: [],
  expandable: false,
});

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

function rendern(draft: CylinderOrderDraft) {
  useCartStore.getState().addCylinderOrder(draft, 5100);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <WarenkorbAnsicht
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
      />,
    );
  });
}

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const zurKasse = () => behaelter.querySelector('a[href="/kasse"]');

describe('Warenkorb: „Gleichschließende Zylinder“ mit 27 mm', () => {
  it('mit Gefahrenfunktion: Grund an der Position, Weg in den Konfigurator, Kasse gesperrt', () => {
    rendern(entwurf(27, 'not-gefahr'));
    expect(text()).toContain(`Diese Zusammenstellung ist so nicht bestellbar: ${KURZMASS_OHNE_GEFAHRENFUNKTION}`);
    expect(text()).toContain('Eine Position ist derzeit nicht bestellbar');
    expect(behaelter.querySelector('li a[href="/gleichschliessende-zylinder/konfigurator"]')).not.toBeNull();
    expect(zurKasse()).toBeNull();
  });

  it('mit der Angabe ABUS auch bei Standardfunktion: Grund an der Position, Kasse gesperrt', () => {
    rendern({ ...entwurf(27, 'standard'), herstellerAngabe: 'ABUS' });
    expect(text()).toContain(`Diese Zusammenstellung ist so nicht bestellbar: ${ABUS_OHNE_KURZMASS}`);
    expect(zurKasse()).toBeNull();
    act(() => useCartStore.getState().clear());
    act(() => useCartStore.getState().addCylinderOrder({ ...entwurf(30, 'standard'), herstellerAngabe: 'ABUS' }, 5100));
    expect(text()).not.toContain('nicht bestellbar');
    expect(zurKasse()).not.toBeNull();
  });

  it('mit Standardfunktion oder ab 30 mm bleibt sie bestellbar', () => {
    rendern(entwurf(27, 'standard'));
    expect(text()).not.toContain('nicht bestellbar');
    expect(zurKasse()).not.toBeNull();
    act(() => useCartStore.getState().clear());
    act(() => useCartStore.getState().addCylinderOrder(entwurf(30, 'not-gefahr'), 5100));
    expect(text()).not.toContain('nicht bestellbar');
    expect(zurKasse()).not.toBeNull();
  });
});
