'use client';

import dynamic from 'next/dynamic';

import { useBewegung } from './use-bewegung';

/** Rückfall mit Feder, nur für Browser ohne Scroll-Timeline nachgeladen (Z-09, A-164). */
const Linie = dynamic(() => import('./scroll-hud-linie').then((modul) => modul.ScrollHudLinie), { ssr: false });

/**
 * Scroll-HUD (Motion-Paket M7): 2 px hohe Fortschrittslinie ganz oben, folgt dem Lesefortschritt der Seite
 * über eine Feder (Steifigkeit 300, Dämpfung 35). Einfarbig in `--accent` (Dokument 06, Abschnitt 14: kein
 * Verlauf; `primary` bleibt Handlungen vorbehalten). Rein schmückend, nur bei Bewegung „an“.
 */
export function ScrollHud() {
  const bewegung = useBewegung();
  if (bewegung !== 'an') return null;
  // Mit Scroll-Timeline läuft die Linie ganz im Compositor (globals.css, .sm24-scroll-hud);
  // die Feder bleibt Rückfall für Browser ohne `animation-timeline`.
  if (typeof CSS !== 'undefined' && CSS.supports('animation-timeline: scroll()')) {
    return (
      <div
        aria-hidden="true"
        data-nicht-drucken=""
        className="sm24-scroll-hud pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-accent"
      />
    );
  }
  return <Linie />;
}
