/* ==========================================================================
   BKS PZ 88 (Paket B28-PZ88-01): Typen der Daten und der Bestellung.

   Die Daten kommen aus `content/bks-pz88.json` über die Datenschicht (`getBksPz88`). Alle Preise
   und Maße darin sind Werte der Inhaberin (G9); hier steht keine Zahl.
   Reine Typen, ohne Laufzeitcode: im Browser und auf dem Server nutzbar.
   ========================================================================== */

export type Pz88Bauform = 'doppelzylinder' | 'knaufzylinder' | 'halbzylinder';

/** Preisregeln und Schlüsselregeln der Preisliste. */
export interface Pz88Regeln {
  doppelzylinderCents: number;
  gefahrenfunktionAufpreisCents: number;
  knaufzylinderCents: number;
  halbzylinderCents: number;
  /** Zuschlag je Verlängerungsstufe und Seite. */
  verlaengerungJeStufeUndSeiteCents: number;
  /** Bezugsmaß der Stufenrechnung: Stufen(x) = (x − grundMm) / stufeMm ab `ersteStufeAbMm`. */
  grundMm: number;
  stufeMm: number;
  ersteStufeAbMm: number;
  /** Je Schließung enthaltene Schlüssel. */
  schluesselInklusive: number;
  /** Preis je weiterem Schlüssel. */
  schluesselCents: number;
  schluesselMin: number;
  schluesselMax: number;
}

/** Eine angebotene Ausführung (BKS-Servicebaureihe) mit ihren wählbaren Maßen. */
export interface Pz88Ausfuehrung {
  /** Kennung, z. B. „doppel-standard“. */
  id: string;
  /** BKS-Servicetyp, z. B. 8890. */
  servicetyp: number;
  bauform: Pz88Bauform;
  funktion: string;
  /** Bauform zum Anzeigen, z. B. „Doppelzylinder“. */
  label: string;
  /** Funktion zum Anzeigen, z. B. „Einseitige Gefahrenfunktion außen“. */
  funktionLabel: string;
  /** Wählbare Außenmaße in mm (beim Halbzylinder: das eine Maß der Schlüsselseite). */
  aussenMm: number[];
  /** Wählbare Innenmaße in mm; fehlt beim Halbzylinder (nur ein Maß). Beim Knaufzylinder die Knaufseite. */
  innenMm?: number[];
  /** Doppelzylinder mit Gefahrenfunktion: Aufpreis aus den Regeln. */
  gefahrenfunktionAufpreis?: boolean;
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

/** Alles, was die Preisliste zu BKS PZ 88 festlegt. */
export interface BksPz88Daten {
  id: string;
  name: string;
  angebot: string;
  lieferumfang: string;
  technischeGrundlage: string;
  /** Stand der Preisliste (JJJJ-MM-TT). */
  preisstand: string;
  regeln: Pz88Regeln;
  ausfuehrungen: Pz88Ausfuehrung[];
  hinweise: Pz88Hinweise;
}

/* ---------- Bestellung ---------------------------------------------------- */

/** Bestellweg: jeder Zylinder mit eigener Schließung oder Gruppen mit gemeinsamem Schlüssel. */
export type Pz88Weg = 'einzel' | 'sperr';

/** Ein Zylinder (mit Stückzahl) in einer Bestellung. */
export interface Pz88Zylinder {
  uid: string;
  /** Kennung der Ausführung aus den Daten, z. B. „doppel-standard“. */
  ausfuehrung: string;
  /** Außenmaß in mm; beim Halbzylinder das eine Maß (Schlüsselseite). */
  aussenMm: number;
  /** Innenmaß in mm; nicht beim Halbzylinder. Beim Knaufzylinder die Knaufseite. */
  innenMm?: number;
  /** Freiwillige Türbezeichnung, etwa „Haustür“. */
  tuer?: string;
  /** Stückzahl. In der Einzelschließung bekommt jedes Stück seine eigene Schließung. */
  menge: number;
}

/** Zylinder der Einzelschließung: Schlüssel gehören zum Zylinder. */
export interface Pz88EinzelZylinder extends Pz88Zylinder {
  /** Schlüssel je Zylinder (jeder Zylinder ist eine eigene Schließung). */
  schluessel: number;
}

/** Schließgruppe der Sperrschließung: alle Zylinder schließen mit denselben Schlüsseln. */
export interface Pz88Gruppe {
  uid: string;
  /** Name der Gruppe, etwa „Haus“ oder „Gartenhaus“. Leer: „Schließgruppe n“. */
  name: string;
  /** Schlüssel der Gruppe, einmal über alle Zylinder der Gruppe. */
  schluessel: number;
  zylinder: Pz88Zylinder[];
}

export type Pz88Bestellung =
  | { weg: 'einzel'; zylinder: Pz88EinzelZylinder[] }
  | { weg: 'sperr'; gruppen: Pz88Gruppe[] };
