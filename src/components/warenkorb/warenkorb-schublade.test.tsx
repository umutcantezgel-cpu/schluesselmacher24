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

  // A-111, Folgepaket: Die Falle greift auch, wenn der Fokus auf dem Panel selbst oder auf der Seite (BODY) liegt.
  it('Fokusfalle: Tab und Umschalt+Tab bleiben im Panel, auch vom Panel selbst und von der Seite aus', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();
    expect(panel.getAttribute('tabindex')).toBe('-1');
    const elemente = Array.from(panel.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled])'));
    const erstes = elemente[0];
    const letztes = elemente[elemente.length - 1];
    const tab = (shiftKey: boolean, ziel: Element) => {
      const ereignis = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
      act(() => {
        ziel.dispatchEvent(ereignis);
      });
      return ereignis;
    };

    act(() => letztes.focus());
    expect(tab(false, letztes).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(erstes);
    expect(tab(true, erstes).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(letztes);

    // Klick auf eine freie Stelle: Der Fokus liegt auf dem Panel; Umschalt+Tab führt zum letzten Element.
    act(() => panel.focus());
    expect(document.activeElement).toBe(panel);
    expect(tab(true, panel).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(letztes);

    // Fokus verloren (BODY): Tab führt zum ersten Element des Panels, nicht auf die Seite dahinter.
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    expect(document.activeElement).toBe(document.body);
    expect(tab(false, document.body).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(erstes);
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
    // Überschrift ohne Schlusspunkt, wie auf der Warenkorbseite und in der Kasse (A-110).
    const titel = Array.from(panel.querySelectorAll('h2')).find((h) => h.textContent?.startsWith('Ihr Warenkorb'));
    expect(titel?.textContent).toBe('Ihr Warenkorb ist leer');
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

/*
 * Kaufzentrale (A-110, Plan E1-08): Titel mit Stückzahl, Bild je Position, „Ändern“ zur Warenkorbseite,
 * „Neu“ für etwa sechs Sekunden und ein Leerzustand mit Shop-Einstiegen. „Entfernen“ gibt es seit REQ-47, eine
 * Mengenwahl fehlt mit Absicht (Staffelpreise).
 */
describe('Warenkorb-Schublade als Kaufzentrale', () => {
  const neuerArtikel: CartItem = {
    kind: 'standard',
    uid: 'st-neu-1',
    productId: 'neuer-artikel',
    label: 'Neuer Artikel',
    shippingClass: 'zubehoer',
    qty: 1,
    unitPriceCents: 500,
  };

  const neueMarken = () => Array.from(dialog().querySelectorAll('li span, li p, li div')).filter((el) => el.textContent === 'Neu');

  it('zählt die Stückzahl im Titel, Singular bei einem Stück', () => {
    useCartStore.setState({ items: [{ ...neuerArtikel, qty: 1 }] });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    expect(dialog().querySelector('h2')?.textContent).toBe('Warenkorb (1 Artikel)');
  });

  it('zählt alle Stücke über die Positionen hinweg', () => {
    useCartStore.setState({ items: testkorb });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    expect(dialog().querySelector('h2')?.textContent).toBe('Warenkorb (4 Artikel)');
  });

  it('führt jede Position mit „Ändern“ zu ihrem Anker auf der Warenkorbseite', () => {
    useCartStore.setState({ items: testkorb });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const aendern = Array.from(dialog().querySelectorAll('a')).filter((a) => a.textContent?.startsWith('Ändern'));
    expect(aendern.map((a) => a.getAttribute('href'))).toEqual(['/warenkorb#ck-test-1', '/warenkorb#st-test-1', '/warenkorb#zs-test-1']);
  });

  it('bietet je Position „Entfernen“ mit 44 px, aber keine Mengenwahl', () => {
    useCartStore.setState({ items: testkorb });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();
    expect(panel.querySelector('input')).toBeNull();
    const knoepfe = Array.from(panel.querySelectorAll('li button'));
    expect(knoepfe.map((b) => b.textContent)).toEqual([
      'Entfernen: Schlüssel nach Code',
      'Entfernen: Testartikel',
      'Entfernen: Gleichschließende Zylinder',
    ]);
    for (const knopf of knoepfe) {
      expect(knopf.className).toContain('min-h-touch');
      expect(knopf.querySelector('svg')).not.toBeNull();
    }
    // Sonst nur „Warenkorb schließen“.
    expect(panel.querySelectorAll('button')).toHaveLength(knoepfe.length + 1);
  });

  it('führt nach dem Entfernen zur nächsten Position, zuletzt zu „Schließen“, und sagt den Rest an (REQ-47)', () => {
    useCartStore.setState({ items: testkorb.slice(0, 2) });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();
    const ansage = () => panel.querySelector('[role="status"]')?.textContent;
    expect(ansage()).toBe('');

    act(() => panel.querySelector<HTMLButtonElement>('li button')?.click());
    expect(useCartStore.getState().items.map((item) => item.uid)).toEqual(['st-test-1']);
    expect(document.activeElement?.textContent).toBe('Ändern: Testartikel');
    expect(ansage()).toBe('Schlüssel nach Code entfernt. Noch eine Position im Warenkorb.');

    act(() => panel.querySelector<HTMLButtonElement>('li button')?.click());
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(document.activeElement?.getAttribute('aria-label')).toBe('Warenkorb schließen');
    expect(ansage()).toBe('Testartikel entfernt. Ihr Warenkorb ist leer.');
    // Die Schublade bleibt offen und zeigt den Leerzustand.
    expect(useWarenkorbSchublade.getState().offen).toBe(true);
    expect(panel.textContent).toContain('Zum Shop');
  });

  it('lässt lange Titel umbrechen und hält den Betrag daneben (A-110, Prüfbefund P6)', () => {
    // Erfundener Name mit einem langen Wort, bei 360 px Breite ohne Umbruch zu breit; Betrag vierstellig.
    const langerTitel = 'Gleichschließendeszylindersystemfuersonderprofilmitlangemnamenszusatzxxxxxxxxxxxxxxxxxxx';
    useCartStore.setState({ items: [{ ...neuerArtikel, label: langerTitel, qty: 1, unitPriceCents: 123456 }] });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const absaetze = Array.from(dialog().querySelectorAll('ul[aria-label="Positionen"] li p'));

    const titel = absaetze.find((p) => p.textContent === langerTitel);
    expect(titel).toBeDefined();
    expect(titel?.className).toContain('min-w-0');
    expect(titel?.className).toContain('break-words');
    expect(titel?.className).toContain('hyphens-auto');

    const betrag = absaetze.find((p) => p.textContent === formatCents(123456));
    expect(betrag).toBeDefined();
    expect(betrag?.className).toContain('shrink-0');
    expect(betrag?.className).toContain('tabular-nums');
    expect(text(formatCents(123456))).toBe('1.234,56 €');
  });

  it('zeigt vor jeder Position ein Bild von 56 × 56 px', () => {
    useCartStore.setState({ items: testkorb });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    expect(dialog().querySelectorAll('ul[aria-label="Positionen"] li > .h-14.w-14')).toHaveLength(3);
  });

  it('zeigt „Neu“ nicht für Positionen, die schon beim Laden im Warenkorb lagen', () => {
    useCartStore.setState({ items: testkorb });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    expect(neueMarken()).toHaveLength(0);
  });

  it('zeigt „Neu“ bei einer frisch hinzugefügten Position und lässt es nach sechs Sekunden verschwinden', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      useCartStore.setState({ items: testkorb });
      rendern();
      act(() => useWarenkorbSchublade.getState().oeffnen());

      act(() => useCartStore.setState({ items: [...testkorb, neuerArtikel] }));
      expect(neueMarken()).toHaveLength(1);
      expect(dialog().querySelector('li:last-child')?.textContent).toContain('Neu');

      act(() => {
        vi.advanceTimersByTime(5900);
      });
      expect(neueMarken()).toHaveLength(1);

      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(neueMarken()).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('zeigt im Leerzustand „Zum Shop“ und höchstens drei Shop-Einstiege', () => {
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const panel = dialog();
    const shop = Array.from(panel.querySelectorAll('a')).find((a) => a.textContent === 'Zum Shop');
    expect(shop?.getAttribute('href')).toBe('/shop');
    const einstiege = panel.querySelectorAll('nav[aria-label="Shop-Einstiege"] a');
    expect(einstiege.length).toBeGreaterThan(0);
    expect(einstiege.length).toBeLessThanOrEqual(3);
  });

  it('schließt die Schublade beim Klick auf „Ändern“', () => {
    useCartStore.setState({ items: testkorb });
    rendern();
    act(() => useWarenkorbSchublade.getState().oeffnen());
    const aendern = Array.from(dialog().querySelectorAll('a')).find((a) => a.textContent?.startsWith('Ändern'));
    act(() => aendern?.click());
    expect(useWarenkorbSchublade.getState().offen).toBe(false);
  });
});
