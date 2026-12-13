/*
 * Hub Duisburg (Welle 4 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-duisburg.md (Runde 2). `{werkstatt}` setzt die Seite aus
 * den Einstellungen ein.
 *
 * Gliederung für Duisburg: Die Bedingungen der Feuerwehr für private Brandmeldeanlagen (Stand November 2019) binden die
 * Generalschließung des Objekts an Depot, Bedienfeld und Anzeigetableau. Darum steht die Generalschließung vorn, dann der
 * elektronische Feuerwehr-Generalschlüssel, dann Feuerwehraufzug, Schlüsselschrank und Tiefgarage. Zuletzt die
 * Erlaubnis am Denkmal mit den Haustüren der Siedlung Bissingheim. Keine Bestandszahlen, weil die GEBAG ihren Bestand
 * ohne Stichtag nennt. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const DUISBURG: StadtHub = {
  slug: 'duisburg',
  gemeindeschluessel: '05112000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Duisburg: Generalschließung, Feuerwehraufzug und Siedlung Bissingheim',
  kurzantwort:
    'Der Generalschlüssel Ihrer eigenen Anlage öffnet in Duisburg aus dem Feuerwehrdepot auch Bedienfeld und Anzeigetableau, nicht aber Freischaltelement, Depotschloss und Feuerwehraufzug. Halbzylinder Ihrer Generalschließung und ganze Anlagen schicken wir aus {werkstatt} nach Duisburg.',
  informationsgewinn: [
    'Wo in Duisburg Halbzylinder der Generalschließung des Objekts sitzen müssen: im Depot, an Bedienfeld, Anzeigetableau und Gebäudefunkbedienfeld.',
    'Wie viele Schlüssel ins Depot dürfen, wie sie verbunden und beschriftet werden und was bei Änderungen der Schließanlage zu melden ist.',
    'Was die Feuerwehr Duisburg für einen elektronischen Generalschlüssel im Depot verlangt: einer, ohne Zahlencode, mindestens fünf Sekunden Freigabe.',
    'Warum der Schlüssel für den Feuerwehraufzug nicht zur Generalschließung gehören darf und wie er im Depot hängt.',
    'Wann ein Feuerwehrschlüsselschrank nötig ist und wie Tore und Schranken einer Tiefgarage im Brandfall schalten.',
    'Welche Haustüren die Untere Denkmalbehörde in der Siedlung Bissingheim zulässt und in welcher Farbe.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'generalschliessung-duisburg',
      titel: 'Ihre Generalschließung im Depot und an der Bedienstelle',
      lead: 'Die Bedingungen der Feuerwehr Duisburg für private Brandmeldeanlagen, Stand November 2019, verlangen ein Depot der Klasse 3, wenn der gewaltlose Zugang nicht anders gesichert ist. Das ist ein überwachtes Schlüsseldepot an der Brandmeldeanlage. Bedienfeld und Anzeigetableau öffnet die Feuerwehr dort mit Ihrem eigenen Generalschlüssel.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Bedingungen 11/2019, Anhang A 2.5 und Ziffer 4.3',
              geltung: 'Depot',
              text: 'Nach Anhang A 2.5 kommen ins Depot mindestens zwei Profilhalbzylinder aus der Generalschließung des Objekts, die die Generalschlüssel aufnehmen und überwachen. Ziffer 4.3 nennt dagegen einen Halbzylinder für einen Generalschlüssel.',
              belege: ['du-bedingungen-bma'],
            },
            {
              fundstelle: 'Bedingungen 11/2019, Ziffer 4.7',
              geltung: 'Bedienstelle',
              text: 'Feuerwehr-Bedienfeld, Anzeigetableau und, falls vorhanden, Gebäudefunkbedienfeld (das Bedienfeld für den Feuerwehrfunk im Gebäude) müssen abschließbar sein. Jedes bekommt einen Halbzylinder aus der Generalschließung, damit der Generalschlüssel aus dem Depot sie öffnet.',
              belege: ['du-bedingungen-bma'],
            },
            {
              fundstelle: 'Bedingungen 11/2019, Anhang A 4.1 bis A 4.3',
              geltung: 'Schlüssel',
              text: 'Nach Anhang A 4.1 liegen höchstens drei Schlüssel im Depot. Mehrere Schlüssel sind mit dem überwachten so zu verbinden, dass sie sich nur durch Zerstören trennen lassen; die Plombe stellt der Betreiber. Jeder Schlüssel trägt einen Anhänger mit seinem Verwendungsbereich.',
              belege: ['du-bedingungen-bma'],
            },
            {
              fundstelle: 'Bedingungen 11/2019, Anhang A 2.4, A 2.6 und A 8; Checkliste Nr. 5',
              geltung: 'Umstellschloss und Änderungen',
              text: 'Nach Anhang A 2.4 bestellt die Feuerwehr das Umstellschloss der Innenklappe auf Kosten des Betreibers und stellt es auf ihre eigene Schließung ein. Die Checkliste verlangt einen Nachweis über das bei der Fachfirma bestellte Schloss. Einen Schlüssel dazu bekommt der Betreiber nicht. Ändert sich die Schließanlage so, dass die hinterlegten Schlüssel betroffen sind, ist das der Feuerwehr früh zu melden und ein Termin für den Tausch zu vereinbaren.',
              belege: ['du-bedingungen-bma', 'du-checkliste'],
            },
          ],
          hinweis: 'Zusammengefasst aus den Bedingungen, ihrem Anhang A, der Vereinbarung über das Depot, und der Checkliste zur Abnahme. Wo sie voneinander abweichen, steht es dabei.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Klären Sie mit der Feuerwehr Duisburg, ob ein oder zwei Halbzylinder Ihrer Generalschließung ins Depot kommen und wer das Umstellschloss bestellt. Dazu kommt je ein Halbzylinder für Bedienfeld und Anzeigetableau, bei einem Gebäudefunkbedienfeld noch einer. Alle schließen mit dem Generalschlüssel, der im Depot liegt.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Das Freischaltelement ist der Schalter, mit dem die Feuerwehr das Depot auch ohne Brandalarm entriegelt. Seinen Profilhalbzylinder mit Schließung der Feuerwehr Duisburg bestellt die Feuerwehr auf Kosten des Betreibers; beantragt wird er mit einem eigenen Formular. Das Freischaltelement sitzt etwa drei Meter hoch über dem Depot, außerhalb des Handbereichs.',
              belege: ['du-bedingungen-bma', 'du-antrag-profilzylinder'],
            },
            {
              text: 'Nach der Checkliste der Feuerwehr müssen zur Abnahme die Objektschlüssel für das Depot doppelt vorliegen, höchstens drei je Bund. Neben der Grenze von drei Schlüsseln aus Anhang A 4.1 ist das nicht eindeutig, die Zahl der Sätze klären Sie deshalb vor der Bestellung. Die Checkliste geht drei Werktage vor dem Termin an die Feuerwehr.',
              belege: ['du-checkliste'],
            },
          ],
        },
      ],
    },
    {
      id: 'elektronischer-generalschluessel-duisburg',
      titel: 'Elektronischer Feuerwehr-Generalschlüssel: einer, ohne Code, mindestens fünf Sekunden',
      teile: [
        {
          art: 'schritte',
          titel: 'Was Anhang A 4.4 für elektronische Schließsysteme verlangt',
          schritte: [
            {
              titel: 'Abstimmen',
              text: 'Art und Ausführung des elektronischen Schließsystems stimmen Sie mit dem Sachgebiet Kommunikationstechnik der Feuerwehr ab.',
              belege: ['du-bedingungen-bma'],
            },
            {
              titel: 'Ein elektronischer Schlüssel',
              text: 'Im Depot darf nur ein elektronischer Schlüssel liegen. Bei höchstens drei Schlüsseln insgesamt bleiben also ein elektronischer und zwei mechanische.',
              belege: ['du-bedingungen-bma'],
            },
            {
              titel: 'Als Generalschlüssel programmiert',
              text: 'Der elektronische Schlüssel öffnet als Feuerwehr-Generalschlüssel alle überwachten Bereiche, die das elektronische System sichert. Eine Zahleneingabe darf dafür nicht nötig sein, und nach der Aktivierung bleibt die Schließung mindestens fünf Sekunden frei.',
              belege: ['du-bedingungen-bma'],
            },
            {
              titel: 'Anleitung und Wartung',
              text: 'Am Schlüssel hängt eine kurze Bedienungsanleitung als Karte, deren Wortlaut die Feuerwehr abstimmt. Der Betreiber bezieht den Schlüssel in Wartung und Batteriewechsel ein; die Feuerwehr empfiehlt passive Schlüssel.',
              belege: ['du-bedingungen-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Mischen Sie mechanische und elektronische Zylinder, planen Sie die Türen zur Bedienstelle mechanisch auf den Generalschlüssel. Den elektronischen Schlüssel im Depot brauchen Sie dann nur für die Türen, die allein elektronisch gesichert sind.',
        },
      ],
    },
    {
      id: 'aufzug-schrank-tiefgarage-duisburg',
      titel: 'Feuerwehraufzug, Schlüsselschrank und Tiefgarage',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Anhang A 4.5.1 bis A 4.5.3',
              geltung: 'Feuerwehraufzug',
              text: 'Die Schließung für die Vorrangfahrt ist eine eigene Schließung und darf nicht zur Objekt- oder Generalschließung gehören. Ihr Schlüssel hängt über eine Schlüsselring-Kupplung an den Depotschlüsseln, beide Teile mit rotem Anhänger „Feuerwehraufzug“, und zählt nicht zu den drei Schlüsseln.',
              belege: ['du-bedingungen-bma'],
            },
            {
              fundstelle: 'Anhang A 5.1 bis A 5.6',
              geltung: 'Schlüsselschrank',
              text: 'Die Erstinformationsstelle ist der Anlaufpunkt der Feuerwehr mit Bedienfeld und Laufkarten. Braucht die Feuerwehr mehr als drei Schlüssel, kommt dort ein Schlüsselschrank dazu, nur zusammen mit einem Depot und mit Einverständnis des Sachversicherers. Der Schlüssel aus dem Depot öffnet die Türen bis dorthin und die allgemein zugänglichen Bereiche; jeder Bereichsschlüssel im Schrank passt auf alle Türen seines Bereichs.',
              belege: ['du-bedingungen-bma'],
            },
            {
              fundstelle: 'Anhang A 5.8, A 5.11 und A 5.14',
              geltung: 'Schrank im Einzelnen',
              text: 'Der Schrank schließt mit einem Schlüssel aus dem Depot. Steckplätze und Schlüssel tragen arabische Ziffern, und jeder Schlüssel passt nur an seinen Platz. Den Notfreigabeschalter bedient nur ein Halbzylinder der Feuerwehrschließung, gekennzeichnet mit „F“.',
              belege: ['du-bedingungen-bma'],
            },
            {
              fundstelle: 'Bedingungen 11/2019, Ziffer 4.28',
              geltung: 'Tiefgarage',
              text: 'Gehört eine Tiefgarage zum Überwachungsbereich, öffnen Tore im Brandfall selbsttätig oder über einen Schlüsselschalter mit dem Schlüssel aus dem Depot. Einfahrtschranken schließen, Ausfahrtschranken öffnen, beides mit Ersatzstrom.',
              belege: ['du-bedingungen-bma'],
            },
          ],
          hinweis: 'Zusammengefasst aus den Bedingungen und Anhang A. Details zu Tor und Schranke sind vor Baubeginn mit der Feuerwehr abzustimmen.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Im Schließplan bekommt jeder Bereich, dessen Schlüssel im Schrank hängt, eine eigene Gruppe mit der Nummer seines Steckplatzes. Den Zylinder im Schlüsselschalter der Tiefgarage legen Sie auf den Generalschlüssel, den Aufzugschlüssel ausdrücklich nicht.',
        },
      ],
    },
    {
      id: 'denkmal-bissingheim-duisburg',
      titel: 'Erlaubnis am Denkmal und Haustüren in Bissingheim',
      lead: 'Nach Angabe der Stadt Duisburg ist jede Maßnahme an einem Baudenkmal erlaubnispflichtig, ebenso an baulichen Anlagen in Denkmalbereichen. Die Erlaubnis ist gebührenfrei.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Den Antrag stellen Sie mit dem Vordruck der Stadt. Zum Ist-Zustand gehören Fotos, Bestandspläne im Maßstab 1:50, 1:20 oder einem anderen geeigneten Maßstab und gegebenenfalls Schadenspläne, zum Soll-Zustand Zeichnungen im selben Maßstab. Dazu kommen Erläuterungen mit Materialangaben, etwa eine Leistungsbeschreibung oder ein Angebot.',
              belege: ['du-denkmal-erlaubnis', 'du-denkmal-antrag'],
            },
            {
              text: 'Die denkmalrechtliche Erlaubnis ersetzt keine Genehmigung nach der Bauordnung.',
              belege: ['du-denkmal-antrag'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Siedlung Bissingheim',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Siedlung ist seit der Satzung vom 30.09.1999 Denkmalbereich. Ihre Gestaltungsfibel der Unteren Denkmalbehörde sagt: Die Erlaubnis wird schriftlich und gebührenfrei erteilt, begonnen wird erst danach, und Arbeiten im Inneren ohne Wirkung nach außen sind nicht erfasst.',
              belege: ['du-fibel-bissingheim'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Haustüren nach der Gestaltungsfibel',
          spalten: ['Gruppe', 'Bauphase und Form'],
          zeilen: [
            {
              zellen: ['1A und 1B', '1919 bis 1923: geschlossene untere Füllungen mit Glasfeldern im oberen Drittel, oder ganz geschlossene Türblätter'],
              belege: ['du-fibel-bissingheim'],
            },
            {
              zellen: ['2', '1925 bis 1928: an 1A angelehnt, mit kräftigerem Profil unter dem kreuzförmig geteilten Glasfeld'],
              belege: ['du-fibel-bissingheim'],
            },
            {
              zellen: ['3', '1929/30: meist ein kleines, aufwendig gerahmtes Fenster'],
              belege: ['du-fibel-bissingheim'],
            },
            {
              zellen: ['4', '1952: sechs hochrechteckige Glasöffnungen über die ganze Höhe'],
              belege: ['du-fibel-bissingheim'],
            },
          ],
          fussnote: 'Erlaubnisfähig sind Türen dieser Gruppen im jeweiligen Haustyp, als Grundton RAL 3004 Purpurrot, Akzente RAL 9002 Grauweiß. Andere Türen sind nicht erlaubnisfähig; für jede neue Haustür legen Sie vor der Auftragsvergabe Zeichnungen vor.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Erhalt und Reparatur der alten Holztür hat nach der Fibel Vorrang. Bleibt sie, messen Sie das vorhandene Schloss aus, bevor Sie einen Zylinder bestellen. Muss sie ersetzt werden, steht die Gruppe der Bauphase vor der Wahl von Schloss und Beschlag.',
        },
      ],
    },
    {
      id: 'auftrag-duisburg',
      titel: 'Halbzylinder und Generalschließanlage für Duisburg anfragen',
      lead: 'Für eine Generalschließung mit Halbzylindern an Depot und Bedienstelle brauchen wir Ihren Schließplan, am besten mit einer Anfrage. Wer nur einen Zylinder oder einen Schlüssel nach Code braucht, bestellt im Shop.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-duisburg',
      titel: 'Zustellung in Duisburg, Werkstatt in {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'du-bedingungen-bma',
      titel: 'Bedingungen der Feuerwehr Duisburg für die Herstellung und den Betrieb privater Brandmeldeanlagen (BMA), mit Vereinbarung über das Schlüsseldepot',
      herausgeber: 'Stadt Duisburg, Feuerwehr, Sachgebiet Kommunikationstechnik',
      url: 'https://www.duisburg.de/microsites/feuerwehr/070/download/archiv/Bedingungen_BMA_mit_Vereinbarung_FSD_3_Schluesseldepot_Stand_11-2019.pdf',
      stand: 'Stand November 2019',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'du-antrag-profilzylinder',
      titel: 'Antragsformular Profilzylinder Schließung Feuerwehr Duisburg',
      herausgeber: 'Stadt Duisburg, Feuerwehr',
      url: 'https://www.duisburg.de/microsites/feuerwehr/070/downloads/Antragsformular-Profilzylinder-Schliessung-Feuerwehr-Duisburg.pdf',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'du-checkliste',
      titel: 'Checkliste für Inbetriebnahme und Aufschaltung von Brandmeldeanlagen',
      herausgeber: 'Stadt Duisburg, Feuerwehr',
      url: 'https://www.duisburg.de/microsites/feuerwehr/070/downloads/Checkliste-fuer-Abnahme.pdf',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'du-denkmal-erlaubnis',
      titel: 'Denkmalrechtliche Erlaubnis',
      herausgeber: 'Stadt Duisburg',
      url: 'https://www.duisburg.de/vv/produkte/pro_du/dez_vii/denkmalrechtliche_Erlaubnis',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'du-denkmal-antrag',
      titel: 'Antrag auf Erteilung einer Erlaubnis nach § 9 Denkmalschutzgesetz NRW',
      herausgeber: 'Stadt Duisburg, Untere Denkmalbehörde',
      url: 'https://duisburg.de/vv/medien/dez_v/62/Antrag___9_DSchG_in_ARIal_11.pdf',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'du-fibel-bissingheim',
      titel: 'Gestaltungsfibel Siedlung Bissingheim',
      herausgeber: 'Stadt Duisburg, Untere Denkmalbehörde',
      url: 'https://www.duisburg.de/vv/produkte/pro_du/dez_vii/gestaltungsfibeln.php.media/86785/rubrik_Fibel_Bissingheim.pdf',
      stand: '2010',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
