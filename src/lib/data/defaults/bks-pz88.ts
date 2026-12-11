import roh from '../../../../content/bks-pz88.json';

import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';

/**
 * Startbestand BKS PZ 88 (Paket B28-PZ88-01): die einzige Stelle mit statischem Import der
 * Preisliste. Die Datenschicht liest im JSON-Modus `content/bks-pz88.json` selbst. Im Payload-Modus
 * kommen die Preisregeln seit B28-PZ88-02 aus dem Global „Zylindersysteme“; dieser Bestand ist dessen
 * Startwert, liefert die Texte und gilt, solange das Global leer ist.
 */
export function bksPz88(): BksPz88Daten {
  return ladeBksPz88(roh);
}
