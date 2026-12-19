'use client';

import * as React from 'react';

import { UebergangsBlende } from './uebergang-blende';

/** So lange gilt nach Zurück und Vor `scroll-behavior: auto`, bis der Browser die alte Scrollhöhe wiederhergestellt hat. */
export const VERLAUF_SOFORT_MS = 1500;

/**
 * Zurück und Vor im Browser (A-177): Die alte Scrollhöhe steht sofort. Mit `scroll-behavior: smooth` bei Bewegung
 * „an“ glitt die Seite sonst sichtbar über ihre ganze Länge zur alten Stelle (gedrosselt gemessen 1,5 s); Next
 * schaltet das weiche Scrollen nur für eigene Sprünge ab. Der Stil am Element schlägt die Regel in globals.css.
 */
function useVerlaufSofort() {
  React.useEffect(() => {
    const html = document.documentElement;
    let frist = 0;
    const ende = () => {
      window.clearTimeout(frist);
      html.style.removeProperty('scroll-behavior');
    };
    const verlauf = () => {
      window.clearTimeout(frist);
      html.style.scrollBehavior = 'auto';
      frist = window.setTimeout(ende, VERLAUF_SOFORT_MS);
    };
    window.addEventListener('popstate', verlauf);
    return () => {
      window.removeEventListener('popstate', verlauf);
      ende();
    };
  }, []);
}

/**
 * Seitenwechsel (A-176, A-187): Zurück und Vor springen sofort an die alte Stelle; jeder Wechsel per Link läuft durch
 * die Übergangsblende seiner Zielrubrik (`UebergangsBlende`). Ohne Bewegung wechselt die Seite sofort.
 */
export function SeitenUebergang() {
  useVerlaufSofort();
  return <UebergangsBlende />;
}
