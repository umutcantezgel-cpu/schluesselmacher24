/*
 * Hub Augsburg (Welle 5 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-augsburg.md (mit Nachtrag Runde 2). `{werkstatt}` setzt
 * die Seite aus den Einstellungen ein.
 *
 * Gliederung für Augsburg: Die TAB gilt gemeinsam für die Stadt und vier Landkreise und nennt keine Schlüsselzahl. Ihr
 * Formular zum Schadensverzicht greift aber ab dem vierten Schlüssel im Depot. Darum steht die Zahl der Schlüssel vorn.
 * Danach der Weg bis zum Schlüsselprotokoll mit dem Hinweis an den Versicherer, der Schlüsselschalter für Automatiktüren
 * und elektronische Schlösser, die Unterscheidung der Stadt zwischen Einzeldenkmal und Ensemble bei Türen und zuletzt
 * Wohnungen und Baudenkmäler mit Stichtag. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const AUGSBURG: StadtHub = {
  slug: 'augsburg',
  gemeindeschluessel: '09761000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Augsburg: Schadensverzicht, Schlüsselschalter und Innentüren',
  kurzantwort:
    'In Augsburg nennt das Formular zum Schadensverzicht zwei Fälle: mehr als drei Schlüssel im Feuerwehrdepot oder ein elektronisches Schließsystem. Einen Generalschlüssel Ihrer Anlage, der den Bund klein hält, und den Halbzylinder für das Depot schicken wir gegen Ihre Sicherungskarte aus {werkstatt} nach Augsburg.',
  informationsgewinn: [
    'Wann in Augsburg das Formular zum Schadensverzicht greift, bei mehr als drei Schlüsseln im Depot oder einem elektronischen Schließsystem, und was der Betreiber damit erklärt.',
    'Was vor Abnahme und Aufschaltung an Generalschlüssel, Halbzylinder und bestellten Feuerwehrzylindern bereitliegen muss und wann der Termin abzustimmen ist.',
    'Dass die Aufbewahrung von Schlüsseln im Depot dem Einbruchdiebstahlversicherer anzuzeigen ist und was ohne VdS-Anerkennung gilt.',
    'Wann ein Feuerwehr-Schlüsselschalter an Automatiktüren oder elektronischen Schlössern nötig ist und was bei Stromausfall gelten muss.',
    'Warum im Augsburger Einzeldenkmal auch neue Innentüren erlaubnispflichtig sind, im Ensemble aber nur sichtbare Veränderungen.',
    'Wie viele Wohnungen, Einzelbaudenkmäler und Ensemblegebäude die Stadt mit Stichtag zählt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'drei-schluessel-augsburg',
      titel: 'Mehr als drei Schlüssel oder elektronisch: wann das Formular zum Schadensverzicht greift',
      lead: 'Die Technischen Anschlussbedingungen für Brandmeldeanlagen gelten gemeinsam für die Stadt Augsburg und die Landkreise Augsburg, Aichach-Friedberg, Donau-Ries und Dillingen. Sie lehnen sich an die TAB Bayern 2000 an.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Im Alarmfall muss die Feuerwehr ohne Gewalt in alle Räume kommen, die Brandmelder überwachen oder Löschanlagen schützen. Dafür ist ein Feuerwehr-Schlüsseldepot vorgeschrieben, und wie viele Objektschlüssel hineinkommen, klärt ein Abstimmungsgespräch.',
              belege: ['ag-tab'],
            },
            {
              text: 'Eine feste Zahl nennt die TAB nicht. Ihr Formular zum Schadensverzicht in Anlage 5 nennt zwei Fälle: Im Depot liegen mehr als drei Schlüssel, oder ein elektronisches Schließsystem wird verwendet.',
              belege: ['ag-tab'],
            },
            {
              text: 'Mit der Unterschrift erklärt der Betreiber, dass er Feuerwehr und Gemeinde nicht heranzieht, wenn Störungen oder die Zahl der Schlüssel zu Verzögerungen oder Schäden führen. Ausdrücklich genannt ist auch das gewaltsame Eindringen, weil zu viele Schlüssel am Bund hängen.',
              belege: ['ag-tab'],
            },
            {
              text: 'Für den Missbrauch der hinterlegten Schlüssel durch Dritte haftet die Feuerwehr nach dem Formular nicht. Bei einem elektronischen Schließsystem sorgt der Betreiber selbst für den Tausch der Stromversorgung.',
              belege: ['ag-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Generalschlüssel, der jeden überwachten Raum schließt, hält den Bund im Augsburger Depot klein. Prüfen Sie im Schließplan, ob auch Technikräume und Nebeneingänge mit Meldern in seinen Bereich fallen, bevor Sie Zylinder bestellen.',
        },
      ],
    },
    {
      id: 'abnahme-augsburg',
      titel: 'Vom Freigabeantrag bis zum Schlüsselprotokoll',
      teile: [
        {
          art: 'schritte',
          titel: 'Was vor der Aufschaltung in Augsburg vorliegen muss',
          schritte: [
            {
              titel: 'Freigabe der Feuerwehrschließung beantragen',
              text: 'Das Formblatt der Stadt fragt Stückzahlen für Feuerwehr-Bedienfeld, Depot FSD 1 und FSD 3, Freischaltelement und Feuerwehr-Schlüsselrohr ab. Es geht an das Amt für Brand- und Katastrophenschutz, Vorbeugender Brandschutz.',
              belege: ['ag-tab'],
            },
            {
              titel: 'Zylinder der Feuerwehr bestellen',
              text: 'Zur Abnahme müssen die Schließzylinder für Depot, Freischaltelement und Bedienfeld bestellt sein. Wer ein elektronisches Schließsystem nutzt, legt den Schadensverzicht vor.',
              belege: ['ag-tab'],
            },
            {
              titel: 'Verantwortliche Personen benennen',
              text: 'Die TAB nennt bis zu drei Personen, die schlüssel- und entscheidungsberechtigt sind, mit ihrer Erreichbarkeit. Das Antragsformular verlangt mindestens drei oder ein ständig erreichbares Bereitschaftstelefon, planen Sie also mit drei Personen. Die Namen liegen spätestens bei der Abnahme vor, Änderungen meldet er unverzüglich.',
              belege: ['ag-tab'],
            },
            {
              titel: 'Termin sechs Wochen vorher abstimmen',
              text: 'Den Termin für Abnahme und Aufschaltung stimmt der Betreiber mindestens sechs Wochen vorher mit der zuständigen Behörde ab.',
              belege: ['ag-tab'],
            },
            {
              titel: 'Generalschlüssel und Halbzylinder bereitlegen',
              text: 'Der Generalschlüssel des Gebäudes mit Anhänger und Ring und der Profilhalbzylinder, der ins Depot eingebaut wird, müssen vorhanden sein. Bei der Abnahme erfasst die Feuerwehr die Objektschlüssel in einem Schlüsselprotokoll.',
              belege: ['ag-tab'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Was Antrag und Einsatzplan-Richtlinie zusätzlich verlangen',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Schlüssel im Depot aufzubewahren, ist nach dem Antragsformular eine Gefahrenerhöhung, die dem Einbruchdiebstahlversicherer anzuzeigen ist. Für ein Depot ohne VdS-Anerkennung oder ohne Einbau, Betrieb und Instandhaltung nach der VdS-Richtlinie 2105 nennt das Formular eine Folge. Öffnet dann jemand das Gebäude mit einem aus dem Depot entwendeten Schlüssel, besteht kein Versicherungsschutz für Einbruchdiebstahl.',
              belege: ['ag-tab'],
            },
            {
              text: 'Für Objekte mit Feuerwehreinsatzplan verlangt die Richtlinie der Stadt, Stand 2023-11, in der Objektinformation Angaben zur Zugänglichkeit, etwa zur Lage des Depots.',
              belege: ['ag-einsatzplan'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Geben Sie für das Depot einen eigenen Generalschlüssel aus der Anlage ab, nicht den Schlüssel einer Person, die ihn täglich braucht. Halten Sie die Schlüsselnummer neben dem Schlüsselprotokoll fest, dann wissen Sie bei einem Tausch, was nachzubestellen ist.',
        },
      ],
    },
    {
      id: 'schalter-augsburg',
      titel: 'Automatiktür oder Motorschloss: der Feuerwehr-Schlüsselschalter',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Abschnitt 3, Seite 7',
              geltung: 'Schlüsselschalter',
              text: 'Führt der einzige Zugang durch eine Automatiktür oder ein elektrisches oder elektronisches Schloss, ist ein eigener Schlüsselschalter mit dem Schild „Feuerwehr-Schlüsselschalter“ vorzusehen. Mit ihm öffnet die Feuerwehr die Tür über ihren eigenen Schlüssel.',
              belege: ['ag-tab'],
            },
            {
              fundstelle: 'TAB Abschnitt 3, Seite 7',
              geltung: 'Funktion',
              text: 'Die Tür bleibt offen, bis der Schalter ein zweites Mal betätigt wird. Zugänglich muss sie auch bei Stromausfall sein.',
              belege: ['ag-tab'],
            },
            {
              fundstelle: 'TAB Abschnitt 4, Seite 7',
              geltung: 'Schrank',
              text: 'Stehen Brandmeldezentrale, Bedienfeld und Laufkarten in einem Schrank, bekommt der Schrank eine Objektschließung und das Schild „BMZ“.',
              belege: ['ag-tab'],
            },
            {
              fundstelle: 'TAB Seite 9',
              geltung: 'Bedienfeld',
              text: 'Für das Feuerwehr-Bedienfeld ist ein Halbzylinder mit der Feuerwehrschließung des jeweiligen Schließkreises vorzusehen.',
              belege: ['ag-tab'],
            },
            {
              fundstelle: 'TAB Seite 6',
              geltung: 'Widerruf',
              text: 'Die Schließungen der Feuerwehr werden jederzeit widerruflich vergeben. Ändert sich eine Schließung, kann ein kostenpflichtiger Austausch nötig werden.',
              belege: ['ag-tab'],
            },
          ],
          hinweis: 'In eigenen Worten nach der gemeinsamen TAB von Stadt und Landkreisen. Eine Fassung nennt das Dokument nicht, der Dateititel trägt den Stand 2023-04.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Öffnet ein Zutrittssystem mit Motorschloss den einzigen Weg zur Brandmeldezentrale, gehört der Schlüsselschalter von Anfang an in die Planung. Klären Sie mit dem Errichter, wie die Tür bei Stromausfall aufgeht, bevor Sie Leser und Schloss bestellen.',
        },
      ],
    },
    {
      id: 'denkmal-augsburg',
      titel: 'Einzeldenkmal innen, Ensemble außen: Türen in Augsburg',
      lead: 'Wann die Stadt Augsburg vor Arbeiten an Türen und Fenstern eine denkmalrechtliche Erlaubnis verlangt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Über die Erlaubnis nach Art. 6 des Bayerischen Denkmalschutzgesetzes entscheidet in Augsburg das Bauordnungsamt mit der Unteren Denkmalschutzbehörde.',
              belege: ['ag-denkmal', 'ag-udb'],
            },
            {
              text: 'Am Einzelbaudenkmal braucht jede Veränderung außen und innen vor Beginn die Erlaubnis, sofern nicht ohnehin eine Baugenehmigung nötig ist. Als Beispiele nennt die Stadt die Erneuerung und Instandsetzung von Fenstern und Türen und ausdrücklich auch die Erneuerung von Innentüren.',
              belege: ['ag-denkmal'],
            },
            {
              text: 'Steht ein Gebäude in einem Ensemble, gilt die Erlaubnispflicht für alle von außen sichtbaren Veränderungen. Fenster und Türen führt die Stadt auch dort als Beispiel.',
              belege: ['ag-denkmal'],
            },
            {
              text: 'Gebühren erhebt die Stadt für die Erlaubnis nicht. Zum Antrag gehören in der Regel Lageplan, Bauzeichnungen, Detailpläne etwa für Fenster, Fotos, eine Beschreibung von Bestand und Änderung und eine grobe Kostenschätzung.',
              belege: ['ag-denkmal'],
            },
            {
              text: 'Im Baudenkmal müssen Abweichungen von Brandschutzvorschriften nach Angabe der Stadt teils begründet und ausgeglichen werden. In seltenen Fällen gibt es keine denkmalgerechte Lösung, dann kann die Genehmigung nicht erteilt werden.',
              belege: ['ag-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Sollen in einem Augsburger Einzeldenkmal Innentüren oder ihre Schlösser ersetzt werden, fragen Sie vorher beim Bauordnungsamt, ob das unter die Erlaubnis fällt. Im Ensemble zählt, was man von außen sieht, etwa die Haustür mit ihrem Beschlag.',
        },
      ],
    },
    {
      id: 'bestand-augsburg',
      titel: 'Wohnungen und Baudenkmäler in Augsburg mit Stichtag',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen der Stadt Augsburg aus Gebäudedatei und Denkmalseite. Eigene Lieferzahlen stecken nicht darin.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '158.825',
              einheit: 'Wohnungen in 39.863 Gebäuden mit Wohnraum, Jahresende 2023',
              text: 'In Mehrfamilienhäusern liegen 128.607 davon, das sind 81,0 %. Die Stadt zählt 14.689 solcher Häuser.',
              belege: ['ag-km'],
              folge: 'Die meisten Augsburger Wohnungen teilen sich also die Haustür mit anderen Parteien. Wer dort eine Schließanlage plant, legt zuerst fest, welche Türen jeder Schlüssel öffnen soll.',
            },
            {
              art: 'baudenkmaeler',
              zahl: '1.074',
              einheit: 'Einzelbaudenkmäler in Augsburg, Stand 2024',
              text: 'Etwa 4.500 Gebäude stehen in einem Denkmalensemble. Die Stadt zählt rund 82.150 Gebäude.',
              belege: ['ag-denkmal'],
              folge: 'Bei so vielen geschützten Häusern lohnt vor jedem Tausch von Tür oder Schloss die Frage, ob Ihr Gebäude dazugehört.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-augsburg',
      titel: 'Generalschlüssel und Depot-Halbzylinder für Augsburg anfragen',
      lead: 'Generalschlüssel und Depot-Halbzylinder stellen wir nach Ihrem Schließplan per Anfrage zusammen, Ersatzzylinder und Schlüssel nach Code gehen gegen Ihre Sicherungskarte über den Shop. Feuerwehrzylinder gehören nicht zu unserem Angebot.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-augsburg',
      titel: 'Von Lechhausen bis Göggingen: Versand aus {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ag-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen (TAB), angelehnt an die TAB Bayern 2000',
      herausgeber: 'Landkreise Augsburg, Aichach-Friedberg, Donau-Ries, Dillingen und Stadt Augsburg',
      url: 'https://lra-aic-fdb.de/wp-content/uploads/2024/08/tabneu.pdf',
      stand: 'ohne Fassungsangabe, Dateititel Stand 2023-04',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ag-einsatzplan',
      titel: 'Richtlinie zur Erstellung von Feuerwehreinsatzplänen',
      herausgeber: 'Stadt Augsburg, Amt für Brand- und Katastrophenschutz',
      url: 'https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/Feuerwehr/Vorbeugender_Brandschutz/Richtlinie_zur_Erstellung_von_Feuerwehreinsatzpl%C3%A4nen.pdf',
      stand: 'Stand 2023-11',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ag-denkmal',
      titel: 'Denkmalschutz',
      herausgeber: 'Stadt Augsburg',
      url: 'https://www.augsburg.de/buergerservice-rathaus/wohnen-und-bauen/denkmalschutz',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ag-udb',
      titel: 'Bauordnungsamt mit Unterer Denkmalschutzbehörde',
      herausgeber: 'Stadt Augsburg',
      url: 'https://www.augsburg.de/buergerservice-rathaus/buergerservice/aemter-behoerden/staedtische-dienststellen/b/bauordnungsamt-mit-unterer-denkmalschutzbehoerde',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ag-km',
      titel: 'Gebäude und Wohnungen in der Stadt Augsburg zum Jahresende 2023 (Kurzmitteilung aus Statistik und Stadtforschung)',
      herausgeber: 'Stadt Augsburg, Amt für Statistik und Stadtforschung',
      url: 'https://www.augsburg.de/fileadmin/user_upload/buergerservice_rathaus/rathaus/statisiken_und_geodaten/statistiken/kurzmitteilungen/KM_2024_09_Geb%C3%A4ude_und_Wohnungen_in_der_Stadt_Augsburg_zum_Jahresende_2023.pdf',
      stand: 'Jahresende 2023, Datenstand 03.09.2024',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
