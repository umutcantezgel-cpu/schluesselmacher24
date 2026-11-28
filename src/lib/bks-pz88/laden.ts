import { z } from 'zod';

import type { BksPz88Daten } from './typen';

/* ==========================================================================
   BKS PZ 88: Daten laden und typisieren (Datenschicht, Server).

   Die Datenschicht liefert den Inhalt von `content/bks-pz88.json` (JSON-Modus) oder den
   Startbestand (Payload-Modus, solange es kein eigenes Global gibt). Diese Prüfung stellt sicher,
   dass jede Zahl da ist und zusammenpasst; sonst bricht sie mit einer klaren Meldung ab, statt
   mit einem falschen Preis weiterzurechnen. Eigene Zahlen kommen hier nicht hinzu (G9).
   ========================================================================== */

const cent = z.number().int().min(0);
const mm = z.number().int().positive();

const ausfuehrungSchema = z
  .object({
    id: z.string().min(1),
    servicetyp: z.number().int().positive(),
    bauform: z.enum(['doppelzylinder', 'knaufzylinder', 'halbzylinder']),
    funktion: z.string().min(1),
    label: z.string().min(1),
    funktionLabel: z.string().min(1),
    aussenMm: z.array(mm).min(1),
    innenMm: z.array(mm).min(1).optional(),
    gefahrenfunktionAufpreis: z.boolean().optional(),
  })
  .refine((a) => (a.bauform === 'halbzylinder') === (a.innenMm === undefined), {
    message: 'Nur der Halbzylinder hat kein Innenmaß.',
  });

const datenSchema = z.object({
  id: z.literal('bks-pz88'),
  name: z.string().min(1),
  angebot: z.string().min(1),
  lieferumfang: z.string().min(1),
  technischeGrundlage: z.string().min(1),
  preisstand: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  regeln: z
    .object({
      doppelzylinderCents: cent,
      gefahrenfunktionAufpreisCents: cent,
      knaufzylinderCents: cent,
      halbzylinderCents: cent,
      verlaengerungJeStufeUndSeiteCents: cent,
      grundMm: mm,
      stufeMm: mm,
      ersteStufeAbMm: mm,
      schluesselInklusive: z.number().int().min(0),
      schluesselCents: cent,
      schluesselMin: z.number().int().min(1),
      schluesselMax: z.number().int().min(1),
    })
    .refine((r) => r.schluesselMin <= r.schluesselMax, { message: 'Schlüssel: Mindestzahl über der Höchstzahl.' }),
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
 * Prüft und typisiert die Daten zu BKS PZ 88. Wirft bei unvollständigen oder widersprüchlichen Daten;
 * unbekannte Zusatzfelder (etwa `_quelle`) fallen weg.
 */
export function ladeBksPz88(roh: unknown): BksPz88Daten {
  const ergebnis = datenSchema.safeParse(roh);
  if (!ergebnis.success) {
    throw new Error(`Daten zu BKS PZ 88 unvollständig: ${ergebnis.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  const daten = ergebnis.data;
  const kennungen = daten.ausfuehrungen.map((a) => a.id);
  if (new Set(kennungen).size !== kennungen.length) throw new Error('Daten zu BKS PZ 88: Ausführung doppelt.');
  // Jedes wählbare Maß muss eine ganze Zahl von Stufen ergeben, sonst wäre der Preis nicht eindeutig.
  const { grundMm, stufeMm, ersteStufeAbMm } = daten.regeln;
  for (const a of daten.ausfuehrungen) {
    for (const wert of [...a.aussenMm, ...(a.innenMm ?? [])]) {
      if (wert >= ersteStufeAbMm && (wert - grundMm) % stufeMm !== 0) {
        throw new Error(`Daten zu BKS PZ 88: ${a.id} mit ${wert} mm passt nicht in die Stufen.`);
      }
    }
  }
  return daten;
}
