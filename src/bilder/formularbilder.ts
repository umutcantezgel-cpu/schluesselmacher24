import type { StaticImageData } from 'next/image';

import type { MediaImage } from '@/lib/types';

import halbzylinderSchloss from './kategorien/sm24-k55-vorhaengeschloss-halbzylinder.webp';
import aufmass from './kategorien/sm24-k57-aufmass-zeichen.webp';
import stulpschrauben from './kategorien/sm24-k56-stulpschrauben-neu.webp';
import spitze from './leistungen/sm24-l61-foto-spitze-von-vorn.webp';
import karten from './leistungen/sm24-l62-sicherungskarte-beide-seiten.webp';
import seite1 from './leistungen/sm24-l70-foto-seite-1.webp';
import seite2 from './leistungen/sm24-l71-foto-seite-2.webp';

/* ==========================================================================
   Bilder des Medien-Pakets in Formularen und Konfiguratoren (REQ-06, REQ-18, REQ-64)

   Diese Bausteine laufen im Browser, das Bildregister bleibt auf dem Server (`register-grenze.test.ts`). Darum steht
   hier wie in `visual/moment-bild.tsx` nur das einzelne Bild: statischer Import des Masters, Alternativtext und Maße
   wie im Register. Ohne Eintrag zeigt die Stelle weiter ihre Zeichnung. Kommt ein Bild ins Register und fehlt hier,
   schlägt `medienstellen.test.ts` an.
   ========================================================================== */

/** Katalognummern, deren Platz im Browser gezeichnet wird. */
export type Formularbild = 'M07' | 'M08' | 'M09' | 'M10' | 'P02' | 'P03' | 'P04';

const bild = (datei: StaticImageData, alt: string): MediaImage => ({ url: datei.src, alt, width: datei.width, height: datei.height });

export const FORMULARBILDER: Readonly<Partial<Record<Formularbild, MediaImage>>> = {
  M07: bild(spitze, 'Smartphone im Holzständer, auf dem Bildschirm die Spitze eines Hausschlüssels von vorn'),
  M08: bild(karten, 'Zwei leere weiße Karten im Scheckkartenformat neben einem Hausschlüssel'),
  M09: bild(seite1, 'Funkschlüssel flach von oben, die glatten Tasten zeigen zur Kamera'),
  M10: bild(seite2, 'Derselbe Funkschlüssel gewendet, die glatte Rückseite zeigt zur Kamera'),
  P02: bild(halbzylinderSchloss, 'Vorhängeschloss aus Stahl mit eingesetztem Halbzylinder, daneben ein Schlüssel'),
  P03: bild(stulpschrauben, 'Zwei neue Stulpschrauben neben einem Profilzylinder'),
  P04: bild(aufmass, 'Profilzylinder zwischen den Schenkeln eines Messschiebers'),
};
