'use client';

import { useEffect } from 'react';

/**
 * Ein Beobachter für alle Einblendungen der Seite (Motion-Paket M2): Elemente mit
 * `data-ein="wait"` wechseln beim ersten sichtbaren Pixel einmalig auf `data-ein="play"`; das CSS
 * in globals.css spielt dann ihre Einblendung. Neue Elemente nach einem Seitenwechsel findet ein
 * MutationObserver. Ohne Beobachter-API spielt alles sofort. Die Pause greift per CSS nur bei
 * `html[data-bewegung="an"]`; ohne JavaScript und bei „ruhig“ steht alles sofort da.
 */
export function EinBeobachter() {
  useEffect(() => {
    const wartende = () => document.querySelectorAll<HTMLElement>('[data-ein="wait"]');
    if (typeof IntersectionObserver === 'undefined' || typeof MutationObserver === 'undefined') {
      wartende().forEach((element) => element.setAttribute('data-ein', 'play'));
      return undefined;
    }
    const beobachter = new IntersectionObserver(
      (eintraege) => {
        for (const eintrag of eintraege) {
          if (!eintrag.isIntersecting) continue;
          eintrag.target.setAttribute('data-ein', 'play');
          beobachter.unobserve(eintrag.target);
        }
      },
      // Ab dem ersten sichtbaren Pixel: Mit 15 % blieben angeschnittene Karten und Bilder am Bildrand bis zu 2 s leer
      // und wischten dann mitten im Lesen herein.
      { threshold: 0 },
    );
    const anmelden = () => wartende().forEach((element) => beobachter.observe(element));
    anmelden();
    let geplant = 0;
    const aenderungen = new MutationObserver(() => {
      if (geplant) return;
      geplant = requestAnimationFrame(() => {
        geplant = 0;
        anmelden();
      });
    });
    aenderungen.observe(document.body, { childList: true, subtree: true });
    return () => {
      beobachter.disconnect();
      aenderungen.disconnect();
      if (geplant) cancelAnimationFrame(geplant);
    };
  }, []);
  return null;
}
