/* ==========================================================================
   BKS PZ 88 (Paket B28-PZ88-01): Typen der Daten und der Bestellung.

   Die Daten kommen aus `content/bks-pz88.json` über die Datenschicht (`getBksPz88`). Alle Preise
   und Maße darin sind Werte der Inhaberin (G9); hier steht keine Zahl. Seit B28-MAGTEC-01 sind es
   Fälle der gemeinsamen Typen der Zylindersysteme (`src/lib/zylindersystem/typen.ts`).
   Reine Typen, ohne Laufzeitcode: im Browser und auf dem Server nutzbar.
   ========================================================================== */

import type {
  SystemAusfuehrung,
  SystemBauform,
  SystemBestellung,
  SystemEinzelZylinder,
  SystemGruppe,
  SystemRegeln,
  SystemWeg,
  SystemZylinder,
  ZylinderSystemDaten,
} from '@/lib/zylindersystem/typen';

export type Pz88Bauform = SystemBauform;

/** Preisregeln und Schlüsselregeln der Preisliste (Schlüssel je Zylinder, E-01). */
export type Pz88Regeln = SystemRegeln;

/** Eine angebotene Ausführung (BKS-Servicebaureihe) mit ihren wählbaren Maßen. */
export interface Pz88Ausfuehrung extends SystemAusfuehrung {
  /** BKS-Servicetyp, z. B. 8893. */
  servicetyp: number;
}

/** Hinweise der Preisliste, wortgleich angezeigt. */
export interface Pz88Hinweise {
  knauf: string;
  halb: string;
  gfEinseitig: string;
  verlaengerung: string;
  schluessel: string;
  freilauf: string;
}

/** Alles, was die Preisliste zu BKS PZ 88 festlegt, samt Profil (Wortlaut, Kennungen). */
export interface BksPz88Daten extends ZylinderSystemDaten {
  technischeGrundlage: string;
  /** Verkürztes Außenmaß (27 mm): Damit ist eine beidseitige Gefahrenfunktion technisch nicht möglich (REQ-23). */
  kurzmassMm: number;
  ausfuehrungen: Pz88Ausfuehrung[];
  hinweise: Pz88Hinweise;
}

/* ---------- Bestellung ---------------------------------------------------- */

/** Bestellweg: jeder Zylinder mit eigener Schließung oder alle Zylinder mit demselben Schlüssel. */
export type Pz88Weg = SystemWeg;

/** Ein Zylinder (mit Stückzahl) in einer Bestellung. */
export type Pz88Zylinder = SystemZylinder;

/** Zylinder der Einzelschließung: Schlüssel gehören zum Zylinder. */
export type Pz88EinzelZylinder = SystemEinzelZylinder;

/** Die Schließung der Gleichschließung: alle Zylinder schließen mit denselben Schlüsseln. */
export type Pz88Gruppe = SystemGruppe;

export type Pz88Bestellung = SystemBestellung;
