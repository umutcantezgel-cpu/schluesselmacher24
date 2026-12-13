/*
 * Hub Münster (Welle 5 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-muenster-nordrhein-westfalen.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Münster: Die Feuerwehr Münster baut auffallend viele Zylinder selbst ein, vom Freischaltelement über
 * den Laufkartenkasten bis zur Leiterhalterung, und gibt zu ihrer Schließung keine Schlüssel aus. Darum steht vorn, wer
 * in Münster welchen Zylinder stellt. Danach das Depot mit zwei Sätzen und Generalschlüssel, die Varianten für Tor,
 * Schranke und Zufahrt aus dem Merkblatt von 2025 und der Schlüsseltausch mit 14 Tagen Vorlauf. Zur Altstadt gibt es
 * keinen Satzungstext zu Türen, wohl aber Geltungsbereiche und die Erlaubnispflicht, die die Stadt selbst beschreibt.
 * Zuletzt Wohnheime, Universität und das städtische Wohnungsunternehmen mit Stichtag. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const MUENSTER: StadtHub = {
  slug: 'muenster-nordrhein-westfalen',
  gemeindeschluessel: '05515000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Münster: Feuerwehrzylinder, Generalschlüssel und Altstadt',
  kurzantwort:
    'In Münster bringt die Feuerwehr die Zylinder für Freischaltelement, Laufkartenkasten und ihre eigene Schließung selbst mit, Schlüssel dazu gibt sie nicht aus. Aus Ihrer Anlage stammen die Schlüsselsätze im Depot und der Halbzylinder, der sie überwacht, und die schicken wir gegen Ihre Sicherungskarte aus {werkstatt} nach Münster.',
  informationsgewinn: [
    'Welche Zylinder und Schlösser an einer Münsteraner Brandmeldeanlage die Feuerwehr selbst stellt und welche der Betreiber beschafft.',
    'Wie viele Schlüsselsätze die TAB der Feuerwehr Münster ab Mai 2026 im Depot verlangt und welche Türen der Generalschlüssel öffnen muss.',
    'Warum Codekarten nur fest am Schlüssel ins Depot dürfen, RFID-Anhänger vorgezogen werden und Schlüssel mit Batterie draußen bleiben sollen.',
    'Welche vier Lösungen das Merkblatt der Feuerwehr Münster von 2025 für Tore, Schranken und Baustellenzufahrten nennt.',
    'Wie viel Vorlauf die Feuerwehr Münster für einen Schlüsseltausch im Depot verlangt und was gilt, wenn er fehlt.',
    'Wo in Münster Altstadtsatzung, Denkmalbereich Prinzipalmarkt und Erhaltungssatzungen gelten und wann die Stadt eine Erlaubnis verlangt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'zylinder-muenster',
      titel: 'Wer in Münster welchen Zylinder stellt',
      lead: 'Die Technischen Anschlussbedingungen für Brandmeldeanlagen der Feuerwehr Münster gelten ab dem 01.05.2026 und lösen die Fassung vom 04.07.2022 ab. Sie verteilen die Schlösser rund um die Anlage auf zwei Seiten.',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Zylinder und Schlösser an einer aufgeschalteten Anlage',
          eintraege: [
            {
              thema: 'Freischaltelement',
              stelle: 'Feuerwehr Münster',
              hinweis: 'Sie bringt den Profilhalbzylinder der Schließgruppe 1.2 zur Abnahme mit. Das Freischaltelement ist der Schalter, mit dem die Feuerwehr das Depot auch ohne Brandalarm öffnet. Er sitzt höchstens 3 m vom Depot entfernt und ist ohne Hilfsmittel erreichbar.',
              belege: ['ms-tab'],
            },
            {
              thema: 'Laufkartenkasten',
              stelle: 'Feuerwehr Münster',
              hinweis: 'Liegen die Laufkarten, die der Feuerwehr den Weg zum ausgelösten Melder zeigen, öffentlich zugänglich, kommen sie in einen Kasten für einen Profilhalbzylinder mit Standardmaß 30 mm. Den Zylinder liefert die Feuerwehr und baut ihn bei der Aufschaltung ein.',
              belege: ['ms-tab'],
            },
            {
              thema: 'Bedienfeld und Anzeigetableau',
              stelle: 'Feuerwehr Münster und Betreiber',
              hinweis: 'Das Gehäuse hat in der Regel zwei Schließungen. Die rechte Seite mit den Laufkarten bleibt beim Betreiber, den Halbzylinder hinter Bedienfeld und Tableau setzt die Feuerwehr ein.',
              belege: ['ms-tab'],
            },
            {
              thema: 'Leiter und Bodenheber',
              stelle: 'Feuerwehr Münster',
              hinweis: 'Leiterhalterung, Kette mit Vorhängeschloss und die Box für Bodenheber schließen mit einem Halbzylinder, den die Feuerwehr stellt.',
              belege: ['ms-tab'],
            },
            {
              thema: 'Umstellschloss des Depots',
              stelle: 'Betreiber',
              hinweis: 'Er stellt für die Innentür des Depots ein VdS-anerkanntes Doppelbart-Umstellschloss in Nullstellung bereit. Die Feuerwehr stellt es bei der Abnahme auf die „Schließung Münster“ ein.',
              belege: ['ms-tab'],
            },
            {
              thema: 'Objektschlüssel und Überwachung',
              stelle: 'Betreiber',
              hinweis: 'Den Zylinder, der die Schlüssel im Depot elektrisch überwacht, wählt der Betreiber aus. Dabei gelten die Richtlinien des VdS.',
              belege: ['ms-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für die Teile der Feuerwehr bestellen Sie in Münster nichts, Sie lassen nur den Platz dafür. Aus Ihrer eigenen Schließanlage kommen die Schlüsselsätze und der überwachende Halbzylinder, und nur die liefern wir.',
        },
      ],
    },
    {
      id: 'depot-muenster',
      titel: 'Zwei Sätze im Depot, am besten ein Generalschlüssel',
      lead: 'Abschnitt 5.2 der TAB regelt, was im Feuerwehrschlüsseldepot liegt und welche Türen damit aufgehen müssen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In der Regel fordert die Feuerwehr Münster zwei überwachte Schlüsselsätze mit je höchstens drei Schlüsseln. Für besondere Objekte kann sie in begründeten Fällen weitere Sätze verlangen, dann womöglich in einem größeren Depot oder einem Sonderdepot.',
              belege: ['ms-tab'],
            },
            {
              text: 'Nach Möglichkeit liegt nur ein Schlüssel im Depot, ein Generalschlüssel, den ein Profilhalbzylinder der Schließanlage des Objekts direkt überwacht. Bei mehreren Schlüsseln kennzeichnen beschriftete Anhänger die Schließbereiche.',
              belege: ['ms-tab'],
            },
            {
              text: 'Die Schlüssel müssen den direkten Weg zur Erstinformationsstelle, dem Anlaufpunkt mit Bedienfeld und Laufkarten, und in alle Sicherungsbereiche öffnen. Außentüren, die als Fluchtweg gekennzeichnet sind, müssen auch gegen die Laufrichtung mit ihnen aufgehen. Dazu kommen Tore von Tiefgaragenzufahrten oder wenigstens eine Schlupftür im Zufahrtstor.',
              belege: ['ms-tab'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Karte, Anhänger oder Schlüssel mit Batterie',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die TAB gibt mechanischen Schließsystemen den Vorzug, weil sie in kritischen Lagen zuverlässiger sind. Codekarten für Kartenleser dürfen nur ins Depot, wenn sie untrennbar mit einem überwachten Schlüssel verbunden sind und der Platz reicht oder das Depot für Codekarten vorgerüstet ist.',
              belege: ['ms-tab'],
            },
            {
              text: 'RFID- und NFC-Anhänger sind Codekarten vorzuziehen. Aktive elektronische Schlüssel mit Batterie sollen nicht ins Depot, weil die Batterie keine langfristige Zuverlässigkeit bietet, und sonst kann ein kürzerer Prüfabstand nötig werden.',
              belege: ['ms-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Legen Sie den Schließplan so an, dass ein Generalschlüssel den Weg zur Erstinformationsstelle, alle Sicherungsbereiche, die Fluchttüren von außen und das Tiefgaragentor öffnet. Dann kann jeder der zwei Sätze aus einem Schlüssel bestehen, wie es die TAB nach Möglichkeit vorsieht. Wer elektronisch schließt, gibt der Feuerwehr einen passiven Anhänger am Schlüssel statt einer losen Karte.',
        },
      ],
    },
    {
      id: 'zufahrt-muenster',
      titel: 'Tor, Schranke, Baustelle: die vier Lösungen des Merkblatts',
      lead: 'Wo Sperren Zufahrten und Zugänge einschränken, muss die Feuerwehr sie öffnen können. Ihr Merkblatt vom März 2025 nennt dafür feste Varianten.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Merkblatt, Variante 1',
              geltung: 'Dreikant',
              text: 'Die Sperre öffnet mit dem genormten Feuerwehrdreikant nach DIN 3223. Alle Maße des Dreikanteinsatzes sind einzuhalten, der Öffnungsdurchmesser von 30 mm darf nie kleiner sein.',
              belege: ['ms-merkblatt'],
            },
            {
              fundstelle: 'Merkblatt, Variante 2.1',
              geltung: 'Tor oder Tür',
              text: 'In den Zugang kommt ein Schlosskasten für zwei Schließzylinder. Den zweiten Zylinder aus der Feuerwehrschließung Münster liefert die Feuerwehr und baut ihn ein, der Betreiber bekommt dafür keinen Schlüssel.',
              belege: ['ms-merkblatt'],
            },
            {
              fundstelle: 'Merkblatt, Variante 2.2',
              geltung: 'Kleines Depot',
              text: 'Nur in genehmigten Ausnahmefällen hängt neben der Zufahrt ein einfaches Depot der Klasse 1, gut sichtbar in 120 bis 160 cm Höhe. Den 30-mm-Halbzylinder stellt die Feuerwehr, den Schlüssel der Zufahrt der Betreiber. Gebäudeschlüssel gehören nicht hinein.',
              belege: ['ms-merkblatt'],
            },
            {
              fundstelle: 'Merkblatt, Variante 2.3',
              geltung: 'Vorübergehend',
              text: 'Für Baustellenzufahrten, Bauzäune oder Schranken bietet die Feuerwehr fertige Vorhängeschlösser und Kettenglieder mit ihrer Schließung an.',
              belege: ['ms-merkblatt'],
            },
            {
              fundstelle: 'TAB Abschnitt 5.2',
              geltung: 'Schranken auf dem Gelände',
              text: 'Sitzt das Depot nicht schon am Übergang zur öffentlichen Fläche, steuert die Brandmeldeanlage die Schranken der Zufahrt an. Zusätzlich braucht die Schranke selbst einen Profilhalbzylinder der Feuerwehrschließung oder einen Dreikant.',
              belege: ['ms-tab'],
            },
          ],
          hinweis: 'In eigenen Worten nach dem Merkblatt der Feuerwehr Münster und der TAB 2026. Alle Teile der Feuerwehrschließung bleiben ihr Eigentum und gehen nach Gebrauch zurück, Anfragen richten Sie an die Brandschutzdienststelle.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für ein Tor mit Mehrfachschließung brauchen Sie in Münster einen Schlosskasten mit zwei Aufnahmen. In die eine gehört der Zylinder Ihrer Anlage, in die andere der Zylinder der Feuerwehr. Fragen Sie beim Torbauer nach diesem Kasten, bevor das Tor bestellt ist.',
        },
      ],
    },
    {
      id: 'tausch-muenster',
      titel: 'Schließanlage geändert: Schlüsseltausch mit 14 Tagen Vorlauf',
      lead: 'Neue Zylinder oder ein geändertes Zutrittssystem betreffen in Münster oft auch die Schlüssel im Depot.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom geänderten Schließplan zum neuen Schlüssel im Depot',
          schritte: [
            {
              titel: 'Zugang prüfen',
              text: 'Nach jeder Änderung an Schließanlage oder Zutrittssystem ist zu prüfen, ob Schlüssel und Transponder im Depot noch alle nötigen Bereiche öffnen.',
              belege: ['ms-tab'],
            },
            {
              titel: 'Feuerwehr früh anfragen',
              text: 'Muss ein Schlüssel getauscht werden, nehmen Sie mindestens 14 Tage vorher Kontakt mit der Brandschutzdienststelle auf und stimmen einen Termin ab.',
              belege: ['ms-tab'],
            },
            {
              titel: 'Neue Sätze bereithalten',
              text: 'Bestellen Sie die neuen Schlüsselsätze so, dass sie vor dem Termin da sind, und beschriften Sie die Anhänger mit den Schließbereichen.',
            },
            {
              titel: 'Tausch mit der Feuerwehr',
              text: 'Das Depot wird nur im Beisein eines Mitarbeitenden der Feuerwehr geöffnet. Über die hinterlegten Schlüssel gibt es ein Protokoll, das Betreiber und Feuerwehr unterschreiben.',
              belege: ['ms-tab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Hält der Betreiber den Vorlauf nicht ein, muss er bis zum Tauschtermin unter Umständen selbst für einen zeitnahen, schadensfreien Zugang im Einsatz sorgen. Die Leistungen der Feuerwehr rechnet sie nach ihrer Satzung über Kostenersatz und Entgelte ab.',
              belege: ['ms-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Planen Sie einen Zylindertausch in einem aufgeschalteten Gebäude in Münster, rechnen Sie rückwärts: Termin mit der Feuerwehr, davor die Lieferung der Sätze, davor Ihre Bestellung. Erst dann bauen Sie die neuen Zylinder ein.',
        },
      ],
    },
    {
      id: 'altstadt-muenster',
      titel: 'Innerhalb der Promenade und am Prinzipalmarkt',
      lead: 'Für historische Türen in Münster zählen die Altstadtsatzung, der Denkmalbereich Prinzipalmarkt, weitere Erhaltungssatzungen und die Erlaubnis für Baudenkmäler.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Altstadtsatzung ist Erhaltungs- und Gestaltungssatzung zugleich und wird seit 1913 fortgeschrieben. Sie gilt innerhalb des Promenadenrings samt Schlossgarten, für die Promenade selbst und für ehemalige Friedhöfe im Stadtgebiet. Am Prinzipalmarkt, in Nachbarstraßen und an der Promenade gelten besondere Bestimmungen.',
              belege: ['ms-altstadt'],
            },
            {
              text: 'Den Denkmalbereich Prinzipalmarkt hat der Rat 1997 per Satzung festgelegt, im Wesentlichen zwischen Lambertikirche und Stadthausturm. Beschrieben sind unter anderem Fassadenmaterialien, Bogengänge, Pfeiler und Wandöffnungen.',
              belege: ['ms-prinzipalmarkt'],
            },
            {
              text: 'Im Geltungsbereich der Erhaltungssatzungen sind Veränderungen nach Angabe der Stadt grundsätzlich genehmigungspflichtig, ob Umbau, Abriss oder Nutzungsänderung. Sie bittet, vorher mit der Denkmalbehörde oder dem Bauordnungsamt zu sprechen.',
              belege: ['ms-erhaltung'],
            },
            {
              text: 'Für gestalterische und bauliche Veränderungen an einem Baudenkmal oder in seiner näheren Umgebung ist vor Beginn eine denkmalrechtliche Erlaubnis nach § 9 Denkmalschutzgesetz nötig. Den Antrag reichen Sie formlos, aber eindeutig und schriftlich bei der städtischen Denkmalbehörde ein.',
              belege: ['ms-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Ob ein neues Schloss oder ein anderer Beschlag an einer Haustür in der Altstadt schon eine Veränderung ist, entscheidet in Münster die Behörde, nicht wir. Fragen Sie vor dem Ausbau eines alten Kastenschlosses nach. Einen Profilzylinder im vorhandenen Schloss tauschen Sie in der Regel ohne Eingriff in die Tür.',
        },
      ],
    },
    {
      id: 'bestand-muenster',
      titel: 'Studierendenstadt Münster: Plätze, erstes Fachsemester, Mieterwechsel',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Jede Zahl mit dem Stichtag ihrer Quelle. Unsere Aufträge stecken in keiner davon.',
          eintraege: [
            {
              art: 'uni-studierende',
              zahl: '41.217',
              einheit: 'ordentlich Studierende der Universität Münster, Wintersemester 2025/26',
              text: 'Davon studierten 8.559 im ersten Fachsemester, endgültiger Stand 01.12.2025.',
              belege: ['ms-uni'],
            },
            {
              art: 'stw-wohnplaetze',
              zahl: '5.363',
              einheit: 'Wohnplätze des Studierendenwerks Münster in Münster und Steinfurt, 2025',
              text: 'Davon 1.870 Plätze in Appartements, 2.642 in Wohnungen und 851 in Einzelzimmern.',
              belege: ['ms-stw'],
              folge: 'In Wohnungen mit mehreren Plätzen teilen sich die Bewohner meist Haus- und Wohnungstür. Eine Anlage mit Gruppen nach Wohnung hält den Tausch beim Auszug klein.',
            },
            {
              art: 'wohnungen-stadt',
              zahl: '6.347',
              einheit: 'eigene Mietwohnungen der Wohn + Stadtbau, 31.12.2022',
              text: 'Die Fluktuationsquote des städtischen Wohnungsunternehmens lag 2022 bei 6,11 Prozent.',
              belege: ['ms-wohnstadtbau'],
              folge: 'Bei jedem Mieterwechsel stellt sich die Frage, ob alle Schlüssel zurück sind. Fehlt einer, ist ein nachbestellter Zylinder mit Sicherungskarte schneller da als eine neue Anlage.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-muenster',
      titel: 'Schlüsselsätze, Halbzylinder und Anlage für Münster bestellen',
      lead: 'Welcher Schlüssel in Münster ins Depot geht, entscheidet Ihr Schließplan. Schicken Sie ihn mit einer Anfrage, einzelne Ersatzzylinder Ihrer Anlage bestellen Sie im Shop mit der Sicherungskarte.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-muenster',
      titel: 'Vom Kreuzviertel bis Hiltrup: Lieferung aus {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ms-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen',
      herausgeber: 'Stadt Münster, Amt für Bevölkerungsschutz, Feuerwehr und Rettungsdienst',
      url: 'https://www.stadt-muenster.de/fileadmin/user_upload/stadt-muenster/37_feuerwehr/pdf/technische-anschlussbedingungen-brandmeldeanlagen.pdf',
      stand: 'gültig ab 01.05.2026',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ms-merkblatt',
      titel: 'Lösungen zum Verschließen von Feuerwehrzufahrten und Grundstückszugängen',
      herausgeber: 'Feuerwehr Münster',
      url: 'https://www.stadt-muenster.de/fileadmin/user_upload/stadt-muenster/37_feuerwehr/pdf/Merkblatt_Feuerwehrschliessung_FeuerwehrMuenster.pdf',
      stand: 'März 2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ms-altstadt',
      titel: 'Altstadtsatzung',
      herausgeber: 'Stadt Münster, Denkmalpflege und Stadtbildpflege',
      url: 'https://www.stadt-muenster.de/denkmalpflege/stadtarchaeologie/stadtbildpflege/erhaltenswerte-stadtviertel/altstadtsatzung',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ms-prinzipalmarkt',
      titel: 'Denkmalbereich Prinzipalmarkt',
      herausgeber: 'Stadt Münster, Denkmalpflege',
      url: 'https://www.stadt-muenster.de/denkmalpflege/denkmalschutz/denkmalbereiche/prinzipalmarkt',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ms-erhaltung',
      titel: 'Erhaltungssatzungen: Rechte und Pflichten',
      herausgeber: 'Stadt Münster, Stadtbildpflege',
      url: 'https://www.stadt-muenster.de/denkmalpflege/stadtbildpflege/erhaltungssatzungen/rechte-und-pflichten',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ms-denkmal',
      titel: 'Praktische Denkmalpflege',
      herausgeber: 'Stadt Münster, Denkmalbehörde',
      url: 'https://www.stadt-muenster.de/denkmalpflege/denkmalschutz/baudenkmaeler/praktische-denkmalpflege',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ms-uni',
      titel: 'Studierende und Studienanfänger*innen nach Fachbereichen im Wintersemester 2025/26',
      herausgeber: 'Universität Münster',
      url: 'https://www.uni-muenster.de/imperia/md/content/wwu/statistik/studium_u_lehre/studierende_studienanf_fb_ws2526.pdf',
      stand: 'endgültiger Stand 01.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
    {
      id: 'ms-stw',
      titel: 'Geschäftsbericht 2025, Studentisches Wohnen',
      herausgeber: 'Studierendenwerk Münster',
      url: 'https://www.stw-muenster.de/geschaeftsbericht/geschaeftsbericht-2025/09-studentisches-wohnen/',
      stand: 'Berichtsjahr 2025',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ms-wohnstadtbau',
      titel: 'Lagebericht 2022 der Wohn + Stadtbau Wohnungsunternehmen der Stadt Münster GmbH (Anlage 1 zu V/0388/2023)',
      herausgeber: 'Wohn + Stadtbau, veröffentlicht im Ratsinformationssystem der Stadt Münster',
      url: 'https://oparl.stadt-muenster.de/bodies/0001/downloadfiles/00536079.pdf',
      stand: 'Stichtag 31.12.2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
