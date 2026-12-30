import { z } from 'zod';

import type { SystemModell, SystemProfil, SystemRegeln } from './typen';

/* ==========================================================================
   Zylindersysteme: Bausteine zum Laden und Prüfen der Daten (Datenschicht, Server).

   Jedes System beschreibt seine Datei mit diesen Bausteinen (Regeln, Ausführungen) und lädt sie mit
   `ladeSystem`. Die Prüfung stellt sicher, dass jede Zahl da ist und zusammenpasst; sonst bricht sie mit
   einer klaren Meldung ab, statt mit einem falschen Preis weiterzurechnen. Eigene Zahlen kommen hier
   nicht hinzu (G9). Unbekannte Zusatzfelder (etwa `_quelle`) fallen weg; das Profil hängt sich an.
   ========================================================================== */

export const centSchema = z.number().int().min(0);
export const mmSchema = z.number().int().positive();

export const regelnSchema = z
  .object({
    doppelzylinderCents: centSchema,
    gefahrenfunktionAufpreisCents: centSchema,
    freilaufAufpreisCents: centSchema.optional(),
    knaufzylinderCents: centSchema,
    halbzylinderCents: centSchema,
    verlaengerungJeStufeUndSeiteCents: centSchema,
    grundMm: mmSchema,
    stufeMm: mmSchema,
    ersteStufeAbMm: mmSchema,
    schluesselInklusive: z.number().int().min(0),
    schluesselCents: centSchema,
    schluesselMin: z.number().int().min(1),
    schluesselMax: z.number().int().min(1),
  })
  .refine((r) => r.schluesselMin <= r.schluesselMax, { message: 'Schlüssel: Mindestzahl über der Höchstzahl.' });

/** Zubehör eines Systems (REQ-31, REQ-32); ohne `preisCents` nur als unverbindlicher Wunsch. */
export const zubehoerSchema = z.object({
  stulpschraube: z.object({ imLieferumfang: z.boolean(), empfehlungMm: mmSchema, preisCents: centSchema.optional() }).optional(),
  vorhaengeschloss: z.object({ halbzylinderAussenMm: mmSchema, preisCents: centSchema.optional() }).optional(),
});

/** Modelle eines Systems mit eigenen Grundpreisen (A-202). */
export const modelleSchema = z
  .array(
    z.object({
      id: z.string().min(1).max(40),
      name: z.string().min(1),
      technik: z.string().min(1),
      kennungPraefix: z.string().min(1).optional(),
      // Nur das erste Modell darf fehlen: Es rechnet mit den Grundpreisen des Systems.
      regeln: z.object({ doppelzylinderCents: centSchema, knaufzylinderCents: centSchema, halbzylinderCents: centSchema }).optional(),
    }),
  )
  .min(1)
  .refine((liste) => new Set(liste.map((m) => m.id)).size === liste.length, { message: 'Modell doppelt.' })
  .refine((liste) => liste.every((m, i) => i === 0 || m.regeln), { message: 'Ab dem zweiten Modell sind eigene Grundpreise Pflicht.' });

/** Jedes Modell mit seinen Grundpreisen, das erste mit denen des Systems. */
export function modelleMitPreisen(modelle: z.infer<typeof modelleSchema>, regeln: SystemRegeln): SystemModell[] {
  const { doppelzylinderCents, knaufzylinderCents, halbzylinderCents } = regeln;
  return modelle.map((m) => ({ ...m, regeln: m.regeln ?? { doppelzylinderCents, knaufzylinderCents, halbzylinderCents } }));
}

/** Felder jeder Ausführung; ein System ergänzt seine eigenen (Herstellertyp, Kürzel, Beschreibung). */
export const ausfuehrungFelder = {
  id: z.string().min(1),
  bauform: z.enum(['doppelzylinder', 'knaufzylinder', 'halbzylinder']),
  funktion: z.string().min(1),
  label: z.string().min(1),
  funktionLabel: z.string().min(1),
  aussenMm: z.array(mmSchema).min(1),
  innenMm: z.array(mmSchema).min(1).optional(),
  gefahrenfunktionAufpreis: z.boolean().optional(),
  freilaufAufpreis: z.boolean().optional(),
  sondermassAbMm: mmSchema.optional(),
};

/** Nur der Halbzylinder hat kein wählbares Innenmaß. */
export function nurHalbOhneInnen(a: { bauform: string; innenMm?: unknown }): boolean {
  return (a.bauform === 'halbzylinder') === (a.innenMm === undefined);
}
export const NUR_HALB_OHNE_INNEN = { message: 'Nur der Halbzylinder hat kein Innenmaß.' };

interface GeladeneDaten {
  regeln: { grundMm: number; stufeMm: number; ersteStufeAbMm: number; freilaufAufpreisCents?: number };
  ausfuehrungen: Array<{ id: string; aussenMm: number[]; innenMm?: number[]; freilaufAufpreis?: boolean }>;
}

/**
 * Prüft und typisiert die Daten eines Systems. Wirft bei unvollständigen oder widersprüchlichen Daten mit
 * „Daten zu <titel> …“; hängt das Profil des Systems an.
 */
export function ladeSystem<T extends GeladeneDaten>(roh: unknown, schema: z.ZodType<T>, titel: string, profil: SystemProfil): T & { profil: SystemProfil } {
  const ergebnis = schema.safeParse(roh);
  if (!ergebnis.success) {
    throw new Error(`Daten zu ${titel} unvollständig: ${ergebnis.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ')}`);
  }
  const daten = ergebnis.data;
  const kennungen = daten.ausfuehrungen.map((a) => a.id);
  if (new Set(kennungen).size !== kennungen.length) throw new Error(`Daten zu ${titel}: Ausführung doppelt.`);
  // Jedes wählbare Maß muss eine ganze Zahl von Stufen ergeben, sonst wäre der Preis nicht eindeutig.
  const { grundMm, stufeMm, ersteStufeAbMm } = daten.regeln;
  for (const a of daten.ausfuehrungen) {
    // Ein vergessener Aufpreis darf nie zum Verkauf ohne ihn führen.
    if (a.freilaufAufpreis && daten.regeln.freilaufAufpreisCents === undefined) throw new Error(`Daten zu ${titel}: Der Aufpreis für die Freilaufkupplung fehlt.`);
    for (const wert of [...a.aussenMm, ...(a.innenMm ?? [])]) {
      if (wert >= ersteStufeAbMm && (wert - grundMm) % stufeMm !== 0) {
        throw new Error(`Daten zu ${titel}: ${a.id} mit ${wert} mm passt nicht in die Stufen.`);
      }
    }
  }
  return { ...daten, profil };
}
