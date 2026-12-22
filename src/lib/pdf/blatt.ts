/*
 * Datenmodell eines Vorgangsblatts als PDF (G-37, A-004, A-015). Reine Daten: Der Renderer
 * (`erzeuge-pdf.ts`) kennt keine Vorgänge, die Ableitung (`vorgangsblatt.ts`) kein pdfkit.
 */

export interface BlattZeile {
  name: string;
  wert: string;
  /** Wert in Mono (Kennungen, Codes). */
  mono?: boolean;
  /** Wert hervorgehoben (fett). */
  betont?: boolean;
  /** Ausfüllbares Textfeld statt eines Werts; Name des Formularfelds, etwa „E-Mail“ (REQ-37). */
  feld?: string;
}

export interface BlattTabelle {
  kopf: string[];
  /** Spaltenbreiten als Anteile, Summe 1. */
  breiten: number[];
  /** Spalten mit rechtsbündigen Zahlen (Index). */
  rechts?: number[];
  zeilen: string[][];
  /**
   * Ausfüllbare Spalten: Textfeld, Ankreuzfeld oder fester Text (`null`). Das Feld heißt nach Zeile und Spalte,
   * etwa „Tür 1, Bauform“: Kopf und Inhalt der ersten Spalte, dann der Kopf der eigenen (REQ-37).
   */
  felder?: Array<'text' | 'kreuz' | null>;
  /** Mindesthöhe einer Zeile in Punkt, damit Platz zum Schreiben bleibt. */
  zeilenHoehe?: number;
  /** Zeilen unter der Tabelle, etwa Versand und Gesamt. */
  summen?: BlattZeile[];
}

export interface BlattBild {
  name: string;
  /** JPEG oder PNG. */
  daten: Uint8Array;
}

export interface BlattAbschnitt {
  titel: string;
  zeilen?: BlattZeile[];
  tabelle?: BlattTabelle;
  /** Freier Text, etwa „Keine Notizen.“ */
  text?: string;
  /** Anschrift zum Ausschneiden (gestrichelter Rahmen, große Schrift), etwa auf dem Begleitschein. */
  adressfeld?: string[];
  bilder?: BlattBild[];
}

export interface Blatt {
  /** Titel in den PDF-Metadaten und im Kopf, etwa „Vorgangsblatt SM24-T-2026-0007“. */
  titel: string;
  /** Vorgangsnummer, groß im Kopf. */
  nummer: string;
  /** Stand des Blatts; auch Erstellzeit in den Metadaten (gleiche Eingabe, gleiche Datei). */
  stand: Date;
  /** Im Kopf nur das Datum zeigen (Merkblätter mit Inhaltsstand statt Erstellzeit). */
  standOhneZeit?: boolean;
  /** Kopfzeilen „auf einen Blick“ (Status, nächster Schritt …). */
  kopf: BlattZeile[];
  abschnitte: BlattAbschnitt[];
  /** Fußzeile auf jeder Seite. */
  fuss: string;
  /** Art des Blatts in den Metadaten (Subject), etwa „Anleitung“; ohne Angabe „Vorgangsblatt“. */
  betreff?: string;
}
