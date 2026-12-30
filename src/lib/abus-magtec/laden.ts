import { z } from 'zod';

import { ABUS_SCHLOESSER } from '@/lib/abus/systeme';
import {
  NUR_HALB_OHNE_INNEN,
  ausfuehrungFelder,
  centSchema,
  ladeSystem,
  mmSchema,
  modelleMitPreisen,
  modelleSchema,
  nurHalbOhneInnen,
  regelnSchema,
  zubehoerSchema,
} from '@/lib/zylindersystem/laden';

import { nachbestellHinweis } from './fragen';
import { MAGTEC_PROFIL } from './profil';
import type { AbusMagtecDaten } from './typen';

/* ==========================================================================
   ABUS Magtec: Daten laden und typisieren (Datenschicht, Server).

   Wie bei BKS PZ 88: Jede Zahl muss da sein und zusammenpassen, sonst bricht das Laden mit klarer
   Meldung ab. Der Schalter `preiseBestaetigt` ist Pflicht, damit eine fehlende Angabe nie zum Verkauf
   führt. Eine feste zweite Seite hat nur der Halbzylinder (30/10 bis 70/10). Maße mit Preis beginnen beim Grundmaß;
   jedes andere Maß geht als Anfrage (`sondermassAbMm`, A-202). Die Vorhängeschlösser kommen aus der gemeinsamen
   Zuordnung der ABUS-Modelle, damit Sperrschließung und Schließanlage dieselbe nutzen.
   ========================================================================== */

const ausfuehrungSchema = z
  .object({
    ...ausfuehrungFelder,
    kuerzel: z.string().regex(/^[A-Z0-9]+$/),
    beschreibung: z.string().min(1),
    festesInnenMm: mmSchema.optional(),
  })
  .refine(nurHalbOhneInnen, NUR_HALB_OHNE_INNEN)
  .refine((a) => a.festesInnenMm === undefined || a.bauform === 'halbzylinder', {
    message: 'Eine feste zweite Seite hat nur der Halbzylinder.',
  });

const datenSchema = z.object({
  id: z.literal('abus-magtec'),
  name: z.string().min(1),
  angebot: z.string().min(1),
  lieferumfang: z.string().min(1),
  abgrenzung: z.string().min(1),
  laenge: z.string().min(1),
  preisstand: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  preiseBestaetigt: z.boolean(),
  nachbestellungSchluesselCents: centSchema,
  zubehoer: zubehoerSchema.optional(),
  regeln: regelnSchema,
  modelle: modelleSchema,
  ausfuehrungen: z.array(ausfuehrungSchema).min(1),
  hinweise: z.object({
    knauf: z.string().min(1),
    halb: z.string().min(1),
    verlaengerung: z.string().min(1),
    schluessel: z.string().min(1),
    freilauf: z.string().min(1),
    gefahrenfunktion: z.string().min(1),
    sondermasse: z.string().min(1),
    gruppe: z.string().min(1),
    nachbestellung: z.string().min(1),
    stahlsteg: z.string().min(1),
    umbau: z.string().min(1),
  }),
});

/** Maße mit Preis beginnen beim Grundmaß, auch bei einem Eintrag im Admin: 27 und 28 mm gehen nur als Anfrage. */
function massePruefen({ regeln, ausfuehrungen }: Pick<AbusMagtecDaten, 'regeln' | 'ausfuehrungen'>): void {
  for (const a of ausfuehrungen) {
    const zuKurz = [...a.aussenMm, ...(a.innenMm ?? [])].find((mm) => mm < regeln.grundMm);
    if (zuKurz !== undefined) {
      throw new Error(
        `${zuKurz} mm hat bei ABUS Magtec keinen Preis. Die Maße beginnen bei ${regeln.grundMm} mm je Seite; kürzere trägt `
          + 'der Kunde als anderes Maß ein und bekommt ein Angebot.',
      );
    }
  }
}

/**
 * Prüft und typisiert die Daten zu ABUS Magtec. Wirft bei unvollständigen oder widersprüchlichen
 * Daten; unbekannte Zusatzfelder (etwa `_quelle`) fallen weg. Hinweise, die Preise oder Texte der Daten nennen,
 * hängen hier am Profil, damit Konfigurator und Seite dieselbe Fassung zeigen.
 */
export function ladeAbusMagtec(roh: unknown): AbusMagtecDaten {
  const daten = ladeSystem(roh, datenSchema, 'ABUS Magtec', MAGTEC_PROFIL);
  massePruefen(daten);
  const modelle = modelleMitPreisen(daten.modelle, daten.regeln);
  return {
    ...daten,
    modelle,
    schloesser: ABUS_SCHLOESSER.filter((s) => s.modelle.some((id) => modelle.some((m) => m.id === id))).map(({ id, titel, umfang, masse, modelle: passend }) => ({
      id,
      titel,
      umfang,
      masse,
      modelle: passend,
    })),
    profil: { ...daten.profil, umbauHinweis: daten.hinweise.umbau, schluesselHinweis: nachbestellHinweis(daten) },
  };
}
