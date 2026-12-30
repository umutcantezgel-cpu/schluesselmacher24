/* ==========================================================================
   Zylindersysteme nach Maß (Pakete B28-PZ88-01, B28-MAGTEC-01): gemeinsame Typen.

   BKS PZ 88 und ABUS Magtec teilen Prüfung, Preisaufstellung und Ausgabe. Was die Systeme
   unterscheidet, steht in den Daten (Maßlisten, Grundpreise, Stufe, Schlüsselzahlen, Preis je
   weiterem Schlüssel, Sicherungskarte) und im Profil (Wortlaut, Kennungen, Bestellpositionen).
   Reine Typen, ohne Laufzeitcode: im Browser und auf dem Server nutzbar. Hier steht keine Zahl.
   ========================================================================== */

export type SystemBauform = 'doppelzylinder' | 'knaufzylinder' | 'halbzylinder';

/** Preisregeln und Schlüsselregeln eines Systems. */
export interface SystemRegeln {
  doppelzylinderCents: number;
  gefahrenfunktionAufpreisCents: number;
  /** Aufpreis der Freilaufkupplung am Doppelzylinder, statt der Gefahrenfunktion; fehlt, wo es sie nicht gibt. */
  freilaufAufpreisCents?: number;
  knaufzylinderCents: number;
  halbzylinderCents: number;
  /** Zuschlag je Verlängerungsstufe und Seite. */
  verlaengerungJeStufeUndSeiteCents: number;
  /** Bezugsmaß der Stufenrechnung: Stufen(x) = (x − grundMm) / stufeMm ab `ersteStufeAbMm`. */
  grundMm: number;
  stufeMm: number;
  ersteStufeAbMm: number;
  /** Enthaltene Schlüssel je Zylinder, auch bei gemeinsamer Schließung (E-01). */
  schluesselInklusive: number;
  /** Preis je weiterem Schlüssel. */
  schluesselCents: number;
  /** Kleinste und größte Schlüsselzahl je Zylinder. */
  schluesselMin: number;
  schluesselMax: number;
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
  /** Doppelzylinder mit Freilaufkupplung: Aufpreis aus den Regeln. */
  freilaufAufpreis?: boolean;
  /** Jedes ganze Maß ab hier, das nicht in der Liste steht, geht als Sondermaß; sonst nur längere als die Liste (A-202). */
  sondermassAbMm?: number;
}

/** Ein Modell eines Systems (A-202), etwa „ABUS Magtec 2500“: eigener Name und eigene Grundpreise, sonst alles gleich. */
export interface SystemModell {
  id: string;
  name: string;
  /** Technischer Unterschied in Stichworten. */
  technik: string;
  /** Präfix der Variantenkennung; ohne Angabe gilt das des Systems. */
  kennungPraefix?: string;
  regeln: Pick<SystemRegeln, 'doppelzylinderCents' | 'knaufzylinderCents' | 'halbzylinderCents'>;
}

/** Vorhängeschloss, das mit derselben Schließung angefragt wird (A-202). Ohne Preis: Es geht nur als Anfrage. */
export interface SystemSchlossAngebot {
  id: string;
  titel: string;
  /** Lieferumfang in einem Satz. */
  umfang: string;
  masse: { label: string; wert: string }[];
  /** Kennungen der Modelle, zu denen es passt. */
  modelle: string[];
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
  /** Modelle des Systems, das erste gilt ohne Wahl; `fuerModell` (`modell.ts`) legt Name und Preise fest. */
  modelle?: SystemModell[];
  /** Vorhängeschlösser für die gemeinsame Schließung, für alle Modelle zusammen. */
  schloesser?: SystemSchlossAngebot[];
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
  /** Alle Schlüssel der Schließung: die enthaltenen aller Zylinder und die zusätzlichen. */
  schluessel: number;
  zylinder: SystemZylinder[];
  /** Vorhängeschlösser zur selben Schließung; ohne Schlüssel und immer mit Preis auf Anfrage. */
  schloesser?: SystemSchloss[];
}

/** Ein Vorhängeschloss in einer Schließung, eigene Position ohne Zylinderlänge (A-202). */
export interface SystemSchloss {
  uid: string;
  /** Kennung aus `ZylinderSystemDaten.schloesser`. */
  artikel: string;
  /** Freiwilliger Einsatzort, etwa „Hoftor“. */
  tuer?: string;
  menge: number;
}

/** `sperr` trägt genau eine Gruppe (REQ-29); die Liste bleibt, damit gespeicherte Warenkörbe lesbar sind. */
export type SystemBestellung = {
  /** Kennung des Modells; fehlt in Bestellungen von vor A-202, dann gilt das erste Modell des Systems. */
  modell?: string;
} & (
  | { weg: 'einzel'; zylinder: SystemEinzelZylinder[] }
  | { weg: 'sperr'; gruppen: SystemGruppe[] }
);

/** Eine Zeile der Aufstellung: Bezeichnung und Angabe. */
export interface SystemZeile {
  label: string;
  value: string;
}
