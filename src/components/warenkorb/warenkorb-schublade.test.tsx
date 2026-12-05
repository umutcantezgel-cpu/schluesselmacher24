// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { formatCents } from '@/lib/format';
import { cartTotals } from '@/lib/pricing';
import { useCartStore } from '@/lib/store/cart';
import { useWarenkorbSchublade } from '@/lib/store/schublade';
import type { CartItem } from '@/lib/types';

import { WarenkorbSchublade } from './warenkorb-schublade';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const nav = vi.hoisted(() => ({ pfad: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => nav.pfad,
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

/** Erfundener Testkorb (G4): zwei Schlüssel nach Code, ein Standardartikel, eine Zylinder-Schließung. */
const testkorb: CartItem[] = [
  {
    kind: 'code-schluessel',
    uid: 'ck-test-1',
    codeLineId: 'test-linie',
    code: 'T123',
    qty: 2,
    unitPriceCents: 1250,
    photoRefs: [],
  },
  {
    kind: 'standard',
    uid: 'st-test-1',
    productId: 'test-artikel',
    label: 'Testartikel',
    shippingClass: 'zubehoer',
    qty: 1,
    unitPriceCents: 899,
  },
  {
    kind: 'zylinder-schliessung',
    uid: 'zs-test-1',
    draft: {} as never,
    unitPriceCents: 4590,
    qty: 1,
  },
];

/** Geschützte Leerzeichen des Euro-Formats durch normale ersetzen, damit der Vergleich lesbar bleibt. */
function text(wert: string): string {
  return wert.replace(/ /g, ' ');
}

let behaelter: HTMLDivElement;
let wurzel: Root;

function rendern() {
  act(() => {
    wurzel.render(<WarenkorbSchublade />);
  });
}

function dialog(): HTMLElement {
  const gefunden = document.querySelector<HTMLElement>('[role="dialog"]');
  if (!gefunden) throw new Error('Kein Dialog gefunden');
  return gefunden;
}

beforeEach(() => {
  localStorage.clear();
  nav.pfad = '/';
  useCartStore.setState({ items: [], shippingOptionId: undefined });
  useWarenkorbSchublade.setState({ offen: false });
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  document.body.style.overflow = '';
});

describe('WarenkorbSchublade', () => {
  it('zeigt im geschlossenen Zustand nichts an', () => {
    rendern();
    const panel = dialog();
    expect(panel.getAttribute('aria-hidden')).toBe('true');
    expect(panel.hasAttribute('inert')).toBe(true);
    expect(panel.className).toContain('translate-x-full');
    expect(document.querySelector('.bg-surface-ink\\/70')).toBeNull();
  });

  it('öffnet einen Dialog mit dem Namen „Warenkorb“', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();
    expect(panel.getAttribute('aria-modal')).toBe('true');
    expect(panel.getAttribute('aria-label')).toBe('Warenkorb');
    expect(panel.getAttribute('aria-hidden')).toBeNull();
    expect(panel.hasAttribute('inert')).toBe(false);
    expect(panel.querySelector('h2')?.textContent).toBe('Warenkorb');
  });

  it('schließt mit Escape', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    act(() => {
      document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    });
    expect(useWarenkorbSchublade.getState().offen).toBe(false);
    expect(dialog().getAttribute('aria-hidden')).toBe('true');
  });

  it('schließt über den Schließen-Knopf', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const knopf = dialog().querySelector<HTMLButtonElement>('button[aria-label="Warenkorb schließen"]');
    act(() => knopf?.click());
    expect(useWarenkorbSchublade.getState().offen).toBe(false);
  });

  it('zeigt im Leerzustand den Hinweis und den Link zum Shop', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();
    expect(panel.textContent).toContain('Ihr Warenkorb ist leer.');
    const shop = Array.from(panel.querySelectorAll('a')).find((a) => a.textContent === 'Zum Shop');
    expect(shop?.getAttribute('href')).toBe('/shop');
    expect(panel.textContent).not.toContain('Zur Kasse');
  });

  it('nennt dieselben Beträge wie die Warenkorbseite für denselben Korb', () => {
    useCartStore.setState({ items: testkorb, shippingOptionId: undefined });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();

    // Die Warenkorbseite bildet Zeilenbetrag und Zwischensumme aus Stückpreis mal Menge (cartTotals, ohne Versand).
    const seite = cartTotals({ items: testkorb, updatedAt: '' }, []).itemsCents;
    expect(seite).toBe(2 * 1250 + 899 + 4590);

    const zeilen = Array.from(panel.querySelectorAll('ul[aria-label="Positionen"] li')).map((li) => text(li.textContent ?? ''));
    expect(zeilen[0]).toContain(text(formatCents(2 * 1250)));
    expect(zeilen[1]).toContain(text(formatCents(899)));
    expect(zeilen[2]).toContain(text(formatCents(4590)));

    const summe = Array.from(panel.querySelectorAll('p')).find((p) => p.textContent === formatCents(seite));
    expect(summe).toBeDefined();
    expect(text(formatCents(seite))).toBe('79,89 €');
  });

  it('führt zu /warenkorb und /kasse', () => {
    useCartStore.setState({ items: testkorb, shippingOptionId: undefined });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const links = Array.from(dialog().querySelectorAll('a'));
    expect(links.find((a) => a.textContent === 'Zum Warenkorb')?.getAttribute('href')).toBe('/warenkorb');
    expect(links.find((a) => a.textContent === 'Zur Kasse')?.getAttribute('href')).toBe('/kasse');
  });

  it('sperrt das Scrollen der Seite, solange sie offen ist', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    expect(document.body.style.overflow).toBe('hidden');
    act(() => useWarenkorbSchublade.getState().schliessen());
    expect(document.body.style.overflow).toBe('');
  });
});
