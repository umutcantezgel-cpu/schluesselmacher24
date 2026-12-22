// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useCartStore } from '@/lib/store/cart';

/*
 * Warenkorbseite: „Position entfernen“ groß und klar (REQ-47), danach Fokus und Ansage; DHL am Kassenknopf (REQ-49).
 * Die Versandarten stehen hier ohne DHL in der Beschreibung, wie in einer Datenbank mit altem Text:
 * Der Satz am Kassenknopf hängt nicht daran. Erfundene Artikel (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const versandarten = defaults.settings().shipping.map((option) => ({ ...option, description: 'Alter Text aus der Datenbank.' }));

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  useCartStore.getState().clear();
});

function artikel(name: string) {
  useCartStore.getState().addStandard({ productId: name, label: name, shippingClass: 'zubehoer', qty: 1, unitPriceCents: 899 });
}

function rendern() {
  act(() => {
    wurzel.render(
      <WarenkorbAnsicht
        shipping={versandarten}
        codeLines={[]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
      />,
    );
  });
}

const knoepfe = () => [...behaelter.querySelectorAll('button')].filter((b) => b.textContent?.startsWith('Position entfernen'));
const knopf = (name: string) => knoepfe().find((b) => b.textContent === `Position entfernen: ${name}`)!;
const ansage = () => behaelter.querySelector('[role="status"].sr-only')?.textContent;

describe('Warenkorb: Position entfernen (REQ-47)', () => {
  it('zeigt an jeder Art von Position denselben großen Knopf mit dem Namen der Position', () => {
    artikel('Artikel A');
    useCartStore.getState().addCodeKey({ codeLineId: 'fehlt', code: 'T1', qty: 1, unitPriceCents: 1250 });
    useCartStore.getState().addCylinderOrder(
      { items: [{ uid: 'z-1', form: 'doppelzylinder', measureAMm: 30, measureBMm: 30, qty: 2 }], keyCount: 3, extraIds: [], expandable: false },
      4900,
    );
    useCartStore.getState().addPz88(
      { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, menge: 1, schluessel: 3 }] },
      2990,
    );
    rendern();
    expect(knoepfe()).toHaveLength(4);
    expect(new Set(knoepfe().map((b) => b.className)).size).toBe(1);
    expect(knoepfe()[0].className).toContain('min-h-12');
    for (const b of knoepfe()) {
      expect(b.querySelector('svg'), b.textContent ?? '').not.toBeNull();
      expect(b.querySelector('.sr-only')?.textContent).toMatch(/^: \S/);
    }
  });

  it('setzt den Fokus auf die nächste Position und sagt an, was entfernt ist', () => {
    ['Artikel A', 'Artikel B', 'Artikel C'].forEach(artikel);
    rendern();
    expect(ansage()).toBe('');

    act(() => knopf('Artikel B').click());
    expect(useCartStore.getState().items).toHaveLength(2);
    expect(document.activeElement?.tagName).toBe('H3');
    expect(document.activeElement?.textContent).toBe('Artikel C');
    expect(ansage()).toBe('Artikel B entfernt. Noch 2 Positionen im Warenkorb.');

    // Die letzte in der Liste: zurück zur vorigen.
    act(() => knopf('Artikel C').click());
    expect(document.activeElement?.textContent).toBe('Artikel A');
    expect(ansage()).toBe('Artikel C entfernt. Noch eine Position im Warenkorb.');
  });

  it('führt nach der letzten Position zu „Ihr Warenkorb ist leer“; die Ansage bleibt stehen', () => {
    artikel('Artikel A');
    rendern();
    act(() => knopf('Artikel A').click());
    expect(document.activeElement?.textContent).toBe('Ihr Warenkorb ist leer');
    expect(ansage()).toBe('Artikel A entfernt. Ihr Warenkorb ist leer.');
  });
});

describe('Warenkorb: Versandpartner DHL (REQ-49)', () => {
  it('steht bei einer Lieferung am Kassenknopf, bei Abholung nicht; kein Logo', () => {
    artikel('Artikel A');
    rendern();
    expect(behaelter.textContent).toContain('Wir versenden Ihre Bestellung mit DHL.');
    expect(behaelter.innerHTML).not.toMatch(/<img[^>]*dhl/i);

    act(() => useCartStore.getState().setShipping('abholung'));
    expect(behaelter.textContent).not.toContain('DHL');
  });
});
