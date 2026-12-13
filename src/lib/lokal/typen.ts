/*
 * Großstadt-Hubs (Auftrag „Lokal“): Datenmodell. Ein Hub ergänzt eine gepflegte Ortsseite (CityPage mit gleicher
 * Adresse) um belegte, stadtbezogene Abschnitte. Jede Stadt setzt ihre Seite aus eigenen Abschnitten zusammen
 * (`abschnitte`): eigene Überschriften, eigene Reihenfolge, eigene Teile. Gemeinsam sind nur die Fakten, die für alle
 * Städte gleich sein müssen (Wege mit Nachweis, Ablauf, Versandarten, Werkstatt, Umland aus dem Ortsstamm); die Stadt
 * legt fest, wo sie stehen.
 *
 * Jede Aussage nennt ihre Belege; die Prüfung in pruefung.ts lässt keinen Hub ohne Beleg, mit Textgleichheit zu einem
 * anderen Hub oder mit Sperrwörtern durch. Ob ein Hub in Suchmaschinen darf, entscheidet weiter allein
 * `stadtIndexierbar` (src/lib/rechtliches/indexierung.ts).
 */

/** Art einer Quelle; steuert die Strukturdaten (Gesetze, Verordnungen und Satzungen als `Legislation`, Richtlinien nicht, L-056). */
export type BelegArt = 'gesetz' | 'verordnung' | 'satzung' | 'richtlinie' | 'dokument' | 'seite' | 'statistik';

/** Eine öffentliche Quelle. `abgerufen` ist das Datum, an dem die Aussage an der Quelle nachgelesen wurde. */
export interface Beleg {
  /** Kennung, auf die Aussagen verweisen, etwa `nrw-sbauvo`. */
  id: string;
  /** Titel des Dokuments oder der Seite, wie die Quelle ihn nennt. */
  titel: string;
  /** Herausgeber, etwa „Stadt Köln, Feuerwehr“. */
  herausgeber: string;
  url: string;
  /** Fassung oder Stand laut Quelle, frei formuliert („Fassung gültig ab 01.09.2026“). */
  stand?: string;
  /** ISO-Datum des Abrufs. */
  abgerufen: string;
  art: BelegArt;
  /** Geltungsgebiet bei Rechtsquellen („Nordrhein-Westfalen“, „Deutschland“). */
  gebiet?: string;
}

/** Ein Satz oder kurzer Absatz mit den Kennungen seiner Belege. */
export interface Aussage {
  text: string;
  belege: string[];
}

/** Wer wofür zuständig ist, mit Beleg. */
export interface Zustaendigkeit {
  thema: string;
  stelle: string;
  /** Was dort zu holen ist, ein oder zwei Sätze. */
  hinweis: string;
  belege: string[];
}

/** Eine Vorschrift in eigenen Worten. */
export interface Regel {
  /** Fundstelle, etwa „§ 9 Abs. 3 SBauVO NRW“. */
  fundstelle: string;
  /** Wofür sie gilt, kurz: „Versammlungsstätten“. */
  geltung: string;
  text: string;
  belege: string[];
}

/** Ein belegter Bestand der Stadt und was er für Schließtechnik bedeutet. */
export interface Bestand {
  /** Kennung innerhalb des Hubs („wohnungen“, „hochhaeuser“). */
  art: string;
  /** Zahl, wie die Quelle sie nennt („573.369“, „30“). */
  zahl: string;
  /** Was gezählt ist: „Wohnungen Ende 2024“. */
  einheit: string;
  text: string;
  belege: string[];
  /** Fachliche Folge für Schließtechnik, eigene Einschätzung (ohne Beleg, ohne Zahlen). Nur, wenn sie an diese Zahl gebunden ist. */
  folge?: string;
}

/** Ein Schritt einer Anleitung. Ohne Beleg ist er unsere Empfehlung; die Seite sagt das. */
export interface Schritt {
  titel: string;
  text: string;
  belege?: string[];
}

/** Eine Tabellenzeile; jede Zeile ist belegt. */
export interface TabellenZeile {
  zellen: string[];
  belege: string[];
}

