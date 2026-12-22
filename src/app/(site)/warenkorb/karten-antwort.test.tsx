// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import type { CartItem, CodeLine } from '@/lib/types';

/*
 * Antwort zur Sicherungskarte an der Codeposition (REQ-18, R13). Ein Korb aus der Zeit vor dem eigenen Feld bleibt
 * lesbar, sagt aber, was zu tun ist, und sperrt den Weg zur Kasse. Erfundene Testdaten (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const LINIE = {
  ...(codeLinesJson as CodeLine[]).find((l) => l.photoUpload === 'optional')!,
  example: false,
  active: true,
  availability: 'lieferbar',
} as CodeLine;

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.body.appendChild(document.createElement('div'));
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  useCartStore.getState().clear();
});

function zeige(teil: Partial<Extract<CartItem, { kind: 'code-schluessel' }>>): string {
  const position = { kind: 'code-schluessel' as const, uid: 'ck-1', codeLineId: LINIE.id, code: LINIE.codeExample, qty: 1, unitPriceCents: LINIE.priceCents, photoRefs: [] };
  useCartStore.setState({ items: [{ ...position, ...teil }] });
  act(() =>
    wurzel.render(
      <WarenkorbAnsicht
        shipping={defaults.settings().shipping}
        codeLines={[LINIE]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
      />,
    ),
  );
  return (behaelter.textContent ?? '').replace(/\s+/g, ' ');
}

const zurKasse = () => behaelter.querySelector('a[href="/kasse"]');

describe('Warenkorb: Antwort zur Sicherungskarte', () => {
  it('zeigt die Antwort in Worten und lässt den Weg zur Kasse frei', () => {
    const text = zeige({ sicherungskarte: 'unklar' });
    expect(text).toContain('Sicherungskarte:unklar, bitte prüfen');
    expect(text).not.toContain('früheren Fassung');
    expect(zurKasse()).not.toBeNull();
  });

  it('ein alter Korb zeigt seine Notiz, die Meldung dazu und keinen Weg zur Kasse', () => {
    const text = zeige({ note: 'Sicherungskarte: vorhanden, Foto liegt bei' });
    expect(text).toContain('Sicherungskarte: vorhanden, Foto liegt bei');
    expect(text).toContain('Ihre Angabe zur Sicherungskarte stammt aus einer früheren Fassung dieser Seite');
    expect(text).toContain('Bitte entfernen Sie zuerst die Position');
    expect(zurKasse()).toBeNull();
    // Der Schlüssel ist bestellbar: oben derselbe Weg wie an der Position, kein Umweg über das Kontaktformular.
    expect(text).toContain('Bitte entfernen Sie den Schlüssel und legen Sie ihn noch einmal in den Warenkorb.');
    expect(text).not.toContain('Kontaktformular');
  });

  it('ist zugleich ein Artikel nicht bestellbar, bleibt der Weg über das Kontaktformular', () => {
    zeige({ note: 'Sicherungskarte: keine' });
    act(() => useCartStore.getState().addStandard({ productId: 'weg', label: 'Testartikel', shippingClass: 'zylinder', qty: 1, unitPriceCents: 100 }));
    expect(behaelter.querySelector('a[href="/service-und-termin/kontakt"]')).not.toBeNull();
  });
});
