import roh from '../../../../content/bks-pz88.json';

import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';

/**
 * Startbestand BKS PZ 88 (Paket B28-PZ88-01): die einzige Stelle mit statischem Import der
 * Preisliste. Die Datenschicht liest im JSON-Modus `content/bks-pz88.json` selbst; im Payload-Modus
 * gilt dieser Bestand, solange kein eigenes Global die Regeln liefert (keine Schemaänderung).
 */
export function bksPz88(): BksPz88Daten {
  return ladeBksPz88(roh);
}
