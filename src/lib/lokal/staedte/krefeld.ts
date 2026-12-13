/*
 * Hub Krefeld (Welle 7 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-krefeld.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Krefeld: Im Stadtkern Uerdingen gelten Gestaltungssatzung und Denkmalbereichssatzung nebeneinander.
 * Der erste Abschnitt zeigt beides: die Tabelle zu Türblatt, Glasfeld und Toren und die zusätzliche Erlaubnis nach
 * § 9 DSchG NRW. Der Denkmalbereich Linn folgt als eigener, kürzerer Abschnitt, mit Herkunft der Satzung von 1986
 * und der Frage, wer in Krefeld entscheidet. Danach Mieterwechsel der Wohnstätte Krefeld seit 2021 und die
 * Wohnheimlage am Hochschulort. Die Feuerwehr Krefeld war nur über Suchtreffer und Drittkopien zu erreichen; der
 * Hinweis darauf eröffnet den Auftragsabschnitt. Keine Umlandzeichnung. Überarbeitet nach der Gegenprüfung vom
 * 13.12.2026.
 */

import type { StadtHub } from '../typen';

export const KREFELD: StadtHub = {
  slug: 'krefeld',
  gemeindeschluessel: '05114000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Krefeld: Holztüren im Stadtkern Uerdingen, Denkmalbereich Linn, Mieterwechsel',
  kurzantwort:
    'Eine neue Haustür im Stadtkern Uerdingen braucht ein Türblatt aus Holz und, weil der Stadtkern zugleich Denkmalbereich ist, unter Umständen eine Erlaubnis nach Denkmalrecht. Zylinder passend zur neuen Tür schicken wir aus {werkstatt}, einen weiteren Schlüssel für eine bestehende Anlage nur gegen ihre Sicherungskarte, mit der Sie sich als berechtigt ausweisen.',
  informationsgewinn: [
    'Dass im Stadtkern Uerdingen Gestaltungssatzung und Denkmalbereichssatzung nebeneinander gelten und Änderungen an Baudenkmälern, ihrer Umgebung und den Schutzgegenständen zusätzlich eine Erlaubnis nach § 9 DSchG NRW brauchen.',
    'Was die Gestaltungssatzung Uerdingen für Türblatt, Glasfeld, Ladentür, Tor, Garagentor, Einfahrt, Hoftor und Vordach festlegt, in einer Tabelle mit Fundstellen, und wann die Stadt abweichen kann.',
    'Welche Straßen zu den Teilbereichen „Der Kern“ und „Die Viertel“ gehören und dass die Satzung auch für genehmigungsfreie Änderungen gilt.',
    'Wo der Denkmalbereich Linn liegt, welche Häuser die Satzung von 1986 aufführt und dass dort jede Änderung an baulichen Anlagen erlaubnispflichtig ist.',
    'Wer in Krefeld über die denkmalrechtliche Erlaubnis entscheidet und wann der Ausschuss für Kultur und Denkmal vorher berät.',
    'Wie viele Mieterwechsel die Wohnstätte Krefeld 2025 hatte, wie die Zahl seit 2021 gesunken ist und wie viele geförderte Wohnheimplätze es am Hochschulort gibt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'uerdingen-stadtkern',
      titel: 'Stadtkern Uerdingen: Holztür nach Satzung, Erlaubnis im Denkmalbereich',
      lead: 'Für den historischen Stadtkern gelten zwei Satzungen nebeneinander, und beide betreffen die Haustür.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Gestaltungssatzung vom 23.10.2023 teilt den Stadtkern in zwei Teilbereiche. Zu „Der Kern“ gehören unter anderem Am Marktplatz, Niederstraße, Oberstraße und Krämergasse, zu „Die Viertel“ unter anderem Bruchstraße, Burgstraße, Kronenstraße und Turmstraße.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'Sie gilt auch dann, wenn eine Änderung an Gebäude oder Einfriedung nach der Bauordnung keine Genehmigung und keine Anzeige braucht.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'Daneben schützt die Denkmalbereichssatzung „Historischer Stadtkern Krefeld-Uerdingen“ Stadtstruktur und Gebäudebestand. Veränderungen an Baudenkmälern, in ihrer engeren Umgebung und an den Schutzgegenständen dieser Satzung brauchen deshalb zusätzlich eine Erlaubnis nach § 9 DSchG NRW.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'An Baudenkmälern und an Häusern, die eine Liste in der Anlage der Gestaltungssatzung als erhaltenswert führt, zählen baustilbildende Außentüren und Tore ausdrücklich zur Eigenart, die zu erhalten ist.',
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
              zellen: ['Haustür und Nebentür', 'Türblatt aus Holz, Farbton nach dem Farbtonkonzept, der Farbliste in Anlage 5 der Satzung', '§ 9 Abs. 10'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Glas in der Tür', 'ein Lichteinschnitt, also ein Glasfeld, je Tür, höchstens 35 Prozent der sichtbaren Fläche des Türblatts', '§ 9 Abs. 10'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Eingang eines Ladenlokals', 'Türblatt darf aus Glas sein, bei Handel, Dienstleistung oder öffentlicher Nutzung', '§ 9 Abs. 10'],
              belege: ['kr-uerdingen'],
            },
            {
              zellen: ['Tor und Garagentor am Haus', 'Holz mit senkrechter Beplankung, also senkrecht verlaufenden Brettern, Farbton nach dem Farbtonkonzept', '§ 9 Abs. 4'],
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
          art: 'absaetze',
          aussagen: [
            {
              text: 'Abweichungen kann die Stadt im Einzelfall nach § 69 der Bauordnung NRW zulassen. Das geht nur, wenn sie den Zielen der Satzung nicht widersprechen, historisch belegt sind oder die Regel sonst zu einer offensichtlich nicht beabsichtigten Härte führen würde.',
              belege: ['kr-uerdingen'],
            },
            {
              text: 'Den Antrag stellen Sie schriftlich und mit Begründung bei der Stadt. Wer gegen die Satzung verstößt, kann neben der Pflicht zur Korrektur eine Geldbuße bis 500.000 Euro bekommen.',
              belege: ['kr-uerdingen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Prüfen Sie bei einer Haustür aus dem Katalog vor dem Kauf, ob Türblatt und Glasfeld der Satzung entsprechen. Fragen Sie die Stadt, ob Ihr Haus unter die Denkmalbereichssatzung fällt, deren Text wir nicht gelesen haben. Wählen Sie zuerst die Tür und erst danach den Zylinder, denn seine Länge richtet sich nach Türblatt und Beschlag.',
        },
      ],
    },
    {
      id: 'linn',
      titel: 'Denkmalbereich Linn: Altstadt, Burg und Vorburg',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Satzung für den Denkmalbereich Linn hat der Rat am 10.12.1986 beschlossen, der Regierungspräsident hat sie am 13.07.1987 genehmigt. Die Stadt führt sie in ihrem Ortsrecht unter der Nummer 6.96.',
              belege: ['kr-linn'],
            },
            {
              text: 'Sie gilt für die historische Altstadt von Linn mit Burg, Vorburg und den früheren Befestigungsanlagen, nicht für den ganzen Stadtteil. Wo genau sie verläuft, ist im Übersichtsplan der Satzung schwarz umrandet.',
              belege: ['kr-linn'],
            },
            {
              text: 'Die Häuser zählt die Satzung einzeln auf, als Baudenkmal, als zur Eintragung vorgesehen oder als mitprägend und erhaltenswert. Sie liegen unter anderem an Rheinbabenstraße, Margarethenstraße, Albert-Steeger-Straße, Andreasmarkt und Issumer Straße.',
              belege: ['kr-linn'],
            },
            {
              text: 'Nach ihrem Wortlaut ist im Denkmalbereich jede Änderung an baulichen Anlagen oder an Teilen davon erlaubnispflichtig, auch ohne Baugenehmigung. Die Erlaubnis ist zu erteilen, wenn die Änderung die denkmalwerte Eigenart des Bereichs wahrt.',
              belege: ['kr-linn'],
            },
            {
              text: 'Eigene Vorgaben für Türen, Schlösser oder Beschläge macht die Linner Satzung nicht.',
              belege: ['kr-linn'],
            },
          ],
        },
        {
          art: 'zustaendigkeiten',
          titel: 'Wer in Krefeld entscheidet und wer berät',
          eintraege: [
            {
              thema: 'Erlaubnis für Denkmal und Umgebung',
              stelle: 'Untere Denkmalbehörde der Stadt Krefeld, die Stelle, die die Erlaubnis erteilt',
              hinweis: 'Auskunft gibt laut Ortsrecht 6.91 der Fachbereich Stadtplanung. Erlaubnispflichtig ist, wer ein Baudenkmal verändern will, und ebenso, wer in seiner engeren Umgebung Anlagen baut oder ändert, die sein Erscheinungsbild beeinträchtigen.',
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
              hinweis: 'Schriftlicher, begründeter Antrag. Für Baudenkmäler, ihre engere Umgebung und die Schutzgegenstände des Denkmalbereichs im Stadtkern kommt die Erlaubnis nach § 9 DSchG NRW hinzu.',
              belege: ['kr-uerdingen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Eine neue Haustür im Denkmalbereich Linn braucht deshalb die Erlaubnis. Ob schon ein anderer Zylinder oder Beschlag darunter fällt, klären Sie vor der Bestellung mit der Unteren Denkmalbehörde.',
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
              folge: 'Wo wie hier Garagen zu den Wohnungen gehören, legen Sie im Schließplan fest, ob der Wohnungsschlüssel auch das Garagentor schließt oder ob es einen eigenen Schlüssel bekommt.',
            },
            {
              art: 'mieterwechsel',
              zahl: '556',
              einheit: 'Mieterwechsel im Jahr 2025',
              text: 'Bei 8.932 Wohnungen ist das eine Fluktuationsquote von 6,2 Prozent, der Anteil der Wohnungen mit neuem Mieter. 2021 gab es noch 788 Wechsel, 2024 dann 528. Der Leerstand am Jahresende betrug 4,4 Prozent.',
              belege: ['kr-wohnstaette'],
              folge: 'Halten Sie im Übergabeprotokoll fest, wie viele Schlüssel zurückkommen, und gleichen Sie das mit dem Schließplan ab. Öffnet ein fehlender Schlüssel auch gemeinsame Türen, betrifft ein neuer Zylinder dort alle Mieter dieser Türen. Das klären wir mit Ihnen über eine Anfrage, die Sicherungskarte legen Sie bei.',
            },
            {
              art: 'wohnheimplaetze',
              zahl: '198',
              einheit: 'geförderte Wohnheimplätze am Hochschulort Krefeld, in einem Wohnheim, Stand 01.01.2026',
              text: 'Ihnen stehen 4.998 Studierende im Wintersemester 2025/2026 gegenüber. Die Unterbringungsquote liegt damit bei 3,96 Prozent.',
              belege: ['kr-dsw'],
              folge: 'Die meisten Studierenden in Krefeld finden also keinen geförderten Wohnheimplatz. Wer Zimmer an sie vermietet, bewahrt Sicherungskarte und Schließplan am besten sicher und getrennt von den Schlüsseln auf.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-krefeld',
      titel: 'Holztür, Zylinder und Anlage für Krefeld bestellen',
      lead: 'Zylinder für die neue Holztür und ganze Schließanlagen stellen wir nach Ihrem Schließplan zusammen. Ohne Sicherungskarte bauen wir keinen weiteren Schlüssel und keinen weiteren Zylinder für eine Anlage, die es schon gibt.',
      teile: [
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Die Vorgaben der Feuerwehr Krefeld für das Schlüsseldepot, den Schlüsselkasten der Feuerwehr am Gebäude, und für Zufahrten lagen uns nicht in einer amtlichen Fassung vor. Klären Sie Zylinder für ein Depot deshalb zuerst mit der Feuerwehr.',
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
