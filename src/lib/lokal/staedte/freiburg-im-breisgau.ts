/*
 * Hub Freiburg im Breisgau (Welle 7 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-freiburg-im-breisgau.md. `{werkstatt}` setzt
 * die Seite aus den Einstellungen ein.
 *
 * Gliederung für Freiburg: Die gemeinsamen Anschlussbedingungen von Stadt und Landkreis regeln elektronische Schlüssel
 * im Depot ungewöhnlich genau, bis zur Gebühr für den Batteriewechsel. Das steht vorn. Danach Depot und Schlüsselbund mit
 * farbigen Ringen, dann eine Tabelle, welche Stelle die Feuerwehrschließung und welche die eigene Anlage bekommt, mit
 * Leitersicherung und Feuerwehraufzug. Es folgen die zwei Termine am Depot beim Betreiberwechsel, Sperrpfosten an der
 * Zufahrt, die Satzung der Gesamtanlage Altstadt mit dem Antragsweg der Stadt und zuletzt Wohnungen und Studierende.
 * Die Wohnheimplätze des Studierendenwerks fehlen, weil der Freiburger Anteil nicht belegt ist. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const FREIBURG_IM_BREISGAU: StadtHub = {
  slug: 'freiburg-im-breisgau',
  gemeindeschluessel: '08311000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Freiburg: Transponder im Depot, Leitersicherung und Altstadttür',
  kurzantwort:
    'In Freiburg muss ein Transponder im Feuerwehrdepot wie ein Generalhauptschlüssel schließen, und für den Batteriewechsel bringt die Feuerwehr gegen Gebühr einen Feuerwehrschlüssel. Generalhauptschlüssel und Zylinder Ihrer Anlage für Depot und Leitersicherung schicken wir aus {werkstatt} nach Freiburg, Nachschlüssel nur gegen Ihre Sicherungskarte.',
  informationsgewinn: [
    'Dass Transponder und Karten im Freiburger Depot als Schlüssel gelten, die Funktion eines Generalhauptschlüssels brauchen und ohne Aktivierung und ohne Code öffnen müssen.',
    'Dass die Freiburger Anschlussbedingungen das Bringen eines Feuerwehrschlüssels für den Batteriewechsel ausdrücklich als kostenpflichtige Leistung nennen.',
    'Wie viele Schließungen ein Schlüsselbund im Freiburger Depot höchstens haben darf, wie er verbunden und mit farbigen Ringen gekennzeichnet wird und was in ein Depot der Klasse 1 darf.',
    'Welche Stellen in Freiburg die Feuerwehrschließung bekommen und welche einen Zylinder der eigenen Anlage, bis zu Leitersicherung und Feuerwehraufzug.',
    'Welche zwei Termine am Depot anstehen, wenn mit dem Betreiber die Objektschließung wechselt, und wer die Kosten trägt, solange die Meldung fehlt.',
    'Womit Sperrpfosten und Schranken an Freiburger Feuerwehrzufahrten zu öffnen sind und wie hoch ein umgelegter Pfosten sein darf.',
    'Wo die Gesamtanlage Historische Altstadt und Innenstadtbereich liegt, wann dort eine Tür eine Genehmigung braucht und welche Unterlagen die Stadt nennt.',
    'Wie viele Wohnungen die städtischen Gesellschaften haben und wie viele Studierende die Universität zählt, jeweils mit Stichtag.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'transponder-freiburg',
      titel: 'Transponder im Freiburger Depot: Generalhauptschlüssel, Anleitung, Batterie',
      lead: 'Stadt Freiburg und Landkreis Breisgau-Hochschwarzwald haben gemeinsame Technische Anschlussbedingungen für Brandmeldeanlagen, kurz TAB, mit dem Stand Oktober 2020. Sie regeln auch elektronische Schlüssel im Feuerwehrschlüsseldepot.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Als Schlüssel gelten nach der TAB auch Teile, die an seiner Stelle verwendet werden, etwa Transponder oder elektronische Karten. Ein elektronischer Schlüssel im Depot muss die Funktion eines Generalhauptschlüssels haben, also alle Türen öffnen, die die Feuerwehr braucht. Er wird wie eine mechanische Schließung gesichert und überwacht.',
              belege: ['fr-tab'],
            },
            {
              text: 'Elektronische Schlüssel, die vor Gebrauch aktiviert werden müssen oder zusätzlich einen Code verlangen, sind nicht zulässig. Jeder bekommt eine kurze schriftliche Gebrauchsanweisung, die auch auf den Laufkarten und im Feuerwehrplan steht.',
              belege: ['fr-tab'],
            },
            {
              text: 'Für elektronische Schließsysteme, etwa mit Zutrittskarten, können besondere Sonder-Schlüsseldepots nötig sein, die solche Medien aufnehmen und überwachen.',
              belege: ['fr-tab'],
            },
            {
              text: 'Für die Batterie im Schlüssel ist der Betreiber zuständig. Braucht es im Rahmen von Revisionsarbeiten die Feuerwehr, etwa um einen Feuerwehrschlüssel zum Batteriewechsel zu bringen, ist das nach der TAB kostenpflichtig. Die Gebühr richtet sich nach der Kostensatzung.',
              belege: ['fr-tab'],
            },
            {
              text: 'Funktioniert ein eingelegter elektronischer Schlüssel im Einsatz nicht, kann es zu Verzögerungen kommen. Werden Türen deshalb gewaltsam geöffnet, übernehmen Gemeinde und Brandschutzdienststelle nach der TAB keine Haftung für die Schäden.',
              belege: ['fr-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Klären Sie bei einer elektronischen Anlage früh, welcher Schlüssel ins Freiburger Depot kommt. Mechatronisch heißt, der Zylinder prüft den Schlüssel mechanisch und elektronisch. Lässt Ihr System einen rein mechanischen Generalhauptschlüssel für alle Türen zu, die die Feuerwehr öffnen muss, braucht der Schlüssel im Depot keine Batterie und keine Gebrauchsanweisung.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Unsere Auswahl an elektronischen Schließsystemen. Montage und Programmierung vor Ort in Freiburg übernehmen wir nicht, dafür beauftragen Sie einen Betrieb Ihrer Wahl.',
        },
      ],
    },
    {
      id: 'schluesselbund-freiburg',
      titel: 'Generalhauptschlüssel, Schlüsselbund und farbige Ringe im Freiburger FSD 3',
      lead: 'Was die TAB über das Depot selbst und die Schlüssel darin sagt.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB Ziffer 4.2.1',
              geltung: 'Depot',
              text: 'Für die Schlüssel des Gebäudes ist nur ein Feuerwehrschlüsseldepot der Klasse 3 nach DIN 14675 zulässig, das den VdS-Richtlinien entspricht. Seine Innentür muss ein VdS-Umstellschloss mit Doppelbartschlüssel aufnehmen können, ein Schloss, dessen Schließung sich umstellen lässt. Es sitzt nahe dem Zugang zur Erstinformationsstelle, 80 bis 140 cm über dem Boden.',
              belege: ['fr-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 4.2.1',
              geltung: 'Depot der Klasse 1',
              text: 'Ein Depot der Klasse 1, das auch ein Schlüsselrohr sein darf, ist nur für einen Objektschlüssel mit untergeordneter Schließung erlaubt, etwa für ein Hoftor. Einen Generalhauptschlüssel darf es nicht enthalten.',
              belege: ['fr-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 4.2.2',
              geltung: 'Generalhauptschlüssel',
              text: 'Im vorgesehenen Profilhalbzylinder liegt mindestens ein Generalhauptschlüssel des Objekts. Wie viele Zylinder und Schlüssel es werden, hängt von Größe, Zugängen und Einsatztaktik ab und wird vorab bei einem Ortstermin abgestimmt.',
              belege: ['fr-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 4.2.2',
              geltung: 'Schlüsselbund',
              text: 'Sind ausnahmsweise verschiedene Schlüssel nötig, kommen sie an einen Bund. Mehr als drei verschiedene Schließungen in einem Objekt sind unzulässig, und Ring oder Plombe dürfen sich nicht zerstörungsfrei öffnen lassen.',
              belege: ['fr-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 4.2.2',
              geltung: 'Kennzeichnung',
              text: 'Jeder Schlüssel des Bundes bekommt einen farbigen Schlüsselring. Die Zuordnung der Farben wird auf den Laufkarten vermerkt.',
              belege: ['fr-tab'],
            },
            {
              fundstelle: 'TAB Ziffer 4.2.2',
              geltung: 'Überwachung',
              text: 'Das Depot und die Schlüssel darin sind nach DIN 14675 elektronisch zu überwachen. Die Sabotagemeldung geht an eine ständig besetzte Stelle, aber nicht als Brandmeldung an die Integrierte Leitstelle Freiburg.',
              belege: ['fr-tab'],
            },
          ],
          hinweis: 'Technische Anschlussbedingungen für Brandmeldeanlagen von Stadt Freiburg und Landkreis Breisgau-Hochschwarzwald, Stand 10/2020.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer im Haus mehrere getrennte Anlagen betreibt, stößt in Freiburg schnell an die Grenze des Schlüsselbunds. Ein Generalhauptschlüssel, der alle überwachten Bereiche öffnet, hält das Depot schlank.',
        },
      ],
    },
    {
      id: 'zylinder-freiburg',
      titel: 'Feuerwehrschließung oder eigene Anlage: welcher Zylinder in Freiburg wohin gehört',
      teile: [
        {
          art: 'tabelle',
          titel: 'Zylinder und Schlösser rund um die Brandmeldeanlage',
          spalten: ['Stelle', 'Schließung', 'Was die Feuerwehr dazu schreibt'],
          zeilen: [
            {
              zellen: [
                'Feuerwehr-Informationszentrale, Bedienfeld und Gebäudefunk-Bedienfeld',
                'Profilhalbzylinder der Feuerwehrschließung, Abmessung 0/30 mm, Gesamtlänge 41,5 mm',
                'liefert und baut die Brandschutzdienststelle zum Aufschalttermin gegen Entgelt ein, die Menge steht vorab in der Bedarfsbestätigung',
              ],
              belege: ['fr-tab'],
            },
            {
              zellen: [
                'Innentür des Depots',
                'VdS-Umstellschloss mit Doppelbartschlüssel',
                'bestellt mit dem Formular der Feuerwehr, Anlage 1.2, nach deren Unterschrift, eingebaut bei der Aufschaltung',
              ],
              belege: ['fr-tab', 'fr-aufschaltung'],
            },
            {
              zellen: [
                'Profilhalbzylinder im Depot',
                'Objektschließung mit mindestens einem Generalhauptschlüssel',
                'Anzahl nach Ortstermin mit der Brandschutzdienststelle',
              ],
              belege: ['fr-tab'],
            },
            {
              zellen: [
                'Leitersicherung nahe der Feuerwehr-Informationszentrale',
                'Profilhalbzylinder der Objektschließung mit Fallenschloss',
                'wenn zur Kontrolle von Meldern in Zwischendecken eine Leiter bereitstehen muss',
              ],
              belege: ['fr-tab'],
            },
            {
              zellen: [
                'Einrichtungen der Feuerwehr am Feuerwehraufzug',
                'General-Hauptschließung des Gebäudes',
                'gilt für sämtliche Einrichtungen am Aufzug',
              ],
              belege: ['fr-tab'],
            },
          ],
          fussnote: 'Zusammengestellt aus den Ziffern 4.1.2, 4.2.1, 4.2.2, 4.6 und 5.2.3 der TAB und dem Ablaufschema der Feuerwehr zur Aufschaltung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für Ihre eigene Anlage zählen in Freiburg also nicht nur die Türen. Je nach Haus brauchen auch Leitersicherung und Feuerwehraufzug Zylinder, die der Generalhauptschlüssel schließt.',
        },
      ],
    },
    {
      id: 'betreiberwechsel-freiburg',
      titel: 'Neuer Betreiber, neue Schließung: zwei Termine am Freiburger Depot',
      lead: 'Für den Wechsel des Betreibers einer Brandmeldeanlage hat die Feuerwehr Freiburg ein eigenes Merkblatt.',
      teile: [
        {
          art: 'schritte',
          titel: 'Wenn mit dem Betreiber die Objektschließung wechselt',
          schritte: [
            {
              titel: 'Kündigung und Nachfolger',
              text: 'Der bisherige Betreiber kündigt den Anschlussvertrag fristgerecht schriftlich und teilt der Brandschutzdienststelle den neuen Betreiber mit.',
              belege: ['fr-wechsel'],
            },
            {
              titel: 'Alte Schlüssel entnehmen',
              text: 'Wird die Objektschließung gewechselt, vereinbart der bisherige Betreiber einen Termin, an dem die Schlüssel aus dem Depot genommen werden.',
              belege: ['fr-wechsel'],
            },
            {
              titel: 'Vertrag und Verantwortliche',
              text: 'Der neue Betreiber reicht den unterschriebenen Vertrag und die Anlage 1.2 ein und benennt schriftlich die ständig erreichbaren Verantwortlichen.',
              belege: ['fr-wechsel'],
            },
            {
              titel: 'Neue Schlüssel hinterlegen',
              text: 'Für die neue Objektschließung vereinbart er einen Termin, an dem die Schlüssel ins Depot kommen. Die geänderten Feuerwehrpläne liegen an der Brandmelderzentrale.',
              belege: ['fr-wechsel'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Kommen die Änderungen nicht bei der Brandschutzdienststelle an, trägt der bisherige Betreiber weiter alle Gebühren und Kosten.',
              belege: ['fr-wechsel'],
            },
            {
              text: 'Braucht es bei Arbeiten an der Anlage einen Vertreter der Feuerwehr, etwa für den Austausch von Schlüsseln, ist auch das nach der TAB kostenpflichtig.',
              belege: ['fr-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Planen Sie die Lieferung der neuen Anlage vor dem Termin, an dem die alten Schlüssel aus dem Depot kommen. Dann können die neuen Generalhauptschlüssel gleich hinterlegt werden.',
        },
      ],
    },
    {
      id: 'zufahrt-freiburg',
      titel: 'Sperrpfosten und Schranken an der Freiburger Feuerwehrzufahrt',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach den Ausführungsbestimmungen der Stadt für Flächen der Feuerwehr sind Sperrvorrichtungen in Zu- und Durchfahrten zulässig, wenn die Feuerwehr sie öffnen kann.',
              belege: ['fr-flaechen'],
            },
            {
              text: 'Vorzugsweise sind es Verschlüsse für den Überflurhydrantenschlüssel nach DIN 3223, also den Dreikant, oder für das Feuerwehrbeil nach DIN 14924. Umgelegte Sperrpfosten dürfen höchstens 8 cm über die Bodenkante ragen.',
              belege: ['fr-flaechen'],
            },
            {
              text: 'Als Beispiel zeigen die Bestimmungen auch eine Dreikantverriegelung in einer elektrischen Schranke.',
              belege: ['fr-flaechen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Anders als am Gebäude setzt die Stadt an der Zufahrt also vorrangig auf Dreikant und Beil statt auf einen Schließzylinder.',
        },
      ],
    },
    {
      id: 'altstadt-freiburg',
      titel: 'Tür in der Freiburger Altstadt: Genehmigung nach der Gesamtanlagensatzung',
      lead: 'Die Stadt hat die Gesamtanlage „Historische Altstadt und Innenstadtbereich“ 1987 per Satzung unter Denkmalschutz gestellt, zuletzt geändert 2009.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Begrenzt wird die Gesamtanlage unter anderem durch Leopoldring, Schlossbergring, Schwabentorring, Dreisamstraße, Wilhelmstraße und Bismarckallee. Dazu gehören alle Gebäude, Grundstücke, Straßen und Plätze innerhalb dieser Grenzen.',
              belege: ['fr-gesamtanlage'],
            },
            {
              text: 'Nach § 4 braucht unter anderem die Veränderung von Türen, Türwänden und Fenstern eine Genehmigung, wenn sie vom öffentlichen Verkehrsraum oder von außerhalb der Gesamtanlage aus sichtbar sind. Beschläge und Schlösser nennt die Satzung nicht eigens.',
              belege: ['fr-gesamtanlage'],
            },
            {
              text: 'Beeinträchtigt eine Änderung das Gesamtbild nur unerheblich oder bloß vorübergehend, ist sie nach § 4 Abs. 2 zu genehmigen, ebenso bei überwiegenden Gründen des Gemeinwohls. Auflagen sind möglich, und wer vorsätzlich oder fahrlässig ohne Genehmigung ändert, handelt ordnungswidrig.',
              belege: ['fr-gesamtanlage'],
            },
            {
              text: 'Braucht die Maßnahme keine Baugenehmigung, beantragen Sie die denkmalrechtliche Genehmigung schriftlich. Je nach Fall verlangt die untere Denkmalschutzbehörde etwa einen Lageplan, Ansichten und eine Beschreibung mit Materialangaben und bautechnischen Details.',
              belege: ['fr-denkmal'],
            },
            {
              text: 'Beginnen dürfen Sie erst, wenn die Genehmigung vorliegt, auch ohne Baugenehmigung. Die Stadt rät, sich früh an die Behörde zu wenden, die dann die nötigen Unterlagen nennt. Gebühren richten sich nach der Verwaltungsgebührensatzung.',
              belege: ['fr-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bringt die neue Schließanlage sichtbare Beschläge, einen Leser oder ein Codeschloss an eine Tür zur Straße, fragen Sie vorher nach. Ansprechpartner ist die untere Denkmalschutzbehörde.',
        },
      ],
    },
    {
      id: 'bestand-freiburg',
      titel: 'Städtische Wohnungen und Studierende in Freiburg',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus dem Geschäftsbericht der Freiburger Stadtbau und der Studierendenstatistik der Universität. Keine der Zahlen stammt aus unseren eigenen Aufträgen.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '9.907',
              einheit: 'eigene Wohnungen von Freiburger Stadtbau und Freiburger Stadtimmobilien am 31.12.2024',
              text: 'Davon entfallen 8.999 auf die Freiburger Stadtbau und 908 auf die Freiburger Stadtimmobilien. Ein Jahr zuvor hatte die Stadtbau 8.877 Wohnungen, Ende 2024 waren 423 Mietwohnungen im Bau.',
              belege: ['fr-fsb'],
              folge: 'Für viele Wohnungen in einer Hand zahlt sich eine Anlage aus, deren Nachschlüssel nur gegen die Sicherungskarte entstehen. So entsteht kein Nachschlüssel ohne Ihre Zustimmung.',
            },
            {
              art: 'studierende',
              zahl: '24.507',
              einheit: 'Studierende der Universität Freiburg am 01.12.2025',
              text: 'Die Kopfstatistik zählt jede Person nur einmal. Im Wintersemester 2025/2026 waren darunter 5.270 Studienanfängerinnen und Studienanfänger.',
              belege: ['fr-uni'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-freiburg',
      titel: 'Generalhauptschlüssel und Zylinder für Freiburg anfragen',
      lead: 'Generalhauptschlüssel und Zylinder Ihrer Objektschließung für Depot, Türen und Leitersicherung stellen wir nach Ihrem Schließplan zusammen. Ersatzzylinder und Nachschlüssel für eine Anlage, die Sie schon haben, entstehen bei uns nur gegen Vorlage der Sicherungskarte. Die Halbzylinder der Feuerwehrschließung liefern wir nicht, sie kommen von der Brandschutzdienststelle.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-freiburg',
      titel: 'Paketversand nach Freiburg',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'fr-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen (TAB BMA)',
      herausgeber: 'Stadt Freiburg im Breisgau, Amt für Brand- und Katastrophenschutz, und Landkreis Breisgau-Hochschwarzwald',
      url: 'https://ils-freiburg.de/BMA/BMA_TAB_Endfassung.pdf',
      stand: 'Stand 10/2020',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'fr-aufschaltung',
      titel: 'Aufschaltung einer Brandmeldeanlage, Ablaufschema',
      herausgeber: 'Stadt Freiburg im Breisgau, Amt für Brand- und Katastrophenschutz',
      url: 'https://feuerwehr-freiburg.de/wp-content/uploads/2022/12/Info_Aufschaltung_BMA.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'fr-wechsel',
      titel: 'Betreiberwechsel einer Brandmeldeanlage',
      herausgeber: 'Stadt Freiburg im Breisgau, Amt für Brand- und Katastrophenschutz',
      url: 'https://feuerwehr-freiburg.de/wp-content/uploads/2022/12/Info_Betreiberwechsel_BMA.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'fr-flaechen',
      titel: 'Ausführungsbestimmungen für Flächen für die Feuerwehr im Stadtgebiet Freiburg im Breisgau',
      herausgeber: 'Stadt Freiburg im Breisgau, Amt für Brand- und Katastrophenschutz',
      url: 'https://feuerwehr-freiburg.de/wp-content/uploads/2022/12/Aufuehrungsbestimmungen-Feuerwehrflaechen-Freiburg.pdf',
      stand: 'Ausgabedatum 01.06.2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'fr-gesamtanlage',
      titel: 'Satzung über den Schutz der Gesamtanlage „Historische Altstadt und Innenstadtbereich“',
      herausgeber: 'Stadt Freiburg im Breisgau',
      url: 'https://www.freiburg.de/pb/site/Freiburg/get/documents_E-557471547/freiburg/daten/ortsrecht/10%20Denkmalschutz/OrtsR_10_03.pdf',
      stand: 'vom 01.12.1987 in der Fassung vom 27.01.2009',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Gesamtanlage Historische Altstadt und Innenstadtbereich',
    },
    {
      id: 'fr-denkmal',
      titel: 'Denkmalschutz: Änderungen an einer denkmalgeschützten Gesamtanlage beantragen',
      herausgeber: 'Stadt Freiburg im Breisgau',
      url: 'https://www.freiburg.de/pb/-/205332/denkmalschutz---aenderungen-an-einer-denkmalgeschuetzten-gesamtanlage-beantragen/vbid2787',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'fr-fsb',
      titel: 'Geschäftsbericht 2024',
      herausgeber: 'Freiburger Stadtbau GmbH',
      url: 'https://www.freiburger-stadtbau.de/fileadmin/Dateien/Downloads/Geschaeftsberichte/FSB_Geschaeftsbericht_2024_Web_Doppelseite.pdf',
      stand: 'Angaben zum 31.12.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'fr-uni',
      titel: 'Studierendenstatistik Wintersemester 2025/2026',
      herausgeber: 'Albert-Ludwigs-Universität Freiburg',
      url: 'https://uni-freiburg.de/wp-content/uploads/Uni_Freiburg_Studierendenstatistik_Wintersemester_25_26.pdf',
      stand: 'Stand 01.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
