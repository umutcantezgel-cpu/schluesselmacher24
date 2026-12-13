/*
 * Hub Heilbronn (Welle 12 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-heilbronn.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Heilbronn: Die Feuerwehr hat ein eigenes Hinweisblatt für Grundstücke ohne Brandmeldeanlage,
 * mit Schlüsselschalter, Doppelschließung, Schlüsselrohr und Hängeschloss. Die Seite beginnt deshalb am Hoftor,
 * mit Vergleichstabelle und Antragsweg. Danach folgt das Depot mit Brandmeldeanlage nach den Anschlussbedingungen,
 * mit zwei oder vier Generalhauptschlüsseln und den Grenzen für Transponder und Karten, und der Bestand der
 * städtischen Gesellschaft. Kein Denkmalabschnitt, weil keine Satzung der Stadt zu Türen gelesen wurde. Die
 * Vereinbarung FSD wird nicht zitiert, weil ihre Datei in einem internen Pfad liegt.
 */

import type { StadtHub } from '../typen';

export const HEILBRONN: StadtHub = {
  slug: 'heilbronn',
  gemeindeschluessel: '08121000',
  stand: '2026-12-13',
  titel: 'Schlüsselrohr am Hoftor, vier Generalhauptschlüssel bei Löschanlage: Schließtechnik für Heilbronn',
  kurzantwort:
    'Ohne Brandmeldeanlage darf in Heilbronn nur ein untergeordneter Schlüssel wie der fürs Hoftor ins Depot, mit Brandmeldeanlage liegen dort zwei Generalhauptschlüssel, bei Löschanlage vier. Die Halbzylinder fürs Depot und die übrige Schließanlage entstehen in {werkstatt}, und wer eine Anlage schon hat, bekommt weitere Schlüssel nur mit deren Sicherungskarte.',
  informationsgewinn: [
    'Welche vier Wege die Feuerwehr Heilbronn für Tore und Türen ohne Brandmeldeanlage zulässt, vom Schlüsselschalter bis zum Hängeschloss mit Gravur.',
    'Warum im Depot der Klasse 1 und im Schlüsselrohr kein Generalschlüssel liegen darf und wie der Antrag ohne Vereinbarung abläuft.',
    'Dass mit Löschanlage vier Generalhauptschlüssel ins Depot kommen und welche Zylinder die Feuerwehr selbst mitbringt.',
    'Dass Heilbronn nur passive Transponder und Codechips ohne Batterie annimmt und Codekarten wie Magnetstreifenkarten ausschließt.',
    'Wie viele Wohnungen die städtische Gesellschaft hat und wie viele Wohnheimplätze es am Hochschulort gibt.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'tor-heilbronn',
      titel: 'Hoftor, Schranke und Zufahrt ohne Brandmeldeanlage: vier Wege für die Heilbronner Feuerwehr',
      lead: 'Für Grundstücke mit baurechtlich geforderter Feuerwehrzufahrt, aber ohne Brandmeldeanlage gilt das Hinweisblatt der Feuerwehr Heilbronn mit Stand 04/2023. Zugang oder Zufahrt muss jederzeit ohne größere Hilfsmittel möglich sein, meist über einen Feuerwehrdreikant nach DIN 3222 und DIN 3223.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Die weiteren Möglichkeiten laut Hinweisblatt',
          spalten: ['Weg', 'Was verlangt ist', 'Ziffer'],
          zeilen: [
            {
              zellen: [
                'Elektrisches Tor, Tür oder Schranke',
                'zusätzliche Steuerung mit Schlüsselschalter und Halbzylinder 30/10 der Feuerwehr-Schließung Heilbronn; auf „Auf“ bleibt das Tor offen, bis „Zu“ oder „Auto“ gewählt wird',
                '2.2',
              ],
              belege: ['hn-fsd1'],
            },
            {
              zellen: [
                'Mechanisches Tor oder Tür',
                'Schloss für zwei Zylinder: Feuerwehrschließung und Objektschließung nebeneinander',
                '2.3',
              ],
              belege: ['hn-fsd1'],
            },
            {
              zellen: [
                'Depot der Klasse 1 oder Schlüsselrohr',
                'nur ein untergeordneter Schlüssel, etwa fürs Hoftor, nie ein Generalhauptschlüssel; Halbzylinder 30/10 der Schließung Feuerwehr Heilbronn; die Doppelschließung ist vorzuziehen',
                '2.4',
              ],
              belege: ['hn-fsd1'],
            },
            {
              zellen: [
                'Hängeschloss',
                'nur in besonderen Fällen, mit Halbzylinder 30/10 und eingraviertem großem roten „F“ oder dem Wort „Feuerwehr“; das Schloss beschafft der Antragsteller',
                '2.5',
              ],
              belege: ['hn-fsd1'],
            },
          ],
          fussnote: 'Mit Brandmeldeanlage gelten statt des Hinweisblatts die Anschlussbedingungen im nächsten Abschnitt.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ein Depot der Klasse 1 meldet weder Sabotage noch Einbruch weiter. Deshalb gehört kein Generalschlüssel hinein, meist nur Schlüssel einzelner Schließungen, und das klären Sie zusätzlich mit Ihrem Versicherer.',
              belege: ['hn-fsd1'],
            },
            {
              text: 'Am häufigsten ist ein in die Wand eingelassenes Schlüsselrohr, weil es am wenigsten auffällt. Es sitzt sichtbar direkt neben Zufahrt oder Zugang, fest in Wand, Mauer oder einem großen Torpfosten, an einer mit der Feuerwehr abgestimmten Stelle.',
              belege: ['hn-fsd1'],
            },
            {
              text: 'Jeder Feuerwehrhalbzylinder trägt vorn ein eingraviertes „F“. Depot oder Schlüsselrohr bekommen gut sichtbar ein großes rotes „F“ oder die Aufschrift „Feuerwehr“, ein Schlüsselrohr zusätzlich eine Vandalismusrosette mit „F“.',
              belege: ['hn-fsd1'],
            },
          ],
        },
        {
          art: 'schritte',
          titel: 'Feuerwehrschließung ohne Brandmeldeanlage anfordern',
          schritte: [
            {
              titel: 'Formlos schriftlich',
              text: 'Bauherr oder Beauftragter fordert die Schließung bei der Abteilung Vorbeugender Brandschutz der Feuerwehr an. Eine Vereinbarung wie bei einer Brandmeldeanlage wird nicht geschlossen.',
              belege: ['hn-fsd1'],
            },
            {
              titel: 'Angaben im Schreiben',
              text: 'Objekt und Bauherr mit Postanschrift, Zweck der Schließung, Einbauort und Art mit Planausschnitt oder Foto sowie die Zahl der Feuerwehrhalbzylinder.',
              belege: ['hn-fsd1'],
            },
            {
              titel: 'Kosten',
              text: 'Depot oder Schlüsselrohr bezahlt der Betreiber. Für Einbau des Feuerwehrhalbzylinders und Inbetriebnahme schreibt die Feuerwehr eine Rechnung nach der Kostensatzung der Stadt.',
              belege: ['hn-fsd1'],
            },
            {
              titel: 'Schlüsselprotokoll',
              text: 'Für den nicht überwachten Schlüssel im Depot oder Rohr haftet die Feuerwehr nicht. Das halten Sie in einem Schlüsselprotokoll mit Haftungsausschluss fest, das Sie unterschreiben.',
              belege: ['hn-fsd1'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für eine Doppelschließung am Hoftor braucht das Schloss Platz für zwei Zylinder. Den Objektzylinder nehmen wir in Ihre Schließanlage auf, den Halbzylinder mit Feuerwehrschließung baut die Feuerwehr ein.',
        },
      ],
    },
    {
      id: 'bma-heilbronn',
      titel: 'Mit Brandmeldeanlage: Depot der Klasse 3, Generalhauptschließung und Schließung „Heilbronn“',
      lead: 'Für Brandmeldeanlagen gelten die Technischen Anschlussbedingungen der Feuerwehr Heilbronn mit Stand 17. Mai 2024. Ein Depot der Klasse 3 darf erst betrieben werden, wenn Betreiber und Stadt eine Vereinbarung über das Depot geschlossen haben.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 17 TAB Heilbronn',
              geltung: 'Objektschlüssel',
              text: 'Ins Depot kommen zwei Generalhauptschlüssel des Gebäudes, für jeden ein überwachter Profilhalbzylinder. Zylinder und Schlüssel beschafft der Eigentümer und legt sie zur Abnahme bereit.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 17',
              geltung: 'Gebäude mit Löschanlage',
              text: 'Hat das Gebäude neben den Brandmeldern eine Löschanlage, muss das Depot vier Generalhauptschlüssel aufnehmen können. Für besondere Gebäude kann die Feuerwehr größere oder mehrere Depots verlangen.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 17',
              geltung: 'Transponder und Karten',
              text: 'Zulässig sind nur passive Transponder und Codechips ohne Batterie. Codechips auf Codekarten und Magnetstreifenkarten nimmt die Feuerwehr nicht an, Magnetstreifen wegen ihrer Empfindlichkeit gegen Temperatur.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 19',
              geltung: 'Zylinder der Feuerwehr',
              text: 'Die Halbzylinder für Informationszentrum, Freischaltelement, innere Depottür, Feuerwehraufzug sowie Leiterhalter und Bodenheber bringt die Feuerwehr zur Abnahme mit und baut sie ein.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 19',
              geltung: 'Neue Schließanlage',
              text: 'Jede Änderung der Gebäudeschließung, auch an einem Codechip, melden Sie der Feuerwehr rechtzeitig. Unter Umständen ist für das Depotinnere ein neuer Halbzylinder der neuen Anlage mitzubestellen und zu tauschen.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 6',
              geltung: 'Schrank der Zentrale',
              text: 'Steht die Brandmeldezentrale nicht in einem eigenen Raum, kommt sie in einen feuerhemmenden Schrank. Diesen Schrank verschließt allein die Generalschließung des Gebäudes.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 22',
              geltung: 'Zur Abnahme',
              text: 'Den Aufschalttermin stimmen Sie mindestens vier Wochen vor der geplanten Abnahme mit der Feuerwehr ab. Bereitliegen müssen dann zwei oder vier Profilhalbzylinder 30/10 mit der Generalschließung des Gebäudes.',
              belege: ['hn-tab'],
            },
          ],
          hinweis: 'Kurzfassung der Ziffern 6, 17, 19 und 22 der Heilbronner Anschlussbedingungen. Die Datei der Feuerwehr trägt im Namen den 27. März 2025, der Text selbst den Stand 17. Mai 2024.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Hat Ihr Gebäude eine Löschanlage, planen Sie die Schließanlage von Anfang an mit vier Generalhauptschlüsseln fürs Depot und weiteren für den Betrieb. Bestellen Sie die Halbzylinder in der verlangten Länge so, dass sie zur Abnahme bereitliegen.',
        },
      ],
    },
    {
      id: 'bestand-heilbronn',
      titel: 'Stadtsiedlung und Wohnheime: Heilbronner Bestand mit Stichtag',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Quellen sind der Beteiligungsbericht 2024 der Stadt Heilbronn und die Wohnraumstatistik des Deutschen Studierendenwerks.',
          eintraege: [
            {
              art: 'stadtsiedlung',
              zahl: '4.328',
              einheit: 'Wohnungen der Stadtsiedlung Heilbronn GmbH am 31.12.2024',
              text: 'Anfang 2024 waren es 4.219, im Jahr kamen 109 durch Neubau und Modernisierung leerer Wohnungen hinzu. Die Gesellschaft vermietet außerdem 150 Gewerbeeinheiten und 3.389 Stellplätze oder Garagen.',
              belege: ['hn-beteiligung'],
              folge: 'Neue Häuser mit Garagen und Gewerbe lassen sich in einer gemeinsamen Schließanlage ordnen. Weitere Schlüssel bekommt dann nur, wer die Sicherungskarte vorlegt.',
            },
            {
              art: 'wohnheimplaetze',
              zahl: '455',
              einheit: 'Plätze für Studierende in den drei Heilbronner Wohnheimen, Stand 1. Januar 2026',
              text: 'Sämtliche Plätze stellt das Studierendenwerk. Damit steht für 4,62 Prozent der 9.851 Studierenden des Wintersemesters 2025/26 ein Wohnheimplatz bereit.',
              belege: ['hn-dsw'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-heilbronn',
      titel: 'Halbzylinder 30/10 und Generalschließanlage für Heilbronn bestellen',
      lead: 'Ohne Sicherungskarte der vorhandenen Anlage fertigen wir dazu weder Schlüssel noch Zylinder.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-heilbronn',
      titel: 'Heilbronn beliefern wir per Paket aus der Werkstatt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'hn-fsd1',
      titel: 'Hinweisblatt der Feuerwehr für Feuerwehrschlüsseldepots Klasse 1, Schlüsselrohre und Feuerwehrschließungen ohne Brandmeldeanlage',
      herausgeber: 'Stadt Heilbronn, Feuerwehr',
      url: 'https://feuerwehr.heilbronn.de/fileadmin/daten/feuerwehr/downloads/Vorbeugender_Branschutz/FSD_1/Hinweisblatt_fuer_FSD_Klasse_1_-_Schluesselrohre_2023-04.pdf',
      stand: 'Stand 04/2023',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Heilbronn',
    },
    {
      id: 'hn-tab',
      titel: 'Technische Anschlussbedingungen Brandmeldeanlagen',
      herausgeber: 'Stadt Heilbronn, Feuerwehr',
      url: 'https://feuerwehr.heilbronn.de/fileadmin/daten/feuerwehr/Techn._Anschlussbedingungen_fuer_BMA_2025-03-27.pdf',
      stand: 'Stand 17.05.2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Heilbronn',
    },
    {
      id: 'hn-beteiligung',
      titel: 'Beteiligungsbericht 2024, Abschnitt 3.5.2 Stadtsiedlung Heilbronn GmbH',
      herausgeber: 'Stadt Heilbronn',
      url: 'https://www.heilbronn.de/fileadmin/daten/stadtheilbronn/formulare/rathaus/stadtkaemmerei/Beteiligungsbericht_2024.pdf',
      stand: 'Bilanzstichtag 31.12.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Heilbronn',
    },
    {
      id: 'hn-dsw',
      titel: 'Wohnraum für Studierende, Statistische Übersicht 2026',
      herausgeber: 'Deutsches Studierendenwerk',
      url: 'https://www.studierendenwerke.de/fileadmin/user_upload/260916_DSW_Wohnen26_final.pdf',
      stand: 'Stichtag 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
