'use client';

import { useEffect, useRef, type RefObject } from 'react';

/**
 * Verhalten des Kopfs am Telefon (Dokument 07, Abschnitt 2; Dokument 11, Abschnitt 3.2): Nur Zeile 1 klebt.
 * Beim Runterscrollen gleitet sie hinaus, beim Hochscrollen kehrt sie kompakt zurück, ganz oben ist der Kopf
 * wieder voll. Der Zustand steht als `data-kopf="voll|weg|kompakt"` am `<header>`; die Darstellung (nur
 * `transform`, kein Höhenwechsel, kein Layoutsprung) regeln die Klassen dort. Ab 768 px steht der Kopf im
 * Fluss und bleibt `voll`.
 */

export type KopfZustand = 'voll' | 'weg' | 'kompakt';

/** Bis hierher (Topbar 44 px plus Zeile 1 64 px) steht der Kopf an seiner Stelle. */
export const KOPF_GRENZE = 108;

/** So weit muss die Seite in eine Richtung laufen, bevor der Kopf wechselt (kein Flattern). */
export const KOPF_SCHWELLE = 8;

/** Ab dieser Breite steht der Kopf im Fluss und klebt nicht (Umbruchpunkt `md`). */
export const KOPF_FLUSS_AB = '(min-width: 768px)';

export interface KopfStand {
  zustand: KopfZustand;
  /** Scrollstand der letzten Entscheidung; von hier aus zählt die Schwelle. */
  bezug: number;
}

/**
 * Nächster Zustand aus dem Scrollstand. Negativer Stand (Gummiband am Seitenanfang) zählt als 0.
 * Mit `halten` (Fokus im Kopf, offenes Menü) bleibt der Zustand, nur der Bezug wandert mit.
 */
export function naechsterKopfStand(stand: KopfStand, scrollY: number, halten = false): KopfStand {
  const y = Math.max(0, scrollY);
  if (halten) return { zustand: stand.zustand, bezug: y };
  if (y <= KOPF_GRENZE) return { zustand: 'voll', bezug: y };
  const weg = y - stand.bezug;
  if (weg >= KOPF_SCHWELLE) return { zustand: 'weg', bezug: y };
  if (weg <= -KOPF_SCHWELLE) return { zustand: 'kompakt', bezug: y };
  return stand;
}

/** Zustand beim Laden: Wer mitten auf der Seite einsteigt (Zurück, Sprungziel), sieht den kompakten Kopf. */
export function anfangsStand(scrollY: number): KopfStand {
  const y = Math.max(0, scrollY);
  return { zustand: y > KOPF_GRENZE ? 'kompakt' : 'voll', bezug: y };
}

/**
 * Sichtbarer Fokus (`:focus-visible`, etwa von der Tastatur oder im Suchfeld). Ein Fokus, der nach Tippen oder
 * Klicken auf Menü oder Warenkorb am Knopf bleibt, zählt nicht: Sonst bliebe der Kopf nach dem Schließen am
 * Telefon stehen, bis man woanders hintippt. Browser ohne `:focus-visible` halten wie bisher bei jedem Fokus.
 */
function sichtbarerFokus(element: Element): boolean {
  try {
    return element.matches(':focus-visible');
  } catch {
    return true;
  }
}

/** Liegt ein sichtbarer Fokus im Kopf oder in der Suchzeile darunter, wechselt der Kopf nicht. */
function fokusImKopf(kopf: HTMLElement): boolean {
  const aktiv = document.activeElement;
  if (!(aktiv instanceof Element) || aktiv === document.body) return false;
  if (!kopf.contains(aktiv) && aktiv.closest('[data-kopf-suche]') === null) return false;
  return sichtbarerFokus(aktiv);
}

/**
 * Passiver Scroll-Listener mit `requestAnimationFrame`: liest nur `scrollY` und schreibt `data-kopf` nur bei
 * einer Änderung. Ohne JavaScript bleibt Zeile 1 klebend sichtbar (`data-kopf="voll"` aus dem Server-HTML).
 */
export function useKopfVerhalten(kopfRef: RefObject<HTMLElement | null>, festhalten: boolean): void {
  const festhaltenRef = useRef(festhalten);

  useEffect(() => {
    festhaltenRef.current = festhalten;
  }, [festhalten]);

  useEffect(() => {
    const kopf = kopfRef.current;
    if (!kopf) return;
    const fluss = window.matchMedia(KOPF_FLUSS_AB);
    let stand: KopfStand = fluss.matches ? { zustand: 'voll', bezug: Math.max(0, window.scrollY) } : anfangsStand(window.scrollY);
    let bild = 0;

    const schreiben = (zustand: KopfZustand) => {
      if (kopf.dataset.kopf !== zustand) kopf.dataset.kopf = zustand;
    };

    const messen = () => {
      bild = 0;
      if (fluss.matches) {
        stand = { zustand: 'voll', bezug: Math.max(0, window.scrollY) };
      } else {
        stand = naechsterKopfStand(stand, window.scrollY, festhaltenRef.current || fokusImKopf(kopf));
      }
      schreiben(stand.zustand);
    };

    const anstossen = () => {
      if (!bild) bild = window.requestAnimationFrame(messen);
    };

    schreiben(stand.zustand);
    window.addEventListener('scroll', anstossen, { passive: true });
    fluss.addEventListener('change', anstossen);
    return () => {
      window.removeEventListener('scroll', anstossen);
      fluss.removeEventListener('change', anstossen);
      if (bild) window.cancelAnimationFrame(bild);
    };
  }, [kopfRef]);
}
