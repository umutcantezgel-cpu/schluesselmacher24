import { formatCents, formatMillimeter } from '@/lib/format';

import { ausfuehrungVon } from './masse';
import type { SystemAusfuehrung, SystemZeile, SystemZylinder, ZylinderSystemDaten } from './typen';

/* ==========================================================================
   Zylindersysteme: Zubehör zum Zylinder (REQ-31 Stulpschraube, REQ-32 Vorhängeschloss).

   Beides steht als Feld an der Zylinderzeile, gilt je Stück und erscheint in Übersicht, Warenkorb, Kasse,
   Bestelldetails, PDF und Druckansicht als eigene Zeile. Nennen die Daten keinen Preis, ist es ein
   unverbindlicher Wunsch außerhalb der Summe (R9). Kein Herstellername. Rein, ohne React und ohne Server.
   ========================================================================== */

type ZubehoerDaten = Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'zubehoer'>;

/** Mögliche Länge einer alten Stulpschraube in ganzen Millimetern (Schutz vor Tippfehlern). */
export const STULPSCHRAUBE_MM = { min: 20, max: 150 } as const;

const OHNE_PREIS = 'unverbindlicher Wunsch, Preis auf Anfrage, nicht in der Summe';

/** Passt das Vorhängeschloss zu diesem Zylinder? Nur der Halbzylinder mit genau dem einen Maß. */
export function vorhaengeschlossPasst(daten: ZubehoerDaten, z: Pick<SystemZylinder, 'ausfuehrung' | 'aussenMm'>): boolean {
  const a: SystemAusfuehrung | undefined = ausfuehrungVon(daten, z.ausfuehrung);
  return a?.bauform === 'halbzylinder' && z.aussenMm === daten.zubehoer?.vorhaengeschloss?.halbzylinderAussenMm;
}

/** Problem des Zubehörs an einem Zylinder in einem Satz oder `null`. */
export function zubehoerProblem(daten: ZubehoerDaten, z: SystemZylinder): string | null {
  if (z.stulpschraube) {
    if (!daten.zubehoer?.stulpschraube) return `Eine Stulpschraube bieten wir bei ${daten.name} nicht an.`;
    const { laengeMm } = z.stulpschraube;
    const { min, max } = STULPSCHRAUBE_MM;
    if (laengeMm !== null && (!Number.isInteger(laengeMm) || laengeMm < min || laengeMm > max)) {
      return `Bitte geben Sie die Länge der alten Stulpschraube in ganzen Millimetern von ${min} bis ${max} an.`;
    }
  }
  if (z.vorhaengeschloss && !vorhaengeschlossPasst(daten, z)) {
    const mass = daten.zubehoer?.vorhaengeschloss?.halbzylinderAussenMm;
    return mass === undefined
      ? `Ein Vorhängeschloss bieten wir bei ${daten.name} nicht an.`
      : `Das Vorhängeschloss passt nur zum Halbzylinder mit ${formatMillimeter(mass)} Schlüsselseite. Längere Halbzylinder stehen über und blockieren.`;
  }
  return null;
}

/** Entfernt ein Vorhängeschloss, das nach einem Wechsel von Bauform oder Maß nicht mehr passt. */
export function ohneUnpassendes<T extends SystemZylinder>(daten: ZubehoerDaten, z: T): T {
  if (!z.vorhaengeschloss || vorhaengeschlossPasst(daten, z)) return z;
  const rest = { ...z };
  delete rest.vorhaengeschloss;
  return rest;
}

/** Preis des Zubehörs je Zylinder; ohne Preis in den Daten 0. */
export function zubehoerCents(daten: ZubehoerDaten, z: SystemZylinder): number {
  const schraube = daten.zubehoer?.stulpschraube;
  return (
    (z.stulpschraube && !schraube?.imLieferumfang ? (schraube?.preisCents ?? 0) : 0)
    + (z.vorhaengeschloss ? (daten.zubehoer?.vorhaengeschloss?.preisCents ?? 0) : 0)
  );
}

const preisText = (preisCents: number | undefined): string => (preisCents === undefined ? OHNE_PREIS : `je ${formatCents(preisCents)}`);

/** Zeilen des Zubehörs zu einem Zylinder (Stückzahl wie der Zylinder); leer ohne Zubehör. */
export function zubehoerZeilen(daten: ZubehoerDaten, z: SystemZylinder): SystemZeile[] {
  const zeilen: SystemZeile[] = [];
  const schraube = daten.zubehoer?.stulpschraube;
  if (z.stulpschraube && schraube) {
    const { laengeMm } = z.stulpschraube;
    const alt = laengeMm === null ? null : formatMillimeter(laengeMm);
    if (schraube.imLieferumfang) {
      zeilen.push({ label: 'Stulpschraube', value: alt ? `liegt bei · Länge der alten Schraube ${alt}` : 'liegt bei' });
    } else {
      const laenge = alt ? `Länge wie die alte Schraube, ${alt}` : `Länge ${formatMillimeter(schraube.empfehlungMm)} (Empfehlung)`;
      zeilen.push({ label: 'Stulpschraube', value: `${z.menge} × neu · ${laenge} · ${preisText(schraube.preisCents)}` });
    }
  }
  const schloss = daten.zubehoer?.vorhaengeschloss;
  if (z.vorhaengeschloss && schloss) {
    zeilen.push({
      label: 'Vorhängeschloss',
      value: `${z.menge} × passend zum Halbzylinder mit ${formatMillimeter(schloss.halbzylinderAussenMm)} Schlüsselseite · ${preisText(schloss.preisCents)}`,
    });
  }
  return zeilen;
}
