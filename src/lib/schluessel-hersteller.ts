/*
 * Hersteller für die Eingabe im Codeweg (REQ-14, REQ-15): Namen von Schließzylindern, Schlössern und Schlüsseln, damit
 * Kundinnen und Kunden ihren Hersteller finden statt ihn zu tippen. Reine Namensnennung: Die Liste sagt nicht zu, dass
 * ein Schlüssel lieferbar ist, und nennt keinen Partnerstatus. Hersteller mit Logo und Text stehen in
 * `content/hersteller.json`.
 */

import { slugify } from '@/lib/slug';

/** Alphabetisch nach deutscher Sortierung; ein Test prüft die Reihenfolge. */
export const SCHLUESSEL_HERSTELLER: readonly string[] = [
  'ABUS',
  'ASSA ABLOY',
  'BKS',
  'BURG-WÄCHTER',
  'CES',
  'DOM',
  'Eurolocks',
  'EVVA',
  'Gera',
  'Huwil',
  'ISEO',
  'KESO',
  'Ronis',
  'WILKA',
  'Winkhaus',
];

/** Letzter Eintrag der Auswahl, unabhängig von der Eingabe immer sichtbar. */
export const ANDERER_HERSTELLER = 'Anderer Hersteller oder unbekannt';

/** Satz unter dem Feld „Hersteller“. */
export const HERSTELLER_HINWEIS =
  'Steht Ihr Hersteller nicht dabei? Wählen Sie „Anderer Hersteller oder unbekannt“, wir prüfen Ihren Code trotzdem.';

/** Beschriftung und Hinweis des freiwilligen Feldes neben dem Hersteller. */
export const SYSTEM_FELD = 'System (freiwillig)';
export const SYSTEM_HINWEIS = 'Wenn Sie es kennen, zum Beispiel BKS PZ\u00a088 oder WILKA\u00a03600.';

/** Hersteller der Liste, mit dem der Text beginnt („BKS PZ 88“ → „BKS“), sonst `undefined`. */
export function herstellerAusText(text: string): string | undefined {
  const adresse = `${slugify(text)}-`;
  return SCHLUESSEL_HERSTELLER.find((name) => adresse.startsWith(`${slugify(name)}-`));
}
