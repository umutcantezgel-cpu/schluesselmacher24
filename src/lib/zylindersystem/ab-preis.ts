import { abPreisCents, stueckpreisCents } from './kern';
import { ausfuehrungVon, innenMasseZu, kurzmassVon, massFehlt } from './masse';
import type { SystemAusfuehrung, SystemBestellung, SystemZylinder, ZylinderSystemDaten } from './typen';

/* ==========================================================================
   Zylindersysteme: Preise vor und an der Maßwahl (Wettbewerbs-Check, Prinzipien 1 und 2).

   Solange ein Maß fehlt, zeigt der Konfigurator „ab …“: dieselbe Rechnung mit den kleinsten Maßen an den leeren
   Stellen. An jedem Maß steht sein Aufpreis gegenüber dem kleinsten Maß der Ausführung. Beides rechnet nur die
   Preisfunktion des Fachkerns; diese Datei enthält keine Preiszahl.
   ========================================================================== */

type PreisDaten = Pick<ZylinderSystemDaten, 'ausfuehrungen' | 'regeln'>;

/** Zylinder mit den kleinsten Maßen an den leeren Stellen; ohne Lücke unverändert. Nur für die Anzeige, nie bestellbar. */
export function mitKleinstenMassen<T extends SystemZylinder>(daten: Pick<PreisDaten, 'ausfuehrungen'>, z: T): T {
  const a = ausfuehrungVon(daten, z.ausfuehrung);
  if (!a || !massFehlt(z)) return z;
  const aussenMm = z.aussenMm || Math.min(...a.aussenMm);
  return { ...z, aussenMm, ...(z.innenMm === 0 ? { innenMm: Math.min(...innenMasseZu(a, aussenMm)) } : {}) };
}

/** Bestellung für die Anzeige „ab …“: jeder Zylinder mit `mitKleinstenMassen`. */
export function abBestellung(daten: Pick<PreisDaten, 'ausfuehrungen'>, b: SystemBestellung): SystemBestellung {
  return b.weg === 'einzel'
    ? { ...b, zylinder: b.zylinder.map((z) => mitKleinstenMassen(daten, z)) }
    : { ...b, gruppen: b.gruppen.map((g) => ({ ...g, zylinder: g.zylinder.map((z) => mitKleinstenMassen(daten, z)) })) };
}

/** Aufpreis eines Außenmaßes gegenüber dem kleinsten Maß der Ausführung; `null` = Preis auf Anfrage. */
export function aussenAufpreisCents(daten: PreisDaten, a: SystemAusfuehrung, aussenMm: number): number | null {
  const innenMm = a.innenMm ? Math.min(...innenMasseZu(a, aussenMm)) : undefined;
  const preis = stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm, innenMm });
  return preis === null ? null : preis - abPreisCents(daten, a);
}

/**
 * Aufpreis eines Innenmaßes gegenüber dem kleinsten, das es zum gewählten Außenmaß gibt; `null` = Preis auf Anfrage.
 * Nur bei einem verkürzten Außenmaß hängt er davon ab, sonst rechnet jede Seite für sich.
 */
export function innenAufpreisCents(daten: PreisDaten, a: SystemAusfuehrung, aussenMm: number, innenMm: number): number | null {
  const aussen = kurzmassVon(a, aussenMm, innenMm) ? aussenMm : Math.min(...a.aussenMm);
  const preis = (mm: number) => stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm: aussen, innenMm: mm });
  const [gewaehlt, kleinstes] = [preis(innenMm), preis(Math.min(...innenMasseZu(a, aussen)))];
  return gewaehlt === null || kleinstes === null ? null : gewaehlt - kleinstes;
}
