/*
 * Hub Braunschweig (Welle 6 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-braunschweig.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Braunschweig: Die Anschlussbedingungen der Berufsfeuerwehr regeln genau, welchen Weg ein Zylinder der
 * Feuerwehrschließung nimmt, vom Bezug über den Ortstermin bis zur Einziehung beim Abbau. Darum steht dieser Weg vorn,
 * danach das FSD 3 mit Steckplätzen, Transpondern und Freischaltelement, dann die Schlüssel, die nicht ins Depot gehören.
 * Es folgen der städtische Denkmalantrag, der Sicherheitsmaßnahmen ausdrücklich als Begründung nennt, und Wohnungen,
 * Studierende und Wohnheimplätze mit Stand. Das Landesrecht zum Denkmal steht schon im Hub Hannover und wird hier nicht
 * wiederholt. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const BRAUNSCHWEIG: StadtHub = {
  slug: 'braunschweig',
  gemeindeschluessel: '03101000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Braunschweig: der Weg des Feuerwehrzylinders, das FSD 3 und der Denkmalantrag',
  kurzantwort:
    'In Braunschweig gehen die Zylinder der Feuerwehrschließung nur an die Feuerwehr, und beim Abbau der Brandmeldeanlage zieht sie sie wieder ein. Zylinder Ihrer Objektschließung und Schlüsselsätze für das Depot schicken wir aus {werkstatt} nach Braunschweig, Nachschlüssel einer bestehenden Anlage nur gegen Ihre Sicherungskarte.',
  informationsgewinn: [
    'Welchen Weg ein Zylinder der Braunschweiger Feuerwehrschließung nimmt: schriftliche Freigabe, Lieferung an die Feuerwehr, Ortstermin, Einbau durch den Errichter, Einziehung beim Abbau.',
    'Dass die Feuerwehr Braunschweig sich bei Verlust eines Feuerwehrzylinders den Tausch sämtlicher Schließungen auf Kosten des Verursachers vorbehält.',
    'Was am Braunschweiger FSD 3 gilt: Blitzleuchte, kein Lichtschacht im Umkreis von einem Meter, mindestens zwei Sätze, höchstens drei Schlüssel je Steckplatz, nur passive Transponder.',
    'Welche Schlüssel und Werkzeuge außerhalb des Depots hinter einer Feuerwehrschließung liegen.',
    'Was das städtische Formular zum Denkmalantrag abfragt, mit Sicherheitsmaßnahmen als Begründung, Handwerkerangeboten als Beschreibung und der Frage nach Vorgesprächen mit der Feuerwehr.',
    'Wie viele Wohnungen die Nibelungen-Wohnbau, wie viele Studierende die TU und wie viele Wohnheimplätze das Studierendenwerk mit Stand nennen.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'schliessung-braunschweig',
      titel: 'Der Weg eines Feuerwehrzylinders: von der Freigabe bis zur Einziehung',
      lead: 'Die Anschlussbedingungen für Brandmeldeanlagen der Stadt Braunschweig stammen von der Berufsfeuerwehr und tragen den Stand 30.04.2026. Eine Anlage im Stadtgebiet wird nur aufgeschaltet, wenn sie diese Bedingungen erfüllt.',
      teile: [
        {
          art: 'schritte',
          titel: 'Feuerwehrschließung in Braunschweig, Schritt für Schritt',
          schritte: [
            {
              titel: 'Schriftliche Freigabe',
              text: 'Schlösser und Schließzylinder der Feuerwehrschließung gibt es nur mit schriftlicher Freigabe der Feuerwehr Braunschweig. Bezogen werden sie über die Ansprechpartner, die die Anschlussbedingungen nennen.',
              belege: ['bs-ab'],
            },
            {
              titel: 'Lieferung an die Feuerwehr',
              text: 'Ausgeliefert werden die Zylinder nur an die Feuerwehr. Sie händigt sie bei einem Ortstermin aus.',
              belege: ['bs-ab'],
            },
            {
              titel: 'Einbau durch eine Errichterfirma',
              text: 'Den Einbau übernimmt eine Errichterfirma. Feuerwehrzylinder sitzen unter anderem im Schlüsseldepot der Klasse 3, kurz FSD 3, und im Freischaltelement daneben, über das die Feuerwehr das Depot entriegelt. Dazu kommen Bedienfeld, Anzeigetableau, Feuerwehr-Schlüsselschränke, die Sicherung der Leiter und das Umstellschloss des Depots.',
              belege: ['bs-ab'],
            },
            {
              titel: 'Tausch Ihrer Objektschlüssel im Depot',
              text: 'Für Aktualität und Funktion der Schlüssel im Depot ist der Eigentümer verantwortlich. Einen Termin zum Schlüsseltausch stimmt er mindestens zwei Wochen vorher mit der Feuerwehr ab.',
              belege: ['bs-ab'],
            },
            {
              titel: 'Abbau der Anlage',
              text: 'Wird die Brandmeldeanlage abgebaut oder nicht mehr gebraucht, ist das der Brandschutzdienststelle umgehend anzuzeigen. Die Objektschlüssel aus dem Depot bekommt der Betreiber zurück, Schlösser und Zylinder zieht die Feuerwehr aus Sicherheitsgründen ein.',
              belege: ['bs-ab'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Geht ein Schloss oder ein Zylinder der Feuerwehrschließung verloren, behält sich die Feuerwehr vor, sämtliche Schließungen auszutauschen. Die Kosten trägt dann der Verursacher.',
              belege: ['bs-ab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Planen Sie den Feuerwehrzylinder in Braunschweig getrennt von Ihrer Schließanlage. Er kommt weder von uns noch direkt vom Lieferanten zu Ihnen, sondern über Freigabe und Ortstermin der Feuerwehr. Stimmen Sie den Ortstermin früh mit der Feuerwehr ab.',
        },
      ],
    },
    {
      id: 'depot-braunschweig',
      titel: 'Das FSD 3 in Braunschweig: Steckplätze, Lichtschacht und passive Transponder',
      lead: 'Was die Anschlussbedingungen für das Schlüsseldepot der Klasse 3 und sein Freischaltelement vorschreiben.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Vorgaben zum FSD 3',
          spalten: ['Punkt', 'Vorgabe der Feuerwehr Braunschweig'],
          zeilen: [
            {
              zellen: [
                'Kennzeichnung',
                'Schild nach DIN 4066 mit der Kennung „FSD“, am FSD 3 zusätzlich eine rote Blitzleuchte. Ist das Depot von der Hauptanfahrt aus nicht zu sehen, kommen in Abstimmung weitere Schilder wie Richtungspfeile dazu.',
              ],
              belege: ['bs-ab'],
            },
            {
              zellen: [
                'Umgebung',
                'Im Umkreis von mindestens einem Meter darf keine Öffnung liegen, in die die Objektschließung fallen könnte, etwa ein Lichtschacht.',
              ],
              belege: ['bs-ab'],
            },
            {
              zellen: ['Schlüsselsätze', 'Mindestens zwei Sätze der Objektschließung. Die genaue Zahl legt das Planungsgespräch fest.'],
              belege: ['bs-ab'],
            },
            {
              zellen: ['Steckplatz', 'Höchstens drei Objektschlüssel je Steckplatz. Mehr nur nach zwingender Abstimmung mit der Feuerwehr im Vorfeld.'],
              belege: ['bs-ab'],
            },
            {
              zellen: [
                'Transponder',
                'Zählen wie Schlüssel. Grundsätzlich nur passive Transponder ohne Batterie, von Schließkarten wegen ihrer Größe möglichst absehen.',
              ],
              belege: ['bs-ab'],
            },
            {
              zellen: ['Anhänger', 'Jeder Schlüssel im Depot trägt einen Anhänger mit Kennzeichnung.'],
              belege: ['bs-ab'],
            },
            {
              zellen: [
                'Freischaltelement',
                'VdS-anerkannt, direkt beim FSD 3, im Handbereich bis höchstens 1,80 m. Staubschutzblende mit rotem „F“, keine Vandalismus-Rosette.',
              ],
              belege: ['bs-ab'],
            },
          ],
          fussnote:
            'Zusammengefasst aus den Kapiteln 2.2.1, 2.2.2 und 2.3 der Anschlussbedingungen. Elektronisch überwacht wird jede Schließung über den jeweiligen Schließzylinder der Objektschließung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Plant ein Haus in Braunschweig eine elektronische Anlage mit Karten, sollte es für das Depot ein kleineres passives Medium vorsehen, etwa einen Transponder im Schlüsselformat. Klären Sie im Planungsgespräch auch, wie der Steckplatz über einen Zylinder Ihrer Objektschließung überwacht wird.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Unser Sortiment für elektronische Anlagen. Den Einbau vor Ort in Braunschweig übernimmt ein Betrieb Ihrer Wahl, nicht wir.',
        },
      ],
    },
    {
      id: 'fibs-braunschweig',
      titel: 'Schlüssel neben dem Depot: Informationssystem und Hilfsmittel',
      lead: 'Nicht jeder Schlüssel für die Feuerwehr liegt im Depot. Zwei weitere Stellen tragen nach den Anschlussbedingungen eine Feuerwehrschließung.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'AB BMA Kap. 2.4',
              geltung: 'Feuerwehr-Informations- und Bediensystem',
              text: 'Die Bauteile der Erstinformationsstelle sitzen als Einheit in einem FIBS nahe dem Zugang, verschlossen mit der Schließung der Feuerwehr Braunschweig. Den Zugang kennzeichnet ein Schild nach DIN 4066 mit „FIBS“ oder „BMZ“.',
              belege: ['bs-ab'],
            },
            {
              fundstelle: 'AB BMA Kap. 2.4',
              geltung: 'Inhalt des FIBS',
              text: 'Im FIBS liegt ein Handfeuermelder-Schlüssel, dazu bei Bedarf gekennzeichnetes Werkzeug zum Öffnen von Zwischendecken oder Zwischenböden, etwa ein Dreikant.',
              belege: ['bs-ab'],
            },
            {
              fundstelle: 'AB BMA Kap. 2.10',
              geltung: 'Hilfsmittel für verdeckte Melder',
              text: 'Heber für Bodenplatten, Leitern zu Zwischendecken und weiteres Werkzeug liegen an einem mit der Feuerwehr abgesprochenen Ort. Die Hilfsmittel tragen ein Schild nach DIN 4066 und sind mit einer Feuerwehrschließung gesichert. Ihren Standort zeigen die Laufkarten, die Pläne der Feuerwehr mit dem Weg zum ausgelösten Melder.',
              belege: ['bs-ab'],
            },
          ],
          hinweis: 'Fundstellen nach den Anschlussbedingungen für Brandmeldeanlagen der Stadt Braunschweig, Stand 30.04.2026.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'In einem aufgeschalteten Haus sitzen damit an mehreren Stellen Zylinder, die nur die Feuerwehr schließt. Führen Sie diese Stellen im Schließplan auf, damit sie bei einer Erweiterung der Anlage nicht übersehen werden.',
        },
      ],
    },
    {
      id: 'denkmal-braunschweig',
      titel: 'Baudenkmal in Braunschweig: was der städtische Antrag abfragt',
      lead: 'Für Arbeiten an einem Kulturdenkmal nimmt die Stadt Braunschweig den Antrag auf denkmalrechtliche Genehmigung auf einem eigenen Formular entgegen. Es trägt den Stand 28.05.2020.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Antrag geht in zwei Exemplaren an das Referat Stadtbild und Denkmalpflege. Instandsetzung und sonstige Veränderung eines Kulturdenkmals führt das Formular als genehmigungspflichtige Maßnahmen nach § 10 des Niedersächsischen Denkmalschutzgesetzes.',
              belege: ['bs-denkmal'],
            },
            {
              text: 'Die Maßnahmenbeschreibung nennt das Formular unbedingt erforderlich: ausführliche Angaben zum Bestand und zu den geplanten Änderungen. Ersatzweise nimmt die Stadt Handwerkerangebote.',
              belege: ['bs-denkmal'],
            },
            {
              text: 'Ebenso unverzichtbar sind beschriftete Farbfotos des Istzustands. Je nach Maßnahme gehören ein Lageplan im Maßstab 1:500 oder 1:1000 und vermaßte Zeichnungen dazu, in denen Bestand schwarz, Abbruch gelb und Neubau rot erscheinen.',
              belege: ['bs-denkmal'],
            },
            {
              text: 'In der Begründung erklären Sie, warum der Eingriff nötig ist. Als erstes Beispiel nennt das Formular Sicherheitsmaßnahmen, danach Reparaturen, Umbauten und Modernisierungen.',
              belege: ['bs-denkmal'],
            },
            {
              text: 'Unter Punkt 7, Sonstige Angaben, will die Stadt wissen, ob es Vorgespräche mit Denkmalbehörde, Bauaufsicht oder Feuerwehr gab, wann und mit wem. Gefragt wird auch, ob die Heimatpflegerin oder der Heimatpfleger im Stadtbezirk beteiligt war.',
              belege: ['bs-denkmal'],
            },
            {
              text: 'Mit der Arbeit beginnen dürfen Sie erst, wenn die Genehmigung schriftlich vorliegt.',
              belege: ['bs-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Braucht eine Tür im Braunschweiger Baudenkmal die Genehmigung, etwa für einen außen sichtbaren Leser, schreiben Sie in die Begründung, welches Sicherheitsproblem er löst. Ein Handwerkerangebot für den Einbau kann die Beschreibung ersetzen, Farbfotos der Tür ersetzt es nicht.',
        },
      ],
    },
    {
      id: 'bestand-braunschweig',
      titel: 'Wohnungen, Studierende und Wohnheimplätze in Braunschweig',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Angaben von Nibelungen-Wohnbau, TU Braunschweig und Studierendenwerk OstNiedersachsen. Zahlen aus unserem eigenen Versand sind nicht darunter.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '7.581',
              einheit: 'Mietwohnungen der städtischen Nibelungen-Wohnbau laut Geschäftsbericht 2024',
              text: 'Dazu kommen nach dem Geschäftsbericht 1.644 Garagen und Einstellplätze.',
              belege: ['bs-nwb'],
              folge: 'Wer viele Wohnungen vermietet, braucht einen Schließplan, der jede Schlüsselausgabe festhält. Bei einem Auszug ist dann schnell klar, welche Schlüssel zurückkommen müssen.',
            },
            {
              art: 'studierende',
              zahl: '15.051',
              einheit: 'Studierende an der TU Braunschweig, Stichtag 16.12.2025',
              text: 'Die Kopfzahl der Hochschulstatistik schließt Austauschstudierende ein.',
              belege: ['bs-tu'],
            },
            {
              art: 'wohnheimplaetze',
              zahl: '2.086',
              einheit: 'Wohnheimplätze des Studierendenwerks OstNiedersachsen in Braunschweig, Berichtsjahr 2024',
              text: 'Sie verteilen sich auf elf Wohnheime. Die Auslastung lag je Haus zwischen 91,9 und 99,7 Prozent.',
              belege: ['bs-stw'],
              folge: 'Für Wohnheime dieser Größe lohnt eine Anlage, deren Zimmerzylinder sich einzeln nach Code nachbestellen lassen.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-braunschweig',
      titel: 'Objektschließung und Depot-Sätze für Braunschweig anfragen',
      lead: 'Die Zylinder Ihrer Objektschließung und die Schlüsselsätze für das Depot stellen wir nach Ihrem Schließplan zusammen. Ersatzzylinder und Nachschlüssel Ihrer Anlage fertigen wir nur gegen die Sicherungskarte. Für die Feuerwehrschließung bleibt es beim Weg über Freigabe und Ortstermin.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-braunschweig',
      titel: 'Lieferweg nach Braunschweig',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'bs-ab',
      titel: 'Anschlussbedingungen (AB) für Brandmeldeanlagen der Stadt Braunschweig',
      herausgeber: 'Stadt Braunschweig, Berufsfeuerwehr, Vorbeugender Brandschutz',
      url: 'https://www.braunschweig.de/leben/gesundheit/feuerwehr/berufsfeuerwehr/medien-pdf-dokumente/planende-gefahrenabwehr/2026-04-30_AB-BMA-Stadt-Braunschweig.pdf',
      stand: 'Stand 30.04.2026',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'bs-denkmal',
      titel: 'Antrag auf denkmalrechtliche Genehmigung',
      herausgeber: 'Stadt Braunschweig, Referat Stadtbild und Denkmalpflege',
      url: 'https://www.braunschweig.de/leben/stadtplanung_bauen/stadtbild_denkmalpflege/denkmalschutz/Antrag-auf-denkmalrechtliche_Genehmigung.pdf',
      stand: 'Stand 28.05.2020',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'bs-nwb',
      titel: 'Geschäftsbericht 2024',
      herausgeber: 'Nibelungen-Wohnbau-GmbH Braunschweig',
      url: 'https://www.nibelungen-wohnbau.de/assets/downloads/GB_Niwo_2024_Komplett02_Screen_kleiner.pdf',
      stand: 'Berichtsjahr 2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'bs-tu',
      titel: 'Studierendenstatistik der TU Braunschweig, Kopfzahlen',
      herausgeber: 'Technische Universität Braunschweig, Hochschulcontrolling',
      url: 'https://www.tu-braunschweig.de/fileadmin/Redaktionsgruppen/Stabsstellen/Hochschulcontrolling/251217_Studierendenstatistik_WS2025_2026_Homepage.pdf',
      stand: 'Stichtag 16.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
    {
      id: 'bs-stw',
      titel: 'Jahresbericht 2024',
      herausgeber: 'Studierendenwerk OstNiedersachsen',
      url: 'https://stw-on.de/downloads/jahresbericht_2024_web.pdf',
      stand: 'Berichtsjahr 2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
