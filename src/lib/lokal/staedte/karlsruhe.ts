/*
 * Hub Karlsruhe (Welle 5 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-karlsruhe.md (mit Nachtrag Runde 2). `{werkstatt}` setzt
 * die Seite aus den Einstellungen ein.
 *
 * Gliederung für Karlsruhe: Die TAB der Branddirektion vom April 2025 hat eine Eigenheit, die es so in keiner anderen
 * Stadt dieses Auftrags gibt: Bei älteren Anlagen entriegelt ein Sabotagealarm das Depot, und die Feuerwehr zieht die
 * Objektschlüssel ein. Darum steht das vorn. Danach die zwei Depots an Gebäude und Tor, die Schlüsselsätze mit ihrer
 * Verbindung und den Bezugswegen, die Änderung der Schließanlage mit den Dreiecken im Feuerwehrplan und die beiden
 * Gesamtanlagen-Satzungen mit Türen im Wortlaut. Zuletzt Wohnungsbestand und KIT mit Stichtag. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const KARLSRUHE: StadtHub = {
  slug: 'karlsruhe',
  gemeindeschluessel: '08212000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Karlsruhe: Sabotagealarm, zwei Depots und Altstadt Durlach',
  kurzantwort:
    'In Karlsruhe liegen im Depot am Gebäude zwei identische Schlüsselsätze, und versperrt ein Tor den Weg, kommt dort ein zweites, einfaches Depot hinzu. Aus {werkstatt} bekommen Sie gegen Ihre Sicherungskarte beide Sätze und die Halbzylinder Ihrer Objektschließung per Paket, die Zylinder der Feuerwehrschließung dagegen vom Lieferanten der Feuerwehr.',
  informationsgewinn: [
    'Was ein Sabotagealarm am Depot in Karlsruhe bei Anlagen vor und nach dem 24.04.2025 auslöst und wann die Feuerwehr dann die Objektschlüssel einzieht.',
    'Wann in Karlsruhe ein zweites, einfaches Depot an Tor oder Schranke nötig ist und welche Schlüssel hineindürfen.',
    'Dass die Verbindung der Schlüsselsätze bei jedem Tausch zu ersetzen ist und wer welche Zylinder bei wem bezieht.',
    'Wie viel Vorlauf die Branddirektion für einen Schlüsseltausch verlangt und wofür sie bei Türschäden nicht haftet.',
    'Welche Türen der Feuerwehrplan mit grünem und welche mit schwarzem Dreieck zeigt und warum das an der Schließanlage hängt.',
    'Was die Satzungen für die Gesamtanlagen Altstadt Durlach und Gutenbergplatz zu Türen sagen.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'sabotage-karlsruhe',
      titel: 'Sabotagealarm am Depot: alte und neue Anlagen in Karlsruhe',
      lead: 'Die Technischen Anschlussbedingungen für Brandmeldeanlagen der Branddirektion Karlsruhe, Stand 24.04.2025, unterscheiden beim Alarm, der Eingriffe am Depot meldet, nach dem Errichtungsdatum.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Sabotagealarm nach Ziffer 8.2.9 der TAB',
          spalten: ['Frage', 'Anlage vor dem 24.04.2025', 'Anlage ab dem 24.04.2025'],
          zeilen: [
            {
              zellen: ['Wohin der Alarm geht', 'Über die Übertragungseinrichtung mit eigener Kennung an die Integrierte Leitstelle, die sofort die Polizei alarmiert', 'An eine ständig besetzte Stelle, etwa Polizei, Sicherheitsdienst oder eine eigene Stelle des Betreibers, nicht mehr an die Leitstelle'],
              belege: ['ka-tab'],
            },
            {
              zellen: ['Was mit dem Depot geschieht', 'Es entriegelt, abweichend von der VdS-Richtlinie', 'Eine Entriegelung sieht die TAB nicht vor, umgerüstete Altanlagen machen sie rückgängig'],
              belege: ['ka-tab'],
            },
            {
              zellen: ['Was mit den Schlüsseln geschieht', 'Lässt sich der Alarm nicht zurücksetzen, zieht die Feuerwehr den Objektschlüssel ein und baut das Umstellschloss aus', 'Ist die Störung nicht gleich behoben, fordert der Betreiber die Feuerwehr an, die das Schloss ausbaut und ihm die Schlüssel übergibt'],
              belege: ['ka-tab'],
            },
          ],
          fussnote: 'Die Tabelle gibt Ziffer 8.2.9 der Karlsruher TAB gekürzt wieder. Das Umstellschloss ist das Schloss der Innentür des Depots, das die Feuerwehr auf ihre Schließung einstellt.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für die alte Regel gibt es keinen Bestandsschutz. Bei Umbau, Erweiterung, Austausch der Brandmeldezentrale oder nach einem ausgelösten Sabotagealarm ist die Anlage umzurüsten, abgestimmt mit der Branddirektion und nach einem Alarm auf Kosten des Betreibers.',
              belege: ['ka-tab'],
            },
            {
              text: 'Lässt sich eine alte Anlage nach einem Sabotagealarm nicht zurücksetzen, nimmt die Feuerwehr den Objektschlüssel an sich. Er liegt dann auf dem Einsatzleitwagen der zuständigen Wache. Die Störungsbeseitigung beauftragt der Betreiber spätestens am nächsten Werktag, danach vereinbart er einen Termin, an dem der Schlüssel zurück ins Depot kommt.',
              belege: ['ka-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer in Karlsruhe die Brandmeldezentrale tauscht oder die Anlage erweitert, plant die neue Weiterleitung des Sabotagealarms gleich mit. Kommen die Schlüssel nach einem Alarm zurück ins Depot, prüfen Sie, ob beide Sätze vollständig sind und jeder Anhänger noch zum Schließbereich passt.',
        },
      ],
    },
    {
      id: 'zwei-depots-karlsruhe',
      titel: 'Klasse 3 am Gebäude, Klasse 1 an Tor und Schranke',
      lead: 'Die Branddirektion unterscheidet das überwachte Depot am Gebäude vom einfachen Depot an der Zufahrt.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Ziffer 8.2.1 und 8.2.2, Seite 17',
              geltung: 'Depot Klasse 3',
              text: 'Damit die Feuerwehr ohne Gewalt in alle überwachten Bereiche kommt, liegen die Objektschlüssel in einem Depot der Klasse 3 nach den Richtlinien des VdS.',
              belege: ['ka-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 8.2.1, Seite 17',
              geltung: 'Depot Klasse 1',
              text: 'Versperren Tore oder Schranken den Weg zum Depot am Gebäude, kommt an die Zufahrt ein Depot der Klasse 1 ohne elektronische Überwachung. Darin liegen nur untergeordnete Schlüssel zum Öffnen der Toranlage.',
              belege: ['ka-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 8.2.3 und 8.2.4, Seite 18',
              geltung: 'Zylinder und Lage',
              text: 'Das kleine Depot öffnet mit einem Profilhalbzylinder der Feuerwehrschließung Typ 2 und trägt ein Schild „SD“. Es sitzt unmittelbar an der Zufahrt, das große in unmittelbarer Nähe des Feuerwehrstützpunkts am Gebäude. Beide Standorte legt das Vorgespräch fest.',
              belege: ['ka-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 8.3, Seiten 21 und 22',
              geltung: 'Freischaltelement',
              text: 'Neben dem großen Depot sitzt ein Freischaltelement mit Profilhalbzylinder der Feuerwehrschließung Typ 3. Damit entriegelt die Feuerwehr das Depot, ohne dass Alarmtöne oder Brandfallsteuerungen anlaufen.',
              belege: ['ka-tab'],
            },
          ],
          hinweis: 'In eigenen Worten nach der TAB der Branddirektion Karlsruhe. Typ 2 und Typ 3 sind zwei getrennte Schließungen der Feuerwehr: Typ 2 öffnet das kleine Depot, Typ 3 das Freischaltelement. Verbindlich ist das Dokument in der Fassung, die das Vorgespräch zugrunde legt.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Der Schlüssel im Depot an der Zufahrt soll nur das Tor öffnen. Geben Sie der Toranlage im Schließplan deshalb einen eigenen Schlüssel, der nicht ins Gebäude schließt. Den Generalschlüssel behalten Sie dem überwachten Depot am Gebäude vor.',
        },
      ],
    },
    {
      id: 'saetze-karlsruhe',
      titel: 'Zwei gleiche Sätze, eine neue Verbindung bei jedem Tausch',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Grundsätzlich kommen in jedes Depot der Klasse 3 zwei identische Schlüsselsätze mit höchstens drei Schlüsseln oder Transpondern je Satz. Die Zahl der Sätze legt das Vorgespräch fest.',
              belege: ['ka-tab'],
            },
            {
              text: 'Die Schlüssel eines Satzes hält eine vom VdS anerkannte Verbindung, die sich nicht zerstörungsfrei öffnen lässt. Ein stabiler Schlüsselring genügt der Branddirektion ebenfalls. Die unlösbare Verbindung ist bei jedem Schlüsseltausch zu ersetzen, beschaffen muss sie der Betreiber.',
              belege: ['ka-tab'],
            },
            {
              text: 'Für jeden Satz stellt der Betreiber einen Profilhalbzylinder seiner Objektschließung, den der Errichter vor der Aufschaltung ins Depot einbaut. Die Schlüssel darin sind elektronisch überwacht. Das Depot verriegelt erst, wenn jeder Schlüssel richtig steckt.',
              belege: ['ka-tab', 'ka-anlage1'],
            },
            {
              text: 'Als Ziel nennt die Branddirektion einen Generalhauptschlüssel für die ganze Objektschließung oder, bei elektronischen Anlagen, Transponder ohne eigene Batterie.',
              belege: ['ka-tab'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Was die Feuerwehr selbst vorgibt',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Profilhalbzylinder der Feuerwehrschließung Typ 2 und Typ 3 kaufen Betreiber oder Errichter ohne Schlüssel direkt beim Lieferanten, den die TAB nennt. Ihre Zahl steht nach dem Vorgespräch fest. In Ausnahmefällen vermietet die Branddirektion sie für die Dauer der Nutzung.',
              belege: ['ka-tab'],
            },
            {
              text: 'Das Umstellschloss für die Innentür des großen Depots bezieht der Betreiber direkt beim vorgeschriebenen Hersteller, ohne Bestätigung der Branddirektion, in der Ausführung Typ 2 ohne Schlüssel.',
              belege: ['ka-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bestellen Sie zu jedem Satz den passenden Halbzylinder Ihrer Anlage und legen Sie die neue Verbindung gleich dazu, auch beim späteren Tausch. Für die Zylinder der Feuerwehr und das Umstellschloss sind wir nicht der Bezugsweg.',
        },
      ],
    },
    {
      id: 'aenderung-karlsruhe',
      titel: 'Neue Zylinder: drei Wochen Vorlauf und die Dreiecke im Feuerwehrplan',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ändert sich die Schließanlage, stimmt der Betreiber das mindestens drei Wochen vorher mit der Branddirektion ab und vereinbart einen Termin für den Schlüsseltausch. Der Tausch ist eine kostenpflichtige Leistung. Für batteriebetriebene Transponder im Depot gilt dieselbe Frist.',
              belege: ['ka-tab'],
            },
            {
              text: 'Passen die hinterlegten Schlüssel nicht, kann sich der Einsatz verzögern. Für Schäden durch gewaltsames Öffnen von Türen haftet die Branddirektion dann nicht.',
              belege: ['ka-tab'],
            },
            {
              text: 'Im Feuerwehrplan tragen Zugänge, die sich mit der Objektschließung öffnen lassen, ein leuchtgrünes Dreieck. Andere Zugänge bekommen ein schwarzes.',
              belege: ['ka-fwpl'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Öffnet der Schlüssel im Depot nach dem Umbau andere Türen als vorher, stimmen die Dreiecke im Feuerwehrplan nicht mehr. Legen Sie den geänderten Schließplan deshalb neben den Feuerwehrplan, bevor Sie die neuen Zylinder bestellen.',
        },
      ],
    },
    {
      id: 'durlach-karlsruhe',
      titel: 'Gesamtanlagen Altstadt Durlach und Gutenbergplatz',
      lead: 'Zwei Satzungen der Stadt stellen das Bild ganzer Viertel unter Denkmalschutz, und beide nennen Türen ausdrücklich.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Satzung für die Gesamtanlage Altstadt Durlach vom 21.07.1998 schützt auch Fensterformate, Fensterläden sowie Tür- und Torflügel der Fassaden. Wer Türen, Türgewände, Fenster oder Fensterläden verändert, braucht die Genehmigung der unteren Denkmalschutzbehörde.',
              belege: ['ka-durlach'],
            },
            {
              text: 'Die Genehmigung ist unter anderem zu erteilen, wenn das Bild der Gesamtanlage nur unerheblich oder nur vorübergehend leidet. Sie kann Bedingungen und Auflagen enthalten, und der Antrag geht an die Stadt Karlsruhe.',
              belege: ['ka-durlach'],
            },
            {
              text: 'Für die Gesamtanlage Gutenbergplatz gilt seit der Satzung vom 22.06.1999 dasselbe für Haustüren, Türgewände, Fenster und Fensterläden.',
              belege: ['ka-gutenberg'],
            },
            {
              text: 'Für einzelne Kulturdenkmale nennt die Stadt als genehmigungspflichtig unter anderem Sanierungen innen oder außen und Maßnahmen am Erscheinungsbild, etwa einen Fensteraustausch. Die Arbeiten dürfen nach Angabe der Stadt erst nach erteilter Genehmigung beginnen.',
              belege: ['ka-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Haustüren und Türgewände nennen beide Satzungen ausdrücklich. Bevor in Durlach oder am Gutenbergplatz ein neues Schloss oder ein anderer Beschlag an die Tür kommt, fragen Sie die Denkmalschutzbehörde, ob das als Veränderung gilt. Bleibt das alte Schloss und wechselt nur der Zylinder, ändert sich am Türblatt in der Regel nichts.',
        },
      ],
    },
    {
      id: 'bestand-karlsruhe',
      titel: 'Wohnungen und Studierende in Karlsruhe mit Stichtag',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Amtliche Zahlen der Stadt und des KIT. Was wir liefern, ist darin nicht enthalten.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '162.775',
              einheit: 'Wohnungen in Wohn- und Nichtwohngebäuden in Karlsruhe, Jahresende 2024',
              text: 'Wohngebäude zählt die Stadt 42.549. Durch Bautätigkeit kamen im Lauf des Jahres 904 Wohnungen hinzu.',
              belege: ['ka-jahrbuch'],
              folge: 'Für einen Neubau mit mehreren Wohnungen lohnt sich eine Schließanlage, die Haustür, Keller und Wohnungen sinnvoll trennt. Den Schließplan legen Sie fest, bevor die Türen bestellt werden.',
            },
            {
              art: 'kit-studierende',
              zahl: '23.083',
              einheit: 'Eingeschriebene am KIT, Wintersemester 2025/26',
              text: 'Stand der Studierendenstatistik ist der 15.12.2025.',
              belege: ['ka-kit'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-karlsruhe',
      titel: 'Schlüsselsätze und Objektschließung für Karlsruhe bestellen',
      lead: 'Mit dem Protokoll des Vorgesprächs und Ihrem Schließplan stellen wir die Sätze und Halbzylinder für das Depot per Anfrage zusammen. Einzelne Ersatzschlüssel nach Code laufen gegen Ihre Sicherungskarte über den Shop.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-karlsruhe',
      titel: 'Von der Fächerstadt bis Durlach: Paket aus {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ka-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen (TAB BMA)',
      herausgeber: 'Stadt Karlsruhe, Branddirektion',
      url: 'https://www.karlsruhe.de/fileadmin/user_upload/01_Stadt_Rathaus/015_Service_und_Buergerinformation/Brand-_und_Bevoelkerungsschutz/Informationen_fuer_Fachplaner/2025-1210_TAB_BMA_BD_KA.pdf',
      stand: 'Stand 24.04.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ka-anlage1',
      titel: 'Anlage 1: Voraussetzungen zur Abnahme-Funktionsprüfung',
      herausgeber: 'Stadt Karlsruhe, Branddirektion',
      url: 'https://www.karlsruhe.de/fileadmin/user_upload/01_Stadt_Rathaus/015_Service_und_Buergerinformation/Brand-_und_Bevoelkerungsschutz/Informationen_fuer_Fachplaner/Anlage_1_Voraussetzung_zur_Abnahme-Funktionspruefung.pdf',
      stand: 'Formular vom 27.07.2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ka-fwpl',
      titel: 'Ausführungsbestimmungen Feuerwehrpläne für Brandmeldeanlagen',
      herausgeber: 'Stadt Karlsruhe, Branddirektion',
      url: 'https://www.karlsruhe.de/fileadmin/user_upload/01_Stadt_Rathaus/015_Service_und_Buergerinformation/Brand-_und_Bevoelkerungsschutz/FWPL_Ausfuehrungsbestimmungen_BMA_2025-0424_.pdf',
      stand: 'Stand 24.04.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ka-durlach',
      titel: 'Satzung zum Schutz der Gesamtanlage „Altstadt Durlach“',
      herausgeber: 'Stadt Karlsruhe',
      url: 'https://www.karlsruhe.de/fileadmin/user_upload/01_Stadt_Rathaus/013_Verwaltung_und_Stadtpolitik/Stadtrecht/6_Bau-_und_Wohnungswesen/6-4-1_Gesamtanlage_Altstadt-Durlach.pdf',
      stand: 'Satzung vom 21.07.1998, Karlsruher Stadtrecht 6/4.1',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Gesamtanlage Altstadt Durlach, Karlsruhe',
    },
    {
      id: 'ka-gutenberg',
      titel: 'Satzung zum Schutz der Gesamtanlage „Gutenbergplatz“',
      herausgeber: 'Stadt Karlsruhe',
      url: 'https://www.karlsruhe.de/fileadmin/user_upload/01_Stadt_Rathaus/013_Verwaltung_und_Stadtpolitik/Stadtrecht/6_Bau-_und_Wohnungswesen/6-4-2_Gesamtanlage_Gutenbergplatz.pdf',
      stand: 'Satzung vom 22.06.1999, Karlsruher Stadtrecht 6/4.2',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Gesamtanlage Gutenbergplatz, Karlsruhe',
    },
    {
      id: 'ka-denkmal',
      titel: 'Denkmalschutz: Denkmalrechtliche Genehmigung beantragen',
      herausgeber: 'Stadt Karlsruhe, Bürgerservice',
      url: 'https://web1.karlsruhe.de/service/Buergerdienste/leistung.php?id=3942',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ka-jahrbuch',
      titel: 'Statistisches Jahrbuch 2025, Kapitel 4 Bauen und Wohnen, Tabellen 401 und 403',
      herausgeber: 'Stadt Karlsruhe, Amt für Stadtentwicklung',
      url: 'https://web6.karlsruhe.de/Stadtentwicklung/statistik/pdf/2025/JB_2025_KAP_4.pdf',
      stand: 'Jahresende 2024',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
    {
      id: 'ka-kit',
      titel: 'Studierendenstatistik Wintersemester 2025/2026',
      herausgeber: 'Karlsruher Institut für Technologie (KIT)',
      url: 'https://www.kit.edu/downloads/studierendenstatistik_ws2025.pdf',
      stand: 'Stand 15.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
