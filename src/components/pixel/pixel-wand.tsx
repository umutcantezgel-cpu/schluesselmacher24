'use client';

import { useEffect, useRef } from 'react';

import { beobachteBewegung, bewegungReduziert, zeigerFein } from '@/lib/bewegung';

/*
 * Pixel-Hintergrund (A-189): eine Leinwand hinter dem Inhalt ihres Wirts (das Elternelement, `relative isolate`).
 * Schmuck ohne Inhalt (`aria-hidden`, keine Zeigerereignisse). Die Zeichenschleife und die Figurendaten laden erst,
 * wenn der Browser Luft hat, und nur solange die Breite `abBreite` erreicht; ohne JavaScript bleibt die Fläche leer.
 * Gestaltung: DESIGN.md, Pixel-Hintergrund.
 */
export function PixelWand({ art, frei, abBreite = 0 }: { art: 'kopf' | 'fries'; frei?: string; abBreite?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const leinwand = ref.current;
    const wirt = leinwand?.parentElement;
    if (!leinwand || !wirt) return;
    let aus = false;
    let wand: { setzeRuhig(ruhig: boolean): void; beende(): void } | null = null;
    let leerlauf: number | null = null;
    let notfall: number | null = null;
    const start = () => {
      leerlauf = notfall = null;
      void import('@/lib/pixel-wand/wand').then(({ starteWand }) => {
        if (!aus && !wand && passt()) wand = starteWand(leinwand, wirt, { art, frei, ruhig: bewegungReduziert(), zeiger: zeigerFein() });
      });
    };
    // Die Breite gilt laufend, nicht nur beim Laden: Tablet drehen oder Fenster ziehen startet oder beendet die Wand.
    const anfrage = abBreite > 0 ? window.matchMedia(`(min-width: ${abBreite}px)`) : null;
    const passt = () => anfrage?.matches ?? true;
    const pruefe = () => {
      if (!passt()) {
        wand?.beende();
        wand = null;
      } else if (!wand && leerlauf === null && notfall === null) {
        if (typeof window.requestIdleCallback === 'function') leerlauf = window.requestIdleCallback(start, { timeout: 3000 });
        else notfall = window.setTimeout(start, 1500);
      }
    };
    pruefe();
    anfrage?.addEventListener('change', pruefe);
    const abmelden = beobachteBewegung(() => wand?.setzeRuhig(bewegungReduziert()));
    return () => {
      aus = true;
      if (leerlauf !== null) window.cancelIdleCallback(leerlauf);
      if (notfall !== null) window.clearTimeout(notfall);
      anfrage?.removeEventListener('change', pruefe);
      abmelden();
      wand?.beende();
    };
  }, [art, frei, abBreite]);

  return <canvas ref={ref} aria-hidden="true" className="sm24-pixel-wand" />;
}
