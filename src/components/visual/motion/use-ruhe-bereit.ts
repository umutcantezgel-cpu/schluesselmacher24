'use client';

import { useEffect, useState, type RefObject } from 'react';

/** Vorlauf vor dem Bild: So weit vor dem Erscheinen beginnt das Warten auf den Leerlauf. */
export const RUHE_VORLAUF = '200px';

/** Spätestens dann gilt der Leerlauf als erreicht (`requestIdleCallback`, Option `timeout`). */
export const RUHE_FRIST_MS = 2000;

/** Wartezeit in Browsern ohne `requestIdleCallback`. */
export const RUHE_RUECKFALL_MS = 1000;

/** „Daten sparen“ ist an: Schmuck wird dann gar nicht geladen. */
function datenSparen(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
}

/**
 * Bereit für schmückenden Code (Spätbühnen, A-194): wird einmalig `true`, sobald das Element (falls
 * angegeben) bis auf `RUHE_VORLAUF` ans Bild herankommt und danach der Browser im Leerlauf ist.
 * Ohne Element oder ohne IntersectionObserver zählt nur der Leerlauf. Mit „Daten sparen“ bleibt es
 * `false`. Beim Aushängen werden Beobachter und Wartezeit abgemeldet.
 */
export function useRuheBereit(ziel?: RefObject<Element | null>): boolean {
  const [bereit, setBereit] = useState(false);

  useEffect(() => {
    if (bereit || datenSparen()) return undefined;
    let leerlauf: number | undefined;
    let zeit: number | undefined;
    let beobachter: IntersectionObserver | undefined;
    const imLeerlauf = () => {
      if (typeof window.requestIdleCallback === 'function') {
        leerlauf = window.requestIdleCallback(() => setBereit(true), { timeout: RUHE_FRIST_MS });
      } else {
        zeit = window.setTimeout(() => setBereit(true), RUHE_RUECKFALL_MS);
      }
    };
    const element = ziel?.current;
    if (element && typeof IntersectionObserver !== 'undefined') {
      beobachter = new IntersectionObserver(
        (eintraege) => {
          if (!eintraege.some((eintrag) => eintrag.isIntersecting)) return;
          beobachter?.disconnect();
          imLeerlauf();
        },
        { rootMargin: RUHE_VORLAUF },
      );
      beobachter.observe(element);
    } else {
      imLeerlauf();
    }
    return () => {
      beobachter?.disconnect();
      if (leerlauf !== undefined) window.cancelIdleCallback(leerlauf);
      if (zeit !== undefined) window.clearTimeout(zeit);
    };
  }, [bereit, ziel]);

  return bereit;
}
