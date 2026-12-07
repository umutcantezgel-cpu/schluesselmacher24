// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCartStore } from '@/lib/store/cart';

/*
 * Ankerstellen der Warenkorbseite (A-110, Plan E1-08): Jede Position trägt die Kennung ihrer Zeile als `id`,
 * damit „Ändern“ aus der Schublade direkt dorthin führt. Ein Standardartikel mit eigenem Foto zeigt es
 * im Baustein der Schublade (56 × 56 px).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const settings = defaults.settings();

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
        pz88={defaults.bksPz88()}
      />,
    );
  });
}

describe('Warenkorbseite: Ankerstellen für „Ändern“ aus der Schublade', () => {
  it('gibt jeder Position die Kennung ihrer Zeile als id', () => {
    useCartStore.getState().addStandard({
      productId: 'test-artikel',
      label: 'Testartikel',
      shippingClass: 'zubehoer',
      qty: 1,
      unitPriceCents: 899,
    });
    useCartStore.getState().addCylinderOrder(
      { items: [{ uid: 'z-1', form: 'doppelzylinder', measureAMm: 30, measureBMm: 30, qty: 2 }], keyCount: 3, extraIds: [], expandable: false },
      4900,
    );
    rendern();
    const uids = useCartStore.getState().items.map((item) => item.uid);
    expect(uids).toHaveLength(2);
    for (const uid of uids) {
      const zeile = behaelter.querySelector(`li[id="${uid}"]`);
      expect(zeile, `Zeile ${uid}`).not.toBeNull();
      expect(zeile?.className).toContain('scroll-mt-28');
    }
  });

  it('zeigt das gespeicherte Produktfoto eines Standardartikels in der Zeile', () => {
    useCartStore.getState().addStandard({
      productId: 'test-artikel',
      label: 'Testartikel',
      shippingClass: 'zubehoer',
      qty: 1,
      unitPriceCents: 899,
      bildUrl: '/medien/testfoto.jpg',
    });
    rendern();
    const bild = behaelter.querySelector('img');
    expect(bild?.getAttribute('width')).toBe('56');
    expect(bild?.getAttribute('src')).toContain(encodeURIComponent('/medien/testfoto.jpg'));
  });
});
