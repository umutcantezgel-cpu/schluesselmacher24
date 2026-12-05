/* ==========================================================================
   Bildstellen mit fester Zeichnung im Code (Paket FA-INHALT-04, Teil A).

   Jede Bildstelle, deren Motiv fest im Code steht, hat hier einen festen Schlüssel. Im Global „Bildstellen“
   (Gruppe Inhalte) ordnet der Betrieb einem Schlüssel ein Foto aus der Medienablage zu; die Seite zeigt es
   dann statt der Zeichnung. Der Schlüssel ist eine Auswahl aus dieser Liste: Es gibt keine Einträge, die zu
   keiner Stelle gehören. Im Code trägt die Bildstelle denselben Schlüssel als `stelle` (ImageSlot).

   Nicht hier: Bildstellen, deren Datensatz schon ein Bildfeld hat (Produkte, Ratgeber, Leistungsseiten,
   Tutorials, Fahrzeugmarken mit Modellen, Zylinderkatalog), und die Beispielbilder der Formulare (MA-05,
   FA-QA-02). Liste der Aufnahmen: docs/betrieb/fotoliste.md.

   Ohne Imports: Das Global liest die Liste für die Auswahl, die Typen nur ihre Schlüssel.
   ========================================================================== */

/** Was die Bildstelle ohne Foto zeigt: eine Zeichnung zum Motiv oder ein Fach-Icon als Ersatz für ein Foto. */
export type BildstellenArt = 'foto' | 'zeichnung';

export interface BildstellenEintrag {
  /** Fester Schlüssel; derselbe Wert steht im Code an der Bildstelle (`stelle`). */
  schluessel: string;
  /** Seite oder Seiten, auf denen die Bildstelle erscheint. */
  seite: string;
  /** Lage auf der Seite, damit der Betrieb die Stelle wiederfindet. */
  lage: string;
  /** Gewünschtes Motiv in einem Satz. */
  motiv: string;
  /** Seitenverhältnis der Fläche; das Foto wird darauf zugeschnitten. */
  format: '16/9' | '4/3' | '1/1' | '3/2';
  /** Gedacht als Foto, oder eine Zeichnung, die ein Foto ersetzen darf. */
  art: BildstellenArt;
}