/**
 * Ein Teil eines Abschnitts. Redaktionelle Teile schreibt die Stadt; die Fakten-Teile (`wege`, `ablauf`, `versandarten`,
 * `werkstatt`, `umlandtabelle`) füllt die Seite aus Rubriken-Modell, Einstellungen und Ortsstamm.
 */
export type Teil =
  | { art: 'absaetze'; aussagen: Aussage[] }
  | { art: 'zwischentitel'; text: string }
  /** Eigene fachliche Einschätzung: `folge` mit „Für die Schließtechnik:“, `kasten` hervorgehoben (Text sagt selbst, dass er rät). */
  | { art: 'einschaetzung'; form: 'folge' | 'kasten'; text: string }
  | { art: 'regeln'; regeln: Regel[]; hinweis: string }
  | { art: 'zahlen'; eintraege: Bestand[]; hinweis?: string }
  | { art: 'zustaendigkeiten'; titel: string; eintraege: Zustaendigkeit[] }
  | { art: 'schritte'; titel: string; schritte: Schritt[] }
  | { art: 'tabelle'; titel: string; spalten: string[]; zeilen: TabellenZeile[]; fussnote?: string }
  /** Verweis auf eine Fachseite dieser Website (die Route muss es geben). */
  | { art: 'verweis'; href: string; text: string; erklaerung?: string }
  | { art: 'wege' }
  | { art: 'ablauf' }
  | { art: 'versandarten' }
  | { art: 'werkstatt' }
  | { art: 'umlandtabelle' };

export type TeilArt = Teil['art'];

/** Ein Abschnitt der Seite mit eigener Überschrift. `id` ist der Anker (Inhaltsverzeichnis). */
export interface HubAbschnitt {
  id: string;
  titel: string;
  lead?: string;
  teile: Teil[];
}

export interface StadtHub {
  /** Adresse der Ortsseite (`content/cities.json`, Sammlung Einsatzgebiete). */
  slug: string;
  /** Amtlicher Gemeindeschlüssel; muss zur Ortsseite passen. */
  gemeindeschluessel: string;
  /** Redaktionsstand (ISO-Datum): alle Belege an diesem Tag oder davor nachgelesen. */
  stand: string;
  /** Sichtbare H1. `{werkstatt}` setzt die Seite aus den Einstellungen ein. */
  titel: string;
  /** Kurzantwort unter der H1, höchstens zwei Sätze; den dritten setzt die Seite aus den Vor-Ort-Wegen. */
  kurzantwort: string;
  /**
   * Informationsgewinn-Probe (AUFTRAG Abschnitt 14): mindestens drei Dinge, die die bestplatzierten Seiten zur
   * Leitanfrage nicht bieten. Protokoll der Probe: _werkstatt/lokal/protokolle/.
   */
  informationsgewinn: string[];
  /** Zeichnung im Seitenkopf: das berechnete Umland oder keine. */
  kopfzeichnung: 'umland' | null;
  /** Umland aus dem Ortsstamm (Zeichnung und Tabelle). */
  umland: { radiusKm: number; mindestEinwohner: number };
  abschnitte: HubAbschnitt[];
  belege: Beleg[];
}

/** Ein Ort im Umland, berechnet aus dem Ortsstamm (umland.ts). */
export interface UmlandOrt {
  schluessel: string;
  name: string;
  einwohner: number;
  /** Luftlinie zum Mittelpunkt der Hub-Stadt in km (ganze Zahl). */
  kmZurStadt: number;
  /** Luftlinie zur Werkstatt in km (ganze Zahl), null ohne Koordinaten der Werkstatt. */
  kmZurWerkstatt: number | null;
  breite: number;
  laenge: number;
}

/** Orte des Umlands, nach Kreis gruppiert (kreisfreie Städte bilden eine eigene Gruppe). */
export interface UmlandKreis {
  schluessel: string;
  /** Anzeigename ohne Zusatz („Leverkusen“, „Rhein-Erft-Kreis“). */
  name: string;
  /** Bezeichnung („Kreisfreie Stadt“, „Kreis“). */
  bezeichnung: string;
  kreisfrei: boolean;
  orte: UmlandOrt[];
}
