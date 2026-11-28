/* ==========================================================================
   Zylindersysteme nach Maß (Pakete B28-PZ88-01, B28-MAGTEC-01): gemeinsame Typen.

   BKS PZ 88 und ABUS Magtec.1500 teilen Prüfung, Preisaufstellung und Ausgabe. Was die Systeme
   unterscheidet, steht in den Daten (Maßlisten, Grundpreise, Stufe, Schlüsselregel, Preis je
   weiterem Schlüssel, Sicherungskarte) und im Profil (Wortlaut, Kennungen, Bestellpositionen).
   Reine Typen, ohne Laufzeitcode: im Browser und auf dem Server nutzbar. Hier steht keine Zahl.
   ========================================================================== */

export type SystemBauform = 'doppelzylinder' | 'knaufzylinder' | 'halbzylinder';

/** Preisregeln und Schlüsselregeln eines Systems. */
export interface SystemRegeln {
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
  /** Enthaltene Schlüssel je Bezug (siehe `schluesselJe`). */
  schluesselInklusive: number;
  /** Preis je weiterem Schlüssel. */
  schluesselCents: number;
  /** Kleinste und größte Schlüsselzahl je Bezug. */
  schluesselMin: number;
  schluesselMax: number;
  /**
   * Bezug der Schlüsselzahlen: je Schließung (fehlt, BKS PZ 88: einmal je Gruppe) oder je Zylinder der
   * Schließung (ABUS Magtec: in einer gleichschließenden Gruppe je bestelltem Zylinder).
   */
  schluesselJe?: 'schliessung' | 'zylinder';
}

/** Eine angebotene Ausführung mit ihren wählbaren Maßen. */
export interface SystemAusfuehrung {
  /** Kennung, z. B. „doppel-standard“. */
  id: string;
  /** Herstellertyp (BKS-Servicetyp bei PZ 88); fehlt, wo die Daten keinen nennen. */
  servicetyp?: number;
  /** Kürzel für die Variantenkennung, wenn es keinen Herstellertyp gibt (etwa „DZ“). */
  kuerzel?: string;
  bauform: SystemBauform;
  funktion: string;
  /** Bauform zum Anzeigen, z. B. „Doppelzylinder“. */
  label: string;
  /** Funktion zum Anzeigen, z. B. „Einseitige Gefahrenfunktion außen“. */
  funktionLabel: string;
  /** Erklärung der Funktion im Konfigurator; fehlt sie, gilt der Wortlaut des Bestands. */
  beschreibung?: string;
  /** Wählbare Außenmaße in mm (beim Halbzylinder: das eine Maß der Schlüsselseite). */
  aussenMm: number[];
  /** Wählbare Innenmaße in mm; fehlt beim Halbzylinder (nur ein Maß). Beim Knaufzylinder die Knaufseite. */
  innenMm?: number[];
  /** Halbzylinder mit fester zweiter Seite (nicht wählbar, ohne Zuschlag), etwa 10 mm. */
  festesInnenMm?: number;
  /** Doppelzylinder mit Gefahrenfunktion: Aufpreis aus den Regeln. */
  gefahrenfunktionAufpreis?: boolean;
}

/** Hinweise eines Systems, wortgleich angezeigt; Systeme dürfen weitere führen. */
export interface SystemHinweise {
  knauf: string;
  halb: string;
  verlaengerung: string;
  schluessel: string;
  freilauf: string;
  /** Nur bei Ausführungen mit einseitiger Gefahrenfunktion außen. */
  gfEinseitig?: string;
}

/** Bestellweg: jeder Zylinder mit eigener Schließung oder Gruppen mit gemeinsamem Schlüssel. */
export type SystemWeg = 'einzel' | 'sperr';

/** Festgeschriebene Position eines Wegs: Kennung, Bezeichnung, Konfigurator. */
export interface SystemPosition {
  productId: string;
  label: string;
  konfigurator: string;
  kurz: string;
}

/**
 * Wortlaut und Kennungen eines Systems. Steht im Code des Systems (nicht in den Preisdaten) und wird beim
 * Laden an die Daten gehängt, damit Konfigurator, Warenkorb, Kasse und Server dieselben Texte nutzen.
 */
export interface SystemProfil {
  /** Präfix der Variantenkennung, z. B. „PZ88“. */
  kennungPraefix: string;
  /** Bezeichnung vor dem Herstellertyp, z. B. „BKS-Servicetyp“; ohne Herstellertypen leer. */
  typBezeichnung?: string;
  /** Ausführung und Lieferumfang in einem Satzteil für die Bestelldetails. */
  ausfuehrung: string;
  /** Überschrift und Text des Hinweises zu Sicherungskarte und Nachbestellung (R13), in beiden Wegen. */
  hinweisTitel: string;
  nachbestellung: string;
  /** Name des Gruppenwegs, z. B. „Sperrschließung“ oder „Gleichschließend“. */
  gruppenWeg: string;
  /** Satz zur Gefahrenfunktion im Konfigurator. */
  gefahrenfunktionSatz: string;
  /** Art der Position in Druckansicht und PDF, z. B. „Schließzylinder BKS PZ 88 nach Maß“. */
  positionArt: string;
  position: Record<SystemWeg, SystemPosition>;
}

/** Alles, was die Daten eines Systems festlegen, samt Profil. */
export interface ZylinderSystemDaten {
  id: string;
  name: string;
  angebot: string;
  lieferumfang: string;
  technischeGrundlage?: string;
  /** Stand der Preise (JJJJ-MM-TT). */
  preisstand: string;
  /**
   * Preise von der Inhaberin zum Verkauf freigegeben? Fehlt das Feld, gelten sie als bestätigt (BKS PZ 88).
   * Mit `false` ist das System nur als kostenlose Anfrage zu haben (Muster FA-SHOP-04 „Preis nicht bestätigt“).
   */
  preiseBestaetigt?: boolean;
  regeln: SystemRegeln;
  ausfuehrungen: SystemAusfuehrung[];
  hinweise: SystemHinweise;
  profil: SystemProfil;
}

/* ---------- Bestellung ---------------------------------------------------- */

/** Ein Zylinder (mit Stückzahl) in einer Bestellung. */
export interface SystemZylinder {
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
export interface SystemEinzelZylinder extends SystemZylinder {
  /** Schlüssel je Zylinder (jeder Zylinder ist eine eigene Schließung). */
  schluessel: number;
}

/** Schließgruppe: alle Zylinder schließen mit denselben Schlüsseln. */
export interface SystemGruppe {
  uid: string;
  /** Name der Gruppe, etwa „Haus“ oder „Gartenhaus“. Leer: „Schließgruppe n“. */
  name: string;
  /** Schlüssel der Gruppe, einmal über alle Zylinder der Gruppe. */
  schluessel: number;
  zylinder: SystemZylinder[];
}

export type SystemBestellung =
  | { weg: 'einzel'; zylinder: SystemEinzelZylinder[] }
  | { weg: 'sperr'; gruppen: SystemGruppe[] };
