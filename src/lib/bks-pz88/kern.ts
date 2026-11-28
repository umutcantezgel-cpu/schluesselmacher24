import {
  BAUFORMEN,
  SYSTEM_GRENZEN,
  kennungMitPraefix,
  postenText as systemPostenText,
  type SystemAufstellung,
  type SystemBlock,
  type SystemPosten,
  type SystemSchluessel,
  type SystemZeile,
} from '@/lib/zylindersystem/kern';
import type { SystemAusfuehrung } from '@/lib/zylindersystem/typen';

import { PZ88_PROFIL } from './profil';

/* ==========================================================================
   BKS PZ 88: Fachkern (Paket B28-PZ88-01)

   Seit B28-MAGTEC-01 teilt PZ 88 Prüfung, Preisaufstellung und Ausgabe mit den übrigen Zylindersystemen
   (`src/lib/zylindersystem/kern.ts`). Diese Datei bindet nur, was PZ 88 eigen ist: Kennungspräfix,
   BKS-Servicetyp, Positionen und Hinweise (`profil.ts`). Preise und Maße kommen nur aus den Daten
   (`content/bks-pz88.json` über die Datenschicht); diese Datei enthält keine Preiszahl.

   Preisformel der Preisliste: Stufen(x) = 0 unter `ersteStufeAbMm`, sonst (x − grundMm) / stufeMm.
   Stückpreis = Grundpreis + Zuschlag je Stufe und Seite × (Stufen(außen) + Stufen(innen)).
   Schlüssel: je Schließung frei wählbar, einige enthalten, jeder weitere einzeln. Einzelschließung:
   jeder Zylinder ist eine eigene Schließung. Sperrschließung: einmal je Gruppe.
   ========================================================================== */

export {
  SCHLIESSANLAGEN_ANFRAGE,
  abPreisCents,
  angeboteneBauformen,
  aufstellungZeilen,
  ausfuehrungVon,
  ausfuehrungenDerBauform,
  ausfuehrungsName,
  bereinigteBestellung,
  bestellDetails,
  bestellungProblem,
  bestellungsProbleme,
  grundpreisCents,
  gruppenTitel,
  hatInnenmass,
  istAngeboten,
  massBezeichnung,
  masseBereich,
  masseText,
  mitAusfuehrung,
  naechstesMass,
  neueUid,
  neuerZylinder,
  preisAufstellung,
  schluesselProblem,
  schluesselRechnung,
  schluesselText,
  startSchluessel,
  stueckpreisCents,
  stufen,
  zylinderAnzahl,
  zylinderInGruppe,
  zylinderProblem,
  zylinderTitel,
} from '@/lib/zylindersystem/kern';

/**
 * Grenzen eines Bestellwegs. Keine Preise, sondern Schutz vor Unsinn (der Inhaberin als Rückfrage
 * gemeldet): Darüber führt der Weg in die kostenlose Anfrage für Schließanlagen.
 */
export const PZ88_GRENZEN = SYSTEM_GRENZEN;

/** Festgeschriebene Position je Weg: Kennung, Bezeichnung, Konfigurator. */
export const PZ88_POSITION = PZ88_PROFIL.position;

/** Lieferumfang laut Preisliste („Sperrschließung ohne Sicherungskarte, Ausführung Messing vernickelt“). */
export const PZ88_AUSFUEHRUNG = PZ88_PROFIL.ausfuehrung;

/** Hinweis in beiden Wegen (Briefing: Berechtigungsprüfung bei Nachbestellungen, R13). Keine weiteren Zusagen. */
export const PZ88_NACHBESTELLUNG = PZ88_PROFIL.nachbestellung;

export const PZ88_BAUFORMEN = BAUFORMEN;

/** Kennung einer Variante: `PZ88-<typ>-<außen>-<innen>`, beim Halbzylinder `PZ88-<typ>-<maß>`. */
export function variantenKennung(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): string {
  return kennungMitPraefix(PZ88_PROFIL.kennungPraefix, a, aussenMm, innenMm);
}

/** „2 × Doppelzylinder, Standard · BKS-Servicetyp 8890 · außen 31 mm / innen 35 mm · je 32,90 €“. */
export function postenText(p: SystemPosten): string {
  return systemPostenText(p, PZ88_PROFIL.typBezeichnung);
}

export type Pz88Posten = SystemPosten;
export type Pz88Schluessel = SystemSchluessel;
export type Pz88Block = SystemBlock;
export type Pz88Aufstellung = SystemAufstellung;
export type Pz88Zeile = SystemZeile;
