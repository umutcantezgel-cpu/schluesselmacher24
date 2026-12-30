import { z } from 'zod';

/* ==========================================================================
   Zylindersysteme: Form einer Bestellung aus dem Browser (Pakete B28-PZ88-01, B28-MAGTEC-01).

   Nur die Form. Ausführung, Maße, Stückzahlen, Schlüssel und Grenzen prüft der Fachkern mit
   verständlichen Meldungen; die Obergrenzen hier liegen deshalb darüber. Kasse (`submitOrder`) und
   Anfrage (`submitRecord`) prüfen mit demselben Schema.
   ========================================================================== */

export const systemZylinderSchema = z.object({
  uid: z.string().max(80),
  ausfuehrung: z.string().max(80),
  // Ab 1: Ein noch nicht gewähltes Maß steht im Konfigurator als 0 und kommt hier nie durch.
  aussenMm: z.number().int().min(1).max(400),
  innenMm: z.number().int().min(1).max(400).optional(),
  tuer: z.string().max(200).optional(),
  menge: z.number().int().min(1).max(999),
  // Zubehör (REQ-31, REQ-32): Fehlt es hier, entfernt zod es still und der Vorgang verliert den Wunsch.
  stulpschraube: z.object({ laengeMm: z.number().int().min(1).max(999).nullable() }).optional(),
  vorhaengeschloss: z.boolean().optional(),
});

/** Modell des Systems, etwa „magtec-2500“ (A-202); fehlt in älteren Bestellungen und bei BKS PZ 88. */
const modell = z.string().max(40).optional();

/** Schema einer Bestellung, für alle Zylindersysteme gleich. */
export const systemBestellungSchema = z.discriminatedUnion('weg', [
  z.object({
    modell,
    weg: z.literal('einzel'),
    zylinder: z.array(systemZylinderSchema.extend({ schluessel: z.number().int().min(0).max(999) })).max(100),
  }),
  z.object({
    modell,
    weg: z.literal('sperr'),
    gruppen: z
      .array(
        z.object({
          uid: z.string().max(80),
          name: z.string().max(200),
          // Die Schlüssel gelten je Zylinder (E-01): Eine volle Gruppe darf 20 × 50 Schlüssel haben.
          schluessel: z.number().int().min(0).max(9999),
          zylinder: z.array(systemZylinderSchema).max(100),
          // Vorhängeschlösser zur selben Schließung (A-202), immer als Anfrage.
          schloesser: z
            .array(z.object({ uid: z.string().max(80), artikel: z.string().max(40), tuer: z.string().max(200).optional(), menge: z.number().int().min(1).max(999) }))
            .max(50)
            .optional(),
        }),
      )
      .max(50),
  }),
]);
