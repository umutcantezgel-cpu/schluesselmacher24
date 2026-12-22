import type { MediaImage } from '@/lib/types';

/* ==========================================================================
   Bilder des Medien-Pakets in Formularen und Konfiguratoren (REQ-06, REQ-18, REQ-64)

   Diese Bausteine laufen im Browser, das Bildregister bleibt auf dem Server (`register-grenze.test.ts`). Darum steht
   hier wie in `visual/moment-bild.tsx` nur das einzelne Bild: statischer Import des Masters, Alternativtext und Maße
   wie im Register. Ohne Eintrag zeigt die Stelle weiter ihre Zeichnung. Kommt ein Bild ins Register und fehlt hier,
   schlägt `medienstellen.test.ts` an.
   ========================================================================== */

/** Katalognummern, deren Platz im Browser gezeichnet wird. */
export type Formularbild = 'M07' | 'M08' | 'M09' | 'M10' | 'P02' | 'P03' | 'P04';

export const FORMULARBILDER: Readonly<Partial<Record<Formularbild, MediaImage>>> = {};
