'use client';

import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';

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

/**
 * Eigenes Scrollen (Finger bewegt, Mausrad, Taste); erst danach zählt Scrollen nach dem Laden oder einem
 * Seitenwechsel wieder normal. Ein bloßer Tipp zählt nicht.
 */
export const SELBST_SCROLLEN = ['touchmove', 'wheel', 'keydown'] as const;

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
 * Wechselt `pfad`, steht der Kopf sofort und ohne Gleiten wieder voll da (A-177): Der Zustand der alten Seite
 * („weg“ nach dem Runterscrollen) verdeckte sonst beim Seitenwechsel die Topbar und glitt erst nach dem ersten
 * Scroll-Ereignis herunter. Das läuft im Layout-Effekt, also vor der Aufnahme der neuen Seite für den Seitenübergang.
 * Nach dem Laden und nach jedem Wechsel zählt Scrollen wie ein Einstieg (`anfangsStand`: oben voll, mitten auf der
 * Seite kompakt), bis man selbst scrollt (`SELBST_SCROLLEN`). So passt der Kopf auch, wenn der Browser die Scrollhöhe
 * nach Neuladen oder Zurück erst später und in Schritten wiederherstellt oder ein Sprungziel anfährt.
 */
export function useKopfVerhalten(kopfRef: RefObject<HTMLElement | null>, festhalten: boolean, pfad?: string): void {
  const festhaltenRef = useRef(festhalten);
  /** Setzt den Kopf nach einem Seitenwechsel zurück; der Effekt unten füllt sie mit seinem Stand. */
  const neuAnfangRef = useRef<() => void>(() => {});
  const letzterPfadRef = useRef(pfad);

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
    /** Nach dem Laden und nach einem Seitenwechsel zählt Scrollen wie ein Einstieg, bis jemand selbst scrollt. */
    let einstieg = true;
    const selbst = () => {
      einstieg = false;
    };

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
      const halten = festhaltenRef.current || fokusImKopf(kopf);
      stand =
        einstieg && !halten
          ? anfangsStand(window.scrollY, grenze())
          : naechsterKopfStand(stand, window.scrollY, halten, grenze(), ende());
      schreiben(stand.zustand);
    };

    const anstossen = () => {
      if (!bild) bild = window.requestAnimationFrame(messen);
    };

    neuAnfangRef.current = () => {
      stand = { zustand: 'voll', bezug: 0 };
      einstieg = true;
      anstossen();
      if (kopf.dataset.kopf === 'voll') return;
      // Ohne Übergang setzen und den Stil sofort berechnen lassen, damit der Kopf nicht von oben hereingleitet.
      kopf.style.transition = 'none';
      schreiben('voll');
      kopf.getBoundingClientRect();
      kopf.style.transition = '';
    };

    schreiben(stand.zustand);
    window.addEventListener('scroll', anstossen, { passive: true });
    breit.addEventListener('change', anstossen);
    for (const art of SELBST_SCROLLEN) window.addEventListener(art, selbst, { capture: true, passive: true });
    return () => {
      neuAnfangRef.current = () => {};
      window.removeEventListener('scroll', anstossen);
      breit.removeEventListener('change', anstossen);
      for (const art of SELBST_SCROLLEN) window.removeEventListener(art, selbst, { capture: true });
      if (bild) window.cancelAnimationFrame(bild);
    };
  }, [kopfRef]);

  useLayoutEffect(() => {
    if (pfad === letzterPfadRef.current) return;
    letzterPfadRef.current = pfad;
    neuAnfangRef.current();
  }, [pfad]);
}
