/*
 * Hub Stuttgart (Welle 2 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-stuttgart.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Stuttgart: Die Seite beginnt mit dem Generalhauptschlüssel im FSD 3 nach den TAB BMA der
 * Branddirektion (Plombe, Anhänger, E-Schlüssel). Danach Hoftor, Schranke und Sperrpfosten nach dem Merkblatt
 * Feuerwehrschließungen mit dem Depot der Klasse 1, der Ablauf bis zum eingebauten Feuerwehrzylinder, der Antrag beim
 * Kulturdenkmal und zuletzt SWSG und Hochschulen. TAB und Merkblatt regeln verschiedene Fälle: die TAB die
 * aufgeschaltete Brandmeldeanlage, das Merkblatt alle übrigen Feuerwehrzugänge (Merkblatt Ziffer 1). Keine
 * Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const STUTTGART: StadtHub = {
  slug: 'stuttgart',
  gemeindeschluessel: '08111000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Stuttgart: Generalhauptschlüssel, Hoftor und Feuerwehrschließung',
  kurzantwort:
    'In Stuttgart liegt bei aufgeschalteten Brandmeldeanlagen der Generalhauptschlüssel verplombt im Feuerwehrschlüsseldepot, und Hoftore an Feuerwehrflächen öffnen sich für die Feuerwehr mit Dreikant, mit der Feuerwehrschließung oder über ein Schlüsseldepot. Schließanlagen, Zylinder und Schlüssel für Stuttgart kommen per Versand aus unserer Werkstatt in {werkstatt}.',
  informationsgewinn: [
    'Was die TAB der Branddirektion Stuttgart für das Depot verlangen: Generalhauptschlüssel im überwachten Halbzylinder, Schlüsselplombe, roter und blauer Anhänger, E-Schlüssel mit der Funktion eines Generalhauptschlüssels.',
    'Wie Hoftore, Schranken und Sperrpfosten an Stuttgarter Feuerwehrzufahrten zu schließen sind und warum in ein Depot der Klasse 1 nur ein untergeordneter Objektschlüssel darf.',
    'Der Ablauf von der Anforderung bis zum eingebauten Zylinder der Schließung Feuerwehr Stuttgart, mit Bezugsberechtigung, Bauform und Einbautermin.',
    'Was die Untere Denkmalschutzbehörde in Stuttgart für einen Antrag sehen will, wenn an einem Kulturdenkmal Türen oder Öffnungen geändert werden.',
    'Die Bestände von SWSG, Universität und Studierendenwerk mit ihrer Folge für Schließanlagen.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'ghs-im-fsd-stuttgart',
      titel: 'Der Generalhauptschlüssel im Stuttgarter Feuerwehrschlüsseldepot',
      lead: 'Für Brandmeldeanlagen, die bei der Branddirektion Stuttgart aufgeschaltet sind, regeln deren Technische Anschlussbedingungen, was ins Depot kommt.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'TAB BMA, Ziffer 5.3.1',
              geltung: 'Objektschlüssel',
              text: 'Der Betreiber betreibt ein FSD der Klasse 3 und hinterlegt dort höchstens drei Objektschlüssel. Braucht er mehr, akzeptiert die Branddirektion im Ausnahmefall einen Feuerwehr-Schlüsselschrank.',
              belege: ['stg-tab-bma'],
            },
            {
              fundstelle: 'TAB BMA, Ziffer 5.3.1',
              geltung: 'Schlösser mit Code',
              text: 'Sie sind nur zugelassen, wenn sich das Schloss auch mit einem der hinterlegten Schlüssel öffnen lässt.',
              belege: ['stg-tab-bma'],
            },
            {
              fundstelle: 'TAB BMA, Ziffer 5.3.2',
              geltung: 'Generalhauptschlüssel',
              text: 'Der Generalhauptschlüssel des Objekts steckt gesichert im überwachten Halbzylinder. Alle Schlüssel im Depot verbindet eine Schlüsselplombe, die sich nicht zerstörungsfrei öffnen lässt.',
              belege: ['stg-tab-bma'],
            },
            {
              fundstelle: 'TAB BMA, Ziffer 5.3.2',
              geltung: 'Steckplätze und Anhänger',
              text: 'Erlaubt ist ein Steckplatz, mit Sprinkleranlage zwei: einer für den Generalhauptschlüssel, einer für den Schlüssel zur Sprinklerzentrale. Der Generalhauptschlüssel bekommt immer einen roten Anhänger, der Schlüssel zur Sprinklerzentrale einen blauen.',
              belege: ['stg-tab-bma'],
            },
            {
              fundstelle: 'TAB BMA, Ziffer 5.3.2',
              geltung: 'Innentür des Depots',
              text: 'Sie muss einen Profilhalbzylinder der Schließung Feuerwehr Stuttgart aufnehmen können.',
              belege: ['stg-tab-bma'],
            },
          ],
          hinweis: 'In eigenen Worten nach den TAB BMA mit Stand Mai 2019. Maßgeblich ist die Fassung, die die Branddirektion für Ihr Vorhaben nennt.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Chips, Zugangskarten, Transponder und Kombischlüssel müssen nach Ziffer 5.3.4 die Funktion eines Generalhauptschlüssels haben. Zeitlich begrenzte elektronische Schlüssel sind zu vermeiden. An jedem hängt eine kurze, laminierte Gebrauchsanweisung von etwa 6 mal 4 cm, und für Schlüssel mit Batterie sind Langzeitbatterien zu verwenden.',
              belege: ['stg-tab-bma'],
            },
            {
              text: 'Alle Zugänge, die die Feuerwehr auf dem Weg vom Depot bis zur Feuerwehr-Informationszentrale schließt, müssen sich nach derselben Ziffer mit einem mechanischen Schlüssel schließen lassen.',
              belege: ['stg-tab-bma'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Plant ein Stuttgarter Betrieb eine Schließanlage mit Brandmeldeanlage, steht an der Spitze des Schließplans ein Generalhauptschlüssel, der alle Räume mit Meldern öffnet. In einer elektronischen Anlage braucht es dafür ein Medium mit derselben Berechtigung und ohne Ablaufdatum. Die Türen auf dem Weg vom Depot bis zur Feuerwehr-Informationszentrale bekommen trotzdem Zylinder, die sich mechanisch schließen lassen. Wer weitere Schlüssel ins Depot legen will, klärt das vorher mit der Branddirektion.',
        },
      ],
    },
    {
      id: 'hoftor-und-zufahrt-stuttgart',
      titel: 'Hoftor, Schranke und Sperrpfosten an Stuttgarter Feuerwehrzufahrten',
      lead: 'Was nicht an einer aufgeschalteten Brandmeldeanlage hängt, regelt das Merkblatt Feuerwehrschließungen der Branddirektion.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Abschließbare Türen, Tore, Sperrpfosten und Schranken an Zugängen oder Zufahrten zu baurechtlich geforderten Feuerwehrflächen brauchen Verschlüsse nach DIN 3223 oder eine Feuerwehrschließung. Alternativ darf der Schlüssel in einem Feuerwehr-Schlüsseldepot der Klasse 1 liegen.',
              belege: ['stg-merkblatt-fws'],
            },
            {
              text: 'Sitzt an einem Tor eine Feuerwehrschließung, braucht es daneben eine Objektschließung, also ein Zwei-Zylinder-Schloss. Hat die Feuerwehr ihren Schlüssel abgezogen, muss die andere Schließung ohne Zurücksetzen funktionieren. Elektrische Tore, Pfosten und Schranken bleiben nach „AUF“ offen, bis jemand „ZU“ schaltet.',
              belege: ['stg-merkblatt-fws'],
            },
            {
              text: 'In ein Depot der Klasse 1 darf kein Generalhauptschlüssel, nur ein untergeordneter Objektschlüssel, etwa für das Hoftor. Das Depot sitzt außerhalb des Tors fest in Wand oder Mauer, seine Tür trägt einen Profilhalbzylinder der Schließung Feuerwehr Stuttgart.',
              belege: ['stg-merkblatt-fws'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Das Hoftor braucht in der Schließanlage deshalb eine eigene, untergeordnete Gruppe. Nur deren Schlüssel darf ins Depot am Tor, der Generalhauptschlüssel nie. Der Objektzylinder im Zwei-Zylinder-Schloss gehört zu dieser Gruppe.',
        },
      ],
    },
    {
      id: 'feuerwehrschliessung-stuttgart-einbauen',
      titel: 'Feuerwehrschließung in Stuttgart anfordern und einbauen',
      lead: 'Den Zylinder der Schließung Feuerwehr Stuttgart gibt es nur mit Berechtigung der Branddirektion. So läuft es nach dem Merkblatt.',
      teile: [
        {
          art: 'schritte',
          titel: 'Von der Anforderung bis zum eingebauten Feuerwehrzylinder',
          schritte: [
            {
              titel: 'Formlos schriftlich anfordern',
              text: 'Der Bauherr fordert die Feuerwehrschließung bei der Branddirektion an, mit Objekt, Bauherr, Zweck, Einbauort und Zahl der Zylinder. Eine Schlüsseldepot-Vereinbarung wird dabei nicht geschlossen.',
              belege: ['stg-merkblatt-fws'],
            },
            {
              titel: 'Bezugsberechtigung abwarten',
              text: 'Die Branddirektion stellt eine schriftliche Berechtigung aus. Mit ihr bestellt der Bauherr die Zylinder auf eigene Kosten beim genannten Lieferanten.',
              belege: ['stg-merkblatt-fws'],
            },
            {
              titel: 'Bauform und Länge angeben',
              text: 'Verwendet werden grundsätzlich Profilhalbzylinder von 35 mm Länge, an Zwei-Zylinder-Schlössern von Toranlagen in der Regel Vollzylinder. Die gewünschte Länge nennt der Bauherr bei der Bestellung.',
              belege: ['stg-merkblatt-fws'],
            },
            {
              titel: 'Objektzylinder dazu bestellen',
              text: 'Bestellen Sie den Objektzylinder für das Zwei-Zylinder-Schloss, sobald Schloss und Länge feststehen. Er gehört zur Schließanlage des Hauses und kommt von uns. Den Zylinder der Feuerwehrschließung liefern wir nicht.',
            },
            {
              titel: 'Einbautermin vereinbaren',
              text: 'Zum Einbau müssen der freigegebene Feuerwehrplan, die Zylinder und bei einem Depot der Objektschlüssel bereitliegen. Der Bauherr baut ein, bei Aufzügen und Schlüsselschaltern die Fachfirma. Eine Einsatzkraft bringt den Feuerwehrschlüssel und prüft gegen Entgelt die Funktion.',
              belege: ['stg-merkblatt-fws'],
            },
          ],
        },
      ],
    },
    {
      id: 'kulturdenkmal-stuttgart',
      titel: 'Kulturdenkmal in Stuttgart: was die Untere Denkmalschutzbehörde sehen will',
      lead: 'Zuständig ist das Amt für Stadtplanung und Wohnen. Sein Merkblatt sagt, wann ein Antrag nötig ist und was hineingehört.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für Maßnahmen an einem Kulturdenkmal, die in die Substanz eingreifen oder das Erscheinungsbild ändern, braucht es eine denkmalrechtliche Genehmigung. In Gesamtanlagen sind Änderungen am äußeren Erscheinungsbild genehmigungspflichtig, auch wenn sie baurechtlich verfahrensfrei sind. Begonnen werden darf erst, wenn die Genehmigung vorliegt.',
              belege: ['stg-denkmal-merkblatt'],
            },
            {
              text: 'Zu jedem Antrag gehört eine Fotodokumentation des Istzustands mit beschrifteten Fotos und eine Beschreibung der Maßnahme. Ein aussagekräftiges Handwerkerangebot mit Angaben zu Material und Maßen kann sie ergänzen oder im Einzelfall ersetzen. Pläne sind nötig, wenn sich Fassadenöffnungen oder der Grundriss ändern, etwa wenn eine zusätzliche Tür in der Wand dauerhaft verschlossen wird.',
              belege: ['stg-denkmal-merkblatt'],
            },
            {
              text: 'Die Untere Denkmalschutzbehörde berät, bei Bedarf auch vor Ort.',
              belege: ['stg-denkmalschutz'],
            },
            {
              text: 'Auch große Vermieter haben Denkmäler im Bestand. Die SWSG nennt die Weißenhofsiedlung mit dem Europäischen Kulturerbesiegel als Teil ihres Bestands.',
              belege: ['swsg-start'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bevor Sie an einer Denkmaltür in Stuttgart Schloss oder Zylinder tauschen, fragen Sie bei der Unteren Denkmalschutzbehörde nach. Ein Angebot mit Maßen und Oberfläche des Zylinders kann Teil der Maßnahmenbeschreibung sein, Fotos der Tür von beiden Seiten gehören in jedem Fall dazu.',
        },
      ],
    },
    {
      id: 'swsg-und-hochschulen',
      titel: 'Wohnungen der SWSG und Studierende in Stuttgart',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'swsg-mietwohnungen',
              zahl: '20.002',
              einheit: 'eigene Mietwohnungen der SWSG laut Jahresbericht 2025',
              text: 'Das Bauvolumen 2025 umfasste nach demselben Bericht 1.780 Wohnungen, 930 waren in der Modernisierung. Die Stadt nennt die SWSG die wichtigste Vermieterin in Stuttgart.',
              belege: ['swsg-jahresbericht-2025', 'stg-swsg'],
              folge: 'Neubau und Modernisierung bringen neue Schließanlagen. Neue Häuser lassen sich von Anfang an mit Sicherungskarte und Schließplan planen, statt später umzurüsten.',
            },
            {
              art: 'studierende',
              zahl: '20.536',
              einheit: 'Studierende der Universität Stuttgart im Wintersemester 2025/26',
              text: 'Das Studierendenwerk Stuttgart nennt für seine Hochschulstandorte, darunter Stuttgart, Ludwigsburg und Esslingen, 5.750 Wohnplätze in 30 Wohnanlagen, Stand Juli 2024.',
              belege: ['uni-stuttgart-zahlen', 'sw-stuttgart-hallo-studi'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestellung-stuttgart',
      titel: 'Wege zur Bestellung für Stuttgart',
      lead: 'Zylinder, Schließanlagen und Nachschlüssel bestellen Sie im Shop oder mit einer vollständigen Anfrage. Für Schlüssel nennen wir den Nachweis, den wir vorher brauchen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-stuttgart',
      titel: 'Versand nach Stuttgart aus {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'stg-tab-bma',
      titel: 'Technische Anschlussbedingungen Brandmeldeanlagen (TAB BMA) Stuttgart',
      herausgeber: 'Landeshauptstadt Stuttgart, Branddirektion, Abteilung Vorbeugender Brandschutz',
      url: 'https://feuerwehr.stuttgart.de/sicherheit/vorbeugender-brandschutz/informationen-fuer-fachplaner.php.media/421705/technische-anschlussbedingungen-brandmeldeanlagen-stuttgart-stand-05-2019-1.pdf',
      stand: 'Stand Mai 2019, Ausgabedatum 24.05.2019',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'stg-merkblatt-fws',
      titel: 'Merkblatt Feuerwehrschließungen',
      herausgeber: 'Landeshauptstadt Stuttgart, Branddirektion, Abteilung Einsatzvorbeugung',
      url: 'https://feuerwehr.stuttgart.de/sicherheit/vorbeugender-brandschutz/informationen-fuer-fachplaner.php.media/421729/merkblatt-feuerwehrschliessungen-stand-04-2019.pdf',
      stand: 'Stand 23.04.2019',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'stg-denkmal-merkblatt',
      titel: 'Merkblatt zum Antrag auf denkmalschutzrechtliche Genehmigung',
      herausgeber: 'Landeshauptstadt Stuttgart, Amt für Stadtplanung und Wohnen, Untere Denkmalschutzbehörde',
      url: 'https://www.stuttgart.de/medien/ibs/merkblatt_zum_antrag_auf_denkmalschutzrechtliche_genehmigung.pdf',
      stand: 'Stand August 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'stg-denkmalschutz',
      titel: 'Denkmalschutz',
      herausgeber: 'Landeshauptstadt Stuttgart',
      url: 'https://www.stuttgart.de/leben/bauen/baurecht/denkmalschutz',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'swsg-start',
      titel: 'Startseite der SWSG',
      herausgeber: 'SWSG Stuttgarter Wohnungs- und Städtebaugesellschaft mbH',
      url: 'https://www.swsg.de/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'swsg-jahresbericht-2025',
      titel: 'Digitaler Jahresbericht der SWSG für das Jahr 2025',
      herausgeber: 'SWSG Stuttgarter Wohnungs- und Städtebaugesellschaft mbH',
      url: 'https://www.swsg.de/digitaler-jahresbericht-2025.html',
      stand: 'Jahresbericht 2025',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'stg-swsg',
      titel: 'Stuttgarter Wohnungs- und Städtebaugesellschaft',
      herausgeber: 'Landeshauptstadt Stuttgart',
      url: 'https://www.stuttgart.de/rathaus/einrichtungen-und-beteiligungen/einrichtungen/stuttgarter-wohnungs-und-staedtebaugesellschaft.php',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'uni-stuttgart-zahlen',
      titel: 'Zahlen, Daten und Fakten',
      herausgeber: 'Universität Stuttgart',
      url: 'https://www.uni-stuttgart.de/universitaet/profil/zahlen/',
      stand: 'Wintersemester 2025/26',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'sw-stuttgart-hallo-studi',
      titel: 'Hallo Studi 2024/2025',
      herausgeber: 'Studierendenwerk Stuttgart',
      url: 'https://www.studierendenwerk-stuttgart.de/fileadmin/Mediendatenbank_Studierendenwerk/07_Ueber_uns_SW_Stgt_gesamt/076_PDF/2024_I_2025_Hallo_Studi.pdf',
      stand: 'Stand 07/2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
