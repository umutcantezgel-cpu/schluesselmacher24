'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

/** `ViewTransition` aus dem React-Canary, das Next 16 zur Laufzeit einbindet (wie in `seitenwechsel.tsx`). */
const ViewTransition = (React as { ViewTransition?: typeof React.ViewTransition }).ViewTransition;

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
 * Weicher Seitenwechsel (A-176): Eine leere Grenze, die bei jedem neuen Pfad neu entsteht. Damit startet React bei
 * Navigationen über `<Link>` und `router.push` einen View Transition; der Browser blendet die ganze Seite über
 * (`::view-transition-*(root)` in globals.css), Kopf, Topbar, Aktionsleiste und Schwebeknöpfe stehen fest. Die
 * Grenze selbst animiert nichts (`default="none"`). Ohne Browser-Unterstützung, bei „ruhig“ und bei Zurück und
 * Vor im Browser wechselt die Seite sofort (Next-Doku „View transitions“).
 */
export function SeitenUebergang() {
  const pfad = usePathname();
  useVerlaufSofort();
  if (!ViewTransition) return null;
  return (
    <ViewTransition key={pfad} default="none">
      <span hidden />
    </ViewTransition>
  );
}