/** Alle Bildstellen in der Reihenfolge der Seiten. */
export const BILDSTELLEN = [
  { schluessel: 'startseite-kopf', seite: 'Startseite', lage: 'Beratungsband', motiv: 'Schlüsselfräse mit Autoschlüssel in Bearbeitung', format: '4/3', art: 'foto' },

  { schluessel: 'autoschluessel-bart-zeichnung', seite: 'Autoschlüssel, Schlüsselbart fräsen', lage: 'Infokasten Schlüsselbart', motiv: 'Schlüsselbart mit Einschnitten und Tiefen', format: '3/2', art: 'zeichnung' },
  { schluessel: 'autoschluessel-transponder', seite: 'Autoschlüssel, Programmieren', lage: 'Infokasten Transponder', motiv: 'geöffnetes Schlüsselgehäuse mit sichtbarem Transponder, Nahaufnahme', format: '3/2', art: 'foto' },
  { schluessel: 'autoschluessel-marken', seite: 'Marken und Modelle', lage: 'neben dem Text', motiv: 'Schlüsselrohlinge verschiedener Marken sortiert im Regal, ohne Herstellerlogo', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-schluesselarten', seite: 'Marken und Modelle, Markenseiten', lage: 'Infokasten Schlüsselarten', motiv: 'mechanischer Schlüssel, Klappschlüssel und Smart Key nebeneinander', format: '3/2', art: 'foto' },
  { schluessel: 'autoschluessel-funkschluessel', seite: 'Funkschlüssel', lage: 'neben dem Text', motiv: 'geöffneter Funkschlüssel auf der Reparaturmatte mit Platine und Batterie', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-funkschluessel-aufbau', seite: 'Funkschlüssel', lage: 'Infokasten Aufbau', motiv: 'Gehäuse, Platine, Batterie und Bart eines Funkschlüssels nebeneinander', format: '3/2', art: 'foto' },
  { schluessel: 'autoschluessel-kopieren', seite: 'Autoschlüssel kopieren', lage: 'neben dem Text', motiv: 'Kopierfräse mit eingespanntem Originalschlüssel und Rohling', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-kopieren-vergleich', seite: 'Autoschlüssel kopieren', lage: 'Infokasten Kopie', motiv: 'reiner Bartschlüssel neben vollständigem Funkschlüssel', format: '3/2', art: 'foto' },
  { schluessel: 'autoschluessel-nachmachen', seite: 'Autoschlüssel nachmachen', lage: 'neben dem Text', motiv: 'fertig gefräster Autoschlüssel neben dem Original auf der Werkbank', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-programmieren', seite: 'Programmieren und anlernen', lage: 'neben dem Text', motiv: 'Diagnosegerät an der Schnittstelle im Fußraum, Kennzeichen unkenntlich', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-bart-fraesen', seite: 'Schlüsselbart fräsen', lage: 'neben dem Text', motiv: 'Schlüsselfräse im Betrieb, Rohling eingespannt, Späne sichtbar', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-schluesselverlust', seite: 'Schlüsselverlust', lage: 'neben dem Text', motiv: 'neuer Autoschlüssel auf der Werkbank mit Fahrzeugschein, Daten unkenntlich', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-smart-key', seite: 'Smart Key', lage: 'neben dem Text', motiv: 'Smart Key neben dem Diagnosegerät beim Anlernen', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-smart-key-notschluessel', seite: 'Smart Key, Autoschlüssel anfragen', lage: 'Infokasten Smart Key', motiv: 'Smart Key mit herausgezogenem Notschlüssel', format: '3/2', art: 'foto' },
  { schluessel: 'autoschluessel-fahrzeugoeffnung', seite: 'Fahrzeugöffnung', lage: 'neben dem Text', motiv: 'Öffnungswerkzeug an der Fahrertür mit Lackschutz, Kennzeichen unkenntlich', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-art-mechanisch', seite: 'Autoschlüssel anfragen', lage: 'Infokasten Schlüsselart', motiv: 'mechanischer Autoschlüssel ohne Tasten, Bart sichtbar', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-art-funk', seite: 'Autoschlüssel anfragen', lage: 'Infokasten Schlüsselart', motiv: 'Funkschlüssel mit festem Bart und Tastenfeld', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-art-klapp', seite: 'Autoschlüssel anfragen', lage: 'Infokasten Schlüsselart', motiv: 'Klappschlüssel einmal zugeklappt, einmal ausgeklappt', format: '4/3', art: 'foto' },
  { schluessel: 'autoschluessel-art-keyless', seite: 'Autoschlüssel anfragen', lage: 'Infokasten Schlüsselart', motiv: 'Türgriff mit Sensorfläche für schlüssellosen Zugang', format: '4/3', art: 'foto' },

  { schluessel: 'vorlage-transponder', seite: 'Schlüssel nach Vorlage', lage: 'Abschnitt Fahrzeugschlüssel', motiv: 'mechanischer Fahrzeugschlüssel neben aufgeklapptem Schlüsselkopf mit Transponder', format: '4/3', art: 'foto' },

  { schluessel: 'gleichschliessend-kopf', seite: 'Gleichschließende Zylinder', lage: 'Kopf', motiv: 'Profilzylinder mit Maß A und Maß B', format: '16/9', art: 'zeichnung' },
  { schluessel: 'gleichschliessend-schema', seite: 'Gleichschließende Zylinder', lage: 'Grundprinzip', motiv: 'drei Türen mit Zylindern, ein gemeinsamer Schlüssel', format: '3/2', art: 'zeichnung' },
  { schluessel: 'gleichschliessend-stifte', seite: 'Gleichschließende Zylinder', lage: 'Grundprinzip, unten', motiv: 'Schnitt durch den Zylinder, der Schlüssel richtet die Stifte aus', format: '16/9', art: 'zeichnung' },
  { schluessel: 'bks-pz-88-kopf', seite: 'BKS PZ 88', lage: 'Kopf', motiv: 'Profilzylinder mit Außenmaß A und Innenmaß B', format: '16/9', art: 'zeichnung' },
  { schluessel: 'bks-pz-88-produkt', seite: 'BKS PZ 88, Warenkorb', lage: 'Ausführung', motiv: 'BKS PZ 88 Doppelzylinder mit Schlüssel, Seitenansicht; nur ein eigenes Foto des gelieferten Zylinders', format: '4/3', art: 'foto' },
  { schluessel: 'abus-magtec-kopf', seite: 'ABUS Magtec.1500', lage: 'Kopf', motiv: 'Profilzylinder mit Außenmaß A und Innenmaß B', format: '16/9', art: 'zeichnung' },
  { schluessel: 'abus-magtec-produkt', seite: 'ABUS Magtec.1500, Warenkorb', lage: 'Ausführung', motiv: 'ABUS Magtec.1500 Doppelzylinder mit Schlüssel, Seitenansicht; nur ein eigenes Foto oder ein Herstellerfoto mit Nutzungsrecht', format: '4/3', art: 'foto' },
  { schluessel: 'warenkorb-gleichschliessend', seite: 'Warenkorb', lage: 'Position gleichschließende Zylinder', motiv: 'Satz gleichschließender Zylinder mit gemeinsamen Schlüsseln', format: '1/1', art: 'foto' },

  { schluessel: 'schliessanlagen-kopf', seite: 'Schließanlagen', lage: 'Kopf', motiv: 'Schließplan auf dem Tisch neben sortierten Profilzylindern', format: '16/9', art: 'foto' },
  { schluessel: 'schliessanlagen-schliessstellen', seite: 'Schließanlagen, Konfigurator Schließanlage', lage: 'Infokasten Schließstelle', motiv: 'Grundriss mit markierten Schließstellen an Türen und Nebenstellen', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-schliessplan', seite: 'Schließanlagen', lage: 'Infokasten Schließplan', motiv: 'Schließplan als Raster aus Türen, Schlüsseln und Kreuzen', format: '16/9', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-sicherungskarte', seite: 'Schließanlagen, Konfigurator Schließanlage', lage: 'Infokasten Sicherungskarte', motiv: 'Sicherungskarte mit Anlagennummer, neutral ohne Herstellerbezug', format: '3/2', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-info-gleichschliessung', seite: 'Schließanlagen', lage: 'Infokasten Gleichschließung', motiv: 'ein Schlüssel, Linien zu allen Türen', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-info-z', seite: 'Schließanlagen', lage: 'Infokasten Zentralschlossanlage', motiv: 'drei Wohnungsschlüssel, alle öffnen die Haustür', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-info-hs', seite: 'Schließanlagen', lage: 'Infokasten Hauptschlüsselanlage', motiv: 'Hauptschlüssel über drei Abteilungsschlüsseln', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-info-ghs', seite: 'Schließanlagen', lage: 'Infokasten Generalhauptschlüsselanlage', motiv: 'drei Ebenen als Baumstruktur', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-info-erweiterbar', seite: 'Schließanlagen', lage: 'Infokasten erweiterbare Anlage', motiv: 'belegte und freie Plätze im Schließplan', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-erweiterbar', seite: 'Schließanlagen', lage: 'Erweiterbare Anlage', motiv: 'Schließplan mit belegten und freien Feldern', format: '4/3', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-gleichschliessung', seite: 'Schließanlagen', lage: 'Gleichschließung', motiv: 'drei Schlüssel mit derselben Schließung', format: '16/9', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-konfigurator-rechte', seite: 'Konfigurator Schließanlage', lage: 'Infokasten getrennte Rechte', motiv: 'links ein Schlüssel für alle Türen, rechts Ebenen mit getrennten Rechten', format: '16/9', art: 'zeichnung' },
  { schluessel: 'schliessanlagen-konfigurator-hauptschluessel', seite: 'Konfigurator Schließanlage', lage: 'Infokasten übergeordneter Schlüssel', motiv: 'Hauptschlüssel über Nutzerschlüsseln, daneben die Variante ohne Hauptschlüssel', format: '16/9', art: 'zeichnung' },

  { schluessel: 'zutritt-werkstatt', seite: 'Elektronische Zutrittslösungen', lage: 'Einordnung', motiv: 'digitaler Zylinder und Transponder neben dem ausgebauten mechanischen Zylinder', format: '4/3', art: 'foto' },
  { schluessel: 'zutritt-transponderverlust', seite: 'Elektronische Zutrittslösungen', lage: 'Beispiel Büro', motiv: 'Ablauf bei Transponderverlust vom Melden bis zur geänderten Berechtigung', format: '16/9', art: 'zeichnung' },
  { schluessel: 'zutritt-tuerenuebersicht', seite: 'Elektronische Zutrittslösungen', lage: 'vor den Fragen', motiv: 'Türenübersicht eines Objekts, elektronische und mechanische Türen gekennzeichnet', format: '3/2', art: 'zeichnung' },
  { schluessel: 'zutritt-hotels', seite: 'Zutritt für Hotels', lage: 'Bereiche', motiv: 'Hotelkorridor mit Zimmertüren und elektronischen Beschlägen, ohne erkennbare Personen', format: '4/3', art: 'foto' },
  { schluessel: 'zutritt-hotels-rezeption', seite: 'Zutritt für Hotels', lage: 'Planung', motiv: 'Rezeption mit Ausgabe der Gästekarten, ohne erkennbare Gäste', format: '16/9', art: 'foto' },
  { schluessel: 'zutritt-klinik', seite: 'Zutritt für Klinik und Pflege', lage: 'Bereiche', motiv: 'Klinikflur mit Stationstür und Wandleser, ohne Patienten und Personal', format: '4/3', art: 'foto' },
  { schluessel: 'zutritt-behoerden', seite: 'Zutritt für Behörden und Verwaltung', lage: 'Bereiche', motiv: 'Bürozugang mit Wandleser in einem Verwaltungsgebäude, ohne erkennbare Personen', format: '4/3', art: 'foto' },
  { schluessel: 'zutritt-gewerbe', seite: 'Zutritt für Gewerbe und Betriebe', lage: 'Bereiche', motiv: 'Bürozugang mit Transponderleser in einem Gewerbebetrieb, ohne erkennbare Personen', format: '4/3', art: 'foto' },

  { schluessel: 'tuer-schliesstechnik-kopf', seite: 'Tür- und Schließtechnik', lage: 'Kopf', motiv: 'Mehrfachverriegelung im Querschnitt, Schwenkriegel greift ins Schließblech', format: '4/3', art: 'foto' },
  { schluessel: 'sicherheitstechnik-hauseingang', seite: 'Sicherheitstechnik', lage: 'Ablauf', motiv: 'Hauseingang mit Außenkamera, Türkontakt und Sicherheitsbeschlag, ohne erkennbare Personen', format: '4/3', art: 'foto' },
  { schluessel: 'sicherheitscheck-oeffnungen', seite: 'Sicherheitscheck', lage: 'Infokasten leicht erreichbar', motiv: 'Gebäudeschnitt mit markierten, leicht erreichbaren Öffnungen', format: '4/3', art: 'zeichnung' },

  { schluessel: 'standorte-kopf', seite: 'Standorte', lage: 'Kopf', motiv: 'Einsatzgebiete: Anfrage, Termin und Einsatz vor Ort', format: '16/9', art: 'zeichnung' },
  { schluessel: 'kontakt-eingang', seite: 'Kontakt', lage: 'neben der Anfahrt', motiv: 'Eingang und Fassade mit Hausnummer, ohne erkennbare Personen', format: '4/3', art: 'foto' },
  { schluessel: 'kontakt-anfahrt', seite: 'Kontakt', lage: 'neben der Anfahrt', motiv: 'Anfahrtsskizze mit Lage, Parkplätzen und Haltestelle; Kartenausschnitt nur mit Nutzungsrecht', format: '4/3', art: 'zeichnung' },
  { schluessel: 'vor-ort-montage', seite: 'Service vor Ort', lage: 'neben dem Ablauf', motiv: 'Zylindertausch an einer Wohnungstür, Klingelschild und Wohnungsnummer unkenntlich', format: '4/3', art: 'foto' },
] as const satisfies readonly BildstellenEintrag[];

/** Schlüssel einer Bildstelle mit fester Zeichnung im Code. */
export type BildstellenSchluessel = (typeof BILDSTELLEN)[number]['schluessel'];

/** Alle Schlüssel in der Reihenfolge der Liste. */
export const BILDSTELLEN_SCHLUESSEL: readonly BildstellenSchluessel[] = BILDSTELLEN.map((b) => b.schluessel);

const FORMAT_NAME: Record<BildstellenEintrag['format'], string> = {
  '16/9': 'breit 16:9',
  '4/3': 'Querformat 4:3',
  '1/1': 'quadratisch',
  '3/2': 'Querformat 3:2',
};

/** Beschriftung im Admin: Seite, Lage, Motiv und Format, damit die Stelle ohne Liste zu finden ist. */
export function bildstellenBeschriftung(eintrag: BildstellenEintrag): string {
  const zeichnung = eintrag.art === 'zeichnung' ? 'Zeichnung, ' : '';
  return `${eintrag.seite} › ${eintrag.lage}: ${eintrag.motiv} (${zeichnung}${FORMAT_NAME[eintrag.format]})`;
}

/** Ist der Wert ein bekannter Schlüssel? */
export function istBildstelle(wert: unknown): wert is BildstellenSchluessel {
  return typeof wert === 'string' && (BILDSTELLEN_SCHLUESSEL as readonly string[]).includes(wert);
}
