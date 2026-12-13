/*
 * Hub Regensburg (Welle 11 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-regensburg.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Regensburg: Die Stadt hat zwei Regelwerke, die unmittelbar an Tür und Schloss reichen. Zuerst
 * die Altstadtschutzsatzung im Welterbe mit Holztür, Erhaltungspflicht für alte Drücker und Beschläge, dem
 * Denkmalrecht daneben und den Einfriedungen. Danach als Tabelle, an welche Stellen die Berufsfeuerwehr einen
 * Halbzylinder ihrer Schließung verlangt, mit den Regeln zu Generalschlüssel, Karten und Zugangstüren. Zuletzt
 * als Schrittfolge die Hinterlegung im Depot mit Schlüsselabtrittserklärung und Versicherer. Keine Bestandszahlen,
 * keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const REGENSBURG: StadtHub = {
  slug: 'regensburg',
  gemeindeschluessel: '09362000',
  stand: '2026-12-13',
  titel: 'Holztür und alte Beschläge in der Altstadt, Feuerwehrschließung im Depot: Schließtechnik für Regensburg',
  kurzantwort:
    'In der Regensburger Altstadt sind Haustüren aus Holz, und alte Türdrücker und Beschläge von kulturhistorischem Wert bleiben an Ort und Stelle. Zylinder und Generalschlüssel für Altstadthaus und Feuerwehrdepot entstehen in {werkstatt}, für eine bestehende Anlage nur gegen Vorlage ihrer Sicherungskarte, des Ausweises zur Anlage.',
  informationsgewinn: [
    'Dass Haustüren in der Regensburger Altstadt aus Holz sein müssen und wertvolle alte Drücker und Beschläge an der Tür bleiben, und was das für den Zylinder heißt.',
    'Wann eine neue Haustür im Ensemble zusätzlich eine Erlaubnis der Denkmalbehörde braucht und dass diese nichts kostet.',
    'Welche Mauer, welches Gitter oder welchen Zaun die Altstadt verlangt und wie die Einfriedungssatzung von 2025 dazu steht.',
    'An welchen Stellen die Berufsfeuerwehr einen Halbzylinder ihrer Schließung verlangt und warum ihre Zugangstüren keinen Knaufzylinder vertragen.',
    'Dass bei Karten oder Transpondern im Depot eine schriftliche Bestätigung des Versicherers zur Schlüsselabtrittserklärung gehört.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'altstadt-regensburg',
      titel: 'Haustür aus Holz, Drücker und Beschläge bleiben: die Altstadtschutzsatzung im Welterbe Regensburg',
      lead: 'Die Altstadt von Regensburg ist Welterbe der UNESCO. Für dieses Ensemble, also die als Ganzes geschützte Altstadt mit Stadtamhof, gilt eine eigene Satzung über örtliche Bauvorschriften.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 6 Abs. 1 Altstadtschutzsatzung',
              geltung: 'Eingänge',
              text: 'Eingangsöffnungen berücksichtigen in Größe, Maßverhältnissen und Gestaltung den Charakter des Gebäudes und das Straßen- und Platzbild. Dasselbe gilt für Fenstergitter und Fensterläden.',
              belege: ['rg-altstadt'],
            },
            {
              fundstelle: '§ 6 Abs. 4',
              geltung: 'Material der Haustür',
              text: 'Haustüren werden ebenso wie Fenster aus Holz hergestellt. Schaufenster und Ladentüren können auch als Metallkonstruktion zugelassen werden.',
              belege: ['rg-altstadt'],
            },
            {
              fundstelle: '§ 11',
              geltung: 'alte Bauteile',
              text: 'Handwerklich wertvolle alte Türen und Tore, Türdrücker, Glockenzüge, Beschläge und Gitter bleiben an Ort und Stelle. Das gilt für Bauteile von kunst- und kulturhistorischem Wert, die den Charakter des Stadtbildes prägen.',
              belege: ['rg-altstadt'],
            },
            {
              fundstelle: '§ 14',
              geltung: 'Abweichungen',
              text: 'Abweichungen können zugelassen werden, wenn der historische Charakter, die architektonische Besonderheit und die städtebauliche Bedeutung von Gebäude, Straßenbild und Altstadtgefüge erhalten bleiben.',
              belege: ['rg-altstadt'],
            },
            {
              fundstelle: '§ 15 Nr. 2',
              geltung: 'Bußgeld',
              text: 'Wer entgegen § 6 Fenster oder sonstige Gebäudeöffnungen errichtet oder ändert, handelt ordnungswidrig. Die Satzung nennt dafür eine Geldbuße bis zu 500.000 Euro.',
              belege: ['rg-altstadt'],
            },
          ],
          hinweis: 'Unsere Kurzfassung der Altstadtschutzsatzung vom 4. Dezember 2007 in der Fassung der Bekanntmachung im Amtsblatt Nr. 1 vom 2. Januar 2023. Vor einem Umbau gilt, was die Satzung selbst sagt.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Fallen Drücker und Schild einer alten Tür unter die Erhaltungspflicht, bleiben sie an der Tür. Der neue Zylinder muss dann zur Lochung des Beschlags und zur Stärke von Türblatt und Beschlag passen. Hat der alte Beschlag nur ein Loch für einen Bartschlüssel, sprechen Sie uns vor der Bestellung an.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Neben der Satzung gilt das Denkmalrecht weiter. Eine neue Haustür im Ensemble braucht eine Erlaubnis, wenn das Haus selbst Baudenkmal ist. Dasselbe gilt, wenn sich die Tür auf das Erscheinungsbild des Ensembles auswirken kann (Art. 6 Abs. 1 Satz 3 BayDSchG).',
              belege: ['rg-altstadt', 'rg-baydschg'],
            },
            {
              text: 'Den Antrag reichen Sie in Textform bei der Unteren Denkmalschutzbehörde ein. In Regensburg ist das die Stadt selbst mit ihrem Amt für Archiv und Denkmalpflege.',
              belege: ['rg-baydschg', 'rg-leitfaden'],
            },
            {
              text: 'Amtshandlungen nach dem Bayerischen Denkmalschutzgesetz kosten nichts (Art. 16 Satz 1). Schließt die Erlaubnis eine Abweichung nach der Bauordnung ein, werden für diese Abweichung Kosten erhoben.',
              belege: ['rg-baydschg'],
            },
          ],
        },
        { art: 'zwischentitel', text: 'Mauer, Gitter oder Zaun: Einfriedungen in der Altstadt und im übrigen Stadtgebiet' },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Südlich der Donau verlangt die Altstadtschutzsatzung zur Straße hin Mauern, die mindestens 2,0 m hoch sein sollen. Vorgärten und Parkanlagen dürfen ausnahmsweise schmiedeeiserne Gitter in handwerklicher Ausführung bekommen.',
              belege: ['rg-altstadt'],
            },
            {
              text: 'Auf dem Oberen und dem Unteren Wöhrd und in Stadtamhof sind Einfriedungen zur Straße Zäune aus Metall oder aus senkrechten Holzlatten.',
              belege: ['rg-altstadt'],
            },
            {
              text: 'Seit dem 30. September 2025 gilt im ganzen Stadtgebiet die Einfriedungssatzung. Sie verlangt Hecken oder offene Zäune, und Zäune dürfen einschließlich Sockel höchstens 1,50 m hoch sein. In Gewerbe- und Industriegebieten gilt das nicht, und abweichende örtliche Bauvorschriften wie die Altstadtschutzsatzung gehen ihr vor.',
              belege: ['rg-einfriedung'],
            },
            {
              text: 'Aus gewichtigen Gründen kann die Stadt eine Abweichung zulassen. Als Beispiel nennt die Einfriedungssatzung neben Lärmschutz auch besondere Sicherheitsanforderungen der Nutzung.',
              belege: ['rg-einfriedung'],
            },
          ],
        },
      ],
    },
    {
      id: 'feuerwehrschliessung-regensburg',
      titel: 'Welcher Zylinder wohin gehört: die Schließung der Berufsfeuerwehr Regensburg an Depot, Bedienfeld und Laufkarten',
      lead: 'Wie das Feuerwehr-Schlüsseldepot am Gebäude aussieht und wo die Feuerwehrschließung sitzt, zu der nur die Feuerwehr Schlüssel hat, regeln die Technischen Anschlussbedingungen der Berufsfeuerwehr Regensburg. Das Deckblatt nennt den Stand vom 9. Oktober 2024, die Kopfzeilen tragen noch den 2. Mai 2015.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Zylinder an Brandmeldeanlage und Depot in Regensburg',
          spalten: ['Stelle', 'Zylinder', 'Fundstelle'],
          zeilen: [
            {
              zellen: ['innere Tür des Depots vom Typ 3', 'Profilhalbzylinder 35 mm der Schließung „Feuerwehr Regensburg“', 'Kap. 7.1 Buchst. c'],
              belege: ['rg-tab'],
            },
            {
              zellen: ['Freischaltelement, der Schlüsselschalter außen, mit dem die Feuerwehr die Anlage auslöst', 'genormter Profilhalbzylinder 35 mm „Feuerwehr Regensburg“, Rosette gegen Vandalismus mit einem „F“', 'Kap. 7.3'],
              belege: ['rg-tab'],
            },
            {
              zellen: ['Feuerwehr-Bedienfeld', 'Halbzylinder 35 mm der Feuerwehrschließung, öffnen dürfen es nur Mitarbeiter der Feuerwehr', 'Kap. 8.2'],
              belege: ['rg-tab'],
            },
            {
              zellen: ['Schrank mit Brandmeldezentrale und Übertragungseinrichtung', 'Feuerwehrschließung, Halbzylinder 35 mm', 'Kap. 4.5'],
              belege: ['rg-tab'],
            },
            {
              zellen: ['Depot der Feuerwehr-Laufkarten, also der Pläne, die zum ausgelösten Melder führen; ab mehr als 50 Karten ein zweites', 'Feuerwehrschließung', 'Kap. 10.1'],
              belege: ['rg-tab'],
            },
            {
              zellen: ['Schlüsselschalter an einer Automatiktür im Zugang', 'Zylinder, der zum Generalhauptschlüssel passt, dem Schlüssel für alle Türen der Anlage', 'Kap. 2.8'],
              belege: ['rg-tab'],
            },
            {
              zellen: ['Aufnahme im Depot', 'Objekthalbzylinder 30 mm mit Generalschließung, Einbau an dem Termin, an dem die Anlage zur Feuerwehr aufgeschaltet wird', 'Anlage 1 Pkt. 7, Anlage 2 Pkt. 1'],
              belege: ['rg-tab-anlagen'],
            },
          ],
          fussnote: 'Kapitel der TAB, Anlagen in der Datei vom 16. Mai 2025. Ein Halbzylinder ist ein Profilzylinder mit nur einer Schlüsselseite. Zylinder der Schließung „Feuerwehr Regensburg“ bestellt der Betreiber mit dem Antrag auf Freigabe der Schließung nach Anlage 3.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Im Depot liegen alle Objektschlüssel, die die Feuerwehr zum Erreichen der Brandmelder braucht, höchstens aber drei. Zugleich muss das Depot aus feuerwehrtaktischen Gründen grundsätzlich mindestens zwei Generalschlüssel aufnehmen können, etwa Transponder.',
              belege: ['rg-tab', 'rg-tab-anlagen'],
            },
            {
              text: 'Sollen Magnetstreifenkarten ins Depot, wird dort eine Aufnahme für solche Karten montiert. Batteriebetriebene Schließsysteme im Depot gehören in den Wartungsplan der Brandmeldeanlage.',
              belege: ['rg-tab'],
            },
            {
              text: 'Was im Depot liegt, ob Schlüssel, Transponder oder Magnetkarte, passt der Betreiber immer an die aktuelle Schließsituation im Gebäude an.',
              belege: ['rg-tab'],
            },
            {
              text: 'Fluchtwege sollen zugleich Angriffswege der Feuerwehr sein und im Einsatzplan als Zugänge erscheinen. Schlösser in Türen, die Zugänge sind, müssen sich von beiden Seiten mit dem Generalschlüssel bedienen lassen.',
              belege: ['rg-tab'],
            },
            {
              text: 'Führt der Zugang nur durch eine elektrische Schiebe- oder Drehtür, bekommt sie einen eigenen, für die Feuerwehr gekennzeichneten Schlüsselschalter. In Stellung Auf bleibt die Tür offen, bis der Schalter auf Zu steht, und auch bei Stromausfall muss sie zugänglich sein.',
              belege: ['rg-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Knaufzylinder lässt sich auf der Knaufseite nicht mit dem Schlüssel bedienen. Für die Zugangstüren der Feuerwehr bestellen Sie deshalb Doppelzylinder in der Generalschließung. In den Schlüsselschalter gehört ein Zylinder derselben Schließung in der Bauform, die der Schalter vorgibt, meist ein Halbzylinder.',
        },
      ],
    },
    {
      id: 'hinterlegung-regensburg',
      titel: 'Schlüsselabtrittserklärung und Versicherer: das Hinterlegen im Regensburger Depot',
      teile: [
        {
          art: 'schritte',
          titel: 'Von der Freigabe der Schließung bis zur Hinterlegung',
          schritte: [
            {
              titel: 'Freigabe der Schließung beantragen',
              text: 'Mit dem Antrag nach Anlage 3 bestellen Sie Zylinder der Schließung „Feuerwehr Regensburg“ für Bedienfeld, Depot, Freischaltelement, Anzeigetableau oder Schlüsselrohr. Im Antrag steht auch, an welche Firma die Rechnung für die Zylinder geht.',
              belege: ['rg-tab-anlagen'],
            },
            {
              titel: 'Unterlagen zwei Wochen vorher',
              text: 'Spätestens zwei Wochen vor der Abnahme liegen der Feuerwehr unter anderem Errichterbestätigung und Wartungsvertrag vor. Bis dahin sind die Zylinder für Bedienfeld, Depot und Freischaltelement mit ihr abgestimmt, und die Schlüsselabtrittserklärung liegt bei.',
              belege: ['rg-tab-anlagen'],
            },
            {
              titel: 'Am Abnahmetermin',
              text: 'Sie bringen den Generalschlüssel mit Schlüsselanhänger und Schlüsselring mit, dazu den Profilhalbzylinder Ihrer Schließanlage zum Einbau ins Depot.',
              belege: ['rg-tab-anlagen'],
            },
            {
              titel: 'Im Beisein der Feuerwehr hinterlegen',
              text: 'Mit der Schlüsselabtrittserklärung bestätigen Sie, die genannten Schlüssel im Beisein der Berufsfeuerwehr ins Depot gelegt zu haben. Diese Schlüssel weiterzugeben, ist untersagt.',
              belege: ['rg-tab-anlagen'],
            },
            {
              titel: 'Versicherer einbinden',
              text: 'Die Hinterlegung zeigen Sie Ihrem Einbruchdiebstahlversicherer an. Liegen Karten oder Transponder im Depot, legen Sie eine schriftliche Bestätigung des Einbruchdiebstahl- oder Gebäudeversicherers vor, dass sie ordnungsgemäß nach VdS hinterlegt sind.',
              belege: ['rg-tab-anlagen'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für die sichere Aufbewahrung ist die Berufsfeuerwehr nach der Erklärung nicht verantwortlich, für Gebrauch oder Verlust der Schlüssel haftet sie nicht. Für Schäden im Einsatz, die entstehen, weil ein Schlüssel nicht im Depot liegt, haftet sie ebenfalls nicht.',
              belege: ['rg-tab-anlagen'],
            },
            {
              text: 'Ändern oder erweitern Sie die Objektschließung, tauschen oder ergänzen Sie die Schlüssel im Depot im Beisein der Feuerwehr.',
              belege: ['rg-tab-anlagen'],
            },
            {
              text: 'Für Beratung im vorbeugenden Brandschutz berechnet die Feuerwehr nach ihrer Kostensatzung vom 14. Dezember 2023 je Stunde 79,00 Euro. Dazu zählt auch die Zeit für das Durchsehen der Unterlagen und für Schriftstücke, ein Ortstermin kostet pauschal 51,00 Euro für An- und Rückfahrt. Für „Lieferung und Einbau eines Profilhalbzylinders (35mm) anhand der Feuerbeschau“ nennt sie 200,00 Euro. Zu allen drei Beträgen kommt die Umsatzsteuer hinzu, die die Satzung seit dem 1. Januar 2025 für diese freiwilligen Leistungen erhebt.',
              belege: ['rg-kosten'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie Ihren Versicherer früh nach der Bestätigung für Karten oder Transponder im Depot. Die Erklärung verlangt sie ausdrücklich, ohne sie fehlt bei der Abnahme ein Papier.',
        },
      ],
    },
    {
      id: 'auftrag-regensburg',
      titel: 'Zylinder für Altstadttür und Depot aus Regensburg anfragen',
      lead: 'Für eine bestehende Schließanlage fertigen wir Schlüssel und passende Zylinder nur gegen Vorlage ihrer Sicherungskarte.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-regensburg',
      titel: 'Wie Zylinder und Schlüssel nach Regensburg kommen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'rg-altstadt',
      titel: 'Satzung über örtliche Bauvorschriften zum Schutze der Altstadt von Regensburg (Altstadtschutzsatzung)',
      herausgeber: 'Stadt Regensburg',
      url: 'https://www.regensburg.de/sixcms/media.php/140/17.pdf',
      stand: 'vom 04.12.2007, Fassung AMBl. Nr. 1 vom 02.01.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Ensemble Altstadt Regensburg mit Stadtamhof',
    },
    {
      id: 'rg-einfriedung',
      titel: 'Satzung der Stadt Regensburg über die Einfriedung von Grundstücken (Einfriedungssatzung)',
      herausgeber: 'Stadt Regensburg',
      url: 'https://www.regensburg.de/sixcms/media.php/140/17.7.1.pdf',
      stand: 'vom 24.09.2025, in Kraft seit 30.09.2025',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Regensburg',
    },
    {
      id: 'rg-baydschg',
      titel: 'Bayerisches Denkmalschutzgesetz (BayDSchG)',
      herausgeber: 'Freistaat Bayern, Gesetze Bayern',
      url: 'https://www.gesetze-bayern.de/Content/Document/BayDSchG/true',
      stand: 'Text gilt ab 01.05.2026',
      abgerufen: '2026-12-13',
      art: 'gesetz',
      gebiet: 'Bayern',
    },
    {
      id: 'rg-leitfaden',
      titel: 'Denkmalschutz und Denkmalpflege. Ein Leitfaden für Denkmaleigentümer',
      herausgeber: 'Stadt Regensburg, Amt für Archiv und Denkmalpflege, Untere Denkmalschutzbehörde',
      url: 'https://www.regensburg.de/fm/121/leitfaden-denkmalschutz-denkmalpflege.pdf',
      stand: 'Juli 2014',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Regensburg',
    },
    {
      id: 'rg-tab',
      titel: 'Technische Anschlussbedingungen für die Aufschaltung von Brandmeldeanlagen zur Integrierten Leitstelle Regensburg',
      herausgeber: 'Stadt Regensburg, Amt für Brand- und Katastrophenschutz, Berufsfeuerwehr',
      url: 'https://www.regensburg.de/sixcms/media.php/464/2024_10_15%20TAB_Regensburg.1900256.pdf',
      stand: 'Deckblatt 09.10.2024, Kopfzeilen 02.05.2015',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Regensburg',
    },
    {
      id: 'rg-tab-anlagen',
      titel: 'Anlagen zu den Technischen Anschlussbedingungen für Brandmeldeanlagen (Merkblätter, Anträge, Schlüsselabtrittserklärung)',
      herausgeber: 'Stadt Regensburg, Amt für Brand- und Katastrophenschutz, Berufsfeuerwehr',
      url: 'https://www.regensburg.de/sixcms/media.php/464/2025_05_16Anlagen%20TAB.pdf',
      stand: 'Datei vom 16.05.2025',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Regensburg',
    },
    {
      id: 'rg-kosten',
      titel: 'Satzung über Aufwendungs- und Kostenersatz für Einsätze und andere Leistungen der Feuerwehren der Stadt Regensburg (FwKS)',
      herausgeber: 'Stadt Regensburg',
      url: 'https://www.regensburg.de/sixcms/media.php/140/4.2.1.pdf',
      stand: 'vom 14.12.2023, AMBl. Nr. 52 vom 27.12.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Regensburg',
    },
  ],
};
