import type { Blatt } from './blatt';

/*
 * Leerer Schließplan zum Ausfüllen (REQ-37): am Bildschirm über Formularfelder oder von Hand nach dem Ausdruck.
 * Drei Schritte, drei Tabellen: Türen, Schlüssel, Kreuze. Reine Daten; gesetzt wird mit erzeugePdf. Keine Eingaben
 * der Besucher, keine Herstellerlogos (R12), gleiche Eingabe, gleiche Datei.
 */

export const SCHLIESSPLAN_VORLAGE_PFAD = '/schliessanlagen/schliessplan-vorlage.pdf';
export const SCHLIESSPLAN_VORLAGE_DATEINAME = 'Schliessplan-zum-Ausfuellen.pdf';

/** Stand des Blatts; erscheint im Kopf und in den Metadaten. */
export const SCHLIESSPLAN_VORLAGE_STAND = new Date('2026-12-22T12:00:00+01:00');

/** Zeilen und Spalten der Vorlage: So viel passt lesbar auf zwei Seiten A4. */
export const VORLAGE_TUEREN = 12;
export const VORLAGE_SCHLUESSEL = 8;

const ANGABEN = ['Name', 'Firma', 'Telefon', 'E-Mail', 'Anschrift des Objekts', 'Marke (BKS oder ABUS)'];

const nummern = (anzahl: number) => Array.from({ length: anzahl }, (_, i) => i + 1);

export function schliessplanVorlageBlatt(): Blatt {
  const tueren = nummern(VORLAGE_TUEREN);
  const schluessel = nummern(VORLAGE_SCHLUESSEL);
  return {
    titel: 'Vorlage Schließplan zum Ausfüllen',
    nummer: 'Schließplan zum Ausfüllen',
    betreff: 'Vorlage',
    stand: SCHLIESSPLAN_VORLAGE_STAND,
    standOhneZeit: true,
    kopf: [],
    abschnitte: [
      {
        titel: 'So füllen Sie den Plan aus',
        text:
          '1. Tragen Sie jede Tür ein.\n'
          + '2. Geben Sie jedem Schlüssel einen Namen, zum Beispiel Leitung, Büro oder Reinigung.\n'
          + '3. Kreuzen Sie an, welcher Schlüssel welche Tür öffnet. '
          + 'Ein Maß, das Sie nicht kennen, lassen Sie frei.',
      },
      { titel: 'Ihre Angaben', zeilen: ANGABEN.map((name) => ({ name, wert: '', feld: name })) },
      {
        titel: '1. Türen',
        tabelle: {
          kopf: ['Tür', 'Bezeichnung', 'Bauform', 'Maß außen', 'Maß innen', 'Anzahl', 'Not- und Gefahrenfunktion'],
          breiten: [0.06, 0.27, 0.2, 0.11, 0.11, 0.08, 0.17],
          felder: [null, 'text', 'text', 'text', 'text', 'text', 'kreuz'],
          zeilenHoehe: 16,
          zeilen: tueren.map((nr) => [String(nr), '', '', '', '', '', '']),
        },
        text:
          'Bauform: Doppelzylinder, Halbzylinder, Knaufzylinder oder Vorhangschloss. Maße in Millimetern, von der Mitte der '
          + 'Stulpschraube bis zum Ende des Zylinders. Mit Not- und Gefahrenfunktion lässt sich ein Doppelzylinder von '
          + 'außen aufschließen, auch wenn innen ein Schlüssel steckt.',
      },
      {
        titel: '2. Schlüssel',
        tabelle: {
          kopf: ['Schlüssel', 'Name', 'Anzahl'],
          breiten: [0.12, 0.76, 0.12],
          felder: [null, 'text', 'text'],
          zeilenHoehe: 16,
          zeilen: schluessel.map((nr) => [String(nr), '', '']),
        },
      },
      {
        titel: '3. Wer öffnet welche Tür',
        tabelle: {
          kopf: ['Tür', ...schluessel.map((nr) => `Schlüssel ${nr}`)],
          breiten: [0.08, ...schluessel.map(() => 0.115)],
          felder: [null, ...schluessel.map(() => 'kreuz' as const)],
          zeilenHoehe: 16,
          zeilen: tueren.map((nr) => [String(nr), ...schluessel.map(() => '')]),
        },
      },
      {
        titel: 'So senden Sie den Plan ein',
        text:
          'Laden Sie den ausgefüllten Plan unter schluesselmacher24.de/schliessanlagen/konfigurator im Schritt Unterlagen hoch, '
          + 'als PDF oder als Foto. In den Schritten Türen und Schlüssel genügt dann je eine Zeile, zum Beispiel „siehe Plan“. '
          + 'Nach dem Absenden bekommen Sie automatisch eine Eingangsbestätigung per E-Mail. Daran hängt der Schließplan, den '
          + 'Sie im Konfigurator eingetragen haben, als PDF. Die hochgeladene Datei schicken wir nicht zurück.',
      },
    ],
    fuss: 'Schließplan zum Ausfüllen von schluesselmacher24.de. Dieses Blatt ist keine Bestellung.',
  };
}
