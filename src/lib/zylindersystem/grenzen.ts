/**
 * Grenzen eines Bestellwegs der Zylindersysteme (BKS PZ 88, ABUS Magtec). Keine Preise, sondern Schutz vor
 * Tippfehlern (20 statt 200). Darüber führt der Weg in ein persönliches Angebot per E-Mail oder WhatsApp
 * (Meeting 21.12.2026, REQ-29 und REQ-30).
 */
export const SYSTEM_GRENZEN = {
  /** Einzelschließung: Zylinder je Warenkorbposition (Stückzahlen zusammen). */
  einzelZylinder: 20,
  /** Gleich- oder Sperrschließung: immer genau eine Schließung je Warenkorbposition. */
  gruppen: 1,
  /** Gleich- oder Sperrschließung: Zylinder der Schließung (Stückzahlen zusammen). */
  zylinderJeGruppe: 20,
  /** Gleich- oder Sperrschließung: Vorhängeschlösser der Schließung (Stückzahlen zusammen). */
  schloesserJeGruppe: 20,
  /** Größtes Maß einer Seite, das ein Sondermaß haben darf (wie `PFLEGE_GRENZEN.mmMax`). */
  sondermassMaxMm: 200,
  /** Länge einer Türbezeichnung in Zeichen. */
  tuerZeichen: 60,
  /** Länge des Namens einer Schließung in Zeichen. */
  gruppenZeichen: 40,
} as const;

/** Über der Stückzahl: Weg ins persönliche Angebot (REQ-30), dieselbe Meldung in Browser und Server, für alle Konfiguratoren. */
export function zuVieleZylinder(hoechstens: number): string {
  return `Höchstens ${hoechstens} Zylinder je Zusammenstellung möglich. Für mehr als ${hoechstens} Zylinder schreiben Sie uns bitte per E-Mail oder WhatsApp. Wir erstellen ein individuelles Angebot.`;
}
