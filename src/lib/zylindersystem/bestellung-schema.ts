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

/**
 * Schema einer Bestellung. `gruppenSchluesselMax` ist die Formgrenze der Schlüssel einer Gruppe: 999 wie
 * bei BKS PZ 88 (Schlüssel je Schließung); bei Magtec gelten die Schlüssel je Zylinder, dort liegt die
 * fachliche Grenze einer vollen Gruppe darüber.
 */
export function systemBestellungSchema(gruppenSchluesselMax = 999) {
  return z.discriminatedUnion('weg', [
    z.object({
      weg: z.literal('einzel'),
      zylinder: z.array(systemZylinderSchema.extend({ schluessel: z.number().int().min(0).max(999) })).max(100),
    }),
    z.object({
      weg: z.literal('sperr'),
      gruppen: z
        .array(
          z.object({
            uid: z.string().max(80),
            name: z.string().max(200),
            schluessel: z.number().int().min(0).max(gruppenSchluesselMax),
            zylinder: z.array(systemZylinderSchema).max(100),
          }),
        )
        .max(50),
    }),
  ]);
}

/** Formgrenze der Gruppenschlüssel bei Systemen mit Schlüsseln je Zylinder (20 Zylinder × 50 Schlüssel). */
export const GRUPPEN_SCHLUESSEL_JE_ZYLINDER_MAX = 9999;
