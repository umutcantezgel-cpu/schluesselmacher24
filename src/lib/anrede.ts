/* ==========================================================================
   Anrede (REQ-58): eine Liste für alle Formulare und eine Namenszeile für Zusammenfassung, PDF und Druck.
   Ohne Client-Code, damit Server und Formulare dieselbe Fassung nutzen. Die Angabe ist freiwillig; das Feld
   steht in `src/components/forms/anrede.tsx`.
   ========================================================================== */

/** Auswahl nach „Keine Angabe“ (leerer Wert), in dieser Reihenfolge. */
export const ANREDEN = ['Herr', 'Frau', 'Divers'] as const;

export type Anrede = (typeof ANREDEN)[number];

export function istAnrede(wert: string): wert is Anrede {
  return (ANREDEN as readonly string[]).includes(wert);
}

/**
 * Name mit Anrede für Zusammenfassung, PDF und Druck. „Divers“ ist eine Angabe, keine Anrede vor dem Namen: Dann
 * steht nur der Name. Ältere Vorgänge mit freiem Text (etwa „Dr.“) behalten ihren Zusatz.
 */
export function nameMitAnrede(anrede: string | undefined, vorname: string | undefined, nachname: string | undefined): string {
  const zusatz = anrede?.trim();
  return [zusatz?.toLowerCase() === 'divers' ? '' : zusatz, vorname?.trim(), nachname?.trim()].filter(Boolean).join(' ');
}
