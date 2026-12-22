import { z } from 'zod';

import { NUR_HALB_OHNE_INNEN, ausfuehrungFelder, ladeSystem, mmSchema, nurHalbOhneInnen, regelnSchema, zubehoerSchema } from '@/lib/zylindersystem/laden';

import { PZ88_PROFIL } from './profil';
import type { BksPz88Daten } from './typen';

/* ==========================================================================
   BKS PZ 88: Daten laden und typisieren (Datenschicht, Server).

   Die Datenschicht liefert den Inhalt von `content/bks-pz88.json` (JSON-Modus) oder die Preisregeln
   aus dem Global „Zylindersysteme“ mit den Texten der Datei (Payload-Modus, B28-PZ88-02). Diese Prüfung stellt sicher,
   dass jede Zahl da ist und zusammenpasst; sonst bricht sie mit einer klaren Meldung ab, statt
   mit einem falschen Preis weiterzurechnen. Eigene Zahlen kommen hier nicht hinzu (G9). Die Prüfung
   selbst teilt PZ 88 mit den übrigen Zylindersystemen (`src/lib/zylindersystem/laden.ts`).
   ========================================================================== */

// Reihenfolge der Felder wie in der Datei (Servicetyp gleich nach der Kennung).
const { id, ...weitereFelder } = ausfuehrungFelder;
const ausfuehrungSchema = z
  .object({ id, servicetyp: z.number().int().positive(), ...weitereFelder, beschreibung: z.string().min(1).optional() })
  .refine(nurHalbOhneInnen, NUR_HALB_OHNE_INNEN);

const datenSchema = z.object({
  id: z.literal('bks-pz88'),
  name: z.string().min(1),
  angebot: z.string().min(1),
  lieferumfang: z.string().min(1),
  technischeGrundlage: z.string().min(1),
  preisstand: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  kurzmassMm: mmSchema,
  zubehoer: zubehoerSchema.optional(),
  regeln: regelnSchema,
  ausfuehrungen: z.array(ausfuehrungSchema).min(1),
  hinweise: z.object({
    knauf: z.string().min(1),
    halb: z.string().min(1),
    gfEinseitig: z.string().min(1),
    verlaengerung: z.string().min(1),
    schluessel: z.string().min(1),
    freilauf: z.string().min(1),
  }),
});

/**
 * Sicherheitsregel (REQ-23, Vorgabe des Inhabers vom 21.12.2026): Beidseitige Gefahrenfunktion gibt es nur über dem
 * Kurzmaß, einseitige nur mit dem Kurzmaß außen. Sie steht im Laden, damit auch ein Eintrag im Admin sie nicht
 * aufheben kann; Oberfläche, Warenkorb und Server rechnen nur mit geladenen Daten.
 */
function gefahrenfunktionPruefen({ kurzmassMm, ausfuehrungen }: Pick<BksPz88Daten, 'kurzmassMm' | 'ausfuehrungen'>): void {
  for (const a of ausfuehrungen) {
    const beidseitigZuKurz = a.funktion === 'gf-beidseitig' && [...a.aussenMm, ...(a.innenMm ?? [])].some((mm) => mm <= kurzmassMm);
    const einseitigFalsch = a.funktion === 'gf-einseitig-aussen' && a.aussenMm.some((mm) => mm !== kurzmassMm);
    if (beidseitigZuKurz || einseitigFalsch) {
      throw new Error(
        `Beidseitige Gefahrenfunktion ist mit ${kurzmassMm} mm technisch nicht möglich. Bitte ${kurzmassMm} mm nur bei `
          + `„Einseitige Gefahrenfunktion außen“ führen, dort außen als einziges Maß.`,
      );
    }
  }
}

/**
 * Prüft und typisiert die Daten zu BKS PZ 88. Wirft bei unvollständigen oder widersprüchlichen Daten;
 * unbekannte Zusatzfelder (etwa `_quelle`) fallen weg.
 */
export function ladeBksPz88(roh: unknown): BksPz88Daten {
  const daten = ladeSystem(roh, datenSchema, 'BKS PZ 88', PZ88_PROFIL);
  gefahrenfunktionPruefen(daten);
  return daten;
}
