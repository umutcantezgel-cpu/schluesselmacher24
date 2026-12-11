'use client';

import { useEffect, useRef, type RefObject } from 'react';

/**
 * Verhalten des Kopfs (Dokument 07, Abschnitt 2; Dokument 11, Abschnitt 3.2; A-107): Der Kopf klebt auf allen
 * Breiten, am Telefon Zeile 1, ab 768 px die ganze Kopfzeile mit Menü, Suche und Warenkorb. Beim Runterscrollen
 * gleitet er hinaus, beim Hochscrollen kehrt er kompakt zurück (Menü sofort erreichbar), ganz oben ist er wieder
 * voll. Der Zustand steht als `data-kopf="voll|weg|kompakt"` am `<header>`; die Darstellung (nur `transform`,
 * kein Höhenwechsel, kein Layoutsprung) regeln die Klassen dort. In Abläufen klebt der Kopf nicht (globals.css).
 */

export type KopfZustand = 'voll' | 'weg' | 'kompakt';

/** Bis hierher (Topbar 44 px plus Zeile 1 64 px) steht der Kopf am Telefon an seiner Stelle. */
export const KOPF_GRENZE = 108;

/** Ab 768 px: Topbar 44 px plus Kopfzeile 96 px. */
export const KOPF_GRENZE_BREIT = 140;

/** So weit muss die Seite nach unten laufen, bevor der Kopf hinausgleitet (kein Flattern). */
export const KOPF_SCHWELLE = 8;

/**
 * Totzone nach oben: Erst nach so vielen Pixeln Hochscrollen ab dem Wendepunkt kehrt der Kopf zurück. Ein zögernder
 * Finger (±9 bis 20 px in einem Zug) oder das Gummiband am Seitenende lassen ihn so stehen, statt ihn hin- und
 * hergleiten zu lassen.
 */
export const KOPF_SCHWELLE_HOCH = 32;

/** Ab dieser Breite gilt die Grenze der hohen Kopfzeile (Umbruchpunkt `md`). */
export const KOPF_BREIT_AB = '(min-width: 768px)';

export interface KopfStand {
  zustand: KopfZustand;
  /** Scrollstand der letzten Entscheidung; von hier aus zählt die Schwelle. */
  bezug: number;
}

/**
 * Nächster Zustand aus dem Scrollstand. Negativer Stand (Gummiband am Seitenanfang) zählt als 0, ein Stand über
 * `ende` (Gummiband am Seitenende) als `ende`. Der Bezug folgt der Laufrichtung, die Schwellen zählen also ab dem
 * Wendepunkt: nach unten `KOPF_SCHWELLE`, nach oben `KOPF_SCHWELLE_HOCH`.
 * Mit `halten` (Fokus im Kopf, offenes Menü) bleibt der Zustand, nur der Bezug wandert mit.
 */
export function naechsterKopfStand(
  stand: KopfStand,
  scrollY: number,
  halten = false,
  grenze = KOPF_GRENZE,
  ende = Number.POSITIVE_INFINITY,
): KopfStand {
  const y = Math.min(Math.max(0, scrollY), ende);
  if (halten) return { zustand: stand.zustand, bezug: y };
  if (y <= grenze) return { zustand: 'voll', bezug: y };
  const weg = y - stand.bezug;
  if (stand.zustand === 'weg') {
    if (weg > 0) return { zustand: 'weg', bezug: y };
    return weg <= -KOPF_SCHWELLE_HOCH ? { zustand: 'kompakt', bezug: y } : stand;
  }
  if (weg < 0) return { zustand: stand.zustand, bezug: y };
  return weg >= KOPF_SCHWELLE ? { zustand: 'weg', bezug: y } : stand;
}

/** Zustand beim Laden: Wer mitten auf der Seite einsteigt (Zurück, Sprungziel), sieht den kompakten Kopf. */
export function anfangsStand(scrollY: number, grenze = KOPF_GRENZE): KopfStand {
  const y = Math.max(0, scrollY);
  return { zustand: y > grenze ? 'kompakt' : 'voll', bezug: y };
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
    const breit = window.matchMedia(KOPF_BREIT_AB);
    const grenze = () => (breit.matches ? KOPF_GRENZE_BREIT : KOPF_GRENZE);
    let stand: KopfStand = anfangsStand(window.scrollY, grenze());
    let bild = 0;

    const schreiben = (zustand: KopfZustand) => {
      if (kopf.dataset.kopf !== zustand) kopf.dataset.kopf = zustand;
    };

    /** Größter Scrollstand; was darüber hinausgeht (Gummiband am Seitenende), zählt nicht. Ohne Maß keine Klemme. */
    const ende = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > grenze() ? max : Number.POSITIVE_INFINITY;
    };

    const messen = () => {
      bild = 0;
      stand = naechsterKopfStand(stand, window.scrollY, festhaltenRef.current || fokusImKopf(kopf), grenze(), ende());
      schreiben(stand.zustand);
    };

    const anstossen = () => {
      if (!bild) bild = window.requestAnimationFrame(messen);
    };

    schreiben(stand.zustand);
    window.addEventListener('scroll', anstossen, { passive: true });
    breit.addEventListener('change', anstossen);
    return () => {
      window.removeEventListener('scroll', anstossen);
      breit.removeEventListener('change', anstossen);
      if (bild) window.cancelAnimationFrame(bild);
    };
  }, [kopfRef]);
}
