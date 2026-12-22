// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StandardArticle } from '@/lib/types';

/*
 * Höchstmenge im Warenkorb (REQ-30): Beim BKS PZ88 endet das Mengenfeld nicht still, sondern nennt denselben Weg ins
 * Angebot wie die Produktseite. Andere Artikel sind keine Zylinder und bleiben wie bisher. Erfundene Kontaktdaten (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } = await import('@/lib/festartikel');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const settings = defaults.settings();
const PZ88 = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const ANDERER: StandardArticle = { ...PZ88, id: 'test-artikel', slug: 'test-artikel', name: 'Testartikel' };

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

function rendern(artikel: StandardArticle, qty: number) {
  const variante = artikel.varianten![0];
  useCartStore.getState().addStandard({
    productId: artikel.id,
    variantId: variante.id,
    label: 'BKS PZ88, 31/31 mm, Verschiedenschließend',
    shippingClass: artikel.shippingClass,
    qty,
    unitPriceCents: variante.priceCents,
  });
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <WarenkorbAnsicht
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[PZ88, ANDERER]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
        sonderanfrage={{ email: 'werkstatt@example.org', whatsapp: '+49 151 2345 6789' }}
      />,
    );
  });
}

const hinweis = () => behaelter.querySelector('[data-mengen-hinweis]');
function tippen(wert: string) {
  const feld = behaelter.querySelector<HTMLInputElement>('input[aria-label^="Stückzahl"]')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(feld, wert);
    feld.dispatchEvent(new Event('input', { bubbles: true }));
  });
  return feld;
}

describe('Warenkorb: Höchstmenge', () => {
  it('BKS PZ88: 200 getippt ergibt die Höchstmenge und den Weg ins Angebot, darunter verschwindet der Hinweis', () => {
    rendern(PZ88, 2);
    expect(hinweis()).toBeNull();
    const feld = tippen('200');
    expect(feld.value).toBe(String(PZ88.maxQty));
    expect(hinweis()?.textContent).toContain(`Benötigen Sie mehr als ${PZ88.maxQty} Stück? Schreiben Sie uns kurz per E-Mail oder WhatsApp.`);
    const ziele = [...hinweis()!.querySelectorAll('a')].map((a) => decodeURIComponent(a.href));
    expect(ziele).toEqual([expect.stringContaining('phone=4915123456789'), expect.stringContaining('mailto:werkstatt@example.org')]);
    for (const ziel of ziele) expect(ziel).toContain(`${PZ88.maxQty} × BKS PZ88, 31/31 mm, Verschiedenschließend`);
    expect(hinweis()!.closest('[aria-live="polite"]')).not.toBeNull();

    tippen(String(PZ88.maxQty - 1));
    expect(hinweis()).toBeNull();
  });

  it('andere Artikel: kein Hinweis auf Zylinder', () => {
    rendern(ANDERER, ANDERER.maxQty);
    expect(hinweis()).toBeNull();
  });
});
