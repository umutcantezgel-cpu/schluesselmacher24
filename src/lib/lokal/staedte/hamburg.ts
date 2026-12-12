/*
 * Hub Hamburg (Welle 2 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-hamburg.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Hamburg: Die Seite beginnt in der Speicherstadt mit Luken, Türen und Toren nach der
 * Gestaltungsverordnung von 2008. Danach der Hamburger Weg zur Denkmalgenehmigung als Abfolge mit der Frist von zwei
 * Monaten, die Schließung am Feuerwehraufzug nach dem Merkblatt 11 der Feuerwehr, die Zimmertüren nach der
 * Beherbergungsstättenverordnung und zuletzt die Bestände von SAGA und Studierendenwerk. Keine Umlandzeichnung.
 * Das Denkmalschutzgesetz liegt nur als nichtamtliche Wiedergabe vor; die Belegzeile sagt das.
 */

import type { StadtHub } from '../typen';

export const HAMBURG: StadtHub = {
  slug: 'hamburg',
  gemeindeschluessel: '02000000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Hamburg: Speicherstadt, Hochhaus und Hotel',
  kurzantwort:
    'In der Speicherstadt müssen Türen und Tore zurückgesetzt liegen, und ein vollständiger Denkmalantrag gilt nach zwei Monaten ohne Bescheid als genehmigt, wenn die Behörde die Frist nicht verlängert. Schließanlagen, Zylinder und Schlüssel für Hamburg schicken wir aus unserer Werkstatt in {werkstatt}.',
  informationsgewinn: [
    'Was die Gestaltungsverordnung der Speicherstadt für Türen, Tore und Luken verlangt: zurückgesetzt, ein Farbton je Block, zusätzliche Verglasung erst ab 1,50 m hinter der Fassade.',
    'Der Hamburger Weg zur Denkmalgenehmigung als Abfolge: Unterlagen, zwei Monate Frist mit Genehmigungsfiktion, Verlängerung um drei Monate, Nebenbestimmungen und Erlöschen nach drei Jahren.',
    'Die Vorgaben der Feuerwehr Hamburg für Schließungen am Feuerwehraufzug: einheitliche Schließung, Schlüssel im FSD-B neben dem Schalter, Abziehen in beiden Stellungen, Drehbegrenzung.',
    'Welche Türen zwischen Flur und Gästezimmer in Hamburger Hotels Rauchschutzabschlüsse sein müssen, wann dicht- und selbstschließende Türen genügen und was für Häuser aus der Zeit vor der Verordnung gilt.',
    'Die Bestände von SAGA und Studierendenwerk mit ihrer Folge für die Ausgabe und Verwaltung von Schlüsseln.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'speicherstadt-luken',
      titel: 'Speicherstadt: Türen, Tore und Luken im Welterbe',
      lead: 'Die Speicherstadt ist Denkmal und Welterbe. Für ihre Türen und Tore gilt zusätzlich eine eigene Gestaltungsverordnung.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Seit 1991 steht die Gesamtanlage der Speicherstadt unter Denkmalschutz. Am 5. Juli 2015 hat das Welterbekomitee der UNESCO „Speicherstadt und Kontorhausviertel mit Chilehaus“ in die Welterbeliste aufgenommen.',
              belege: ['hh-speicherstadt'],
            },
            {
              text: 'Jeder Lagerboden erhielt zur Wasser- und zur Landseite hölzerne Schiebe- oder Klapptüren, die Luken. Durch sie zogen Winden an den Außenseiten der Blöcke die Waren auf die Böden. Wichtige Instandsetzungen und alle baulichen Eingriffe sind nach dem Managementplan mit dem Denkmalschutzamt abzustimmen und brauchen seine Genehmigung.',
              belege: ['hh-managementplan'],
            },
          ],
        },
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 2 Abs. 4 Gestaltungsverordnung Speicherstadt',
              geltung: 'Fenster, Türen und Tore',
              text: 'Wandöffnungen wie Fenster, Türen und Tore müssen deutlich hinter der äußeren Fassadenvorderkante liegen. Fenster- und Türelemente eines Gebäudes oder eines Baublocks müssen denselben Farbton haben.',
              belege: ['hh-gestaltung-vo'],
            },
            {
              fundstelle: '§ 2 Abs. 4 Gestaltungsverordnung Speicherstadt',
              geltung: 'Verglasung zum Schließen der Luken',
              text: 'Eine zusätzliche Verglasung, die eine Luke schließt, ist zulässig, wenn sie mindestens 1,50 m hinter der äußeren Fassadenvorderkante sitzt. Ihre Fenster- und Türelemente folgen der Farbe der Lukentüren.',
              belege: ['hh-gestaltung-vo'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Verordnung vom 5. August 2008. Maßgeblich ist ihr Wortlaut.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Eine neue Eingangstür in der Speicherstadt muss also zurückgesetzt in der Wandöffnung sitzen und den Farbton der übrigen Türen des Blocks tragen. Ob schon der Tausch von Zylinder oder Beschlag an einer Denkmaltür genehmigt werden muss, sagt die Verordnung nicht. Wer eine Luke verschließbar machen will, klärt Lage und Farbe der Verglasung und die Schließung vorher mit dem Denkmalschutzamt.',
        },
      ],
    },
    {
      id: 'denkmal-hamburg-fristen',
      titel: 'Genehmigung am Hamburger Denkmal: der Ablauf mit Fristen',
      lead: 'In Hamburg gilt ein vollständiger Antrag als genehmigt, wenn die Behörde ihn nicht binnen zwei Monaten bescheidet. Sie kann die Frist um drei Monate verlängern. Die Schritte im Einzelnen.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Antrag bis zur Ausführung nach §§ 9 und 11 Denkmalschutzgesetz',
          schritte: [
            {
              titel: 'Vor jeder Veränderung genehmigen lassen',
              text: 'Denkmäler dürfen ohne Genehmigung der zuständigen Behörde nicht beseitigt, wiederhergestellt, erheblich ausgebessert oder sonst verändert werden (§ 9 Abs. 1).',
              belege: ['hh-dschg-9'],
            },
            {
              titel: 'Unterlagen vollständig einreichen',
              text: 'Zum Antrag gehören alle Unterlagen, die die Behörde zur Beurteilung braucht, etwa Pläne, Dokumentationen und Fotografien. Sie kann im Einzelfall weitere anfordern (§ 11 Abs. 2).',
              belege: ['hh-dschg-11'],
            },
            {
              titel: 'Zwei Monate Frist',
              text: 'Wird der Antrag nicht binnen zwei Monaten nach Eingang und vollständigen Unterlagen beschieden, gilt die Genehmigung als erteilt. Teilt die Behörde mit, dass sie noch nicht abschließend prüfen konnte, verlängert sich die Frist um drei Monate (§ 11 Abs. 1). Trifft der Senat die Entscheidung selbst, ist die Frist so lange gehemmt (§ 9 Abs. 2).',
              belege: ['hh-dschg-11', 'hh-dschg-9'],
            },
            {
              titel: 'Versagung und Nebenbestimmungen',
              text: 'Versagen darf die Behörde nur, wenn überwiegende Gründe des Denkmalschutzes entgegenstehen. Sie kann die Genehmigung mit Nebenbestimmungen erteilen, soweit das zum Schutz des Denkmals oder zur Dokumentation nötig ist (§ 9 Abs. 2 und 3).',
              belege: ['hh-dschg-9'],
            },
            {
              titel: 'Bestellen, wenn der Bescheid da ist',
              text: 'Bestellen Sie Zylinder und Beschläge erst, wenn der Bescheid vorliegt oder die Frist abgelaufen ist. So können Sie Nebenbestimmungen noch in die Bestellung aufnehmen.',
            },
            {
              titel: 'Innerhalb von drei Jahren beginnen',
              text: 'Die Genehmigung erlischt, wenn die Ausführung nicht binnen drei Jahren beginnt oder länger als ein Jahr ruht. Auf Antrag lässt sich jede dieser Fristen um bis zu ein Jahr verlängern (§ 11 Abs. 3).',
              belege: ['hh-dschg-11'],
            },
          ],
        },
      ],
    },
    {
      id: 'feuerwehraufzug-hamburg',
      titel: 'Der Schlüssel zum Feuerwehraufzug in Hamburger Hochhäusern',
      lead: 'Wo ein Feuerwehraufzug fährt, verlangt die Feuerwehr Hamburg eine einheitliche Schließung und einen festen Ort für den Schlüssel.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Merkblatt 11, Abschnitt 4.1',
              geltung: 'Feuerwehrschalter, Notausstiegsklappe, Leiterdepot',
              text: 'Die Feuerwehrschalter in der Zugangsebene und im Fahrkorb, die Notausstiegsklappe und ein etwaiges Leiterdepot oder eine Deckenverkleidung werden alle mit einer einheitlichen Schließung bedient.',
              belege: ['hh-fw-merkblatt-11'],
            },
            {
              fundstelle: 'Merkblatt 11, Abschnitt 4.1',
              geltung: 'Aufbewahrung des Schlüssels',
              text: 'Der Schlüssel liegt in einem Feuerwehrschlüsseldepot 1, dem FSD-B nach VdS 2105, unmittelbar neben dem Feuerwehrschalter. In einem Feuerwehrschlüsseldepot 3, dem FSD-A, darf er nicht liegen.',
              belege: ['hh-fw-merkblatt-11'],
            },
            {
              fundstelle: 'Merkblatt 11, Abschnitt 4.1',
              geltung: 'Schalter in der Zugangsebene',
              text: 'Die Stellungen der Feuerwehrschalter sind mit „1“ und „0“ gekennzeichnet. Der Schlüssel für die Zugangsebene muss sich in beiden Stellungen abziehen lassen.',
              belege: ['hh-fw-merkblatt-11'],
            },
            {
              fundstelle: 'Merkblatt 11, Abschnitt 4.1',
              geltung: 'Schließungen, die sich überdrehen lassen',
              text: 'Alle Schließ- und Öffnungspunkte brauchen dann einen Anschlag. Er verhindert, dass eine volle Drehung wieder verschließt, oder macht den Zustand eindeutig erkennbar.',
              belege: ['hh-fw-merkblatt-11'],
            },
            {
              fundstelle: 'Merkblatt 11, Abschnitt 4.1',
              geltung: 'Dreikant statt Zylinder',
              text: 'Statt Schließzylindern dürfen alle Schließpunkte einen Entriegelungsdreikant nach EN 81-20 haben. Braucht man dafür einen Schlüssel von mehr als 0,20 m Länge, gilt er als Spezialwerkzeug, das der Feuerwehr an der Anlage zur Verfügung stehen muss.',
              belege: ['hh-fw-merkblatt-11'],
            },
          ],
          hinweis: 'In eigenen Worten nach dem Merkblatt 11 der Feuerwehr Hamburg. Maßgeblich ist das Merkblatt in der jeweils geltenden Fassung.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wo das Feuerwehr-Schlüsseldepot liegt, gehört nach dem Merkblatt 05 der Feuerwehr Hamburg in den Feuerwehrplan, zusammen mit Freischaltelement und Blitzleuchte.',
              belege: ['hh-fw-merkblatt-05'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Im Schließplan eines Hochhauses stehen Feuerwehrschalter, Notklappe und Leiterdepot deshalb als eigene Gruppe mit einheitlicher Schließung, und das FSD-B neben dem Schalter als eigener Ort. Tauschen Sie an diesen Punkten keinen Zylinder, ohne vorher mit Aufzugsbetreiber und Feuerwehr zu klären, welche Schließung dort gilt.',
        },
      ],
    },
    {
      id: 'hotelzimmertueren-hamburg',
      titel: 'Zimmertüren in Hamburger Hotels: was die BeVO verlangt',
      lead: 'Für Hotels und Pensionen mit mehr als zwölf Gastbetten gilt in Hamburg die Beherbergungsstättenverordnung. Sie regelt auch die Türen zwischen Flur und Gästezimmer, für Häuser aus der Zeit vor der Verordnung aber nur zum Teil.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 1 BeVO',
              geltung: 'Anwendungsbereich',
              text: 'Die Verordnung gilt für Beherbergungsstätten mit mehr als 12 Gastbetten.',
              belege: ['hh-bevo'],
            },
            {
              fundstelle: '§ 7 Abs. 2 Satz 1 Nr. 2 BeVO',
              geltung: 'Türen vom notwendigen Flur ins Gästezimmer',
              text: 'In Öffnungen von notwendigen Fluren zu Beherbergungsräumen müssen Rauchschutzabschlüsse sein, also Türen, die Rauch zurückhalten und von selbst schließen.',
              belege: ['hh-bevo'],
            },
            {
              fundstelle: '§ 7 Abs. 2 Satz 2 BeVO',
              geltung: 'Mit Brandmeldern in allen Gästezimmern',
              text: 'Statt Rauchschutzabschlüssen genügen dicht- und selbstschließende Abschlüsse, wenn die Brandmeldeanlage nach § 9 Abs. 3 zusätzlich automatische Brandmelder in allen Beherbergungsräumen hat.',
              belege: ['hh-bevo'],
            },
            {
              fundstelle: '§ 12 Abs. 1 BeVO',
              geltung: 'Türen im Zuge von Rettungswegen',
              text: 'Sie dürfen nicht versperrt werden und müssen sich von innen leicht öffnen lassen.',
              belege: ['hh-bevo'],
            },
            {
              fundstelle: '§ 14 BeVO',
              geltung: 'Bestehende Häuser',
              text: 'Für Beherbergungsstätten, die beim Inkrafttreten der Verordnung schon bestanden, gilt nur § 12: Rettungswege freihalten, Brandschutzordnung, verantwortliche Personen.',
              belege: ['hh-bevo'],
            },
          ],
          hinweis: 'In eigenen Worten nach der nichtamtlichen Lesefassung. Maßgeblich ist die im Hamburgischen Gesetz- und Verordnungsblatt verkündete Fassung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Gilt § 7 für Ihr Haus, sitzt ein neues Zimmerschloss in einer Tür, an die die Verordnung Anforderungen stellt. Fragen Sie vor dem Tausch beim Hersteller der Tür oder bei Ihrer Fachplanung für Brandschutz nach, welche Schlösser und Beschläge für diese Tür zulässig sind. Ein Zimmerschloss, das die Tür nicht mehr selbst ins Schloss fallen lässt, passt nicht in eine selbstschließende Tür.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Für Häuser, die Gästezimmer mit Karte oder Transponder statt mit Schlüssel öffnen wollen. Montage und Termine vor Ort, die die Seite beschreibt, bieten wir in Hamburg nicht an.',
        },
      ],
    },
    {
      id: 'saga-und-wohnplaetze',
      titel: 'SAGA und Studierendenwerk: große Bestände in Hamburg',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'saga-wohnungen',
              zahl: '139.357',
              einheit: 'Wohnungen im eigenen Bestand der SAGA am 31.12.2024',
              text: 'Mit den von der Stadt angemieteten Objekten bewirtschaftete die SAGA Unternehmensgruppe zum Jahresende 2024 insgesamt 140.027 Wohnungen. 30.883 Wohnungen des eigenen Bestands waren öffentlich gefördert.',
              belege: ['hh-saga-gb-2024'],
              folge: 'Bei vielen Mieterwechseln zählt, dass Schlüssel nur gegen Nachweis nachbestellt werden. Zylinder mit Sicherungskarte und ein gepflegter Schließplan zeigen, wer welchen Schlüssel hat.',
            },
            {
              art: 'wohnplaetze',
              zahl: 'rund 4.770',
              einheit: 'Wohnplätze des Studierendenwerks Hamburg im September 2026',
              text: 'Darin ist die im September 2026 eröffnete Anlage in der HafenCity mit 260 Wohnungen und 374 Wohnplätzen enthalten. Nach dem Masterplan Wohnen sollen von 2020 bis 2030 rund 2.000 weitere Plätze entstehen.',
              belege: ['hh-pm-wohnheim'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestellen-hamburg',
      titel: 'Wie Sie aus Hamburg bestellen',
      lead: 'Sie bestellen im Shop oder schicken eine vollständige Anfrage. Für Schlüssel nennen wir vorab den Nachweis, den wir brauchen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-nach-hamburg',
      titel: 'Von {werkstatt} nach Hamburg: Versand und Werkstatt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'hh-speicherstadt',
      titel: 'Speicherstadt',
      herausgeber: 'Freie und Hansestadt Hamburg, Behörde für Stadtentwicklung und Wohnen',
      url: 'https://www.hamburg.de/politik-und-verwaltung/behoerden/behoerde-fuer-stadtentwicklung-und-wohnen/themen/stadtentwicklung/denkmalschutz-und-stadtgestalt/speicherstadt-189046',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'hh-managementplan',
      titel: 'Managementplan Speicherstadt und Kontorhausviertel mit Chilehaus',
      herausgeber: 'Freie und Hansestadt Hamburg, Kulturbehörde, Denkmalschutzamt',
      url: 'https://dokumente.hamburg.de/resource/blob/105668/b67a9caf2552ee258da3ba27ec126e68/d-denkmalschutz-welterbe-managementplan-speicherstadt-kontorhausviertel-data.pdf',
      stand: 'ohne Datum, verfasst vor der Aufnahme in die Welterbeliste 2015',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'hh-gestaltung-vo',
      titel: 'Verordnung zur Gestaltung der Speicherstadt',
      herausgeber: 'Freie und Hansestadt Hamburg',
      url: 'https://dokumente.hamburg.de/resource/blob/189042/47a6300da4d81a51c5eb3ee544938cb3/download-gestalt-vo-data.pdf',
      stand: 'vom 5. August 2008',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Hamburg',
    },
    {
      id: 'hh-dschg-9',
      titel: '§ 9 Denkmalschutzgesetz Hamburg, Genehmigungsvorbehalt für Veränderungen von Denkmälern (nichtamtliche Wiedergabe)',
      herausgeber: 'Freie und Hansestadt Hamburg, Wiedergabe über gesetze.co',
      url: 'https://gesetze.co/HH/DSchG/9',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Hamburg',
    },
    {
      id: 'hh-dschg-11',
      titel: '§ 11 Denkmalschutzgesetz Hamburg, Entscheidung über einen Genehmigungsantrag (nichtamtliche Wiedergabe)',
      herausgeber: 'Freie und Hansestadt Hamburg, Wiedergabe über gesetze.co',
      url: 'https://gesetze.co/HH/DSchG/11',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Hamburg',
    },
    {
      id: 'hh-fw-merkblatt-11',
      titel: 'Merkblatt 11: Feuerwehraufzüge',
      herausgeber: 'Feuerwehr Hamburg',
      url: 'https://www.feuerwehr.hamburg/resource/blob/815584/4e997331563f5a0f5aa561807496c294/d-merkblatt-11-data.pdf',
      stand: 'Stand 10/2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'hh-fw-merkblatt-05',
      titel: 'Merkblatt 05: Feuerwehrpläne für bauliche Anlagen',
      herausgeber: 'Feuerwehr Hamburg',
      url: 'https://www.feuerwehr.hamburg/resource/blob/815572/0eeea349bb5bd18cb93df3b00c442256/d-merkblatt-05-data.pdf',
      stand: 'Version 2.1a, Stand 04/2018',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'hh-bevo',
      titel: 'Beherbergungsstättenverordnung (BeVO), nichtamtliche Lesefassung',
      herausgeber: 'Freie und Hansestadt Hamburg',
      url: 'https://www.hamburg.de/resource/blob/1120160/3900cb9682af0c19831a2a364a636c2d/beherbergungsstaettenverordnung-bevo-nicht-amtliche-lesefassung-data.pdf',
      stand: 'Verordnung vom 5. August 2003, zuletzt geändert am 3. Juni 2025, Lesefassung Stand 18.11.2025',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Hamburg',
    },
    {
      id: 'hh-saga-gb-2024',
      titel: 'SAGA Unternehmensgruppe, Geschäftsbericht 2024',
      herausgeber: 'SAGA Unternehmensgruppe',
      url: 'https://dokumente.hamburg.de/resource/blob/1110370/179667b9c02935c009f567e3f0da1a62/saga-geschaeftsbericht-2024-data.pdf',
      stand: 'Stichtag 31.12.2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'hh-pm-wohnheim',
      titel: '374 neue Wohnplätze in der HafenCity: Neue Studierendenwohnanlage feierlich eröffnet',
      herausgeber: 'Freie und Hansestadt Hamburg, Behörde für Wissenschaft, Forschung und Gleichstellung',
      url: 'https://www.hamburg.de/politik-und-verwaltung/behoerden/bwfg/aktuelles/pressemeldungen/374-neue-wohnplaetze-in-der-hafen-city-neue-studierendenwohnanlage-feierlich-eroeffnet-1216352',
      stand: 'Pressemitteilung vom 07.09.2026',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
