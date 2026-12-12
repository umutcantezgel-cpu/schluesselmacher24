/*
 * Hub München (Welle 2 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-muenchen.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für München: Die Seite beginnt mit dem, was die Branddirektion für Transponder, Schlüsselkarten und
 * Schlüsselsätze im FSD 3 festlegt, als Tabelle. Danach die eigene Feuerwehrschließung München mit GS-35 und
 * HGS 1-10, dann Baudenkmal und Ensemble nach Art. 6 BayDSchG mit dem Antrag bei der Stadt und zuletzt die städtischen
 * Wohnungen und Wohnheimplätze. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const MUENCHEN: StadtHub = {
  slug: 'muenchen',
  gemeindeschluessel: '09162000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für München: Transponder, Feuerwehrschließung und Ensemble',
  kurzantwort:
    'In München legt die Branddirektion fest, wie Schlüssel, Transponder und Schlüsselkarten im Feuerwehrschlüsseldepot liegen, und an Baudenkmälern ist grundsätzlich auch das Gebäudeinnere geschützt. Schließanlagen, Zylinder und Schlüssel für München versenden wir aus unserer Werkstatt in {werkstatt}.',
  informationsgewinn: [
    'Wann Transponder, mechatronische Schlüssel und Schlüsselkarten nach den Anschlussbedingungen der Branddirektion München ins FSD 3 dürfen, mit Schlüsselsätzen und Batteriewechsel.',
    'Wie die eigene Feuerwehrschließung München aufgebaut ist: GS-35 an der Brandmelderzentrale, HGS 1-10 am Freischaltelement und am zusätzlichen Schlüsseldepot, Wartungsschlüssel nur auf Antrag.',
    'Wann in München ein Ensemble oder ein Ausstattungsstück eine denkmalrechtliche Erlaubnis braucht und welche Unterlagen die Stadt dafür sehen will.',
    'Die Bestände der Münchner Wohnen und des Studierendenwerks mit ihrer Folge für Schlüsselgruppen und Nachbestellungen.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'transponder-im-fsd',
      titel: 'Transponder und Schlüsselkarten im Münchner Feuerwehrschlüsseldepot',
      lead: 'Wer eine Brandmeldeanlage in München aufschaltet, hinterlegt Objektschlüssel im Depot. Die Branddirektion sagt genau, was dort liegen darf.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Was die Branddirektion für das FSD 3 festlegt',
          spalten: ['Thema', 'Vorgabe der AB-BMA'],
          zeilen: [
            {
              zellen: ['Depot', 'Nur Feuerwehrschlüsseldepots der Klasse FSD 3 nach VdS und DIN 14675 (Anlage 7, Seite 41).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Verschiedene Schlüssel', 'Bis zu drei unterschiedliche Schlüssel (Anlage 7, Seite 41).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Schlüsselsätze', 'Mindestens zwei, grundsätzlich höchstens drei identische und gleichsperrende Sätze. Bei Objekten mit Löschanlage sind es drei (Anlage 7, Seite 41; Abschnitt 18, Seite 14).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Mechatronische Schlüssel', 'Dürfen hinterlegt werden (Anlage 7, Seite 41).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Transponder', 'Nur wenn die Schließung auch bei mechanischer Verriegelung auf der Innenseite der Tür funktioniert, etwa am Hotelzimmer. Jeder Transponder zählt wie ein Schlüssel und wird von der Feuerwehr mit einem Schlüssel verbunden (Anlage 7, Seite 41).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Schlüsselkarten', 'Nur mechanisch gesichert, etwa in einer Hülle, und gegen Vertauschen mit anderen Karten geschützt (Anlage 7, Seite 41).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Stromversorgung', 'Hat ein Schlüssel oder Transponder eine eigene Stromversorgung, tauscht der Betreiber sie rechtzeitig vor Ablauf der Laufzeit, die der Hersteller bescheinigt (Anlage 7, Seite 40).'],
              belege: ['muc-ab-bma'],
            },
            {
              zellen: ['Halbzylinder', 'Der Betreiber hält die Halbzylinder der Objektschließung bereit. Die innere Tür des FSD sichert ein Profilhalbzylinder der Feuerwehr München (Anlage 7, Seite 42).'],
              belege: ['muc-ab-bma'],
            },
          ],
          fussnote: 'In eigenen Worten. Wie viele Schlüsselsätze ein Haus hinterlegt, legt die Stellungnahme der Branddirektion zum Bauvorhaben fest.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für Beherbergungsstätten mit mehr als 30 Gastbetten verlangt § 7 Abs. 3 der bayerischen Beherbergungsstättenverordnung, dass die Feuerwehr Türen von Beherbergungsräumen im Brandfall öffnen kann. Für Häuser, die beim Inkrafttreten der Verordnung schon bestanden, gilt nur § 11.',
              belege: ['by-bstaettv-1', 'by-bstaettv-7', 'by-bstaettv-13'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer eine Anlage mit Transpondern plant, bestellt die Sätze für das Depot am besten gleich mit. Prüfen Sie vorher an jeder Tür, ob der Transponder auch dann öffnet, wenn innen mechanisch verriegelt ist. Sonst darf er nicht ins Depot. Legen Sie außerdem fest, wer die Batterien der hinterlegten Transponder wechselt und wann.',
        },
      ],
    },
    {
      id: 'feuerwehrschliessung-muenchen',
      titel: 'Die eigene Feuerwehrschließung der Branddirektion München',
      lead: 'Für Räume und Bedienteile, die nur die Feuerwehr öffnen soll, hat München eine eigene Schließung mit zwei Zylinderausführungen.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'AB-BMA, Abschnitt 13',
              geltung: 'Profilzylinder und Wartungsschlüssel',
              text: 'Profilzylinder der Feuerwehrschließung München lassen sich ohne vorgeschaltetes Freigabeverfahren beziehen. Wartungsschlüssel gibt es nur auf Antrag und nur für Personen, die bereits Schaltungen an der Alarmübertragungsanlage beantragen dürfen.',
              belege: ['muc-ab-bma'],
            },
            {
              fundstelle: 'AB-BMA, Abschnitt 14.2',
              geltung: 'Brandmelderzentrale',
              text: 'Anzeigetableau, Bedienfeld, Meldergruppenübersicht und Laufkarten der Feuerwehr sind mit Zylindern der Ausführung GS-35 gegen Unbefugte zu sichern. Dient der Raum nur der Zentrale, wird allein seine Zugangstür mit GS-35 gesichert.',
              belege: ['muc-ab-bma'],
            },
            {
              fundstelle: 'AB-BMA, Anlage 9',
              geltung: 'Mechanisches Freischaltelement',
              text: 'Es liegt im Handbereich des FSD. Sein Profilhalbzylinder entspricht der Ausführung HGS 1-10 und wird verdeckt eingebaut.',
              belege: ['muc-ab-bma'],
            },
            {
              fundstelle: 'AB-BMA, Anlage 8',
              geltung: 'Zusätzliches Schlüsseldepot',
              text: 'Ist ein zusätzliches Aufbewahrungssystem nötig, sichert ein Zylinder HGS 1-10 die Tür eines zusätzlichen Aufbewahrungssystems. Dahinter gibt ein Zylinder GS-35 bei Bedarf alle Schlüssel frei. Gleichschließende Schlüssel tragen dieselbe Nummer und hängen nebeneinander.',
              belege: ['muc-ab-bma'],
            },
          ],
          hinweis: 'In eigenen Worten nach den Anschlussbedingungen der Branddirektion. Maßgeblich ist die jeweils geltende Fassung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Im Schließplan eines Münchner Objekts stehen damit zwei Schließungen nebeneinander. Die Objektschließung des Hauses umfasst auch die Halbzylinder im FSD, die Feuerwehrschließung München sitzt an Zentrale, Freischaltelement und Zusatzdepot. Die Objektschließung können Sie bei uns bestellen. Zylinder der Feuerwehrschließung beziehen Sie nach den Vorgaben der Branddirektion.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder',
          text: 'Profil- und Spezialzylinder',
          erklaerung: 'Welche Bauformen es gibt, auch Halbzylinder für Schlüsselschalter und Depots. Einbau oder Prüfung vor Ort, die die Seite beschreibt, bieten wir in München nicht an.',
        },
      ],
    },
    {
      id: 'denkmal-ensemble-muenchen',
      titel: 'Baudenkmal und Ensemble in München: wann die Erlaubnis nötig ist',
      lead: 'Über die Erlaubnis entscheidet in München die Untere Denkmalschutzbehörde. Wann sie nötig ist und was der Antrag enthält.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Annähernd 7.000 Gebäude, Gebäudeteile, Brunnen, Brücken und andere Objekte stehen in München in der Denkmalliste. Zuständig ist die Abteilung IV/6 im Referat für Stadtplanung und Bauordnung als Untere Denkmalschutzbehörde.',
              belege: ['muc-denkmalschutz'],
            },
            {
              text: 'Wer ein Baudenkmal verändern will, braucht nach Art. 6 Abs. 1 BayDSchG eine Erlaubnis. Das gilt auch für geschützte Ausstattungsstücke, die jemand verändern oder aus dem Baudenkmal entfernen will.',
              belege: ['by-baydschg-6'],
            },
            {
              text: 'Bei Baudenkmälern umfasst der geschützte Bereich nach Angabe der Stadt grundsätzlich auch das Gebäudeinnere. Dazu können Nebengebäude und Einfriedungen gehören.',
              belege: ['muc-udb-erlaubnis'],
            },
            {
              text: 'Im Ensemble braucht eine Änderung die Erlaubnis nur in zwei Fällen: Sie betrifft ein Gebäude, das für sich ein Baudenkmal ist, oder sie kann sich auf das Erscheinungsbild des Ensembles auswirken (Art. 6 Abs. 1 Satz 3). Ist eine Baugenehmigung nötig, entfällt die eigene Erlaubnis (Art. 6 Abs. 5).',
              belege: ['by-baydschg-6'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Was die Stadt mit dem Antrag sehen will',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Zum Antrag gehören das Formular, eine Beschreibung der Maßnahme und eine Darstellung des Gebäudes oder Bauteils, etwa mit Fotos. Dazu kommen eine Darstellung der Änderung, ein Zeitplan und Angaben zu bisherigen Abstimmungen mit Denkmal- oder Baubehörde. Die Stadt bittet darum, einen Termin zur Beratung zu vereinbaren.',
              belege: ['muc-udb-erlaubnis'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Eine historische Haustür mit altem Kastenschloss kann zum geschützten Bestand gehören, auch im Treppenhaus. Ersetzen Sie Schloss oder Beschlag erst, wenn die Untere Denkmalschutzbehörde gesagt hat, ob eine Erlaubnis nötig ist. Für das Gespräch helfen Fotos der Tür von beiden Seiten und das Datenblatt des neuen Zylinders.',
        },
      ],
    },
    {
      id: 'wohnungen-und-wohnheime-muenchen',
      titel: 'Städtische Wohnungen und Wohnheimplätze in München',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'staedtische-wohnungen',
              zahl: 'rund 75.000',
              einheit: 'Wohnungen der städtischen Wohnungsbaugesellschaft im Juni 2026',
              text: 'Nach Angabe der Stadt lebt jede zehnte Person in München in einer Wohnung der Münchner Wohnen.',
              belege: ['muc-pm-wohnen'],
              folge: 'Für Mieter heißt das: Ersatzschlüssel für eine Anlage mit Sicherungskarte fertigen wir nur gegen Vorlage der Karte.',
            },
            {
              art: 'wohnplaetze-studierendenwerk',
              zahl: '7.718',
              einheit: 'bewohnte Wohnplätze des Studierendenwerks München Oberbayern im Januar 2026',
              text: 'Die Zahl gilt für München mit Oberschleißheim, angemietete Plätze eingeschlossen. Allein das Olympische Dorf zählt 2.033 Plätze im Eigentum des Studierendenwerks.',
              belege: ['by-drs-19-9683'],
              folge: 'Wo wie im Olympischen Dorf viele Plätze in einer Anlage liegen, lohnt eine Schließanlage mit Gruppen je Haus. Dann betrifft ein verlorener Schlüssel nur ein Haus.',
            },
          ],
        },
      ],
    },
    {
      id: 'bestellwege-muenchen',
      titel: 'Aus München bestellen: Shop oder Anfrage',
      lead: 'Ob Zylinder, Anlage oder Nachschlüssel: Sie bestellen im Shop oder per vollständiger Anfrage. Bei Schlüsseln steht dort, welchen Nachweis wir brauchen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'lieferung-muenchen',
      titel: 'Lieferung nach München aus {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'muc-ab-bma',
      titel: 'Anschlussbedingungen der Branddirektion München für Brandmeldeanlagen (AB-BMA)',
      herausgeber: 'Landeshauptstadt München, Kreisverwaltungsreferat, Branddirektion',
      url: 'https://stadt.muenchen.de/dam/jcr:426001f7-a896-4796-a6bb-b48523d9744e/BMA%20Anschlussbedingungen%20(Stand:%20Juli%202026).pdf',
      stand: 'Stand Februar 2024, Änderung der Anlagen Juli 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'by-bstaettv-1',
      titel: 'Beherbergungsstättenverordnung (BStättV), § 1 Anwendungsbereich',
      herausgeber: 'Freistaat Bayern, Gesetze Bayern',
      url: 'https://www.gesetze-bayern.de/Content/Document/BayBStaettV-1',
      stand: 'Text gilt ab 01.08.2009',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Bayern',
    },
    {
      id: 'by-bstaettv-13',
      titel: 'Beherbergungsstättenverordnung (BStättV), § 13 Bestehende Beherbergungsstätten',
      herausgeber: 'Freistaat Bayern, Gesetze Bayern',
      url: 'https://www.gesetze-bayern.de/Content/Document/BayBStaettV-13',
      stand: 'Text gilt ab 01.08.2009',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Bayern',
    },
    {
      id: 'by-bstaettv-7',
      titel: 'Beherbergungsstättenverordnung (BStättV), § 7 Türen',
      herausgeber: 'Freistaat Bayern, Gesetze Bayern',
      url: 'https://www.gesetze-bayern.de/Content/Document/BayBStaettV-7',
      stand: 'Text gilt ab 01.08.2009',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Bayern',
    },
    {
      id: 'by-baydschg-6',
      titel: 'Bayerisches Denkmalschutzgesetz (BayDSchG), Art. 6 Maßnahmen an Baudenkmälern',
      herausgeber: 'Freistaat Bayern, Gesetze Bayern',
      url: 'https://www.gesetze-bayern.de/Content/Document/BayDSchG-6',
      stand: 'Text gilt ab 01.05.2026',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Bayern',
    },
    {
      id: 'muc-denkmalschutz',
      titel: 'Denkmalschutz in München',
      herausgeber: 'Landeshauptstadt München, Referat für Stadtplanung und Bauordnung',
      url: 'https://stadt.muenchen.de/infos/denkmalschutz.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'muc-udb-erlaubnis',
      titel: 'Denkmalschutzrechtliche Erlaubnis',
      herausgeber: 'Landeshauptstadt München, Untere Denkmalschutzbehörde',
      url: 'https://stadt.muenchen.de/service/info/untere-denkmalschutzbehorde/1073937/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'muc-pm-wohnen',
      titel: 'Günstig und klimaneutral wohnen',
      herausgeber: 'Landeshauptstadt München',
      url: 'https://stadt.muenchen.de/news/260616_wohnen.html',
      stand: 'Beitrag vom 16. Juni 2026',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'by-drs-19-9683',
      titel: 'Schriftliche Anfrage „Studentisches Wohnen I“ und Antwort der Staatsregierung, Drucksache 19/9683',
      herausgeber: 'Bayerischer Landtag',
      url: 'https://www.bayern.landtag.de/www/ElanTextAblage_WP19/Drucksachen/Schriftliche%20Anfragen/19_0009683.pdf',
      stand: 'Drucksache vom 02.03.2026, Zahlen mit Stand Januar 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
