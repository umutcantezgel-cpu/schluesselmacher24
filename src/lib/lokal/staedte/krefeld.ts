/*
 * Hub Krefeld (Welle 7 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-krefeld.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Krefeld: Die Gestaltungssatzung für den historischen Stadtkern Uerdingen legt Türblatt, Glasanteil,
 * Tore und Einfriedungen bis ins Einzelne fest. Das steht als Tabelle vorn, mit Geltungsbereich und Abweichungen.
 * Danach der Denkmalbereich Linn und die Frage, wer in Krefeld über eine denkmalrechtliche Erlaubnis entscheidet
 * und wer berät. Zum Schluss Bestand und Mieterwechsel der Wohnstätte Krefeld und die Wohnheimlage am Hochschulort.
 * Die Feuerwehr Krefeld war nur über Suchtreffer und Drittkopien zu erreichen, ihr Teil fehlt deshalb.
 * Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const KREFELD: StadtHub = {
  slug: 'krefeld',
  gemeindeschluessel: '05114000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Krefeld: Holztüren im Stadtkern Uerdingen, Denkmalbereich Linn, Mieterwechsel',
  kurzantwort:
    'Im historischen Stadtkern von Uerdingen bekommen Haustüren ein Türblatt aus Holz mit höchstens 35 Prozent Glas, Tore eine senkrechte Holzbeplankung. Schließanlagen und Zylinder liefern wir aus {werkstatt} per Versand nach Krefeld, Schlüssel zu einer schon bestehenden Anlage erst nach Vorlage der Sicherungskarte.',
  informationsgewinn: [
    'Welche Straßen zu den Teilbereichen „Der Kern“ und „Die Viertel“ der Gestaltungssatzung Uerdingen gehören und dass die Satzung auch für genehmigungsfreie Änderungen gilt.',
    'Was die Satzung für Türblatt, Lichteinschnitt, Ladentür, Tor, Garagentor, Einfahrt, Hoftor und Vordach festlegt, in einer Tabelle mit Fundstellen.',
    'Unter welchen Voraussetzungen die Stadt von der Satzung abweichen kann und welche Geldbuße droht.',
    'Dass im Denkmalbereich Linn jede Änderung an baulichen Anlagen oder ihren Teilen erlaubnispflichtig ist, auch ohne Baugenehmigung, und wann die Erlaubnis zu erteilen ist.',
    'Wer in Krefeld über die denkmalrechtliche Erlaubnis entscheidet und wann der Ausschuss für Kultur und Denkmal vorher berät.',
    'Bestand, Garagen und Mieterwechsel der Wohnstätte Krefeld zum Jahresende 2025 und die Zahl der Wohnheimplätze am Hochschulort Krefeld.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'uerdingen-stadtkern',
      titel: 'Holztür, Lichteinschnitt und Tor im Stadtkern Uerdingen',
      lead: 'Für den historischen Stadtkern von Uerdingen gilt eine Gestaltungssatzung vom 23.10.2023, bekannt gemacht im Krefelder Amtsblatt vom 16.05.2024. Sie regelt das Äußere der Häuser bis zur Haustür.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Satzung teilt den Stadtkern in zwei Teilbereiche. Zu „Der Kern“ gehören unter anderem Am Marktplatz, Niederstraße, Oberstraße und Krämergasse, zu „Die Viertel“ unter anderem Bruchstraße, Burgstraße, Kronenstraße und Turmstraße.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'Sie gilt auch dann, wenn eine Änderung an Gebäude oder Einfriedung nach der Bauordnung keine Genehmigung und keine Anzeige braucht.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'An Baudenkmälern und an erhaltenswerten Häusern gehören baustilbildende Außentüren und Tore ausdrücklich zur Eigenart, die erhalten bleiben soll.',
              belege: ['kr-uerdingen'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Was die Satzung an Eingang, Tor und Einfriedung festlegt',
          spalten: ['Bauteil', 'Vorgabe', 'Fundstelle'],
          zeilen: [
            {
              zellen: ['Haustür und Nebentür', 'Türblatt aus Holz, Farbton nach dem Farbtonkonzept der Satzung', '§ 9 Abs. 10'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Glas in der Tür', 'ein Lichteinschnitt je Tür, höchstens 35 Prozent der Ansichtsfläche des Türblatts', '§ 9 Abs. 10'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Eingang eines Ladenlokals', 'Türblatt darf aus Glas sein, bei Handel, Dienstleistung oder öffentlicher Nutzung', '§ 9 Abs. 10'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Tor und Garagentor', 'Holz mit senkrechter Beplankung, Farbton nach dem Farbtonkonzept', '§ 9 Abs. 4'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Einfahrt nachträglich schließen', 'nur mit Fenster oder Tor, die Öffnung in der Fassade bleibt so groß wie bisher', '§ 9 Abs. 4'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Tor in Zaun oder Mauer', 'Holz oder Metall, senkrecht gegliedert', '§ 13 Abs. 7'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Überdachung des Eingangs', 'Stahl und Glas ohne Rahmen, kein eingefärbtes Glas außer Milchglas', '§ 10 Abs. 5'],
              belege: ['kr-uerdingen'],
            },
          ],
          fussnote: 'Schloss, Zylinder und Drücker kommen im Satzungstext nicht vor.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Prüfen Sie bei einer Haustür aus dem Katalog vor dem Kauf, ob Türblatt und Glasfeld der Satzung entsprechen. Wählen Sie in Uerdingen zuerst die Tür und erst danach den Zylinder, denn seine Länge richtet sich nach Türblatt und Beschlag.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Abweichungen lässt die Stadt im Einzelfall zu, etwa wenn sie den Zielen der Satzung nicht widersprechen, historisch belegt sind oder die Regel zu einer offensichtlich nicht beabsichtigten Härte führen würde. Den Antrag stellen Sie schriftlich mit Begründung.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'Wer gegen die Satzung verstößt, kann neben der Pflicht zur Korrektur eine Geldbuße bis 500.000 Euro bekommen.',
              belege: ['kr-uerdingen'],
            },
          ],
        },
      ],
    },
    {
      id: 'denkmal-krefeld',
      titel: 'Denkmalbereich Linn und die Erlaubnis für Ihre Haustür',
      lead: 'Für Baudenkmäler und Denkmalbereiche braucht eine Änderung in Krefeld eine Erlaubnis nach § 9 des Denkmalschutzgesetzes NRW. Im Stadtkern Uerdingen kommt sie zur Gestaltungssatzung hinzu.',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Wer in Krefeld entscheidet und wer berät',
          eintraege: [
            {
              thema: 'Erlaubnis für Denkmal und Umgebung',
              stelle: 'Untere Denkmalbehörde, Fachbereich Stadtplanung der Stadt Krefeld',
              hinweis: 'Erlaubnispflichtig ist, wer ein Baudenkmal verändern will. Das gilt auch für neue oder geänderte Anlagen in seiner engeren Umgebung, wenn sie das Erscheinungsbild beeinträchtigen.',
              belege: ['kr-denkmalliste'],
            },
            {
              thema: 'Fälle von besonderer Bedeutung',
              stelle: 'Ausschuss für Kultur und Denkmal',
              hinweis: 'Er berät vor der Entscheidung der Verwaltung, wenn eine Veränderung den Denkmalcharakter wesentlich beeinträchtigt. Grundsätzlich bereitet er Beschlüsse nur vor.',
              belege: ['kr-ausschuss'],
            },
            {
              thema: 'Abweichung von der Gestaltungssatzung Uerdingen',
              stelle: 'Stadt Krefeld',
              hinweis: 'Schriftlicher, begründeter Antrag. Für ein Baudenkmal brauchen Sie zusätzlich die Erlaubnis nach § 9 des Denkmalschutzgesetzes.',
              belege: ['kr-uerdingen'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Denkmalbereich Linn umfasst die historische Altstadt mit Burg, Vorburg und den früheren Befestigungsanlagen. Der Rat hat die Satzung am 10.12.1986 beschlossen, der Regierungspräsident sie am 13.07.1987 genehmigt.',
              belege: ['kr-linn'],
            },
            {
              text: 'Dort ist jede Änderung an baulichen Anlagen oder an Teilen davon erlaubnispflichtig, auch wenn das Vorhaben nach der Bauordnung keine Genehmigung braucht.',
              belege: ['kr-linn'],
            },
            {
              text: 'Die Erlaubnis ist zu erteilen, wenn die Änderung die denkmalwerte Eigenart des Bereichs wahrt. Zu Türen, Schlössern oder Beschlägen sagt die Satzung nichts Eigenes.',
              belege: ['kr-linn'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Eine neue Haustür in Linn braucht deshalb die Erlaubnis. Ob schon ein anderer Zylinder oder Beschlag darunter fällt, klären Sie vor der Bestellung mit der Unteren Denkmalbehörde.',
        },
      ],
    },
    {
      id: 'mieterwechsel-krefeld',
      titel: 'Wohnungen, Garagen und Mieterwechsel bei der Wohnstätte Krefeld',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Eigenangaben der Wohnstätte Krefeld im Jahresbericht 2025 und Statistik des Deutschen Studierendenwerks.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '8.932',
              einheit: 'Wohnungen der Wohnstätte Krefeld am 31.12.2025',
              text: 'Davon sind 1.818 öffentlich gefördert und 7.114 frei finanziert. Der gesamte Bestand liegt in Krefeld.',
              belege: ['kr-wohnstaette'],
            },
            {
              art: 'garagen',
              zahl: '3.157',
              einheit: 'Garagen und Stellplätze am selben Stichtag',
              text: 'Dazu kommen 88 Gewerbeeinheiten und zwei Seniorenheime.',
              belege: ['kr-wohnstaette'],
              folge: 'Legen Sie im Schließplan fest, ob der Wohnungsschlüssel auch die Garage schließt oder ob die Garage einen eigenen Schlüssel bekommt.',
            },
            {
              art: 'fluktuation',
              zahl: '6,2 %',
              einheit: 'Fluktuationsrate im Jahr 2025',
              text: 'Im Vorjahr lag sie bei 5,9 Prozent. Der Leerstand am Jahresende betrug 4,4 Prozent.',
              belege: ['kr-wohnstaette'],
              folge: 'Beim Auszug zählen Sie die Schlüssel am besten gegen das Übergabeprotokoll. Fehlt einer, bestellen Sie mit der Sicherungskarte einen Ersatzzylinder mit neuer Schließung, an dem der verlorene Schlüssel nicht mehr schließt.',
            },
            {
              art: 'wohnheimplaetze',
              zahl: '198',
              einheit: 'Plätze in dem einen Wohnheim, das die Statistik für Krefeld führt, Stand 01.01.2026',
              text: 'Ihnen stehen 4.998 Studierende im Wintersemester 2025/2026 gegenüber. Die Unterbringungsquote liegt damit bei 3,96 Prozent.',
              belege: ['kr-dsw'],
              folge: 'Wer Zimmer an Studierende vermietet, rechnet mit vielen Auszügen. Bewahren Sie Sicherungskarte und Schließplan deshalb griffbereit auf, dann lässt sich ein Ersatz ohne Umweg bestellen.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-krefeld',
      titel: 'Holztür, Zylinder und Anlage für Krefeld bestellen',
      lead: 'Zylinder für die neue Holztür und ganze Schließanlagen stellen wir nach Ihrem Schließplan zusammen. Für einen weiteren Schlüssel oder Zylinder zu einer vorhandenen Anlage brauchen wir die Sicherungskarte.',
      teile: [
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Was die Feuerwehr Krefeld für Schlüsseldepot und Zufahrten verlangt, haben wir nicht aus einer amtlichen Fassung gelesen. Deshalb steht dazu hier nichts, bitte klären Sie Depotzylinder vorher mit der Feuerwehr.',
        },
        { art: 'wege' },
        { art: 'ablauf' },
      ],
    },
    {
      id: 'versand-krefeld',
      titel: 'Sendungen nach Krefeld',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'kr-uerdingen',
      titel: 'Satzung zur Erhaltung und Gestaltung des Ortsbildes des historischen Stadtkerns von Krefeld-Uerdingen',
      herausgeber: 'Stadt Krefeld',
      url: 'https://service.krefeld.de/system/files/2024-08/6.27_satzung_zur_erhaltung_und_gestaltung_des_ortsbildes_des_historischen_stadtkerns_von_krefeld_uerdingen.pdf',
      stand: 'vom 23.10.2023, Amtsblatt vom 16.05.2024',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Historischer Stadtkern Krefeld-Uerdingen',
    },
    {
      id: 'kr-linn',
      titel: 'Satzung für den Denkmalbereich Linn, Genehmigung und Rechtsverbindlichkeit',
      herausgeber: 'Stadt Krefeld',
      url: 'https://service.krefeld.de/system/files/2024-05/6.96-genehmigung_und_rechtsverbindlichkeit_der_satzung_fuer_den_denkmalbereich_linn.pdf',
      stand: 'Amtsblatt vom 13.08.1987',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Historische Altstadt Krefeld-Linn mit Burg und Vorburg',
    },
    {
      id: 'kr-denkmalliste',
      titel: 'Ortsrecht 6.91, Denkmalliste der Stadt Krefeld',
      herausgeber: 'Stadt Krefeld',
      url: 'https://service.krefeld.de/system/files/2024-05/6.91-denkmalliste_der_stadt_krefeld.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'kr-ausschuss',
      titel: 'Satzung über die Wahrnehmung der Aufgaben gemäß § 30 Denkmalschutzgesetz NRW',
      herausgeber: 'Stadt Krefeld',
      url: 'https://service.krefeld.de/system/files/2024-05/6.90-satzung_ueber_die_wahrnehmung_der_aufgaben_gemaess_23_denkmalschutzgesetz_nrw.pdf',
      stand: 'Fassung der 1. Änderungssatzung vom 03.07.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Krefeld',
    },
    {
      id: 'kr-wohnstaette',
      titel: 'Jahresbericht 2025',
      herausgeber: 'Wohnstätte Krefeld Wohnungs-AG',
      url: 'https://wohnstaette-krefeld.de/jahresbericht2025/',
      stand: 'Stichtag 31.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
    {
      id: 'kr-dsw',
      titel: 'Wohnraum für Studierende, Statistische Übersicht 2026',
      herausgeber: 'Deutsches Studierendenwerk',
      url: 'https://www.studierendenwerke.de/fileadmin/user_upload/260916_DSW_Wohnen26_final.pdf',
      stand: 'Stichtag 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
