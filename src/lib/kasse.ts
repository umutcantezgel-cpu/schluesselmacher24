import type { AreaKey, CartItem } from '@/lib/types';

/* Regeln der Kasse, gemeinsam für Formular (Browser) und Server. */

/** Lieferung nur innerhalb Deutschlands (Versandpreise und 19 % USt. gelten nur hier). */
export const LIEFERLAND = 'Deutschland';

/**
 * Anfertigung nach Kundenangaben — Schlüssel nach Code, gleichschließende
 * Zylinder, BKS PZ 88 (Einzel- und Sperrschließung) und ABUS Magtec.1500. Für sie
 * besteht kein Widerrufsrecht (§ 312g Abs. 2 Nr. 1 BGB); Standardartikel sind vorgefertigt.
 */
export function istSonderanfertigung(item: Pick<CartItem, 'kind'>): boolean {
  return (
    item.kind === 'code-schluessel'
    || item.kind === 'zylinder-schliessung'
    || item.kind === 'bks-pz88'
    || item.kind === 'abus-magtec'
  );
}

/**
 * Bereich einer Bestellung im Admin und in der Mail an das Team: Zylinder vor Codeschlüsseln, und eine reine
 * Bestellung von Shop-Artikeln (Türgarnituren, Panikschlösser, Beschläge) steht unter „Tür- und Schließtechnik“,
 * nicht unter „Schlüssel nach Code“ (FA-QA-01, offene Frage zu P-14).
 */
export function bestellBereich(items: ReadonlyArray<Pick<CartItem, 'kind'>>): AreaKey {
  if (items.some((i) => i.kind === 'zylinder-schliessung' || i.kind === 'bks-pz88' || i.kind === 'abus-magtec')) {
    return 'gleichschliessende-zylinder';
  }
  if (items.some((i) => i.kind === 'code-schluessel')) return 'schluessel-nach-code';
  return 'tuer-und-schliesstechnik';
}
