/* ==========================================================================
   Kundenkonto: Fristen, Ziele und der Vergleichswert der E-Mail-Adresse
   (REQ-56, E-14; Konzept: _werkstatt/meeting-2026-12-21/KUNDEN-LOGIN-KONZEPT.md)
   Alle Werte stehen nur hier. Bewusst ohne 'server-only' und nur ohne Importe:
   Seite, Mailvorlage und die Payload-Hooks nutzen dieselbe Datei. Die Grenzen
   je Adresse und Anschluss stehen bei den übrigen in src/lib/server/rate-limit.ts.
   ========================================================================== */

const MINUTE_MS = 60 * 1000;
const TAG_MS = 24 * 60 * MINUTE_MS;

/** So lange gilt der Link aus der Mail. */
export const LINK_GUELTIG_MINUTEN = 15;
export const LINK_GUELTIG_MS = LINK_GUELTIG_MINUTEN * MINUTE_MS;

/** So lange bleibt man angemeldet, gerechnet ab der Anmeldung (nicht ab dem letzten Besuch). */
export const SITZUNG_TAGE = 14;
export const SITZUNG_MS = SITZUNG_TAGE * TAG_MS;

/** Konten ohne Anmeldung löscht der tägliche Lauf nach dieser Zeit. */
export const LOESCHFRIST_MONATE = 12;
/** So viele Tage vorher geht die Erinnerung raus. */
export const ERINNERUNG_TAGE_VORHER = 30;

/** Letzte Anmeldung davor: Konto löschen. */
export function loeschgrenze(jetzt: Date): Date {
  const grenze = new Date(jetzt);
  grenze.setUTCMonth(grenze.getUTCMonth() - LOESCHFRIST_MONATE);
  return grenze;
}

/** Ab diesem Zeitpunkt löscht der tägliche Lauf das Konto, wenn keine Anmeldung mehr folgt. */
export function loeschungAb(letzteAnmeldung: Date): Date {
  const tag = new Date(letzteAnmeldung);
  tag.setUTCMonth(tag.getUTCMonth() + LOESCHFRIST_MONATE);
  return tag;
}

/** Letzte Anmeldung davor: an die Löschung erinnern. */
export function erinnerungsgrenze(jetzt: Date): Date {
  return new Date(loeschgrenze(jetzt).getTime() + ERINNERUNG_TAGE_VORHER * TAG_MS);
}

/* ---------- Seiten --------------------------------------------------------- */

export const KONTO_HREF = '/konto';
export const KONTO_ANMELDEN_HREF = '/konto/anmelden';
export const KONTO_LOESCHEN_HREF = '/konto/loeschen';

/** Seiten, zu denen eine Anmeldung führen darf. Nur diese Namen stehen im Link, nie eine Adresse. */
export const KONTO_ZIELE = { uebersicht: KONTO_HREF, loeschen: KONTO_LOESCHEN_HREF } as const;
export type KontoZiel = keyof typeof KONTO_ZIELE;

/** Rückmeldungen auf der Anmeldeseite nach einer Aktion (`?meldung=…`), nur diese Namen. */
export const KONTO_MELDUNGEN = {
  abgemeldet: 'Sie sind abgemeldet.',
  ueberall: 'Sie sind auf allen Geräten abgemeldet.',
  geloescht: 'Ihr Konto ist gelöscht.',
} as const;
export type KontoMeldung = keyof typeof KONTO_MELDUNGEN;

/** Name eines Ziels aus einer fremden Angabe; alles Unbekannte führt zur Übersicht. */
export function kontoZiel(angabe: unknown): KontoZiel {
  return typeof angabe === 'string' && Object.hasOwn(KONTO_ZIELE, angabe) ? (angabe as KontoZiel) : 'uebersicht';
}

export function kontoVorgangHref(nummer: string): string {
  return `${KONTO_HREF}/vorgang/${encodeURIComponent(nummer)}`;
}

/* ---------- E-Mail-Adresse -------------------------------------------------- */

/**
 * Vergleichswert einer E-Mail-Adresse: ohne Leerraum am Rand, A–Z klein. Gesucht wird nur auf Gleichheit.
 *
 * Bewusst nur A–Z: Einige fremde Zeichen werden beim Kleinschreiben zu gewöhnlichen Buchstaben (das Kelvinzeichen
 * zu „k“). Wer damit eine Adresse nachbaut, träfe sonst den Vergleichswert einer anderen Person. Die Migration
 * rechnet genauso: `lower(btrim(…) COLLATE "C")`.
 */
export function emailSchluessel(email: string): string {
  return email.trim().replace(/[A-Z]+/g, (buchstaben) => buchstaben.toLowerCase());
}
