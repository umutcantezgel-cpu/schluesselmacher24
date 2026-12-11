import { MAGTEC_PROFIL } from '@/lib/abus-magtec/profil';
import { PZ88_PROFIL } from '@/lib/bks-pz88/profil';

import type { SystemProfil } from './typen';

/* ==========================================================================
   Zylindersysteme: festgeschriebene Positionen erkennen (Druckansicht, PDF, Produktionsliste).

   BKS PZ 88 und ABUS Magtec werden als `zylinder-schliessung` festgeschrieben (keine neue Auswahl im
   Backend, keine Migration). An der Kennung erkennt die Ausgabe, welches System es ist, und gibt der
   Position ihren eigenen Namen, damit die Werkstatt sie nicht mit gleichschließenden Zylindern verwechselt.
   ========================================================================== */

/** Kennungen der Positionen je System beginnen mit diesem Präfix (`bks-pz88-einzel`, `abus-magtec-gleich`). */
const SYSTEME: ReadonlyArray<readonly [string, SystemProfil]> = [
  ['bks-pz88-', PZ88_PROFIL],
  ['abus-magtec-', MAGTEC_PROFIL],
];

/** Profil zur Kennung einer festgeschriebenen Position, sonst `undefined`. */
export function systemZurPosition(productId: string | undefined): SystemProfil | undefined {
  const id = productId ?? '';
  return SYSTEME.find(([praefix]) => id.startsWith(praefix))?.[1];
}
