'use client';

import { useEffect, useRef } from 'react';

/* ==========================================================================
   Schritte und Abbrüche geführter Abläufe (REQ-57)
   `useFlow` meldet jeden angezeigten Schritt und das Verlassen eines begonnenen
   Ablaufs ohne Absenden. Beides ist nur ein Ereignis im Browser; an Google geht
   es allein über `GoogleAnalytics`, und das hört nur mit Mess-ID und nach der
   Einwilligung zu. Hört niemand zu, merkt sich der Ablauf nichts: Schritte vor
   der Einwilligung werden nicht nachgereicht.
   ========================================================================== */

/** Ereignis im Browser (`detail`: `AblaufDetail`). Wer misst, bestätigt es mit `preventDefault()`. */
export const ABLAUF_EREIGNIS = 'sm24:ablauf';

/** Zugleich die Ereignisnamen in GA4. */
const EREIGNISSE = ['ablauf_schritt', 'ablauf_abbruch'] as const;
export type AblaufEreignis = (typeof EREIGNISSE)[number];

/** Alles, was gemessen wird: feste Kennungen aus dem Code und zwei Zahlen, nie Eingaben oder Vorgangsnummern. */
export interface AblaufStand {
  /** Kennung des Ablaufs (`useFlow({ id })`). */
  ablauf: string;
  /** Kennung des Schritts. */
  schritt: string;
  /** Nummer des Schritts ab 1. */
  nummer: number;
  anzahl: number;
}

export interface AblaufDetail extends AblaufStand {
  ereignis: AblaufEreignis;
}

/** Form der Kennungen im Code; Freitext, Vorgangsnummern und Adressen passen nicht hinein. */
const KENNUNG = /^[a-z][a-z0-9-]{0,59}$/;

export function istAblaufKennung(wert: unknown): wert is string {
  return typeof wert === 'string' && KENNUNG.test(wert);
}

const istZahl = (wert: unknown): wert is number => Number.isInteger(wert) && (wert as number) >= 1 && (wert as number) <= 99;

/** Prüft ein gemeldetes Ereignis und übernimmt genau die erlaubten Felder; sonst `null`. */
export function ablaufLesen(detail: unknown): AblaufDetail | null {
  const { ereignis, ablauf, schritt, nummer, anzahl } = (detail ?? {}) as Partial<AblaufDetail>;
  if (!ereignis || !EREIGNISSE.includes(ereignis)) return null;
  if (!istAblaufKennung(ablauf) || !istAblaufKennung(schritt) || !istZahl(nummer) || !istZahl(anzahl)) return null;
  return { ereignis, ablauf, schritt, nummer, anzahl };
}

/** Meldet das Ereignis und sagt, ob es gemessen wurde. */
function melden(ereignis: AblaufEreignis, stand: AblaufStand): boolean {
  const detail: AblaufDetail = { ereignis, ...stand };
  return !window.dispatchEvent(new CustomEvent(ABLAUF_EREIGNIS, { cancelable: true, detail }));
}

/**
 * Liegt ein Zwischenstand vor? Er entsteht mit der ersten Eingabe und verschwindet mit dem Absenden
 * (`clearFlow`) und mit „Neu beginnen“: genau die Spanne, in der Verlassen ein Abbruch ist.
 */
function hatZwischenstand(speicherschluessel: string): boolean {
  try {
    return window.localStorage.getItem(speicherschluessel) !== null;
  } catch {
    return false;
  }
}

/** Anschluss in `useFlow`; alle Abläufe melden damit ohne eigene Zeile. */
export function useSchrittMessung(speicherschluessel: string, stand: AblaufStand): void {
  const aktuell = useRef(stand);
  /** Wurde der angezeigte Schritt gemessen? Nur dann zählt auch der Abbruch. */
  const gemessen = useRef(false);
  useEffect(() => {
    aktuell.current = stand;
  });

  // Erst nach allen Effekten dieses Bildes: Dann steht beim Laden der wiederhergestellte Schritt statt Schritt 1,
  // und Google Analytics hat die neue Seite schon gemeldet.
  const { ablauf, schritt } = stand;
  useEffect(() => {
    const frist = window.setTimeout(() => {
      gemessen.current = melden('ablauf_schritt', aktuell.current);
    }, 0);
    return () => window.clearTimeout(frist);
  }, [ablauf, schritt]);

  // Verlassen: Wechsel auf eine andere Seite (Abbau), Schließen oder Neuladen (`pagehide`; in der Einfangphase, damit
  // das Ereignis vor dem letzten Versand von Google Analytics steht).
  useEffect(() => {
    const beimVerlassen = () => {
      if (gemessen.current && hatZwischenstand(speicherschluessel)) melden('ablauf_abbruch', aktuell.current);
      gemessen.current = false;
    };
    window.addEventListener('pagehide', beimVerlassen, true);
    return () => {
      window.removeEventListener('pagehide', beimVerlassen, true);
      beimVerlassen();
    };
  }, [speicherschluessel]);
}
