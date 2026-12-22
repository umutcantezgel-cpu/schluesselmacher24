import { angabe, firmaVeroeffentlichbar, sitzZeilen } from './rechtliches/firma';
import type { CompanyProfile } from './types';

/**
 * Adresse der Kartensuche zum Firmensitz (REQ-45), `undefined` bei Platzhalterdaten oder ohne Straße und Ort.
 * Nur als Ziel eines Links verwenden, nie eingebettet: So entsteht vor dem Klick keine Verbindung zu Google.
 */
export function kartenLink(company: CompanyProfile): string | undefined {
  if (!firmaVeroeffentlichbar(company) || !angabe(company.street) || !angabe(company.city)) return undefined;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(sitzZeilen(company).join(', '))}`;
}
