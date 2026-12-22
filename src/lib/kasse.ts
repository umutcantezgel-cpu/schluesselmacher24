import type { AreaKey, CartItem } from '@/lib/types';

/* Regeln der Kasse, gemeinsam für Formular (Browser) und Server. */

/** Lieferung nur innerhalb Deutschlands (Versandpreise und 19 % USt. gelten nur hier). */
export const LIEFERLAND = 'Deutschland';

/**
 * Bestellung nach Maß: gleichschließende Zylinder, BKS PZ 88 nach Maß und ABUS Magtec.1500. Nur dafür gibt es die
 * Bitte, die Maße nach der Bestellung noch einmal zu prüfen (REQ-34); nicht für Schlüssel nach Code und nicht für
 * Lagerware nach Größe.
 */
export function istMassbestellung(item: Pick<CartItem, 'kind'>): boolean {
  return item.kind === 'zylinder-schliessung' || item.kind === 'bks-pz88' || item.kind === 'abus-magtec';
}

/**
 * Anfertigung nach Kundenangaben — Schlüssel nach Code und Zylinder nach Maß. Für sie besteht kein Widerrufsrecht
 * (§ 312g Abs. 2 Nr. 1 BGB); Standardartikel sind vorgefertigt.
 */
export function istSonderanfertigung(item: Pick<CartItem, 'kind'>): boolean {
  return item.kind === 'code-schluessel' || istMassbestellung(item);
}

/**
 * Antwort zur Prüfung der Maße: sofort bearbeiten (Häkchen gesetzt) oder Prüfzeit abwarten (Vorgabe). Die Prüfzeit von
 * 48 Stunden stammt aus dem Meeting vom 21.12.2026: Entwurf zur Prüfung (R10), noch nicht freigegeben (G9).
 */
export const MASSE_PRUEFUNG = ['sofort', 'abwarten'] as const;
export type MassePruefung = (typeof MASSE_PRUEFUNG)[number];

/** Gespeicherte Antwort zur Prüfung der Maße (`payload.massePruefung`); `undefined`, wenn der Vorgang keine trägt. */
export function massePruefungVon(payload: Record<string, unknown>): MassePruefung | undefined {
  const entscheidung = (payload.massePruefung as { entscheidung?: unknown } | null | undefined)?.entscheidung;
  return MASSE_PRUEFUNG.find((antwort) => antwort === entscheidung);
}

/** Zeile „Maße geprüft, sofort bearbeiten“ für PDF und Druckansicht; `null` ohne gespeicherte Antwort. */
export function massePruefungZeile(payload: Record<string, unknown>): { name: string; wert: string } | null {
  const antwort = massePruefungVon(payload);
  if (!antwort) return null;
  return { name: 'Maße geprüft, sofort bearbeiten', wert: antwort === 'sofort' ? 'ja' : 'nein, 48 Stunden Prüfzeit' };
}

/**
 * Bereich einer Bestellung im Admin und in der Mail an das Team: Zylinder vor Codeschlüsseln, und eine reine
 * Bestellung von Shop-Artikeln (Türgarnituren, Panikschlösser, Beschläge) steht unter „Tür- und Schließtechnik“,
 * nicht unter „Schlüssel nach Code“ (FA-QA-01, offene Frage zu P-14).
 */
export function bestellBereich(items: ReadonlyArray<Pick<CartItem, 'kind'>>): AreaKey {
  if (items.some(istMassbestellung)) return 'gleichschliessende-zylinder';
  if (items.some((i) => i.kind === 'code-schluessel')) return 'schluessel-nach-code';
  return 'tuer-und-schliesstechnik';
}
