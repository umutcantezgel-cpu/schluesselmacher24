/*
 * Großstadt-Hubs (Auftrag „Lokal“): Datenmodell. Ein Hub ergänzt eine gepflegte Ortsseite (CityPage mit gleicher
 * Adresse) um belegte, stadtbezogene Abschnitte. Jede Aussage nennt ihre Belege; die Prüfung in pruefung.ts lässt
 * keinen Hub ohne Beleg, mit Textgleichheit zu einem anderen Hub oder mit Sperrwörtern durch.
 *
 * Ob ein Hub in Suchmaschinen darf, entscheidet weiter allein `stadtIndexierbar` (src/lib/rechtliches/indexierung.ts).
 */

/** Eine öffentliche Quelle. `abgerufen` ist das Datum, an dem die Aussage an der Quelle nachgelesen wurde. */
export interface Beleg {
  /** Kennung, auf die Aussagen verweisen, etwa `sbauvo-nrw`. */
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
}

/** Ein Satz oder kurzer Absatz mit den Kennungen seiner Belege. */
export interface Aussage {
  text: string;
  belege: string[];
}

/** Abschnitte eines Hubs; die Reihenfolge legt jede Stadt selbst fest (`gewichtung`). */
export type HubAbschnitt = 'leistungen' | 'brandschutz' | 'rettungswege' | 'bestaende' | 'versand' | 'umland';

/** Wer wofür zuständig ist, mit Beleg. */
export interface Zustaendigkeit {
  thema: string;
  stelle: string;
  /** Was dort zu holen ist, ein Satz. */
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

export type BestandArt = 'hochschulen' | 'schulen' | 'wohnen' | 'verwaltung' | 'kliniken' | 'denkmal';

/** Ein belegter Gebäudebestand der Stadt und was er für Schließtechnik bedeutet. */
export interface Bestand {
  art: BestandArt;
  /** Zahl, wie die Quelle sie nennt („573.369“, „30“). */
  zahl: string;
  /** Was gezählt ist: „Wohnungen Ende 2024“. */
  einheit: string;
  text: string;
  belege: string[];
  /** Fachliche Folge für Schließtechnik, eigene Aussage der Werkstatt (ohne Beleg, ohne Zahlen). */
  folge: string;
}

export interface StadtHub {
  /** Adresse der Ortsseite (`content/cities.json`, Sammlung Einsatzgebiete). */
  slug: string;
  /** Amtlicher Gemeindeschlüssel; muss zur Ortsseite passen. */
  gemeindeschluessel: string;
  /** Redaktionsstand (ISO-Datum): alle Belege an diesem Tag oder davor nachgelesen. */
  stand: string;
  /** Sichtbare H1. */
  titel: string;
  /** Kurzantwort unter der H1, höchstens drei Sätze. */
  kurzantwort: string;
  /** Reihenfolge der Abschnitte; `leistungen` und `versand` sind Pflicht. */
  gewichtung: HubAbschnitt[];
  /**
   * Informationsgewinn-Probe (AUFTRAG Abschnitt 14): mindestens drei Dinge, die die bestplatzierten Seiten zur
   * Leitanfrage nicht bieten. Protokoll der Probe: _werkstatt/lokal/protokolle/.
   */
  informationsgewinn: string[];
  brandschutz: { titel: string; einleitung: Aussage[]; zustaendigkeiten: Zustaendigkeit[]; schliessplan: string };
  /** `folge`: eigene Einschätzung für die Schließtechnik (ohne Beleg), sichtbar als solche gekennzeichnet. */
  rettungswege: { titel: string; einleitung: string; folge: string; regeln: Regel[]; denkmal: Aussage[] };
  bestaende: { titel: string; einleitung: string; eintraege: Bestand[]; hinweis: string };
  umland: { titel: string; einleitung: string; radiusKm: number; mindestEinwohner: number; aussagen: Aussage[] };
  /** Stadtbezogene Hinweise zum Versand; der Ablauf selbst ist für alle Hubs gleich und kommt aus dem Rubriken-Modell. */
  versand: { titel: string; aussagen: Aussage[] };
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
