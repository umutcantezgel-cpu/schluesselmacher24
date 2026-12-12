/*
 * Hub Frankfurt am Main (Welle 1 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 12.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-frankfurt-am-main.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Frankfurt: Anschlussbedingungen der Feuerwehr Frankfurt haben wir nicht gefunden, die Seiten der Stadt
 * sind für unseren Abruf gesperrt. Die Seite stützt sich deshalb auf die Hessische Bauordnung und beantwortet die Frage,
 * die in Büro- und Hochhausbauten zuerst kommt: welche Tür abgeschlossen werden darf. Danach die Türregeln der
 * Hessischen Hochhaus-Richtlinie (Frankfurt ist die Hochhausstadt in Hessen), belegte Zahlen, Denkmalrecht mit der
 * Novelle 2027, Bestellung, Werkstatt mit Umland.
 */

import type { StadtHub } from '../typen';

export const FRANKFURT_AM_MAIN: StadtHub = {
  slug: 'frankfurt-am-main',
  gemeindeschluessel: '06412000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Frankfurt am Main: abschließen nach Hessischer Bauordnung',
  kurzantwort:
    'In Büro- und Hochhausbauten setzen die Hessische Bauordnung und die Hochhaus-Richtlinie Schlössern Grenzen, so dürfen die Rauchschutztüren in notwendigen Fluren nicht abschließbar sein. Schließanlagen nach den Vorgaben Ihres Brandschutzkonzepts planen wir mit Ihnen und liefern sie aus unserer Werkstatt in {werkstatt} per Versand nach Frankfurt am Main.',
  informationsgewinn: [
    'Welche Türen in Büro- und Wohngebäuden in Hessen abgeschlossen werden dürfen und welche nicht: notwendige Flure, Treppenräume und Rauchabschnitte nach der Hessischen Bauordnung in der Fassung vom Oktober 2025, mit Fundstelle.',
    'Die Türregeln der Hessischen Hochhaus-Richtlinie, eingeführt mit Erlass vom 10. November 2025: Öffnen von innen, Drehkreuze und Vereinzelung, Öffnungskraft an innenliegenden Sicherheitstreppenräumen, mit Folge für Zutrittskontrolle und Türschließer.',
    'Wer in Frankfurt am Main über Änderungen an Kulturdenkmälern entscheidet, mit dem Hinweis auf das neue Denkmalschutzgesetz ab 1. Januar 2027.',
    'Belegte Zahlen zur Goethe-Universität und zum Wohnungsbestand der städtischen ABG mit ihrer Folge für den Schließplan.',
  ],
  kopfzeichnung: 'umland',
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'abschliessen',
      titel: 'Welche Türen Sie in Hessen abschließen dürfen',
      lead: 'Die Regeln stehen in der Hessischen Bauordnung (HBO 2018 mit Änderung vom Oktober 2025). Sie gelten für Büro- und Wohngebäude in Frankfurt am Main wie überall in Hessen.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 39 Abs. 1 HBO',
              geltung: 'Was ein notwendiger Flur ist',
              text: 'Ein notwendiger Flur ist ein Flur, über den der Rettungsweg aus Aufenthaltsräumen oder Nutzungseinheiten zum Treppenraum oder ins Freie führt. Nicht nötig sind sie in Gebäuden der Klassen 1 und 2 (außer im Keller bei Nichtwohngebäuden) sowie innerhalb von Wohnungen, innerhalb von Einheiten bis 200 m² und innerhalb von Büro- oder Verwaltungseinheiten bis 400 m².',
              belege: ['he-hbo'],
            },
            {
              fundstelle: '§ 36 Abs. 1 Satz 1 HBO',
              geltung: 'Nutzungseinheiten mit Aufenthaltsräumen',
              text: 'Wohnungen, Praxen, selbstständige Betriebsstätten und ähnliche Einheiten brauchen in jedem Geschoss mit Aufenthaltsräumen zwei voneinander unabhängige Rettungswege ins Freie. Beide dürfen im Geschoss über denselben notwendigen Flur führen.',
              belege: ['he-hbo'],
            },
            {
              fundstelle: '§ 36 Abs. 2 Satz 3 HBO',
              geltung: 'Sicherheitstreppenraum',
              text: 'Führt der Weg in einen Sicherheitstreppenraum, den Feuer und Rauch nicht erreichen und den man sicher erreicht, genügt dieser eine Rettungsweg.',
              belege: ['he-hbo'],
            },
            {
              fundstelle: '§ 38 Abs. 6 Satz 1 HBO',
              geltung: 'Öffnungen im notwendigen Treppenraum',
              text: 'Zum notwendigen Flur braucht die Öffnung einen rauchdichten und selbstschließenden Abschluss. Zu Kellern, Werkstätten, Läden, Lagern und Einheiten über 200 m² Grundfläche, Wohnungen ausgenommen, mindestens einen feuerhemmenden, rauchdichten und selbstschließenden. Zu sonstigen Räumen mindestens einen dicht- und selbstschließenden.',
              belege: ['he-hbo'],
            },
            {
              fundstelle: '§ 39 Abs. 3 HBO',
              geltung: 'Notwendige Flure',
              text: 'Notwendige Flure werden durch nichtabschließbare, rauchdichte und selbstschließende Abschlüsse in Rauchabschnitte von höchstens 30 m geteilt. Führt ein Flur nur in eine Richtung zu einem Sicherheitstreppenraum, darf er höchstens 15 m lang sein.',
              belege: ['he-hbo'],
            },
          ],
          hinweis: 'In eigenen Worten zusammengefasst. Maßgeblich sind der Wortlaut der Bauordnung und das Brandschutzkonzept Ihres Gebäudes.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Für die Schließanlage heißt das: Abgeschlossen wird die Tür der Nutzungseinheit, also der Eingang zum Büro, zur Praxis oder zur Wohnung. Die Rauchschutztüren im notwendigen Flur davor bekommen keinen Zylinder, mit dem man sie sperren kann. Wer eine Etage an mehrere Mieter teilt, setzt die Zylinder an die Eingänge der Einheiten, nicht in den Flur.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/tuerschliesser',
          text: 'Türschließer',
          erklaerung: 'Selbstschließende Abschlüsse brauchen einen passenden Schließer. Einstellen und Warten vor Ort, wie die Seite es beschreibt, bieten wir in Frankfurt nicht an.',
        },
      ],
    },
    {
      id: 'hochhaus-und-sonderbau',
      titel: 'Hochhaus in Frankfurt: Türen nach der Hochhaus-Richtlinie',
      lead: 'Für Hochhäuser gilt in Hessen zusätzlich die Hessische Hochhaus-Richtlinie. Sie steht als Anhang HE 12 in der Verwaltungsvorschrift Technische Baubestimmungen mit Einführungserlass vom 10. November 2025.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ein Gebäude von mehr als 22 m Höhe ist in Hessen ein Hochhaus und zählt zu den Sonderbauten (§ 2 Abs. 9 Nr. 1 HBO).',
              belege: ['he-hbo'],
            },
            {
              text: 'An Sonderbauten kann die Bauaufsicht im Einzelfall besondere Anforderungen stellen, unter anderem an Treppenräume, Flure, Ausgänge und Rettungswege, und ein Brandschutzkonzept verlangen (§ 53 Abs. 1 und 2 HBO).',
              belege: ['he-hbo'],
            },
          ],
        },
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Nr. 4.4.1 H-HHR',
              geltung: 'Türen in Rettungswegen',
              text: 'Türen von Vorräumen, Treppenräumen, Sicherheitstreppenräumen und Ausgängen ins Freie müssen in Fluchtrichtung aufschlagen. Die Türen der Rettungswege müssen sich von innen jederzeit leicht und in ganzer Breite öffnen lassen.',
              belege: ['he-hhr'],
            },
            {
              fundstelle: 'Nr. 4.4.4 H-HHR',
              geltung: 'Drehkreuze und Vereinzelung',
              text: 'Mechanische Vorrichtungen, die Besucher vereinzeln oder zählen, etwa Drehtüren oder Drehkreuze, sind in Rettungswegen nicht erlaubt, es sei denn, sie lassen sich im Gefahrenfall von innen leicht und in voller Breite öffnen.',
              belege: ['he-hhr'],
            },
            {
              fundstelle: 'Nr. 4.3.3 Satz 3 H-HHR',
              geltung: 'Flure mit nur einer Fluchtrichtung',
              text: 'Solche Flure müssen durch nichtabschließbare, rauchdichte und selbstschließende Abschlüsse von anderen notwendigen Fluren abgetrennt sein.',
              belege: ['he-hhr'],
            },
            {
              fundstelle: 'Nr. 6.2.4 H-HHR',
              geltung: 'Innenliegende Sicherheitstreppenräume',
              text: 'An ihren Türen, an den Türen ihrer Vorräume und an den Türen der Vorräume von Feuerwehraufzügen darf die Öffnungskraft am Griff höchstens 100 N betragen.',
              belege: ['he-hhr'],
            },
          ],
          hinweis: 'In eigenen Worten zusammengefasst. Maßgeblich sind der Wortlaut der Richtlinie und das Brandschutzkonzept des Gebäudes.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für Zutrittskontrolle im Hochhaus heißt das: Liegen Drehkreuze in einem Rettungsweg, müssen sie im Gefahrenfall frei geben, und Türen im Rettungsweg bekommen kein Schloss, das das Öffnen von innen hindert. Ein Türschließer an der Tür eines innenliegenden Sicherheitstreppenraums oder seines Vorraums muss zu den 100 N passen. Geben Sie uns für den Schließplan die Vorgaben aus dem Brandschutzkonzept mit, eine allgemeine Liste ersetzt es nicht.',
        },
      ],
    },
    {
      id: 'zahlen-frankfurt',
      titel: 'Goethe-Universität und städtischer Wohnungsbau',
      lead: 'Zwei Bestände in Frankfurt am Main mit vielen Schlüsseln, jeweils mit Quelle und Stand.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'universitaet',
              zahl: '40.684',
              einheit: 'Studierende im Wintersemester 2025/26',
              text: 'So viele Studierende zählt die Goethe-Universität nach der amtlichen Statistik, verteilt auf 16 Fachbereiche.',
              belege: ['uni-frankfurt-zahlen'],
              folge: 'Bekommt jeder Fachbereich eine eigene Gruppe im Schließplan, öffnet ein Schlüssel nur die Türen seines Fachbereichs. Ein verlorener Schlüssel betrifft dann nicht das ganze Haus.',
            },
            {
              art: 'wohnungen',
              zahl: 'ca. 55.000',
              einheit: 'Wohnungen der ABG',
              text: 'Der Wohnungs- und Immobilienkonzern der Stadt Frankfurt am Main nennt ca. 55.000 Wohnungen und rund 37.500 sonstige Einheiten, Stand seiner Pressemitteilung vom 4. September 2025.',
              belege: ['abg-pm'],
              folge: 'Jede Einheit mit eigener Tür braucht im Schließplan eine eigene Zeile, damit beim Mieterwechsel klar ist, welche Schlüssel zurückkommen. Nachbestellt wird nur mit Sicherungskarte.',
            },
          ],
        },
      ],
    },
    {
      id: 'kulturdenkmal',
      titel: 'Kulturdenkmal in Frankfurt: Genehmigung beim Magistrat',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer ein Kulturdenkmal oder Teile davon umgestalten oder instand setzen will, braucht in Hessen eine Genehmigung der Denkmalschutzbehörde (§ 18 Abs. 1 Nr. 3 HDSchG).',
              belege: ['he-hdschg'],
            },
            {
              text: 'Untere Denkmalschutzbehörde ist in den kreisfreien Städten der Magistrat (§ 4 Abs. 2 HDSchG). Steht ein Kulturdenkmal im Eigentum des Bundes oder des Landes Hessen, entscheidet die Oberste Denkmalschutzbehörde oder eine von ihr bestimmte Behörde (§ 8 Abs. 2).',
              belege: ['he-hdschg'],
            },
            {
              text: 'Wer ohne Genehmigung umgestaltet oder instand setzt, handelt ordnungswidrig (§ 28 Abs. 1 Nr. 1 HDSchG).',
              belege: ['he-hdschg'],
            },
            {
              text: 'Diese Paragrafen gelten in der Fassung von 2016. Der Landtag hat am 10. Juni 2026 ein neues Denkmalschutzgesetz beschlossen, das nach Angabe des Ministeriums ab 1. Januar 2027 gelten soll. Schon heute gilt eine Genehmigung als erteilt, wenn die Behörde über einen vollständigen Antrag nicht binnen drei Monaten entscheidet (§ 20 Abs. 2). Neu prüft die Behörde die Vollständigkeit binnen eines Monats und kann die Frist nur noch um bis zu zwei Monate statt drei verlängern.',
              belege: ['he-hdschg', 'he-hdschg-faq'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Auch Schloss, Beschlag und Türblatt können Teile eines Kulturdenkmals sein. Fragen Sie bei der Unteren Denkmalschutzbehörde nach, bevor Sie an einer denkmalgeschützten Tür etwas tauschen, auch wenn es nur der Zylinder ist.',
        },
      ],
    },
    {
      id: 'bestellung',
      titel: 'Für Frankfurt am Main bestellen',
      lead: 'Bestellt wird im Shop oder über eine vollständige Anfrage. Bei Schlüsseln steht dabei, welchen Nachweis wir vorher brauchen.',
      teile: [{ art: 'wege' }, { art: 'versandarten' }],
    },
    {
      id: 'werkstatt-und-umland',
      titel: 'Unsere Werkstatt und Orte um Frankfurt am Main',
      teile: [{ art: 'werkstatt' }, { art: 'umlandtabelle' }],
    },
  ],
  belege: [
    {
      id: 'he-hbo',
      titel: 'Hessische Bauordnung (HBO) 2018 mit Änderung vom Oktober 2025',
      herausgeber: 'Hessisches Ministerium für Wirtschaft, Energie, Verkehr, Wohnen und ländlichen Raum',
      url: 'https://wirtschaft.hessen.de/sites/wirtschaft.hessen.de/files/2025-11/hbo_broschuere_stand_oktober_2025-baupaket_i_2.pdf',
      stand: 'Stand Oktober 2025',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Hessen',
    },
    {
      id: 'he-hdschg',
      titel: 'Hessisches Denkmalschutzgesetz (HDSchG) vom 28. November 2016',
      herausgeber: 'Gesetz- und Verordnungsblatt für das Land Hessen 2016, S. 211',
      url: 'https://starweb.hessen.de/cache/GVBL/2016/00018.pdf',
      stand: 'GVBl. vom 5. Dezember 2016',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Hessen',
    },
    {
      id: 'he-hhr',
      titel: 'Hessische Verwaltungsvorschrift Technische Baubestimmungen (H-VV TB), Anhang HE 12: Hessische Hochhaus-Richtlinie (H-HHR)',
      herausgeber: 'Hessisches Ministerium für Wirtschaft, Energie, Verkehr, Wohnen und ländlichen Raum',
      url: 'https://wirtschaft.hessen.de/sites/wirtschaft.hessen.de/files/2025-04/h-vv_tb_2024_1_index_2.pdf',
      stand: 'Einführungserlass vom 10. November 2025',
      abgerufen: '2026-12-12',
      art: 'richtlinie',
      gebiet: 'Hessen',
    },
    {
      id: 'he-hdschg-faq',
      titel: 'Fragen und Antworten zum neuen Hessischen Denkmalschutzgesetz',
      herausgeber: 'Hessisches Ministerium für Wissenschaft und Forschung, Kunst und Kultur',
      url: 'https://wissenschaft.hessen.de/kultur-erleben/denkmalschutz-und-denkmalpflege/faq-hessisches-denkmalschutzgesetz',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'uni-frankfurt-zahlen',
      titel: 'Zahlen, Daten und Fakten',
      herausgeber: 'Goethe-Universität Frankfurt am Main',
      url: 'https://www.uni-frankfurt.de/38072376/zahlen_fakten',
      stand: 'Wintersemester 2025/26',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'abg-pm',
      titel: 'Pressemitteilung: Im Hilgenfeld startet der Hochbau',
      herausgeber: 'ABG Frankfurt Holding',
      url: 'https://www.abg.de/wp-content/uploads/2025_09_04_PM_Im-Hilgenfeld-startet-der-Hochbau.pdf',
      stand: '4. September 2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
