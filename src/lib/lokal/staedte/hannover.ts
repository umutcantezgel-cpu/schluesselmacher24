/*
 * Hub Hannover (Welle 4 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-hannover.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Hannover: Die Technischen Anschlussbedingungen der Feuerwehr Hannover sind ungewöhnlich genau zur
 * Schließtechnik. Darum zuerst die drei Hannoverschen Feuerwehrschließungen, dann die Grenze von einem Zylinder und drei
 * Schlüsseln im Depot mit der Empfehlung zur Generalschließanlage, dann der Feuerwehr-Schlüsselschrank, der den
 * Schließplan je Bereich vorgibt. Danach das Denkmalrecht in Niedersachsen mit der Erhaltungssatzung Walderseestraße und
 * zuletzt die Bestände. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const HANNOVER: StadtHub = {
  slug: 'hannover',
  gemeindeschluessel: '03241001',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Hannover: drei Feuerwehrschließungen, Schlüsselschrank und Denkmal',
  kurzantwort:
    'Das Feuerwehrdepot in Hannover nimmt höchstens drei Schlüssel an einem überwachten Zylinder auf, deshalb empfiehlt die Feuerwehr eine Generalschließanlage, und reicht sie nicht, ist ein Schlüsselschrank nötig. Ihre Generalschließanlage, die Schlüssel und den Halbzylinder für das Depot schicken wir aus {werkstatt} nach Hannover, die drei Feuerwehrschließungen nicht.',
  informationsgewinn: [
    'Die drei Feuerwehrschließungen in Hannover, wo jede sitzt und wie sie beschafft wird.',
    'Warum im Hannoverschen Depot nur ein überwachter Zylinder mit höchstens drei Schlüsseln erlaubt ist und was das für Generalschlüssel und Transponder bedeutet.',
    'Wie der Feuerwehr-Schlüsselschrank arbeitet und warum jeder Bereich darin genau einen Schlüssel für alle seine Türen braucht.',
    'Was die Vereinbarung zum Schlüsseldepot bei einer Änderung der Schließanlage und bei einer Kündigung verlangt.',
    'Dass in Hannover schon Instandsetzungen am Baudenkmal genehmigt werden müssen, die Genehmigung gebührenfrei ist und erlischt, wenn die Arbeit zwei Jahre nicht beginnt oder ruht.',
    'Was die Erhaltungssatzung Walderseestraße von 2026 auch für verfahrensfreie Arbeiten verlangt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 40_000,
  },
  abschnitte: [
    {
      id: 'feuerwehrschliessungen-hannover',
      titel: 'Schließung, FBF-Schließung, F30-Schließung: die drei Hannoverschen Feuerwehrschließungen',
      lead: 'Die Technischen Anschlussbedingungen der Feuerwehr Hannover, Merkblatt T-01 mit Stand Januar 2026, nennen drei eigene Schließungen. Jede gehört an einen bestimmten Ort.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Feuerwehrschließungen nach TAB T-01',
          spalten: ['Schließung', 'Wo sie sitzt und wie sie beschafft wird'],
          zeilen: [
            {
              zellen: ['Schließung Feuerwehr Hannover', 'Umstellschloss der Innentür des Schlüsseldepots Klasse 3, des überwachten Depots an der Brandmeldeanlage. Ein Umstellschloss lässt sich auf eine andere Schließung umstellen. Bestellt nur beim Hersteller mit Freigabebescheinigung der Feuerwehr, geliefert an die Feuerwehr, die es bei der Aufschaltung einsetzt (Seite 11).'],
              belege: ['h-tab-t01'],
            },
            {
              zellen: ['FBF-Schließung Feuerwehr Hannover', 'DIN-Profil-Halbzylinder im Feuerwehr-Bedienfeld, im Freischaltelement (dem Schalter, mit dem die Feuerwehr das Depot auch ohne Brandalarm entriegelt) und im Notfreigabeschalter des Schlüsselschranks. Der Zylinder wird bauseitig gestellt, der Betreiber erhält dafür keinen Schlüssel (Seiten 14 und 15).'],
              belege: ['h-tab-t01'],
            },
            {
              zellen: ['F30-Schließung Hannover', 'Kreuzbartschließung eines Schlüsseldepots Klasse 1, eines einfachen kleinen Depots, in direkter Nähe des abschließbaren Tors der Einfriedung. Es enthält nur den Torschlüssel und muss nicht überwacht werden. Bezugsnachweise gibt die Feuerwehr (Seite 15).'],
              belege: ['h-tab-t01'],
            },
          ],
          fussnote: 'In eigenen Worten nach der TAB T-01, Stand Januar 2026. Welche Fassung gilt, sagt Ihnen die Feuerwehr zum jeweiligen Vorhaben.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Keiner der drei Einbauorte nimmt einen Zylinder Ihrer eigenen Anlage auf. Aus Ihrer Anlage stammen aber der Schlüssel im großen Depot und der Torschlüssel, der im kleinen Depot mit der F30-Schließung liegt.',
        },
      ],
    },
    {
      id: 'ein-zylinder-drei-schluessel-hannover',
      titel: 'Ein überwachter Zylinder, höchstens drei Schlüssel',
      lead: 'Wie viele Schlüssel die Feuerwehr Hannover im Depot annimmt, bestimmt, wie die Schließanlage eines Gebäudes mit Brandmeldeanlage aufgebaut sein sollte.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB T-01, Nr. 4.1.1, Seite 11',
              geltung: 'Zylinder im Depot',
              text: 'Hinter der Innentür sitzt ein einziger elektronisch überwachter Zylinder. Depots mit mehreren Zylindern sind nicht zulässig. Ausnahme nach Zustimmung: zwei Zylinder für Generalhauptschlüssel gleicher Berechtigung, damit mehrere Trupps zugleich vorgehen können.',
              belege: ['h-tab-t01'],
            },
            {
              fundstelle: 'TAB T-01, Nr. 4.1.1, Seite 12',
              geltung: 'Objektschlüssel',
              text: 'Im Depot liegen höchstens drei Schlüssel. Die Feuerwehr empfiehlt deshalb ein Generalschließsystem. Sollen mehr Schlüssel hinterlegt werden, ist ein Feuerwehr-Schlüsselschrank an der Erstinformationsstelle nötig, dem Anlaufpunkt mit Bedienfeld und Laufkarten der Feuerwehr.',
              belege: ['h-tab-t01'],
            },
            {
              fundstelle: 'TAB T-01, Nr. 4.1.1, Seite 12',
              geltung: 'Transponder',
              text: 'Bei elektronischen Schließsystemen liegt ein Generalhaupttransponder im Depot. Für Berechtigungen und Funktion ist allein der Betreiber verantwortlich. Öffnet der Transponder alle Türen, genügt ein Hinweisschild am Feuerwehr-Bedienfeld.',
              belege: ['h-tab-t01'],
            },
            {
              fundstelle: 'TAB T-01, Nr. 4.1, Seite 10',
              geltung: 'Einbruchmeldeanlage',
              text: 'Bei Brandalarm steuert die Brandmeldeanlage die Einbruchmeldeanlage so an, dass mechanische Verriegelungen und akustische Alarme abgeschaltet werden.',
              belege: ['h-tab-t01'],
            },
            {
              fundstelle: 'Vereinbarung Schlüsseldepot, Ziffern 5, 6 und 8',
              geltung: 'Änderung und Kündigung',
              text: 'Über Zahl, Art und Verwendungsbereich der eingelegten Schlüssel gibt es eine Niederschrift. Wer die Schließanlage so ändert, dass die hinterlegten Schlüssel nicht mehr passen, zeigt das der Feuerwehr unverzüglich an und haftet sonst für Schäden. Gekündigt wird mit drei Monaten Frist, danach geht das Depotschloss an die Stadt zurück.',
              belege: ['h-fsd-vereinbarung'],
            },
            {
              fundstelle: 'TAB 2026, Anlage 1',
              geltung: 'Abnahme',
              text: 'Vor Abnahme und Aufschaltung liegt ein Objektschlüssel, also ein General- oder Gruppenschlüssel, mit passendem Halbzylinder für den Einbau bereit.',
              belege: ['h-tab-anlage1'],
            },
          ],
          hinweis: 'In eigenen Worten nach der TAB T-01 und ihren Anlagen 1 und 2. Verbindlich bleibt der Text der Feuerwehr Hannover.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie den Generalhauptschlüssel so, dass er jede Tür auf dem Weg der Feuerwehr schließt. Dann reicht ein Schlüssel im Depot, und es bleibt Platz für zwei weitere. Tauschen Sie später die Anlage, bestellen Sie den Generalhauptschlüssel und den passenden Halbzylinder für das Depot gleich mit.',
        },
      ],
    },
    {
      id: 'schluesselschrank-hannover',
      titel: 'Feuerwehr-Schlüsselschrank: ein Schlüssel je Bereich',
      lead: 'Reicht das Depot nicht und gibt es keine Transponderlösung, hängen die Bereichsschlüssel in einem Schrank an der Erstinformationsstelle. Die TAB regelt ihn unter Nr. 4.1.1.1 in den Punkten A bis S.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB T-01, Nr. 4.1.1.1 B und G, Seite 13',
              geltung: 'Verbindung zum Depot',
              text: 'Den Schrank gibt es nur zusammen mit einem Depot der Klasse 3. Er schließt mit einem Schlüssel aus dem Depot, also mit der Schließung des Betreibers, und die Haftung für alle Schlüssel darin bleibt beim Betreiber.',
              belege: ['h-tab-t01'],
            },
            {
              fundstelle: 'TAB T-01, Nr. 4.1.1.1 D, Seite 13',
              geltung: 'Bereichsschlüssel',
              text: 'Jeder hinterlegte Schlüssel passt zu allen Türen seines Bereichs. Je Bereich gibt es genau einen Schlüssel, weitere Schließungen sind nicht zulässig.',
              belege: ['h-tab-t01'],
            },
            {
              fundstelle: 'TAB T-01, Nr. 4.1.1.1 H, J und O, Seiten 13 und 14',
              geltung: 'Überwachung',
              text: 'Jedes Öffnen wird protokolliert. Die Steckplätze sind unvertauschbar und durchnummeriert, mit einem Verzeichnis der Bereiche. Die Brandmeldeanlage lässt sich erst wieder betriebsbereit schalten, wenn alle Schlüssel stecken.',
              belege: ['h-tab-t01'],
            },
          ],
          hinweis: 'Auszug in eigenen Worten. Die TAB nennt weitere Pflichten zu Kennzeichnung, Feuerwehrplan und Wartung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Weil je Bereich genau ein Schlüssel in den Schrank darf, muss dieser eine Schlüssel jede Tür des Bereichs schließen. Ein Büro mit eigenem Einzelschloss passt nicht in dieses System, es braucht einen Zylinder aus der Gruppe seines Bereichs.',
        },
      ],
    },
    {
      id: 'denkmal-hannover',
      titel: 'Baudenkmal in Hannover: schon Instandsetzen braucht die Genehmigung',
      lead: 'Die Landeshauptstadt ist untere Denkmalschutzbehörde. In Niedersachsen reicht die Genehmigungspflicht bis zu Reparaturen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer ein Kulturdenkmal verändern, instandsetzen oder wiederherstellen will, braucht die Genehmigung der Denkmalschutzbehörde. Genehmigungsfrei sind nur Instandsetzungen an Teilen ohne Bedeutung für den Denkmalwert. Auch Anlagen in der Umgebung, die das Erscheinungsbild beeinflussen, sind genehmigungspflichtig.',
              belege: ['nds-dschg'],
            },
            {
              text: 'Die Stadt nennt als Beispiele Anstrich, Putz, Dacheindeckung, schadhaftes Fachwerk, Vorgärten und die Erneuerung von Fenstern. Sie empfiehlt bei größeren Vorhaben ein Gespräch vor dem Antrag. Die Genehmigung geben Sie an die ausführenden Firmen weiter, und Handwerker müssen selbst prüfen, ob sie auf einer Denkmalbaustelle arbeiten.',
              belege: ['h-denkmalschutz'],
            },
            {
              text: 'Den Antrag reichen Sie schriftlich oder elektronisch mit den nötigen Unterlagen ein. Die Genehmigung selbst kostet keine Gebühr, die Kosten einer Baugenehmigung, die sie einschließt, bleiben. Sie erlischt, wenn nicht binnen zwei Jahren begonnen wird oder die Arbeit zwei Jahre ruht, und die Behörde kann die Frist verlängern.',
              belege: ['nds-dschg'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Erhaltungssatzung Walderseestraße',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Am 25. Juni 2026 beschloss der Rat eine Erhaltungssatzung für die Walderseestraße und angrenzende Grundstücke in der List, bekannt gemacht im Amtsblatt Nr. 28 vom 9. Juli 2026. Sie schützt die aufgelockerte Bebauung aus Stadtvillen der Gründerzeit und den „Kaffeemühlen“ genannten Wohnhäusern mit ihrer Dach- und Fassadengestaltung in Material, Proportion und Detail.',
              belege: ['h-erhaltung-waldersee'],
            },
            {
              text: 'Errichten, Rückbau, Änderung und Nutzungsänderung brauchen eine Genehmigung der Stadt, auch wenn die Bauordnung die Arbeit verfahrensfrei stellt.',
              belege: ['h-erhaltung-waldersee'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Eine neue Tür oder ein anderer Beschlag am Baudenkmal ist eine Veränderung, und in der Walderseestraße kann eine andere Haustür die Fassade ändern. Bestellen Sie in beiden Fällen erst, wenn die Genehmigung vorliegt.',
        },
      ],
    },
    {
      id: 'bestand-hannover',
      titel: 'hanova und Wohnheime: Zahlen zu Hannover',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Die Zahlen stammen aus Berichten der Stadt und des Deutschen Studierendenwerks und zählen keine Bestellungen bei uns.',
          eintraege: [
            {
              art: 'hanova-wohnungen',
              zahl: '15.504',
              einheit: 'Wohnungen der hanova WOHNEN, Ist 2025',
              text: 'Für den überwiegenden Teil übt die Landeshauptstadt das Belegrecht aus. Im Jahr 2021 waren es 14.866 Wohnungen.',
              belege: ['h-beteiligungsbericht-2026'],
            },
            {
              art: 'wohnheimplaetze',
              zahl: '3.226',
              einheit: 'Wohnheimplätze in 20 Wohnheimen am Hochschulort Hannover am 1. Januar 2025',
              text: 'Davon betreibt das Studentenwerk 2.793. Bei 43.101 Studierenden im Wintersemester 2024/25 entspricht das einer Unterbringungsquote von 7,48 Prozent.',
              belege: ['dsw-wohnraum-2025'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestellen-hannover',
      titel: 'Generalschließanlage oder Zylinder für Hannover bestellen',
      lead: 'Eine Anlage mit Generalhauptschlüssel und Gruppenschlüsseln je Bereich planen wir nach Ihrem Schließplan. Einzelne Zylinder und Schlüssel nach Code bestellen Sie im Shop.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-hannover',
      titel: 'Aus {werkstatt} nach Hannover',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'h-tab-anlage1',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen, Anlage 1: Voraussetzungen zur Abnahme / Aufschaltung einer Brandmeldeanlage (BMA)',
      herausgeber: 'Landeshauptstadt Hannover, Feuerwehr Hannover',
      url: 'https://www.hannover.de/content/download/555959/file/TAB_2026_Anlage1_Voraussetzungen_Aufschaltung%20.pdf',
      stand: 'TAB 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'h-tab-t01',
      titel: 'Technische Anschlussbedingungen für die Anschaltung von Brandmeldeanlagen, TAB/Merkblatt T-01',
      herausgeber: 'Landeshauptstadt Hannover, Fachbereich Feuerwehr',
      url: 'https://www.hannover.de/content/download/392257/file/TAB_2026_Ohne_Anlagen_FINAL.pdf',
      stand: 'Stand Januar 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'h-fsd-vereinbarung',
      titel: 'TAB T-01, Anlage 2: Vereinbarung Feuerwehrschlüsseldepot',
      herausgeber: 'Landeshauptstadt Hannover, Fachbereich Feuerwehr',
      url: 'https://www.hannover.de/content/download/555960/file/TAB_2026_Anlage2_FSD.pdf',
      stand: 'Formular Stand 06/15, Anlage zur TAB Stand Januar 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'nds-dschg',
      titel: 'Niedersächsisches Denkmalschutzgesetz (NDSchG), Lesefassung',
      herausgeber: 'Niedersächsisches Ministerium für Wissenschaft und Kultur',
      url: 'https://www.mwk.niedersachsen.de/download/187797/Niedersaechsisches_Denkmalschutzgesetz_Stand_September_2022_.pdf',
      stand: 'Stand 09.09.2022, zuletzt geändert durch Gesetz vom 28.06.2022',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Niedersachsen',
    },
    {
      id: 'h-denkmalschutz',
      titel: 'Denkmalschutz und Denkmalpflege',
      herausgeber: 'Landeshauptstadt Hannover',
      url: 'https://www.hannover.de/Leben-in-der-Region-Hannover/Planen,-Bauen,-Wohnen/Bauen-Denkmalpflege/Denkmalschutz-Denkmalpflege',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'h-erhaltung-waldersee',
      titel: 'Erhaltungssatzung Walderseestraße, Stadtteil List',
      herausgeber: 'Landeshauptstadt Hannover',
      url: 'https://www.hannover.de/content/download/1071060/file/Erhaltungssatzung-Walderseestr-25-06-2026-INTRANET.pdf',
      stand: 'beschlossen 25.06.2026, Amtsblatt Nr. 28 vom 09.07.2026, S. 482',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Erhaltungsgebiet Walderseestraße, Hannover',
    },
    {
      id: 'h-beteiligungsbericht-2026',
      titel: 'Beteiligungsbericht 2026, hanova WOHNEN GmbH',
      herausgeber: 'Landeshauptstadt Hannover',
      url: 'https://www.hannover.de/content/download/1081063/file/BB%202026%20gesamt.pdf',
      stand: 'Stand Juli 2026, Leistungsdaten Ist 2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'dsw-wohnraum-2025',
      titel: 'Wohnraum für Studierende, Statistische Übersicht 2025',
      herausgeber: 'Deutsches Studierendenwerk',
      url: 'https://www.studierendenwerke.de/fileadmin/user_upload/DSW_Wohnenraumstatisik_25.pdf',
      stand: 'Erhebungsstichtag 01.01.2025',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
  ],
};
