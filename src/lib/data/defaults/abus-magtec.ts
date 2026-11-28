import roh from '../../../../content/abus-magtec.json';

import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';

/**
 * Startbestand ABUS Magtec.1500 (Paket B28-MAGTEC-01): die einzige Stelle mit statischem Import des
 * Preisrasters. Die Datenschicht liest im JSON-Modus `content/abus-magtec.json` selbst; im Payload-Modus
 * gilt dieser Bestand, solange kein eigenes Global die Regeln liefert (keine Schemaänderung).
 */
export function abusMagtec(): AbusMagtecDaten {
  return ladeAbusMagtec(roh);
}
