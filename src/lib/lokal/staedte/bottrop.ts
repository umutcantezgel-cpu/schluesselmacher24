/*
 * Hub Bottrop (Welle 14 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-bottrop.md. `{werkstatt}`
 * setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Bottrop: Veröffentlichte Anschlussbedingungen der Feuerwehr fanden sich nicht. Die Seite beginnt
 * deshalb mit der Satzung für die Bergarbeitersiedlung Kleiststraße, die den Austausch jeder Haustür regelt. Danach
 * folgen die Entgelte der Feuerwehr, die Beratung, Erstanschluss und Abnahme des Depots ausdrücklich nennen, und der
 * Bestand der städtischen Beteiligung GBB zum Jahresende 2024.
 */

import type { StadtHub } from '../typen';

export const BOTTROP: StadtHub = {
  slug: 'bottrop',
  gemeindeschluessel: '05512000',
  stand: '2026-12-13',
  titel: 'Eine Türvariante je Haus in der Siedlung Kleiststraße, Feuerwehrentgelte rund ums Depot: Bottroper Regeln',
  kurzantwort:
    'In der Bottroper Siedlung Kleiststraße ist schon der Austausch einer Haustür genehmigungspflichtig, und die neue muss aus Holz nach einer Zeichnung der Satzung sein. Zylinder und Schließanlagen für Bottrop fertigen wir in {werkstatt}, Nachschlüssel nur, wenn Sie uns die Sicherungskarte vorlegen.',
  informationsgewinn: [
    'Dass in der Siedlung Kleiststraße Fenster und Türen schon beim Austausch eine Genehmigung brauchen.',
    'Welche Haustür, welche Farben, welche Nebentüren, Geländer, Hecken und Garagen die Satzung von 2020 zulässt.',
    'Wo die Zeichnungen der zulässigen Haustüren einzusehen sind und welche Geldbußen die Satzung nennt.',
    'Wie die Feuerwehr Beratung, Erstanschluss und Abnahme eines Schlüsseldepots abrechnet.',
    'Dass die ersten drei Fehlauslösungen einer neuen Brandmeldeanlage frei bleiben.',
    'Wie viele Wohnungen, Garagen und Mieterwechsel die GBB für 2024 meldet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'kleiststrasse-bottrop',
      titel: 'Austausch nur mit Genehmigung, Holztür nach Anlage 3: die Satzung für die Bergarbeitersiedlung Kleiststraße',
      lead: 'Die Siedlung Kleiststraße in Fuhlenbrock entstand in den 1930er-Jahren im Werkswohnungsbau für Bergarbeiter. Seit 2020 schützt eine Satzung der Stadt ihr Erscheinungsbild bis zur Haustür.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Satzung zur Erhaltung und Gestaltung der Siedlung „Kleiststraße“ im Ortsteil Fuhlenbrock vom 11.02.2020.',
          regeln: [
            {
              fundstelle: '§ 1 Abs. 2',
              geltung: 'Genehmigung',
              text: 'Durch die Satzung brauchen auch Arbeiten eine Genehmigung, die sonst genehmigungsfrei wären. Genannt sind der Einbau oder Austausch von Fenstern und Türen und der Austausch von Umwehrungen wie Geländern.',
              belege: ['bot-kleist'],
            },
            {
              fundstelle: '§ 2 Abs. 1',
              geltung: 'Erhaltung',
              text: 'Als Erhaltungssatzung nach § 172 des Baugesetzbuchs macht sie zudem Rückbau, Änderung, Nutzungsänderung und Errichtung baulicher Anlagen genehmigungspflichtig.',
              belege: ['bot-kleist'],
            },
            {
              fundstelle: '§ 8 Abs. 4',
              geltung: 'Hauseingangstür',
              text: 'Eine neue Hauseingangstür ist aus Holz nach einer der Zeichnungen in Anlage 3 auszuführen. Je Gebäude ist nur eine Tür- und Farbvariante erlaubt, in RAL 6009 Tannengrün, RAL 8012 Rotbraun oder RAL 9010 Reinweiß.',
              belege: ['bot-kleist'],
            },
            {
              fundstelle: '§ 8 Abs. 5',
              geltung: 'Nebentüren',
              text: 'Die von der Straße sichtbaren Brettertüren der Stallgebäude bleiben erhalten. Neue sichtbare Nebentüren sind aus Holz mit senkrechten Brettern und ohne Glasausschnitt.',
              belege: ['bot-kleist'],
            },
            {
              fundstelle: '§ 8 Abs. 3',
              geltung: 'Geländer',
              text: 'Geländer sind schlicht aus Flachstahl mit Handlauf und Kniegurt, verzinkt oder anthrazitgrau gestrichen. Glänzende Oberflächen wie Edelstahl sind unzulässig.',
              belege: ['bot-kleist'],
            },
            {
              fundstelle: '§ 5 Abs. 1',
              geltung: 'Einfriedung',
              text: 'Zur Straße begrenzen nur Hecken das Grundstück, an der Straßenbegrenzung höchstens einen Meter hoch. Zäune sind nur hinter den Hecken erlaubt und dürfen sie nicht überragen.',
              belege: ['bot-kleist'],
            },
            {
              fundstelle: '§ 5',
              geltung: 'Garagen und Carports',
              text: 'Bei den Haustypen A bis D stehen neue Garagen und Carports nur hinter der hinteren Gebäudeflucht und nicht direkt am Haus. Beim Haustyp E mit Kreuzgrundriss sind vorne nur offene Stellflächen zulässig.',
              belege: ['bot-kleist'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Zur Siedlung gehören Doppel-, Vierer- und Sechserhäuser und Häuser in Kreuzform für vier Familien, ein Bautyp von 1936.',
              belege: ['bot-kleist'],
            },
            {
              text: 'Die Zeichnungen der zulässigen Haustüren und den Plan der Haustypen kann man bei der Unteren Denkmalbehörde einsehen. Ein Gestaltungshandbuch erläutert die Vorschriften für Eigentümer, Handwerker und Architekten.',
              belege: ['bot-kleist'],
            },
            {
              text: 'Für Verstöße nennt § 11 zwei Rahmen: bis 25.000 Euro, wenn jemand die Genehmigung vorsätzlich nicht einholt, und bis 50.000 Euro bei Arbeiten gegen die Gestaltungsregeln.',
              belege: ['bot-kleist'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Teilen sich mehrere Parteien ein Doppel- oder Kreuzhaus, tauschen Sie die Haustüren am besten gemeinsam. Dann passen Tür, Farbe und Zylinderlänge an allen Eingängen zusammen.',
        },
      ],
    },
    {
      id: 'feuerwehr-bottrop',
      titel: 'Beratung, Erstanschluss, Abnahme: wie die Feuerwehr Bottrop Leistungen rund ums Schlüsseldepot abrechnet',
      lead: 'Die Kosten- und Entgeltsatzung der Feuerwehr gilt seit 2017. Ihr Entgelttarif nennt das Feuerwehr-Schlüsseldepot, den Tresor für Objektschlüssel am Gebäude, ausdrücklich.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Entgelttarif und Kostenersatztarif der Kosten- und Entgeltsatzung der Feuerwehr vom 16.12.2016.',
          eintraege: [
            {
              art: 'personal',
              zahl: '64 bis 97',
              einheit: 'Euro je Stunde für eingesetzte Beamte der Feuerwehr, je nach Laufbahn',
              text: 'Nach diesen Sätzen berechnet die Feuerwehr Beratung zu Planung, Errichtung und Betrieb eines Depots, seinen Erstanschluss und die Abnahme. Dazu kommen Fahrzeugstunden und 0,50 Euro je gefahrenem Kilometer, mindestens berechnet wird jede angefangene halbe Stunde.',
              belege: ['bot-kosten'],
            },
            {
              art: 'fehlalarm',
              zahl: '1.013',
              einheit: 'Euro pauschal, wenn eine Brandmeldeanlage nicht bestimmungsgemäß auslöst',
              text: 'Die ersten drei Auslösungen einer neu eingerichteten Anlage bleiben frei, wenn sie nicht vorsätzlich waren. Denselben Betrag nennt der Tarif für grundlose, vorsätzliche Alarmierungen und ungeprüft weitergeleitete Meldungen eines Sicherheitsdienstes.',
              belege: ['bot-kosten'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Klären Sie Zahl und Art der Schlüssel fürs Depot in der Beratung der Feuerwehr, bevor Sie bei uns bestellen. Veröffentlichte Anschlussbedingungen der Feuerwehr Bottrop haben wir bei unserer Recherche nicht gefunden.',
        },
      ],
    },
    {
      id: 'bestand-bottrop',
      titel: 'Gut neunzehnhundert Wohnungen und über siebenhundert Garagen und Stellplätze: der Bestand der GBB Ende 2024',
      lead: 'Die Gesellschaft für Bauen und Wohnen Bottrop, kurz GBB, ist eine Beteiligung der Stadt. Der Beteiligungsbericht 2025 der Stadt meldet ihren Bestand zum Jahresende 2024.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '1.904',
              einheit: 'Wohnungen am 31.12.2024, davon 807 öffentlich gefördert',
              text: 'Dazu zählt der Bericht 36 gewerbliche Einheiten und 713 Garagen oder Stellplätze. An der Gesellschaft hält die Stadt 80 Prozent, die Sparkasse 20 Prozent.',
              belege: ['bot-bb'],
            },
            {
              art: 'eigentuemergemeinschaften',
              zahl: '150',
              einheit: 'eigene Wohnungen der GBB in fremdverwalteten Eigentümergemeinschaften',
              text: 'Die Betreuung solcher Gemeinschaften hat die GBB Ende 2021 eingestellt.',
              belege: ['bot-bb'],
              folge: 'In einer Eigentümergemeinschaft verwahrt oft die Verwaltung die Sicherungskarte der Hausschließanlage. Klären Sie vor einer Nachbestellung, wer sie vorlegen kann.',
            },
            {
              art: 'kuendigungen',
              zahl: '115',
              einheit: 'aufgelöste Mietverhältnisse im Geschäftsjahr 2024',
              text: 'Die Fluktuationsquote sank damit auf 6,04 Prozent, nach 7,20 Prozent im Vorjahr. Sie gibt an, welcher Teil des Bestands im Jahr den Mieter wechselt.',
              belege: ['bot-bb'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Im April 2024 wurde ein Neubau der GBB mit sechs kleinen Wohnungen nahe der Innenstadt bezugsfertig. Im Hof gehört zu jeder Wohnung eine Garage, zu einer davon stattdessen ein Carport.',
              belege: ['bot-bb'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-bottrop',
      titel: 'Bestellen für Bottrop: Zylinder für die neue Holztür und Nachschlüssel für die Hausschließanlage',
      lead: 'Haben Sie eine Schließanlage mit Sicherungskarte, schicken Sie uns diese Karte mit der Bestellung. Ohne sie fertigen wir weder Nachschlüssel noch weitere Zylinder dieser Anlage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-bottrop',
      titel: 'Per Post nach Bottrop: Schlüssel, Zylinder und ganze Anlagen im Paket',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'bot-kleist',
      titel: 'Satzung der Stadt Bottrop zur Erhaltung baulicher Anlagen und städtebaulicher Eigenarten sowie über die äußere Gestaltung baulicher Anlagen und unbebauter Flächen in der Siedlung „Kleiststraße“ im Ortsteil Fuhlenbrock',
      herausgeber: 'Stadt Bottrop',
      url: 'https://www.bottrop.de/downloads/downloads/rathaus/amtliche/Satzungstext_neu.pdf',
      stand: 'vom 11.02.2020, Ratsbeschluss 26.11.2019',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Siedlung Kleiststraße, Fuhlenbrock',
    },
    {
      id: 'bot-kosten',
      titel: 'Kosten- und Entgeltsatzung der Feuerwehr der Stadt Bottrop, mit Kostenersatztarif und Entgelttarif',
      herausgeber: 'Stadt Bottrop',
      url: 'https://www.bottrop.de/rathaus/ortsrecht/ordnung/Kostensatzung_Feuerwehr.php',
      stand: 'vom 16.12.2016, in Kraft seit 01.01.2017',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Bottrop',
    },
    {
      id: 'bot-bb',
      titel: 'Beteiligungsbericht 2025, Abschnitt Gesellschaft für Bauen und Wohnen Bottrop mbH',
      herausgeber: 'Stadt Bottrop',
      url: 'https://www.bottrop.de/downloads/downloads/beteiligungsberichte/_Beteiligungsbericht-2025.pdf',
      stand: 'Stichtag 31.12.2024, S. 269 bis 274',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Bottrop',
    },
  ],
};
