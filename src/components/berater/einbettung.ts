'use client';

import { useEffect, type RefObject } from 'react';

import { BERATER_NACHRICHT } from '@/lib/store/berater';

/**
 * Eingebettet in die Seitenleiste (A-166, /berater-fenster): Ein Klick auf einen eigenen Link öffnet die Seite
 * dahinter statt des Fensters, Escape schließt die Leiste. Beides nur, wenn eine Seite gleicher Herkunft das
 * Fenster einbettet; allein geöffnet verhält es sich wie /ki-berater.
 */
export function useEinbettung(wurzel: RefObject<HTMLDivElement | null>, eingebettet: boolean) {
  useEffect(() => {
    const el = wurzel.current;
    if (!eingebettet || !el || window.parent === window) return;
    const senden = (nachricht: object) => window.parent.postMessage(nachricht, window.location.origin);
    const klick = (ereignis: MouseEvent) => {
      if (ereignis.defaultPrevented || ereignis.button !== 0 || ereignis.metaKey || ereignis.ctrlKey || ereignis.shiftKey || ereignis.altKey) return;
      const link = ereignis.target instanceof Element ? ereignis.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement)) return;
      const ziel = new URL(link.href, window.location.href);
      // Vor React (Erfassungsphase am Berater): Der Link öffnet weder hier noch im Router des Fensters.
      ereignis.preventDefault();
      ereignis.stopPropagation();
      if (ziel.origin !== window.location.origin) {
        window.open(ziel.href, '_blank', 'noopener,noreferrer');
        return;
      }
      senden({ typ: BERATER_NACHRICHT.navigation, href: `${ziel.pathname}${ziel.search}${ziel.hash}` });
    };
    const taste = (ereignis: KeyboardEvent) => {
      if (ereignis.key === 'Escape') senden({ typ: BERATER_NACHRICHT.schliessen });
    };
    el.addEventListener('click', klick, true);
    document.addEventListener('keydown', taste);
    return () => {
      el.removeEventListener('click', klick, true);
      document.removeEventListener('keydown', taste);
    };
  }, [wurzel, eingebettet]);
}
