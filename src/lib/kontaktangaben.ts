/* ==========================================================================
   Kontaktangaben in den Anfrage-Formularen (REQ-08): eine Regel für „Weiter“, für die Meldung am Feld und für den
   Satz am gesperrten Knopf. Ein Zeichen genügt für jeden Namen („Li“, „Ö“), wie auf dem Server.
   Ohne Client-Code, damit die Kerne und die Formulare dieselbe Fassung nutzen; die Felder stehen in
   `src/components/forms/kontakt-felder.tsx`.
   ========================================================================== */

/** Dieselbe Regel wie auf dem Server (record-schema.ts, `z.email()`), damit das Absenden nicht erst dort scheitert. */
const EMAIL_MUSTER = /^(?:[A-Za-z0-9_'+-]+\.)*[A-Za-z0-9_'+-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/;
const TELEFON_ZIFFERN_MIN = 6;

/** Meldung zu einer eingetragenen, aber ungültigen E-Mail-Adresse. Ein leeres Feld ist offen, nicht falsch. */
export function emailFehler(email: string): string | undefined {
  const adresse = email.trim();
  if (!adresse || EMAIL_MUSTER.test(adresse)) return undefined;
  return 'Bitte prüfen Sie die E-Mail-Adresse. Sie hat ein @ und endet zum Beispiel auf .de.';
}

/** Meldung zu einer eingetragenen, aber unvollständigen Telefonnummer. */
export function telefonFehler(telefon: string): string | undefined {
  if (!telefon.trim() || telefon.replace(/\D/g, '').length >= TELEFON_ZIFFERN_MIN) return undefined;
  return 'Bitte geben Sie die Telefonnummer vollständig mit Vorwahl ein.';
}

export interface Kontaktangaben {
  vorname: string;
  nachname: string;
  email: string;
  telefon: string;
}

const ausgefuellt = ({ vorname, nachname, email, telefon }: Kontaktangaben) =>
  [vorname, nachname, email, telefon].every((wert) => wert.trim() !== '');

/** Satz am gesperrten Knopf, wenn alle vier Felder ausgefüllt sind, aber eine Angabe nicht stimmt. */
export function kontaktMeldung(daten: Kontaktangaben): string | undefined {
  return ausgefuellt(daten) ? emailFehler(daten.email) ?? telefonFehler(daten.telefon) : undefined;
}

/** Name, E-Mail und Telefon sind da und gültig. */
export function kontaktVollstaendig(daten: Kontaktangaben): boolean {
  return ausgefuellt(daten) && !kontaktMeldung(daten);
}
