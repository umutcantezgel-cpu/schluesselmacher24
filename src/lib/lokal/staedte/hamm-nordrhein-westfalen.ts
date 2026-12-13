/*
 * Hub Hamm (Welle 9 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-hamm-nordrhein-westfalen.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Hamm: Die Anschlussbedingungen der Feuerwehr waren nicht lesbar, dafür hat die Stadt drei
 * Erhaltungs- und Gestaltungssatzungen für Siedlungen, die Haustür, Gartentor und Stalltor genau regeln. Das trägt
 * die ersten beiden Abschnitte: eine Vergleichstabelle zur Haustür, dann die Tore als Regeln. Danach die
 * Denkmalbereiche Markgrafenufer (in Kraft) und Ostring (Entwurf mit Objektkatalog), die Entgelte der Feuerwehr für
 * Depottermine und die Zahlen des Masterplans Wohnen zu Ein- und Zweifamilienhäusern. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const HAMM_NORDRHEIN_WESTFALEN: StadtHub = {
  slug: 'hamm-nordrhein-westfalen',
  gemeindeschluessel: '05915000',
  stand: '2026-12-13',
  titel: 'Zylinder und Schließanlagen für Hamm: Haustüren in den Siedlungen, Denkmalbereiche und Entgelte der Feuerwehr',
  kurzantwort:
    'Für Siedlungen in Heessen, Wiescherhöfen und Herringen regeln drei Satzungen, wie eine neue Haustür aussieht, und machen solche Änderungen auch genehmigungspflichtig, wenn die Bauordnung keine Genehmigung verlangt. Zylinder für alte und neue Türen schicken wir aus {werkstatt}, weitere Schlüssel für eine Schließanlage nur gegen deren Sicherungskarte als Nachweis Ihrer Berechtigung.',
  informationsgewinn: [
    'Wie die drei Hammer Siedlungssatzungen für Heessen, Wiescherhöfen und Herringen die neue Haustür regeln, nebeneinander gestellt: Holz und Rahmentür, nachempfundene Form, ohne Metalleffekt.',
    'Dass alle drei Satzungen auch sonst genehmigungsfreie Änderungen genehmigungspflichtig machen und zu Schloss, Zylinder und Beschlag nichts sagen.',
    'Welche Höhen und Materialien für Gartentore, Hecken und Stalltore in den Siedlungen gelten.',
    'Dass der Entwurf für den Denkmalbereich Ostring Haus für Haus bauzeitliche Türblätter und Toröffnungen als denkmalwert führt und eine neue Haustür ausdrücklich nicht.',
    'Was die Feuerwehr Hamm nach der Entgeltordnung für Inbetriebnahme, jährliche Überprüfung und Schlüsseltausch am Depot berechnet.',
    'Wie viele Ein- und Zweifamilienhäuser in Hamm von älteren Haushalten bewohnt werden, mit der Folge für Schlüssel beim Eigentümerwechsel.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'haustuer-siedlungen-hamm',
      titel: 'Neue Haustür in einer Hammer Siedlung: drei Satzungen, drei Maßstäbe',
      lead: 'Für Siedlungen in Heessen, Wiescherhöfen und Herringen hat die Stadt Erhaltungs- und Gestaltungssatzungen erlassen. Sie sollen das Bild der Siedlung bewahren und schreiben dafür Bauteile wie die Haustür vor, verschieden streng.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Was für eine neue Haustür gilt',
          spalten: ['Siedlung', 'Regel für die Haustür', 'Fundstelle'],
          zeilen: [
            {
              zellen: [
                'Heessen: Siedlungen der ehemaligen Zeche Sachsen (Volkswohnungen Vor dem Tore, Neue Kolonie, Vogelsang, Alte Kolonie)',
                'Alte Hauseingangstüren bleiben erhalten. Eine neue Tür muss Form und Konstruktion der ursprünglichen nachempfunden sein, Glas nur im oberen Drittel. In Vogelsang sind nur Holztüren als Rahmentür zulässig, also mit Rahmen und eingesetzter Füllung. Die Farbe der Tür steht in Anlage 3.',
                '§ 9 Abs. 7 und 10',
              ],
              belege: ['hamm-heessen'],
            },
            {
              zellen: [
                'Wiescherhöfen in Pelkum',
                'Alte Hauseingangstüren sind zu erhalten und zu pflegen. Neue Türen sind aus Holz und entsprechen der ursprünglichen Rahmentür, Glas nur im oberen Drittel. Türen aus Stahl, Leichtmetall oder Kunststoff und Türen mit großer Glasfläche sind unzulässig. Nur beim Gebäudetyp H in Wasserfall, Röttgersbank und Wielandstraße sind Kunststofftüren und kunststoffbeschichtete Aluminiumtüren erlaubt. Die Farben legt der Farbenplan in Anlage 4 fest.',
                '§ 8 Abs. 6 und 11',
              ],
              belege: ['hamm-wiescherhoefen'],
            },
            {
              zellen: [
                'Herringen: Siedlung „Alte Kolonie“, Straßen nach § 1 Abs. 1',
                'Neue Haustüren sind zulässig, wenn sie nicht metallisch wirken. Die Farbe steht im Farbenplan der Satzung, Doppelhäuser und Hausgruppen werden einheitlich gestaltet.',
                '§ 7 Abs. 4 und 6, § 5 Abs. 4',
              ],
              belege: ['hamm-herringen'],
            },
          ],
          fussnote: 'Paragrafen nach dem Ortsrecht der Stadt Hamm, hier zusammengefasst. Verbindlich ist allein der Satzungstext.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'An der Straßen- und Seitenfassade dürfen die Maueröffnungen für Haustüren in Größe und Form nicht verändert werden, Ausnahmen nennen die Satzungen nur eng. Heessen schützt außerdem Türpfeiler, Türlaibungen und Oberlichter im Original, sie dürfen auch nicht verdeckt werden.',
              belege: ['hamm-heessen', 'hamm-wiescherhoefen', 'hamm-herringen'],
            },
            {
              text: 'Eine Bemalung der Haustür ist in Wiescherhöfen nicht zulässig, in Heessen keine bildhafte Bemalung.',
              belege: ['hamm-wiescherhoefen', 'hamm-heessen'],
            },
            {
              text: 'Alle drei Satzungen machen Änderungen der äußeren Gestalt genehmigungspflichtig, auch bei Vorhaben, die nach der Bauordnung keine Genehmigung bräuchten, sofern die Satzung sie regelt. Verstöße sind Ordnungswidrigkeiten, in Heessen mit Geldbuße bis zu 50.000 Euro.',
              belege: ['hamm-heessen', 'hamm-wiescherhoefen', 'hamm-herringen'],
            },
            {
              text: 'Zu Schloss, Zylinder oder Beschlag enthält keine der drei Satzungen eine Regel.',
              belege: ['hamm-heessen', 'hamm-wiescherhoefen', 'hamm-herringen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wo die alte Haustür bleiben muss, tauschen Sie am besten nur den Zylinder. Messen Sie ihn vor der Bestellung aus, damit der neue ohne Arbeit an Türblatt oder Beschlag passt.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Ob Ihr Haus im Geltungsbereich liegt, zeigen Straßenliste und Lageplan der jeweiligen Satzung. Im Zweifel fragen Sie bei der Stadt nach, bevor Sie eine neue Tür bestellen.',
        },
      ],
    },
    {
      id: 'tore-siedlungen-hamm',
      titel: 'Gartentor, Hecke und Stalltor in den Hammer Siedlungen',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 13 Abs. 2 und 3',
              geltung: 'Heessen',
              text: 'Grundstücke werden nur mit Hecken eingefriedet, vor der Straßenfassade höchstens 0,80 m hoch. Neue Lattenzäune und Mauern sind nur dort erlaubt, wo es sie ursprünglich gab, und orientieren sich am Original. Tore zur Einfriedung sind höchstens 0,80 m hoch, aus Holz oder Stahl.',
              belege: ['hamm-heessen'],
            },
            {
              fundstelle: '§ 12 Abs. 2 und 3',
              geltung: 'Wiescherhöfen',
              text: 'Den Vorgarten fassen nur Hecken bis 1,0 m ein. Eingangs- und Einfahrtstore darin dürfen höchstens 0,90 m hoch sein, aus Holz oder Stahl.',
              belege: ['hamm-wiescherhoefen'],
            },
            {
              fundstelle: '§ 8 Abs. 9',
              geltung: 'Wiescherhöfen, Garage im Stall',
              text: 'Wird eine Garage in ein ehemaliges Stallgebäude gebaut, ist ein zweiflügeliges Tor aus Holz oder Stahl bis 2,60 m Breite zulässig.',
              belege: ['hamm-wiescherhoefen'],
            },
            {
              fundstelle: '§ 10 Abs. 2 und 3',
              geltung: 'Herringen',
              text: 'Einfriedungen der Vorgärten sind bis 1,00 m über der Straßenoberkante zulässig, Sichtschutzwände dort gar nicht.',
              belege: ['hamm-herringen'],
            },
          ],
          hinweis:
            'Erhaltungs- und Gestaltungssatzungen der Stadt Hamm für Heessen, Wiescherhöfen und Herringen, gekürzt wiedergegeben. Es gilt der Text der Satzungen.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein niedriges Gartentor aus Holz oder Stahl lässt sich mit einem Schloss für einen Halbzylinder ausstatten. Bestellen Sie diesen gleichschließend zur Haustür, dann reicht ein Schlüssel für beide.',
        },
      ],
    },
    {
      id: 'denkmalbereiche-hamm',
      titel: 'Denkmalbereich Markgrafenufer in Kraft, Ostring im Entwurf',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ein Denkmalbereich schützt nach dem Landesgesetz eine Gruppe von Gebäuden samt Straßen, Plätzen und Grün, auch wenn kein einzelnes Haus selbst ein Denkmal ist.',
              belege: ['nrw-dschg'],
            },
            {
              text: 'Die Denkmalbereichssatzung Nr. 1 Markgrafenufer ist mit ihrer Bekanntmachung in Kraft getreten, die am 24. August 2024 erschienen ist. Für die Flurstücke darin gelten seitdem die Vorschriften des Denkmalschutzgesetzes.',
              belege: ['hamm-markgrafenufer'],
            },
            {
              text: 'Der Bereich liegt zwischen der Marker Allee im Süden, der Ahse im Westen, der Bernhard-Ketzlick-Straße im Norden und den rückwärtigen Grenzen der Grundstücke Fichtestraße 2a bis 26. Satzung, Begründung und Gutachten liegen bei der Unteren Denkmalbehörde der Stadt zur Einsicht aus.',
              belege: ['hamm-markgrafenufer'],
            },
          ],
        },
        { art: 'zwischentitel', text: 'Ostring: ein Entwurf, der jede Tür einzeln bewertet' },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für den Ostring liegt der Entwurf einer Denkmalbereichssatzung vom 6. Februar 2025 vor. Danach wäre jede Veränderung im Bereich erlaubnispflichtig, Arbeiten im Inneren nur, wenn sie wertgebende Bausubstanz verändern.',
              belege: ['hamm-ostring'],
            },
            {
              text: 'Der Objektkatalog des Entwurfs beschreibt Haus für Haus, was denkmalwert ist. Am Ostring 4 zählen dazu die doppelte Eingangssituation mit bauzeitlichen Türblättern und die vom Straßenraum sichtbaren Toröffnungen.',
              belege: ['hamm-ostring'],
            },
            {
              text: 'Bei einer Doppelhaushälfte im selben Katalog heißt es dagegen ausdrücklich, die neue Haustür sei nicht denkmalwert.',
              belege: ['hamm-ostring'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer an einem bauzeitlichen Türblatt nur den Zylinder gegen einen gleich langen in gleicher Oberfläche tauscht, verändert das Türbild kaum. Vor Arbeiten an Türblatt, Schloss oder Tor fragen Sie besser die Untere Denkmalbehörde.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Ob die Satzung für den Ostring inzwischen beschlossen und in Kraft ist, konnten wir nicht feststellen. Den Text der Satzung Markgrafenufer selbst haben wir nicht gelesen, nur ihre Bekanntmachung.',
        },
      ],
    },
    {
      id: 'depot-entgelte-hamm',
      titel: 'Was die Feuerwehr Hamm für Termine am Schlüsseldepot berechnet',
      lead: 'Die Anschlussbedingungen, mit denen die Feuerwehr Hamm ihr Depot regelt, lagen uns nicht im Wortlaut vor. Die Entgeltordnung der Stadt zeigt aber, welche Termine am Depot etwas kosten.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach der Entgeltordnung, in Kraft seit 1. Januar 2017, setzt der Tarif für die Inbetriebnahme eines Feuerwehrschlüsseldepots oder Feuerwehrschlüsselrohrs 79,50 Euro je angefangene Stunde an. Denselben Satz nennt der Tarif für die jährliche Überprüfung des Depots.',
              belege: ['hamm-entgeltordnung', 'hamm-entgelttarif'],
            },
            {
              text: 'Auch Einzeltermine aus besonderem Anlass, etwa eine Wiederholungsprüfung oder ein Schlüsseltausch, werden so abgerechnet. Wegezeiten zählen mit, und bemessen wird nach Dauer und Zahl der eingesetzten Kräfte.',
              belege: ['hamm-entgeltordnung', 'hamm-entgelttarif'],
            },
            {
              text: 'Zahlen muss, wer die Leistung beauftragt. Die Rechnung ist einen Monat nach Zugang fällig, und die Feuerwehr kann die Leistung von einer Vorauszahlung abhängig machen.',
              belege: ['hamm-entgeltordnung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie Änderungen an der Schließanlage so, dass die Schlüssel im Depot nur einmal getauscht werden müssen. Liefern wir neue Generalschlüssel, vereinbaren Sie den Termin mit der Feuerwehr gleich mit.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Ob der Stundensatz noch gilt und welche Regeln die Feuerwehr Hamm für Depot und Objektschlüssel aufstellt, erfahren Sie bei ihr. Fragen Sie vor dem Termin nach.',
        },
      ],
    },
    {
      id: 'eigenheime-hamm',
      titel: 'Knapp vier von fünf Hammer Wohngebäuden sind Ein- und Zweifamilienhäuser',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus dem Masterplan Wohnen der Stadt Hamm, Endbericht Juni 2024. Reihen- und Doppelhäuser zählt er zu den Ein- und Zweifamilienhäusern.',
          eintraege: [
            {
              art: 'wohngebaeude',
              zahl: '39.161',
              einheit: 'Wohngebäude in Hamm am 31.12.2022',
              text: 'Davon haben 24.064 eine Wohnung und 6.742 zwei, zusammen knapp 79 Prozent. Für Dortmund nennt der Masterplan gut 62 Prozent, für Münster rund 72 Prozent.',
              belege: ['hamm-masterplan'],
            },
            {
              art: 'aeltere-haushalte',
              zahl: '7.092',
              einheit: 'Ein- und Zweifamilienhäuser, bewohnt von Haushalten mit einem Altersdurchschnitt ab 65 Jahren',
              text: 'Das sind etwa 23 Prozent dieser Häuser. Besonders viele stehen in Uentrop, Rhynern und Bockum-Hövel.',
              belege: ['hamm-masterplan'],
              folge: 'Wechselt ein solches Haus den Eigentümer, wissen Sie nur, welche Schlüssel Ihnen übergeben wurden. Neue Zylinder für alle Außentüren, untereinander gleichschließend, schaffen hier Klarheit.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-hamm',
      titel: 'Zylinder für Hamm bestellen, Schließanlage anfragen',
      lead: 'Zylinder für eine einzelne Tür und Schließanlagen nach Ihrem Plan bauen wir in unserer Werkstatt. Weitere Schlüssel für eine Anlage, die schon besteht, gibt es nur gegen ihre Sicherungskarte.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-hamm',
      titel: 'Zustellung per Paket nach Hamm',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'hamm-heessen',
      titel: 'Erhaltungs- und Gestaltungssatzung für die Siedlungen Volkswohnungen Vor dem Tore, Neue Kolonie, Vogelsang und Alte Kolonie im Stadtbezirk Hamm-Heessen',
      herausgeber: 'Stadt Hamm, Ortsrecht',
      url: 'https://www.hamm.de/satzungen/satzungen/detail/115',
      stand: 'vom 08.04.1991, auf hamm.de in der geltenden Fassung',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Siedlungen der ehemaligen Zeche Sachsen in Hamm-Heessen',
    },
    {
      id: 'hamm-wiescherhoefen',
      titel: 'Erhaltungs- und Gestaltungssatzung für die Siedlung „Wiescherhöfen“ in Hamm-Pelkum',
      herausgeber: 'Stadt Hamm, Ortsrecht',
      url: 'https://www.hamm.de/satzungen/satzungen/detail/109',
      stand: 'vom 06.07.1989',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Siedlung Wiescherhöfen in Hamm-Pelkum',
    },
    {
      id: 'hamm-herringen',
      titel: 'Satzung über die Erhaltung und die Gestaltung baulicher und sonstiger Anlagen im Bereich der Siedlung „Alte Kolonie“ in Hamm-Herringen',
      herausgeber: 'Stadt Hamm, Ortsrecht',
      url: 'https://www.hamm.de/satzungen/satzungen/detail/108',
      stand: '2. Änderung, beschlossen am 06.02.2007',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Siedlung „Alte Kolonie“ in Hamm-Herringen, Straßen nach § 1 der Satzung',
    },
    {
      id: 'nrw-dschg',
      titel: 'Nordrhein-westfälisches Denkmalschutzgesetz (Denkmalschutzgesetz, DSchG NRW) vom 13. April 2022',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-denkmalschutzgesetz-dschg-nrw',
      stand: 'Fassung gültig ab 01.09.2026, § 2 Abs. 3',
      abgerufen: '2026-12-13',
      art: 'gesetz',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'hamm-markgrafenufer',
      titel: 'Öffentliche Bekanntmachung der Denkmalbereichssatzung Nr. 1 Markgrafenufer',
      herausgeber: 'Stadt Hamm, Untere Denkmalbehörde',
      url: 'https://www.hamm.de/fileadmin/user_upload/Medienarchiv_neu/Dokumente/Bekanntmachungen/Oeff_Bek_DB_Nr_1_Markgrafenufer.pdf',
      stand: 'vom 31.07.2024, veröffentlicht am 24.08.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'hamm-ostring',
      titel: 'Denkmalbereichssatzung Ostring, Entwurf',
      herausgeber: 'Stadt Hamm, Immobilienmanagement, Untere Denkmalbehörde',
      url: 'https://www.hamm.de/fileadmin/user_upload/Medienarchiv_neu/Dokumente/Immobilienmanagement/Denkmalbereichssatzung_Ostring.pdf',
      stand: 'Entwurf vom 06.02.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'hamm-entgeltordnung',
      titel: 'Entgeltordnung für sonstige Leistungen des Vorbeugenden Brandschutzes der Feuerwehr in der Stadt Hamm',
      herausgeber: 'Stadt Hamm, Ortsrecht',
      url: 'https://www.hamm.de/satzungen/satzungen/detail/211',
      stand: 'Ratsbeschluss vom 13.12.2016, in Kraft seit 01.01.2017',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'hamm-entgelttarif',
      titel: 'Entgelttarif zur Entgeltordnung für sonstige Leistungen des Vorbeugenden Brandschutzes',
      herausgeber: 'Stadt Hamm',
      url: 'https://www.hamm.de/fileadmin/user_upload/Medienarchiv_neu/Dokumente/Rathaus/Ortsrecht/2016_Entgeltordnung_Vorbeugender_Brandschutz.pdf',
      stand: 'Anlage zur Entgeltordnung vom 13.12.2016',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'hamm-masterplan',
      titel: 'Masterplan Wohnen, Endbericht',
      herausgeber: 'Stadt Hamm (Auftraggeberin), Endbericht des Instituts für Raumforschung & Immobilienwirtschaft',
      url: 'https://www.hamm.de/fileadmin/user_upload/Medienarchiv_neu/Dokumente/Stadtplanungsamt/Stadt_Region/Anlage_Masterplan_Wohnen_Endbericht.pdf',
      stand: 'Juni 2024, Daten zum 31.12.2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
