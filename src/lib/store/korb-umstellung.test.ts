// @vitest-environment happy-dom
import { beforeEach, describe, expect, it } from 'vitest';

import { bestellungProblem, preisAufstellung } from '@/lib/bks-pz88/kern';
import { defaults } from '@/lib/data/defaults';
import type { CartItem } from '@/lib/types';

import { useCartStore } from './cart';
import { korbUmstellen } from './korb-umstellung';

/*
 * Alte Warenkörbe im Browser (E-01): Bis zum 22.12.2026 zählte die Gleichschließung BKS PZ 88 drei Schlüssel für alle
 * Zylinder zusammen. Diese Körbe müssen ohne Zutun der Kundschaft bestellbar bleiben, zum selben Preis.
 */

const daten = defaults.bksPz88();

const pz88 = (menge: number, schluessel: number): CartItem => ({
  kind: 'bks-pz88',
  uid: `pz-${menge}`,
  unitPriceCents: menge * 3490 + Math.max(0, schluessel - 3) * 790,
  qty: 1,
  bestellung: {
    weg: 'sperr',
    gruppen: [{ uid: 'g1', name: 'Haus', schluessel, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, menge }] }],
  },
});

const EINZEL: CartItem = {
  kind: 'bks-pz88',
  uid: 'pz-einzel',
  unitPriceCents: 34_900,
  qty: 1,
  bestellung: { weg: 'einzel', zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, menge: 10, schluessel: 3 }] },
};

const MAGTEC: CartItem = {
  kind: 'abus-magtec',
  uid: 'mt-1',
  unitPriceCents: 9980,
  qty: 1,
  bestellung: { weg: 'sperr', gruppen: [{ uid: 'g1', name: '', schluessel: 6, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 2 }] }] },
};

const CODE: CartItem = { kind: 'code-schluessel', uid: 'ck-1', codeLineId: 'ms-01', code: '1234', qty: 2, unitPriceCents: 1200, photoRefs: [] };

async function laden(version: number, items: CartItem[]) {
  window.localStorage.setItem('sm24-warenkorb', JSON.stringify({ state: { items, shippingOptionId: 'versand-standard' }, version }));
  await useCartStore.persist.rehydrate();
  return useCartStore.getState();
}

const schluessel = (item: CartItem) => (item.kind === 'bks-pz88' && item.bestellung.weg === 'sperr' ? item.bestellung.gruppen.map((g) => g.schluessel) : null);

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.setState({ items: [], shippingOptionId: undefined });
});

describe('Warenkorb der Fassung 1', () => {
  it('bekommt drei Schlüssel je Zylinder, bleibt bestellbar und kostet gleich viel', async () => {
    const alt = [pz88(1, 3), pz88(10, 3), pz88(2, 5), pz88(20, 50)];
    const { items } = await laden(1, alt);
    expect(items.map(schluessel)).toEqual([[3], [30], [8], [107]]);
    items.forEach((item, i) => {
      if (item.kind !== 'bks-pz88') throw new Error('Position erwartet');
      expect(bestellungProblem(daten, item.bestellung)).toBeNull();
      expect(preisAufstellung(daten, item.bestellung).summeCents).toBe(alt[i].unitPriceCents);
    });
  });

  it('lässt alle anderen Positionen und die Versandart stehen', async () => {
    const stand = await laden(1, [EINZEL, MAGTEC, CODE]);
    expect(stand.items).toEqual([EINZEL, MAGTEC, CODE]);
    expect(stand.shippingOptionId).toBe('versand-standard');
  });

  it('stellt nur einmal um: Der gespeicherte Korb trägt danach Fassung 2', async () => {
    await laden(1, [pz88(10, 3)]);
    expect(JSON.parse(window.localStorage.getItem('sm24-warenkorb')!)).toMatchObject({ version: 2 });
    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items.map(schluessel)).toEqual([[30]]);
  });
});

describe('korbUmstellen', () => {
  it('ändert weder die heutige Fassung noch einen Stand ohne Positionen', () => {
    const heute = { items: [pz88(10, 30)] };
    expect(korbUmstellen(heute, 2)).toBe(heute);
    expect(korbUmstellen(null, 1)).toBeNull();
    expect(korbUmstellen({ shippingOptionId: 'x' }, 1)).toEqual({ shippingOptionId: 'x' });
  });
});
