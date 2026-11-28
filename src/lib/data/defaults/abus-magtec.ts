import roh from '../../../../content/abus-magtec.json';

import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';

/**
 * Startbestand ABUS Magtec.1500 (Paket B28-MAGTEC-01): die einzige Stelle mit statischem Import des
 * Preisrasters. Die Datenschicht liest im JSON-Modus `content/abus-magtec.json` selbst. Im Payload-Modus
 * kommen die Preisregeln seit B28-PZ88-02 aus dem Global „Zylindersysteme“; dieser Bestand ist dessen
 * Startwert, liefert die Texte und gilt, solange das Global leer ist.
 */
export function abusMagtec(): AbusMagtecDaten {
  return ladeAbusMagtec(roh);
}
