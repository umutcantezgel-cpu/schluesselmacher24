/*
 * Versandpartner für Shop-Bestellungen (REQ-49, Meeting-Paket vom 21.12.2026): DHL, nur als Wort, ohne
 * Logo. Der Satz verspricht weder Laufzeit noch ein Label; Preise und Versandarten stehen in den Einstellungen.
 * Einsendungen des Kunden sind ein anderer Weg (`varianten.ts`).
 *
 * Reine Daten und Funktionen, nur relative Importe (Browser und Server).
 */

import type { ShippingOption } from '../types';

/** Kennung der Versandart „Abholung im Fachbetrieb“ in den Einstellungen. */
export const ABHOLUNG = 'abholung';

/** Der Satz selbst, für Stellen, die immer eine Lieferung anbieten und die Versandarten nicht kennen. */
export const VERSANDPARTNER_SATZ = 'Wir versenden Ihre Bestellung mit DHL.';

/** Ist unter den Versandarten eine Lieferung (nicht nur Abholung)? */
export function mitLieferung(versandarten: readonly Pick<ShippingOption, 'id'>[]): boolean {
  return versandarten.some((option) => option.id !== ABHOLUNG);
}

/** Der Satz zum Versandpartner, sobald eine der Versandarten eine Lieferung ist; bei reiner Abholung `null`. */
export function versandpartnerSatz(versandarten: readonly Pick<ShippingOption, 'id'>[]): string | null {
  return mitLieferung(versandarten) ? VERSANDPARTNER_SATZ : null;
}
