import 'server-only';

import { getSettings } from '@/lib/data';
import type { Vorgaenge } from '@/payload-types';

import type { KontoSitzung } from './konto';
import { vorgangFuerKunden, type VorgangFuerKunden } from './kunden-ansicht';

/*
 * Vorgänge im Kundenkonto (E-14, Konzept Abschnitt 6). Jede Abfrage filtert nach dem Vergleichswert der Adresse aus der
 * Sitzung, auf Gleichheit. Aus dem Browser kommen nur Seitenzahl und Vorgangsnummer. Fremd und nicht vorhanden sind
 * nicht zu unterscheiden: Beides ist `null`.
 */

/** Vorgänge je Seite der Übersicht. */
export const VORGAENGE_JE_SEITE = 20;

async function lesen(sitzung: KontoSitzung, seite: number, nummer?: string) {
  const { payloadInstanz } = await import('@/lib/data/payload-adapter');
  const payload = await payloadInstanz();
  return payload.find({
    collection: 'vorgaenge',
    where: {
      and: [
        { 'kontakt.emailSchluessel': { equals: sitzung.emailSchluessel } },
        ...(nummer === undefined ? [] : [{ nummer: { equals: nummer } }]),
      ],
    },
    sort: '-createdAt',
    limit: VORGAENGE_JE_SEITE,
    page: seite,
    depth: 0,
    overrideAccess: true,
  });
}

async function ansichten(docs: Vorgaenge[]): Promise<VorgangFuerKunden[]> {
  const [{ vorgangZuSeite }, settings] = await Promise.all([
    import('@/lib/data/payload-mapping'),
    getSettings().catch(() => null),
  ]);
  return docs.map((doc) => vorgangFuerKunden(vorgangZuSeite(doc), settings));
}

/** Eine Seite der eigenen Vorgänge, neueste zuerst. */
export async function vorgaengeImKonto(
  sitzung: KontoSitzung,
  seite = 1,
): Promise<{ vorgaenge: VorgangFuerKunden[]; seite: number; seiten: number; gesamt: number }> {
  const ergebnis = await lesen(sitzung, seite);
  return {
    vorgaenge: await ansichten(ergebnis.docs),
    seite: ergebnis.page ?? 1,
    seiten: ergebnis.totalPages,
    gesamt: ergebnis.totalDocs,
  };
}

/** Ein eigener Vorgang; `null`, wenn es ihn nicht gibt oder er zu einer anderen Adresse gehört. */
export async function vorgangImKonto(sitzung: KontoSitzung, nummer: string): Promise<VorgangFuerKunden | null> {
  if (nummer.length > 40) return null;
  const { docs } = await lesen(sitzung, 1, nummer);
  return docs[0] ? (await ansichten([docs[0]]))[0] : null;
}
