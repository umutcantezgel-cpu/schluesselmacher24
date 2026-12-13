/*
 * Hub Nürnberg (Welle 3 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-nuernberg.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Nürnberg: Die Seite beginnt mit der eigenen Feuerwehrschließung N1 und zeigt in einer Tabelle, wo sie
 * sitzt. Danach die genauen Vorgaben für Sperrpfosten in Feuerwehrzufahrten, dann der Feuerwehr-Schlüsselschrank mit
 * dem städtischen Brandmeldenetz, dann das Ensemble mit der Erlaubnis für Türen und zuletzt Wohnungen, Wohnheime und
 * Hochschulen. Das bayerische Denkmalrecht im Wortlaut steht auf anderen Seiten und wird hier nicht wiederholt.
 * Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const NUERNBERG: StadtHub = {
  slug: 'nuernberg',
  gemeindeschluessel: '09564000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Nürnberg: Schließung N1, Sperrpfosten und Ensemble',
  kurzantwort:
    'In Nürnberg sitzt die eigene Feuerwehrschließung N1 an Schlüsselschrank, Schlüsselrohr und Feuerwehraufzug, an Sperrpfosten nur aus wichtigem Grund; dort nennt die Feuerwehr den Dreikant nach DIN 3223 als beste Variante. Ihre eigene Schließanlage schicken wir per Paket aus {werkstatt} nach Nürnberg, N1-Zylinder nicht.',
  informationsgewinn: [
    'An welchen vier Stellen die Nürnberger Feuerwehrschließung N1 nach den Merkblättern der Feuerwehr sitzt und wie sie mit einem „F“ zu kennzeichnen ist.',
    'Welcher Dreikant an Sperrpfosten in Nürnberger Feuerwehrzufahrten zählt und welches Vorhängeschloss die Feuerwehr dort zulässt.',
    'Wie der Feuerwehr-Schlüsselschrank verriegelt und dass Nürnberg das Brandmeldenetz als einzige Stadt in Bayern selbst betreibt.',
    'Dass in den 35 Nürnberger Ensemblegebieten die Sanierung oder Erneuerung von Türen eine Erlaubnis braucht und wie der kostenfreie Antrag läuft.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'schliessung-n1-nuernberg',
      titel: 'Die Feuerwehrschließung N1: wo sie in Nürnberg sitzt',
      lead: 'Die Feuerwehr Nürnberg hat eine eigene Schließung. Drei Merkblätter nennen die Stellen, an denen sie eingebaut wird.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Stellen mit Schließung N1 nach den Merkblättern der Feuerwehr Nürnberg',
          spalten: ['Stelle', 'Was die Feuerwehr verlangt', 'Fundstelle'],
          zeilen: [
            {
              zellen: ['Feuerwehr-Schlüsselschrank', 'Schließzylinder N1, mit dem sich alle Schlüssel im Schrank mechanisch freischalten lassen; den Schlüsselschalter sieht der Betreiber vor', 'Merkblatt Schlüsselschrank, Nr. 5'],
              belege: ['nbg-merkblatt-schrank'],
            },
            {
              zellen: ['Sperrpfosten in Feuerwehrzufahrten', 'Doppelschließung N1 grundsätzlich zulässig, wenn es wichtige Gründe gibt, etwa einen höheren Sicherheitsanspruch', 'Merkblatt Absperrungen, Nr. 3'],
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              zellen: ['Schlüsselrohr an Hochhäusern', 'Rohr außerhalb des Hauses, meist am Eingang oder am Zugang zum Haupttreppenraum, mit den Schlüsseln für Eingangstür und Technikräume', 'Merkblatt Absperrungen, Nr. 6'],
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              zellen: ['Feuerwehraufzug', 'Schlüsselschalter im Vorraum der Zugangsebene und im Fahrkorb mit den Stellungen 0 und 1, Schlüssel nur in Stellung 0 abziehbar; bei Aufzügen ohne Triebwerksraum auch das Tableau der Rückholsteuerung, dazu vorhandene Schutzabdeckungen', 'Merkblatt Feuerwehraufzüge, 4.1'],
              belege: ['nbg-merkblatt-aufzuege'],
            },
          ],
          fussnote: 'In eigenen Worten. Die Merkblätter fassen Auszüge zusammen; bei Abweichungen gilt nach ihrem eigenen Hinweis das aktuelle Regelwerk.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ein Zylinder mit Schließung N1 ist mit einem „F“ als Feuerwehrschließung zu kennzeichnen, als Schild nach DIN 4066 oder direkt auf dem Zylinder. Das „F“ ist 24 mm breit und 34 mm hoch, mit 3 mm Strichstärke. Auf Schlüsselrohren soll wegen der Witterung eine dauerhafte Gravur statt eines Aufklebers stehen. Viele vorhandene Beschriftungen entsprechen dem nicht und sind zu ändern.',
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              text: 'Am Feuerwehraufzug tragen alle N1-Zylinder und Schlüsselschalter zusätzlich das Piktogramm Feuerwehraufzug in mindestens 20 mm mal 20 mm. Das Merkblatt nennt zwei Nürnberger Betriebe, bei denen Zylinder mit Schließung N1 zu beziehen sind.',
              belege: ['nbg-merkblatt-aufzuege'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Zylinder mit Schließung N1 liefern wir nicht. Die Schlüssel, die in Schrank oder Schlüsselrohr liegen, gehören aber zu Ihrer eigenen Anlage. Diese Schlüssel und die übrigen Zylinder des Hauses können Sie bei uns bestellen.',
        },
      ],
    },
    {
      id: 'sperrpfosten-nuernberg',
      titel: 'Sperrpfosten in Feuerwehrzufahrten: Dreikant, Bügel, Farbe',
      lead: 'Wer eine Nürnberger Feuerwehrzufahrt absperrt, muss sie für die Feuerwehr leicht und ohne Erklärung öffenbar halten. Das Merkblatt sagt, wie.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Merkblatt Absperrungen, Nr. 1',
              geltung: 'Dreikant',
              text: 'Am besten geeignet ist ein Sperrpfosten mit Feuerwehrdreikant nach DIN 3223 (M12). Der kleinere Dreikant nach DIN 3222 (M10) entspricht nicht den Vorgaben der Feuerwehr.',
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              fundstelle: 'Merkblatt Absperrungen, Nr. 1',
              geltung: 'Klapppfosten',
              text: 'Umgeklappt höchstens 8 cm hoch. Nur in gerade geführten Zufahrten, nicht in Kurven.',
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              fundstelle: 'Merkblatt Absperrungen, Nr. 2',
              geltung: 'Feuerwehrschloss nach DIN 14925',
              text: 'Solche Pfosten öffnet die Feuerwehr mit dem Feuerwehrbeil oder dem Kombischlüssel.',
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              fundstelle: 'Merkblatt Absperrungen, Nr. 3',
              geltung: 'Vorhängeschloss',
              text: 'Die Hülsen der Dreikantschließung dürfen mit einem Vorhängeschloss gesichert werden. Der Bügel ist höchstens 5 mm dick und nicht aus hochfestem Metall, damit ihn ein Bolzenschneider trennt. Der Rettungsdienst kann einen so gesicherten Pfosten nicht öffnen.',
              belege: ['nbg-merkblatt-absperrungen'],
            },
            {
              fundstelle: 'Merkblatt Absperrungen, Nr. 4',
              geltung: 'Kennzeichnung',
              text: 'Pfosten, die die Feuerwehr bedienen kann, sind rot und weiß gekennzeichnet.',
              belege: ['nbg-merkblatt-absperrungen'],
            },
          ],
          hinweis: 'In eigenen Worten nach dem Merkblatt mit Stand 01/2024.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein starkes Vorhängeschloss mit gehärtetem Bügel ist an einem solchen Pfosten falsch, weil die Feuerwehr es nicht schneiden kann. Wer mehr Schutz braucht, fragt die Feuerwehr nach der Doppelschließung N1 und begründet den Bedarf.',
        },
      ],
    },
    {
      id: 'schluesselschrank-nuernberg',
      titel: 'Mehr als ein Schlüssel: der Nürnberger Feuerwehr-Schlüsselschrank',
      lead: 'Für Räume mit Brandmeldern oder Löschanlagen sieht Nürnberg auf Antrag des Betreibers ein Depot vor. Für mehrere Schlüssel gibt es den Schlüsselschrank.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ist der gewaltlose Zutritt zu allen überwachten Räumen nicht jederzeit gesichert, wird auf Antrag des Betreibers ein Feuerwehrschlüsseldepot der Klasse 3 eingebaut. Müssen mehrere Schlüssel hinterlegt werden, ist nach Abstimmung zwischen Betreiber, gegebenenfalls seiner Versicherung, und der Feuerwehr ein Schlüsselschrank möglich. Er sitzt direkt beim Feuerwehr-Informationszentrum und trägt ein Schild nach DIN 4066.',
              belege: ['nbg-merkblatt-schrank'],
            },
            {
              text: 'Die Tür des Schranks ist elektrisch verriegelt. Sie öffnet bei ausgelöster Brandmeldeanlage oder mechanisch über einen Schließzylinder mit Generalschlüssel; eine andere Schließung ist nur in Absprache mit der Feuerwehr möglich. Die Schlüssel sind fest mit dem Einsteckmechanismus verbunden. Am Schrank muss erkennbar sein, wenn nicht alle Schlüssel stecken, und erst wenn alle stecken, verriegelt die Tür.',
              belege: ['nbg-merkblatt-schrank'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Das städtische Brandmeldenetz',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In Nürnberg betreibt die Feuerwehr den Übertragungsweg zur Leitstelle selbst als städtisches Brandmeldenetz und hat ihn nicht an einen Konzessionär vergeben. Die Satzung nennt das eine in Bayern einzigartige Lage. Die Aufschaltung braucht eine Genehmigung der Feuerwehr, und die Einhaltung der Technischen Anschlussbestimmungen ist ihre Voraussetzung.',
              belege: ['nbg-bmas'],
            },
            {
              text: 'Den Antrag auf Aufschaltung, auf ein Feuerwehrschlüsseldepot und ein Freischaltelement stellt der Betreiber frühzeitig schriftlich. Wechselt der Betreiber, zeigen der bisherige und der neue Betreiber das unverzüglich schriftlich an.',
              belege: ['nbg-bmas'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Zählen Sie vor der Bestellung, wie viele Schlüssel in den Schrank sollen, und bestellen Sie sie zusammen mit der Anlage. Erst wenn alle Steckplätze belegt sind, verriegelt die Tür. Welcher Zylinder in die Schranktür kommt, klären Sie mit der Feuerwehr.',
        },
      ],
    },
    {
      id: 'ensemble-tueren-nuernberg',
      titel: 'Türen im Nürnberger Ensemble: Erlaubnis vor Beginn',
      lead: 'Nürnberg hat nahezu 3000 Einzeldenkmäler und 35 Ensemblegebiete, darunter die gesamte Altstadt. Untere Denkmalschutzbehörde ist die Bauordnungsbehörde.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Gehört ein Haus zu einem Ensemble, muss jede von außen sichtbare Veränderung vor Beginn erlaubt werden, wenn sie das Erscheinungsbild des Ensembles berührt. Die Stadt nennt als Beispiele ausdrücklich die Sanierung oder Erneuerung von Fenstern, Türen und Fensterläden. Weil die Ensembles sehr verschieden alt sind, macht sie dazu keine allgemeinen Aussagen und rät, vorher anzufragen.',
              belege: ['nbg-ensembles', 'nbg-udb'],
            },
            {
              text: 'Ob ein Haus Einzeldenkmal oder Ensemblegebäude ist, zeigt auch der Denkmal-Atlas des Landesamts. Den Antrag auf Erlaubnis stellen Sie über den Online-Assistenten der Stadt, dann mit allen Anlagen als Datei, oder als PDF-Formular per Post. Der Antrag ist kostenfrei. Für die Ensembles Großreuth und Planetenring hat die Stadt eigene Broschüren.',
              belege: ['nbg-antrag', 'nbg-ensembles'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unsere Einschätzung: Im Ensemble zählt, ob sich das Bild der Tür ändert, etwa durch einen neuen Außenbeschlag, ein Schloss mit anderer Rosette oder eine neue Tür. Bei einem Einzeldenkmal fragen Sie in jedem Fall vor der Bestellung. Ob eine Erlaubnis nötig ist, entscheidet die Bauordnungsbehörde, und der Antrag kostet nichts.',
        },
      ],
    },
    {
      id: 'wohnungen-wohnheime-nuernberg',
      titel: 'wbg, Wohnheime und Hochschulen in Nürnberg',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Die Zahlen ordnen den Bestand der Stadt ein. Wer bei uns bestellt, sagen sie nicht.',
          eintraege: [
            {
              art: 'wbg-wohneinheiten',
              zahl: '19.023',
              einheit: 'eigene Wohneinheiten der wbg Unternehmensgruppe im Geschäftsjahr 2025',
              text: 'Davon sind 5.484 Wohnungen öffentlich gefördert. Im Jahr 2025 erhielten 1.299 Haushalte ein neues Zuhause, die Fluktuationsrate lag bei 6,5 Prozent.',
              belege: ['wbg-lagebericht-2025'],
            },
            {
              art: 'stw-wohnplaetze-nuernberg',
              zahl: '1.249',
              einheit: 'Wohnplätze des Studierendenwerks in Nürnberg am 31. Dezember 2025',
              text: 'Die Wohnanlage Avenariusstraße war zu diesem Stichtag nicht belegt. Sie wird als Neubau mit 341 Wohnplätzen errichtet, die Abnahme ist für Februar 2027 geplant.',
              belege: ['stw-jahresbericht-2025'],
              folge: 'Ein Neubau dieser Größe bekommt in der Regel eine Schließanlage im Ganzen. Ein Plan mit Gruppen je Haus und Etage hält spätere Nachbestellungen einfach.',
            },
            {
              art: 'studierende-nuernberg',
              zahl: '10.085',
              einheit: 'Studierende der FAU am Hochschulort Nürnberg im Wintersemester 2025/26',
              text: 'An der Technischen Hochschule Nürnberg waren es im selben Semester 12.403, nach den Zahlen im Jahresbericht des Studierendenwerks.',
              belege: ['stw-jahresbericht-2025'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestellweg-nuernberg',
      titel: 'Bestellweg nach Nürnberg: Shop oder Anfrage mit Nachweis',
      lead: 'Die Schlüssel Ihrer Anlage für Depot und Schlüsselschrank oder eine neue Schließanlage für Nürnberg bestellen Sie im Shop oder per Anfrage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versandweg-nuernberg',
      titel: 'Versandweg von {werkstatt} nach Nürnberg',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'nbg-merkblatt-schrank',
      titel: 'Merkblatt Schlüsselarchivierungssystem (Feuerwehr-Schlüsselschrank)',
      herausgeber: 'Stadt Nürnberg, Feuerwehr, Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.nuernberg.de/imperia/md/feuerwehr/dokumente/vorbeugender_brandschutz/merkblatt_feuerwehr_schluesselschrank.pdf',
      stand: 'Stand 02/2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'nbg-merkblatt-absperrungen',
      titel: 'Merkblatt Absperrungen in Feuerwehrzufahrten und Schließungen',
      herausgeber: 'Stadt Nürnberg, Feuerwehr, Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.nuernberg.de/imperia/md/feuerwehr/dokumente/vorbeugender_brandschutz/merkblatt_absperrungen_in_feuerwehrzufahrten_und_schliessungen.pdf',
      stand: 'Stand 01/2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'nbg-merkblatt-aufzuege',
      titel: 'Merkblatt Feuerwehraufzüge',
      herausgeber: 'Stadt Nürnberg, Feuerwehr, Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.nuernberg.de/imperia/md/feuerwehr/dokumente/vorbeugender_brandschutz/merkblatt_feuerwehraufzuege.pdf',
      stand: 'Stand 01/2023',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'nbg-bmas',
      titel: 'Satzung über den Anschluss und den Betrieb von privaten Brandmeldeanlagen im Schutzbereich der Feuerwehr Nürnberg (BMAS)',
      herausgeber: 'Stadt Nürnberg',
      url: 'https://nuernberg.de/imperia/md/feuerwehr/dokumente/brandmeldeanlagensatzung.pdf',
      stand: 'vom 22. Juli 2024',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Stadt Nürnberg',
    },
    {
      id: 'nbg-udb',
      titel: 'Bauordnungsbehörde, Untere Denkmalschutzbehörde',
      herausgeber: 'Stadt Nürnberg, Bauordnungsbehörde',
      url: 'https://www.nuernberg.de/internet/bauordnung/denkmalschutz.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'nbg-ensembles',
      titel: 'Ensembles',
      herausgeber: 'Stadt Nürnberg, Bauordnungsbehörde',
      url: 'https://www.nuernberg.de/internet/bauordnung/ensembles.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'nbg-antrag',
      titel: 'Antragstellung denkmalrechtliche Erlaubnis',
      herausgeber: 'Stadt Nürnberg, Bauordnungsbehörde',
      url: 'https://www.nuernberg.de/internet/bauordnung/antragstellung.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'wbg-lagebericht-2025',
      titel: 'Lagebericht 2025 der wbg Nürnberg Unternehmensgruppe',
      herausgeber: 'wbg Nürnberg GmbH Immobilienunternehmen',
      url: 'https://bericht.wbg.nuernberg.de/downloads/Lagebericht-Unternehmensgruppe-2025.pdf',
      stand: 'Geschäftsjahr 2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'stw-jahresbericht-2025',
      titel: 'Jahresbericht 2025',
      herausgeber: 'Studierendenwerk Erlangen-Nürnberg',
      url: 'https://www.werkswelt.de/data/uploads/ueber_uns/jahresbericht/2025/stw_jahresbericht2025_web.pdf',
      stand: 'Wohnplätze zum 31.12.2025, Studierende Wintersemester 2025/26',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
