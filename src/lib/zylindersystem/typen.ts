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
  /** Verkürzte Zylinder als feste Paare, zusätzlich zu den Listen (REQ-24); nur so bestellbar wie eingetragen. */
  kurzmasse?: SystemKurzmass[];
  /** Halbzylinder mit fester zweiter Seite (nicht wählbar, ohne Zuschlag), etwa 10 mm. */
  festesInnenMm?: number;
  /** Doppelzylinder mit Gefahrenfunktion: Aufpreis aus den Regeln. */
  gefahrenfunktionAufpreis?: boolean;
}

/** Ein verkürzter Zylinder, etwa 28/32 mm. Ohne `preisCents` nur mit „Preis auf Anfrage“ (kein erfundener Preis, G9). */
export interface SystemKurzmass {
  aussenMm: number;
  innenMm: number;
  preisCents?: number;
}

/**
 * Zubehör zu einem Zylinder (REQ-31, REQ-32). Ohne `preisCents` ist es ein unverbindlicher Wunsch: Es steht in den
 * Angaben, nie in der Summe, und gilt nicht als bestellt (R9).
 */
export interface SystemZubehoer {
  stulpschraube?: {
    /** Liegt jedem Zylinder ohnehin eine Schraube bei? Dann ist nur die Länge der alten eine Angabe. */
    imLieferumfang: boolean;
    /** Länge, wenn der Kunde seine alte Schraube nicht messen kann. */
    empfehlungMm: number;
    preisCents?: number;
  };
  vorhaengeschloss?: {
    /** Einziges Maß der Schlüsselseite, zu dem es passt; längere Halbzylinder stehen über. */
    halbzylinderAussenMm: number;
    preisCents?: number;
  };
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

/** Bestellweg: jeder Zylinder mit eigener Schließung oder alle Zylinder mit demselben Schlüssel. */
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
  /** Name des Wegs mit gemeinsamem Schlüssel: „Gleichschließung“ (ohne Karte) oder „Sperrschließung“ (mit Karte). */
  gruppenWeg: string;
  /** Satz zur Gefahrenfunktion im Konfigurator. */
  gefahrenfunktionSatz: string;
  /** Modularer Aufbau: Hinweis zum Umbau nach falschem Messen; fehlt, wo ihn nichts belegt (REQ-25). */
  umbauHinweis?: string;
  /** Hinweis am Feld für zusätzliche Schlüssel, etwa zum Preis einer späteren Nachbestellung (REQ-28). */
  schluesselHinweis?: string;
  /** Satz neben der Schlüsselzahl eines Wegs mit gemeinsamem Schlüssel: für wen die Sicherungskarte gilt; fehlt ohne Karte. */
  karteHinweis?: string;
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
  zubehoer?: SystemZubehoer;
  profil: SystemProfil;
}

/* ---------- Bestellung ---------------------------------------------------- */

/** Ein Zylinder (mit Stückzahl) in einer Bestellung. */
export interface SystemZylinder {
  uid: string;
  /** Kennung der Ausführung aus den Daten, z. B. „doppel-standard“. */
  ausfuehrung: string;
  /** Außenmaß in mm; beim Halbzylinder das eine Maß (Schlüsselseite). 0 heißt noch nicht gewählt, so nie bestellbar. */
  aussenMm: number;
  /** Innenmaß in mm; nicht beim Halbzylinder. Beim Knaufzylinder die Knaufseite. 0 heißt noch nicht gewählt. */
  innenMm?: number;
  /** Freiwillige Türbezeichnung, etwa „Haustür“. */
  tuer?: string;
  /** Stückzahl. In der Einzelschließung bekommt jedes Stück seine eigene Schließung. */
  menge: number;
  /** Neue Stulpschraube je Zylinder (oder bei beiliegender Schraube die Länge der alten); `null` = Empfehlung. */
  stulpschraube?: { laengeMm: number | null };
  /** Vorhängeschloss dazu; nur beim passenden Halbzylinder. */
  vorhaengeschloss?: boolean;
}

/** Zylinder der Einzelschließung: Schlüssel gehören zum Zylinder. */
export interface SystemEinzelZylinder extends SystemZylinder {
  /** Schlüssel je Zylinder (jeder Zylinder ist eine eigene Schließung). */
  schluessel: number;
}

/** Eine Schließung: alle Zylinder schließen mit denselben Schlüsseln. */
export interface SystemGruppe {
  uid: string;
  /** Freiwilliger Name, etwa „Haus“ oder „Gartenhaus“. Leer: „Ihre Schließung“. */
  name: string;
  /** Alle Schlüssel der Schließung (enthaltene und zusätzliche), einmal über alle Zylinder. */
  schluessel: number;
  zylinder: SystemZylinder[];
}

/** `sperr` trägt genau eine Gruppe (REQ-29); die Liste bleibt, damit gespeicherte Warenkörbe lesbar sind. */
export type SystemBestellung =
  | { weg: 'einzel'; zylinder: SystemEinzelZylinder[] }
  | { weg: 'sperr'; gruppen: SystemGruppe[] };

/** Eine Zeile der Aufstellung: Bezeichnung und Angabe. */
export interface SystemZeile {
  label: string;
  value: string;
}
