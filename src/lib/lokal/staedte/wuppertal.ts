/*
 * Hub Wuppertal (Welle 4 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-wuppertal.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Wuppertal: Die Anschlussbedingung der Feuerwehr (Rev. 01, 2023) ist die einzige der bisherigen Städte,
 * die elektronische Schließsysteme an Zugangstüren ausdrücklich an den Stromausfall bindet. Darum steht die elektronische
 * Schließung vorn, danach die Schlüsselbunde im Depot mit dem Schließungswechsel und das Notschlüsselrohr am Tor mit
 * seinen zwei Formen. Zuletzt die Haustür im Denkmalbereich Zoo-Viertel und im Ortskern Cronenberg. Bestandszahlen
 * fehlen, weil der Beteiligungsbericht 2022 die Wohnungszahl der GWG nicht eindeutig ausweist. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const WUPPERTAL: StadtHub = {
  slug: 'wuppertal',
  gemeindeschluessel: '05124000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Wuppertal: Transponder, Schlüsselbunde und Notschlüsselrohr',
  kurzantwort:
    'In Wuppertal dürfen elektronische passive Schließsysteme an Zugangstüren zu überwachten Bereichen nur eingebaut werden, wenn der Zugang auch ohne Strom gesichert ist. Zylinder Ihrer Anlage samt den Halbzylindern für das Depot schicken wir aus {werkstatt} nach Wuppertal.',
  informationsgewinn: [
    'Was die Feuerwehr Wuppertal für elektronische Schließsysteme bei Stromausfall verlangt und wann Transponder oder Karten ins Depot dürfen.',
    'Wie viele Schlüsselbunde ins Wuppertaler Depot kommen, wie sie verplombt werden und was beim Austausch Ihrer Schließanlage zu tun ist.',
    'Dass die städtischen Unterlagen für Freischaltelement und Notschlüsselrohr unterschiedliche Hersteller nennen und warum Sie das vor der Bestellung klären.',
    'Welche zwei Formen des Notschlüsselrohrs die Feuerwehr unterscheidet, wie viele Schlüssel jeweils hineinpassen und wie die Bestellung läuft.',
    'Dass die Denkmalbereichsatzung Zoo-Viertel Haustüren aus Holz schützt und auch genehmigungsfreie Änderungen erfasst.',
    'Was die Gestaltungssatzung für den Ortskern Cronenberg seit Dezember 2023 für Lichtausschnitt und Farbe der Haustür vorgibt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'elektronische-schliessung-wuppertal',
      titel: 'Elektronische Schließsysteme: Zugang auch ohne Strom',
      lead: 'Die Technischen Anschlussbedingungen der Feuerwehr Wuppertal für Brandmeldeanlagen, Fassung vom 16.01.2023, regeln neben dem Schlüsseldepot auch die elektronische Schließung.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Rev. 01, Ziffer 1.4, Seite 4',
              geltung: 'Zugangstüren zu überwachten Bereichen',
              text: 'Werden dort elektronische passive Schließsysteme eingesetzt, muss der Zugang auch bei Ausfall der Spannungsversorgung gesichert sein. Geht das nicht, ist der Einbau unzulässig.',
              belege: ['w-tab'],
            },
            {
              fundstelle: 'TAB Rev. 01, Ziffer 3.1, Seiten 6 und 7',
              geltung: 'Transponder und Karten im Depot',
              text: 'Ein Transponder darf nur ins Depot, wenn er untrennbar mit einem Profilzylinderschlüssel verbunden ist. Code-Karten brauchen ein dafür vorgerichtetes Depot. Passive Transponder ohne Batterie sind vorzuziehen; mit Batterie nur, wenn sie jährlich bei der Wartung gewechselt wird und der Wartungsvertrag das vorsieht.',
              belege: ['w-tab'],
            },
          ],
          hinweis: 'In eigenen Worten nach der TAB. Die Feuerwehr behält sich im Einzelfall abweichende Regeln vor.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie an diesen Türen elektronische Zylinder, klären Sie vor dem Kauf, wie die Tür ohne Spannung aufgeht, und lassen Sie das von der Feuerwehr bestätigen. Für das Depot bleibt ein mechanischer Profilzylinderschlüssel die einfachste Lösung, an dem ein Transponder fest hängen kann.',
        },
      ],
    },
    {
      id: 'schluesselbunde-wuppertal',
      titel: 'Schlüsselbunde im Depot und der Wechsel Ihrer Schließanlage',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Rev. 01, Ziffer 3.1, Seite 5',
              geltung: 'Depot',
              text: 'Verlangt wird ein vom VdS anerkanntes Depot der Klasse 3, das überwacht an der Brandmeldeanlage hängt. Seine Innentür hat ein anerkanntes Doppelbartumstellschloss, das die Feuerwehr auf ihre Schließung einstellt. Die Unterkante liegt in der Regel 0,8 bis 1,4 Meter über dem fertigen Fußboden. Die Objektschlüssel stellt der Betreiber.',
              belege: ['w-tab'],
            },
            {
              fundstelle: 'TAB Rev. 01, Ziffer 3.1, Seite 5',
              geltung: 'Schlüsselbunde',
              text: 'Im Depot liegen mindestens zwei Bunde mit je höchstens drei Schlüsseln. Die Schlüssel eines Bundes sind mit einer Plombe untrennbar verbunden und eindeutig beschildert. Je nach Objekt kann die Feuerwehr weitere Bunde fordern.',
              belege: ['w-tab'],
            },
            {
              fundstelle: 'TAB Rev. 01, Ziffer 3.1, Seite 6',
              geltung: 'Zylinder im Depot',
              text: 'Die Bunde werden mit Halbzylindern Ihrer Objektschließung gesichert. Alternativ halten die Trägerzylinder, die mit dem Depot geliefert werden, die Bunde fest.',
              belege: ['w-tab'],
            },
            {
              fundstelle: 'TAB Rev. 01, Ziffer 3.1, Seite 6',
              geltung: 'Austausch der Schließung',
              text: 'Wird die Schließung des Objekts ausgetauscht, ist die Feuerwehr vorher zu informieren und ein Termin für den Schlüsseltausch zu vereinbaren.',
              belege: ['w-tab'],
            },
          ],
          hinweis: 'Zusammengefasst aus Ziffer 3.1 der TAB, Rev. 01.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Stellen Sie Ihre Schließanlage um, bestellen Sie die Halbzylinder für das Depot gleich mit der neuen Anlage. Dann liegen Zylinder und verplombte Bunde zum vereinbarten Termin für den Schlüsseltausch bereit.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Das Freischaltelement ist der Schalter, mit dem die Feuerwehr das Depot öffnet, das Notschlüsselrohr ein Rohr im Torpfosten für den Torschlüssel. Die Freigabe der Feuerwehrschließung für Depot, Freischaltelement und Notschlüsselrohr beantragen Sie schriftlich bei der Feuerwehr. Bestellt und geliefert wird erst danach, und die Schließungen gehen nur an die Feuerwehr. Für die Bestellfreigabe genügt eine E-Mail mit Objektanschrift und Name des Betreibers.',
              belege: ['w-tab'],
            },
            {
              text: 'Die TAB schreibt für Freischaltelement und Notschlüsselrohr die Schließung eines Herstellers vor. Ihre eigene Adressliste nennt für dieselben Schließungen einen anderen Hersteller, und die Erläuterung zum Notschlüsselrohr lässt nur dessen Produkte zu.',
              belege: ['w-tab', 'w-nsr'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie mit dem Antrag auf Freigabe auch, welcher Hersteller für Freischaltelement und Notschlüsselrohr derzeit gilt. Die Schließungen für Depot, Freischaltelement und Notschlüsselrohr gehen in Wuppertal nur an die Feuerwehr. Die Halbzylinder für Bedienfeld und Anzeigetableau gibt es nach Freigabe bei einem von ihr benannten Händler. Über uns bekommen Sie keines davon.',
        },
      ],
    },
    {
      id: 'notschluesselrohr-wuppertal',
      titel: 'Notschlüsselrohr am Torpfosten: zwei Formen, ein Weg zur Freigabe',
      lead: 'Lässt sich ein Tor in der Feuerwehrzufahrt nicht schon mit dem Schlüssel aus dem Depot öffnen, kann in einen Torpfosten ein Notschlüsselrohr für den Torschlüssel kommen. Die Feuerwehr erläutert es in Anlage 7 zur TAB, Stand 01/2023.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Die zwei Formen nach Anlage 7',
          spalten: ['Form', 'Was hineinpasst und wofür'],
          zeilen: [
            {
              zellen: [
                'Ohne Überwachung, ohne VdS-Zulassung',
                'Höchstens drei Schlüssel. Für Zufahrten und Zugänge zum Grundstück; für Gebäudeschlüssel vom Versicherer meist nicht zugelassen, Tiefgaragen ausgenommen.',
              ],
              belege: ['w-nsr'],
            },
            {
              zellen: [
                'Mit Freischaltelement, VdS-zugelassen',
                'Nur ein Schlüssel. Überwachbar, öffnet nur über das Freischaltelement und ist für Gebäudeschlüssel geeignet.',
              ],
              belege: ['w-nsr'],
            },
          ],
          fussnote: 'Beide Formen nehmen handelsübliche Bartschlüssel auf. Für übergroße Schlüssel, Schlüsseltransponder und Kartensysteme sind sie ungeeignet.',
        },
        {
          art: 'schritte',
          titel: 'Bestellung und Einbau',
          schritte: [
            {
              titel: 'Mit dem Versicherer abstimmen',
              text: 'Die Maßnahme ist vorab mit dem Sachversicherer des Gebäudes abzustimmen. Er legt gegebenenfalls die Form fest.',
              belege: ['w-nsr'],
            },
            {
              titel: 'Freigabe formlos beantragen',
              text: 'Sie nennen der Feuerwehr Objekt und Form. Zurück kommen eine Bedarfsbestätigung, die zur Bestellung berechtigt, und zwei Exemplare einer Vereinbarung, von denen Sie eines unterschrieben zurücksenden.',
              belege: ['w-nsr'],
            },
            {
              titel: 'Getrennte Lieferung',
              text: 'Den Verschlusszylinder erhält die Feuerwehr, das Rohr erhalten Sie. Es wird zwischen 0,80 und 1,20 Meter hoch angebracht, der Ort mit der Feuerwehr abgestimmt.',
              belege: ['w-nsr'],
            },
            {
              titel: 'Zylinder und Schlüssel',
              text: 'Ist das Rohr montiert und der Schlüssel bereit, setzt die Feuerwehr nach Termin den Zylinder ein und hinterlegt den Schlüssel. Empfohlen wird, das Rohr vierteljährlich mit Kriechöl gegen Korrosion zu behandeln.',
              belege: ['w-nsr'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ins unüberwachte Rohr gehört ein Schlüssel, der nur das Tor schließt, nicht ein Schlüssel Ihrer Gebäudeanlage. Planen Sie den Torzylinder deshalb in der Schließanlage als eigene Stelle ein, und achten Sie darauf, dass der Schlüssel keinen Transponder trägt und nicht übergroß ist.',
        },
      ],
    },
    {
      id: 'zoo-viertel-cronenberg-wuppertal',
      titel: 'Haustür im Zoo-Viertel und im Ortskern Cronenberg',
      lead: 'Für das Zoo-Viertel gilt eine Denkmalbereichsatzung vom 18.12.2003. Sie schützt das Viertel über die eingetragenen Einzeldenkmäler hinaus.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Denkmalbereichsatzung Zoo-Viertel, § 3 Abs. 1 Buchst. d',
              geltung: 'Wohnhäuser',
              text: 'Zu den Merkmalen, die erhalten bleiben sollen, zählt die Satzung ausdrücklich Hauseingangstüren aus Holz, neben Holzfenstern, Eingangstreppen aus Naturstein und Vordächern aus Stahl und Glas.',
              belege: ['w-zoo-viertel'],
            },
            {
              fundstelle: 'Denkmalbereichsatzung Zoo-Viertel, § 5 Abs. 1 und 2',
              geltung: 'Erlaubnis',
              text: 'Wer bauliche Anlagen im Denkmalbereich verändern will, braucht die Erlaubnis der Unteren Denkmalbehörde, auch wenn das Gebäude selbst kein Denkmal ist. Das gilt auch, wenn das Vorhaben baurechtlich keine Genehmigung braucht.',
              belege: ['w-zoo-viertel'],
            },
            {
              fundstelle: 'Denkmalbereichsatzung Zoo-Viertel, § 5 Abs. 3 und 4',
              geltung: 'Entscheidung',
              text: 'Die Erlaubnis wird erteilt, wenn Gründe des Denkmalschutzes nicht entgegenstehen oder ein überwiegendes öffentliches Interesse die Maßnahme verlangt, gegebenenfalls mit Nebenbestimmungen. Wer ohne Erlaubnis handelt, muss auf Verlangen die Arbeiten einstellen und den alten Zustand wiederherstellen.',
              belege: ['w-zoo-viertel'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Satzung. Sie beruft sich noch auf das Denkmalschutzgesetz von 1980; weitergehende Pflichten bei eingetragenen Denkmälern bleiben unberührt.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Die Satzung nennt die Holztür ausdrücklich als Schutzgut. Soll statt ihr eine Tür aus anderem Material kommen oder ein Schloss mit anderem Beschlag, fragen Sie vorher bei der Unteren Denkmalbehörde, ob eine Erlaubnis nötig ist.',
        },
        {
          art: 'zwischentitel',
          text: 'Gestaltungssatzung Ortskern Cronenberg',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die erste Änderung der Gestaltungssatzung für den historischen Ortskern Cronenberg hat der Rat am 13.11.2023 beschlossen; bekannt gemacht wurde sie im Stadtboten Nr. 38/2023 vom 20.12.2023. Sie regelt die äußere Gestaltung, soweit sie von öffentlichen Flächen aus zu sehen ist.',
              belege: ['w-cronenberg'],
            },
            {
              text: 'Haustüren von Wohnhäusern, Treppenhäusern und Läden dürfen nach § 7 höchstens 30 Prozent Lichtausschnitt haben, gemessen am Türblatt; im Teilbereich Hauptstraße sind Abweichungen zulässig. Die Farbtöne für Haustüren, Tore und Garagentore gibt das Farbtonkonzept in Anlage 1 vor. Die Denkmalbereichsatzung für den Ortskern bleibt daneben bestehen.',
              belege: ['w-cronenberg'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-wuppertal',
      titel: 'Schließanlage, Depotzylinder oder Torschlüssel für Wuppertal bestellen',
      lead: 'Für eine Anlage mit Depot und Torzylinder schreiben Sie uns am besten eine Anfrage mit Schließplan; einzelne Zylinder und Schlüssel nach Code gibt es im Shop.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-wuppertal',
      titel: 'Von {werkstatt} nach Wuppertal: Versandarten',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'w-tab',
      titel: 'Technische Anschlussbedingungen für die Aufschaltung von nichtöffentlichen Brandmeldeanlagen, Rev. 01',
      herausgeber: 'Stadt Wuppertal, Feuerwehr, Vorbeugender Brandschutz',
      url: 'https://www.wuppertal.de/microsite/feuerwehr/berufsfeuerwehr/abteilungen/TAB-Brandmeldeanlagen-Feuerwehr-Wuppertal-Rev.01-2023.pdf',
      stand: 'Fassung vom 16.01.2023',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'w-nsr',
      titel: 'Anlage 7: Erläuterung zur Beschaffung und Inbetriebnahme von Notschlüsselrohren',
      herausgeber: 'Stadt Wuppertal, Feuerwehr',
      url: 'https://www.wuppertal.de/microsite/feuerwehr/berufsfeuerwehr/abteilungen/Anlage-7-Erlaeuterung-zur-Beschaffung-und-Inbetriebnahme-NSR-Rev.01-2023.pdf',
      stand: 'Rev. 01/2023',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'w-zoo-viertel',
      titel: 'Denkmalbereichsatzung für das Zoo-Viertel in Wuppertal',
      herausgeber: 'Stadt Wuppertal',
      url: 'https://www.wuppertal.de/rathaus-buergerservice/verwaltung/politik/stadtrecht-dokumente/6-40.pdf',
      stand: 'vom 18.12.2003',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalbereich Zoo-Viertel, Wuppertal',
    },
    {
      id: 'w-cronenberg',
      titel: 'Gestaltungssatzung Historischer Ortskern Cronenberg, 1. Änderung (Der Stadtbote Nr. 38/2023)',
      herausgeber: 'Stadt Wuppertal',
      url: 'https://wuppertal.de/microsite/unser-vohwinkel/Gestaltungssatzung-Cronenberg_SB_Bekanntmachung_Stadtbote-38_231220.pdf',
      stand: 'bekannt gemacht am 20.12.2023',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Ortskern Cronenberg, Wuppertal',
    },
  ],
};
