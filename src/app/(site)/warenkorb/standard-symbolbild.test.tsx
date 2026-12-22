// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Warenkorb-Position eines Festartikels ohne Foto (A-130): Der Warenkorb ist ein Kaufweg. Darum steht dort das
 * Produkt-Symbolbild aus dem Bildregister mit der Zeile „Symbolbild“ darunter, damit niemand ein generiertes
 * Bild für ein Foto der gelieferten Ware hält (R7). Erfundene Testdaten (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { bildAusRegister } = await import('@/bilder/register');
const { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } = await import('@/lib/festartikel');
const { useCartStore } = await import('@/lib/store/cart');
const { warenkorbSymbolbilder } = await import('./symbolbilder');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const settings = defaults.settings();
const PZ88 = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;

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

describe('Warenkorb: Bild der Position eines Festartikels', () => {
  it('ohne Foto: Symbolbild K22 aus dem Register mit der Zeile „Symbolbild“ darunter', () => {
    const k22 = bildAusRegister('K22');
    expect(k22?.symbolbild, 'K22 liegt im Bildregister als Symbolbild').toBe(true);
    const variante = PZ88.varianten![0];

    useCartStore.getState().addStandard({
      productId: PZ88.id,
      variantId: variante.id,
      label: PZ88.name,
      shippingClass: PZ88.shippingClass,
      qty: 1,
      unitPriceCents: variante.priceCents,
    });
    act(() => {
      wurzel = createRoot(behaelter);
      wurzel.render(
        <WarenkorbAnsicht
          shipping={settings.shipping}
          codeLines={[]}
          standardArticles={[PZ88]}
          registerbilder={warenkorbSymbolbilder([PZ88])}
          catalog={defaults.cylinderCatalog()}
          pz88={defaults.bksPz88()}
        />,
      );
    });

    const bild = [...behaelter.querySelectorAll('img')].find((img) => img.getAttribute('alt') === k22?.alt);
    expect(bild, 'Bild K22 in der Position').toBeDefined();
    expect(bild?.closest('figure')?.querySelector('figcaption')?.textContent).toBe('Symbolbild');
  });
});
