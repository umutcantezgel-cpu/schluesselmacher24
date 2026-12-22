import type { CartItem } from '@/lib/types';

/* ==========================================================================
   Warenkörbe früherer Fassungen auf den heutigen Stand heben. Der Warenkorb liegt im Browser der Kundschaft; der Store
   ruft diese Funktion beim ersten Laden einer älteren Fassung einmal auf. Rein, ohne React.
   ========================================================================== */

/** Enthaltene Schlüssel einer BKS-Gleichschließung in Körben der Fassung 1, damals für alle Zylinder zusammen. */
const PZ88_ENTHALTEN_FASSUNG_1 = 3;

/**
 * Fassung 1 → 2 (E-01, 22.12.2026): In der Gleichschließung BKS PZ 88 sind seither drei Schlüssel je Zylinder enthalten
 * statt drei für alle zusammen. Gespeichert ist die Gesamtzahl. Sie wächst um die neu enthaltenen Schlüssel; die Zahl
 * der zusätzlichen und damit der Preis bleiben, wie die Kundschaft sie gewählt hat.
 */
function mitSchluesselnJeZylinder(item: CartItem): CartItem {
  if (item.kind !== 'bks-pz88' || item.bestellung.weg !== 'sperr') return item;
  return {
    ...item,
    bestellung: {
      ...item.bestellung,
      gruppen: item.bestellung.gruppen.map((gruppe) => {
        const zylinder = gruppe.zylinder.reduce((summe, z) => summe + z.menge, 0);
        return { ...gruppe, schluessel: gruppe.schluessel + PZ88_ENTHALTEN_FASSUNG_1 * Math.max(0, zylinder - 1) };
      }),
    },
  };
}

/** Gespeicherter Stand einer älteren Fassung in der heutigen Form. */
export function korbUmstellen<T>(stand: T, fassung: number): T {
  const items = (stand as { items?: CartItem[] } | null)?.items;
  if (fassung >= 2 || !Array.isArray(items)) return stand;
  return { ...stand, items: items.map(mitSchluesselnJeZylinder) };
}
