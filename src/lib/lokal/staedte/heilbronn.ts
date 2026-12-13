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
    'In Heilbronn gehören zwei Generalhauptschlüssel, bei Löschanlage vier, in ein überwachtes Depot der Klasse 3, ohne Brandmeldeanlage nur ein untergeordneter Schlüssel ins unüberwachte Depot. Die überwachten Halbzylinder Ihrer Generalhauptschließung fertigen wir in {werkstatt}, Zylinder mit Feuerwehrschließung baut die Feuerwehr selbst ein, und Nachschlüssel gibt es nur gegen die Sicherungskarte.',
  informationsgewinn: [
    'Welche vier Wege die Feuerwehr Heilbronn für Tore und Türen ohne Brandmeldeanlage zulässt, vom Schlüsselschalter bis zum Hängeschloss mit Gravur.',
    'Warum im Depot der Klasse 1 und im Schlüsselrohr kein Generalschlüssel liegen darf und wie der Antrag ohne Vereinbarung abläuft.',
    'Dass mit Löschanlage vier Generalhauptschlüssel ins Depot kommen und welche Zylinder die Feuerwehr selbst mitbringt.',
    'Dass Heilbronn nur passive Transponder und Codechips ohne Batterie annimmt und Codekarten wie Magnetstreifenkarten ausschließt.',
    'Wie viele Wohnungen, Gewerbeeinheiten und Stellplätze die städtische Gesellschaft hat und wie stark ihr Bestand 2024 gewachsen ist.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'tor-heilbronn',
      titel: 'Hoftor, Schranke und Zufahrt ohne Brandmeldeanlage: vier Heilbronner Wege neben dem Dreikant',
      lead: 'Für Grundstücke mit baurechtlich geforderter Feuerwehrzufahrt, aber ohne Brandmeldeanlage gilt das Hinweisblatt der Feuerwehr Heilbronn mit Stand 04/2023. Zugang oder Zufahrt muss jederzeit ohne größere Hilfsmittel möglich sein, meist über einen Feuerwehrdreikant nach DIN 3222 und DIN 3223. Diesen Verschluss öffnet die Feuerwehr mit ihrem genormten Dreikantschlüssel.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Die weiteren Möglichkeiten laut Hinweisblatt',
          spalten: ['Weg', 'Was verlangt ist', 'Ziffer'],
          zeilen: [
            {
              zellen: [
                'Schlüsselrohr oder Depot der Klasse 1',
                'nur ein untergeordneter Schlüssel, etwa fürs Hoftor, nie ein Generalhauptschlüssel; Halbzylinder 30/10 der Feuerwehrschließung; ein Schlüsselrohr bekommt eine Vandalismusrosette mit „F“; die Doppelschließung ist vorzuziehen',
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
            {
              zellen: [
                'Mechanisches Tor oder Tür',
                'Schloss für zwei Zylinder: neben der Objektschließung auch die Feuerwehrschließung',
                '2.3',
              ],
              belege: ['hn-fsd1'],
            },
            {
              zellen: [
                'Elektrisches Tor, Tür oder Schranke',
                'zusätzlich ein Schlüsselschalter, also ein Schalter mit Zylinder, hier ein Halbzylinder 30/10 der Feuerwehrschließung; auf „Auf“ bleibt das Tor offen, bis „Zu“ oder „Auto“ gewählt wird',
                '2.2',
              ],
              belege: ['hn-fsd1'],
            },
          ],
          fussnote: 'Zylinder der Feuerwehrschließung lassen sich nur mit Schlüsseln der Feuerwehr bedienen. Ein Halbzylinder hat nur auf einer Seite einen Schlüsselkanal, 30/10 nennt seine beiden Längen in Millimetern. Mit Brandmeldeanlage gelten die Anschlussbedingungen im nächsten Abschnitt.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Am häufigsten ist ein in die Wand eingelassenes Schlüsselrohr, weil es am wenigsten auffällt. Es sitzt sichtbar direkt neben Zufahrt oder Zugang, fest in Wand, Mauer oder einem großen Torpfosten, an einer mit der Feuerwehr abgestimmten Stelle.',
              belege: ['hn-fsd1'],
            },
            {
              text: 'Jeder Feuerwehrhalbzylinder trägt vorn ein eingraviertes „F“. Depot oder Schlüsselrohr bekommen gut sichtbar ein großes rotes „F“ oder die Aufschrift „Feuerwehr“, ein Schlüsselrohr zusätzlich eine Vandalismusrosette mit „F“.',
              belege: ['hn-fsd1'],
            },
            {
              text: 'Ein Depot der Klasse 1 meldet weder Sabotage noch Einbruch weiter. Deshalb gehört kein Generalschlüssel hinein, meist nur Schlüssel einzelner Schließungen, und das klären Sie zusätzlich mit Ihrem Versicherer.',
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
              text: 'Für den nicht überwachten Schlüssel im Depot oder Rohr haftet die Feuerwehr nicht. Sie legt Ihnen dazu ein Schlüsselprotokoll mit Haftungsausschluss vor, das Sie unterschreiben.',
              belege: ['hn-fsd1'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie bei einer Doppelschließung am Hoftor ein Schloss mit Platz für zwei Zylinder. Den Objektzylinder nehmen wir in Ihre Schließanlage auf.',
        },
      ],
    },
    {
      id: 'bma-heilbronn',
      titel: 'Mit Brandmeldeanlage: Depot der Klasse 3, Generalhauptschließung und Schließung „Heilbronn“',
      lead: 'Für Brandmeldeanlagen gelten die Technischen Anschlussbedingungen der Feuerwehr Heilbronn mit Stand 17. Mai 2024. Sie verlangen ein Depot der Klasse 3, einen Tresor für die Objektschlüssel, der nach den Richtlinien der Sachversicherer gebaut ist.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 17 TAB Heilbronn',
              geltung: 'Vereinbarung und Schließung „Heilbronn“',
              text: 'Betreiben dürfen Sie das Depot erst nach einer Vereinbarung mit der Stadt. Danach erhalten Sie die Anschlussgenehmigung, und die Feuerwehr baut einen Profilhalbzylinder ihrer Schließung „Heilbronn“ ein.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 17',
              geltung: 'Innentür',
              text: 'Die Innentür des Depots nimmt einen Halbzylinder der Tresorschließung der Feuerwehr auf. Ihn setzt die Feuerwehr bei der Abnahme ein.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 17',
              geltung: 'Objektschlüssel',
              text: 'Zwei Generalhauptschlüssel des Gebäudes gehören ins Depot, und mit ihnen muss sich jeder überwachte Raum öffnen lassen. Jeder steckt in einem eigenen überwachten Profilhalbzylinder, beides beschafft der Eigentümer.',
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
              text: 'Die Halbzylinder für das Informationszentrum, also die Anlaufstelle der Feuerwehr im Gebäude, für Freischaltelement, innere Depottür, Feuerwehraufzug, Leiterhalter und Bodenheber bringt die Feuerwehr zur Abnahme mit.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 19',
              geltung: 'Neue Schließanlage',
              text: 'Jede Änderung der Gebäudeschließung, auch an einem Codechip, melden Sie der Feuerwehr rechtzeitig. Unter Umständen braucht das Depot innen einen neuen Halbzylinder Ihrer geänderten Anlage.',
              belege: ['hn-tab'],
            },
            {
              fundstelle: 'Ziffer 18',
              geltung: 'Freischaltelement',
              text: 'Über das Freischaltelement löst die Feuerwehr die Anlage von außen aus. Es entriegelt allein die äußere Depottür und schaltet die Blitzleuchte ein, weitere Steuerungen sind unzulässig.',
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
              text: 'Aufschalten heißt, die Anlage mit der Leitstelle zu verbinden. Den Termin stimmen Sie mindestens vier Wochen vor der Abnahme ab, dann liegen zwei oder vier Profilhalbzylinder 30/10 Ihrer Generalschließung bereit.',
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
      titel: 'Wohnungen, Gewerbe, Garagen: der Bestand der Stadtsiedlung Heilbronn',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus Abschnitt 3.5.2 des Beteiligungsberichts 2024 der Stadt Heilbronn.',
          eintraege: [
            {
              art: 'stadtsiedlung',
              zahl: '4.328',
              einheit: 'Wohnungen der Stadtsiedlung Heilbronn GmbH am 31.12.2024',
              text: 'Anfang 2024 waren es 4.219. Im neuen Quartier Hochgelegen in Neckargartach stellte sie 2024 insgesamt 109 Wohnungen fertig. Die Gesellschaft vermietet außerdem 150 Gewerbeeinheiten und 3.389 Stellplätze oder Garagen.',
              belege: ['hn-beteiligung'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-heilbronn',
      titel: 'Generalhauptschließung mit Depot-Halbzylindern 30/10 für Heilbronn bestellen',
      lead: 'Die Sicherungskarte gehört zur Schließanlage und weist aus, wer nachbestellen darf. Ohne sie fertigen wir zu einer vorhandenen Anlage weder Schlüssel noch Zylinder.',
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
  ],
};
