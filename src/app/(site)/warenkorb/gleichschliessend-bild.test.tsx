// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { CylinderOrderDraft } from '@/lib/types';

/*
 * Warenkorb-Position „Gleichschließende Zylinder“ ohne Echtfoto (Fusionslauf F5, Dokument 10, F-10-2):
 * Der Warenkorb ist ein Kaufweg. Darum steht dort das Symbolbild K07 aus dem Bildregister mit der Zeile
 * „Symbolbild“ darunter, damit niemand ein generiertes Bild für ein Foto des gelieferten Satzes hält.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { bildAusRegister } = await import('@/bilder/register');
const { useCartStore } = await import('@/lib/store/cart');
const { warenkorbSymbolbilder } = await import('./symbolbilder');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const settings = defaults.settings();
const ENTWURF: CylinderOrderDraft = {
  items: [{ uid: 'z-1', form: 'doppelzylinder', measureAMm: 30, measureBMm: 30, qty: 2 }],
  keyCount: 3,
  extraIds: [],
  expandable: false,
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

describe('Warenkorb: Bild der Position „Gleichschließende Zylinder“', () => {
  it('ohne Echtfoto: Symbolbild K07 aus dem Register mit der Zeile „Symbolbild“ darunter', () => {
    const k07 = bildAusRegister('K07');
    expect(k07, 'K07 liegt im Bildregister').toBeDefined();

    useCartStore.getState().addCylinderOrder(ENTWURF, 4900);
    act(() => {
      wurzel = createRoot(behaelter);
      wurzel.render(
        <WarenkorbAnsicht
          shipping={settings.shipping}
          codeLines={[]}
          standardArticles={[]}
          registerbilder={warenkorbSymbolbilder([])}
          catalog={defaults.cylinderCatalog()}
          pz88={defaults.bksPz88()}
        />,
      );
    });

    const bild = [...behaelter.querySelectorAll('img')].find((img) => img.getAttribute('alt') === k07?.alt);
    expect(bild, 'Bild K07 in der Position').toBeDefined();
    const figur = bild?.closest('figure');
    expect(figur?.querySelector('figcaption')?.textContent).toBe('Symbolbild');
  });
});
