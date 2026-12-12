/*
 * Hub Bonn (Welle 1 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-bonn.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Bonn: Die Bundesstadt hat viele Gebäude, die dem Bund oder dem Land gehören oder von ihnen genutzt
 * werden. Für deren Baudenkmäler entscheidet in Nordrhein-Westfalen die Bezirksregierung, seit September 2026 mit
 * Sonderregeln für einzelne Liegenschaften. Deshalb stehen Bundesstadt und Denkmalbehörden vorn, mit Schritten vor
 * dem Schlosstausch. Die Anschlussbedingungen der Feuerwehr Bonn konnten wir nicht abrufen (Sicherheitsprüfung der
 * Stadtseite); sie fehlen deshalb, statt aus Suchausschnitten zitiert zu werden.
 */

import type { StadtHub } from '../typen';

export const BONN: StadtHub = {
  slug: 'bonn',
  gemeindeschluessel: '05314000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Bonn: wer bei Baudenkmälern entscheidet, Versand aus {werkstatt}',
  kurzantwort:
    'Viele Bonner Baudenkmäler gehören dem Bund, dem Land oder der Universität oder werden von ihnen genutzt, und dann entscheidet über Änderungen die Bezirksregierung Köln statt der Stadt. Schließanlagen, Zylinder und Schlüssel für Bonn liefern wir aus unserer Werkstatt in {werkstatt} per Versand.',
  informationsgewinn: [
    'Welche Denkmalbehörde in Bonn über Änderungen an Türen und Schlössern entscheidet, je nach Eigentum und Nutzung, nach dem Denkmalschutzgesetz NRW in der Fassung vom 1. September 2026 mit dem neuen § 38a.',
    'Warum in Bonn so viele Häuser Bund, Land oder Universität gehören oder von ihnen genutzt werden: Bundesministerien nach dem Berlin/Bonn-Gesetz, der UN Campus und 67 denkmalgeschützte Gebäude der Universität.',
    'Schritte vor dem Schlosstausch an einem Bonner Baudenkmal, getrennt nach Beleg und Empfehlung.',
  ],
  kopfzeichnung: 'umland',
  umland: {
    radiusKm: 25,
    mindestEinwohner: 40_000,
  },
  abschnitte: [
    {
      id: 'bundesstadt',
      titel: 'Bund, Land und Universität als Eigentümer und Nutzer in Bonn',
      lead: 'Wem ein Haus gehört und wer es nutzt, entscheidet in Nordrhein-Westfalen darüber, welche Behörde bei einem Baudenkmal zuständig ist. In Bonn betrifft das Häuser von Bund, Land und Universität.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Bundesministerien haben ihren Sitz in Berlin oder in der Bundesstadt Bonn. Insgesamt soll der größte Teil ihrer Arbeitsplätze in Bonn bleiben (§ 4 Abs. 1 und 4 Berlin/Bonn-Gesetz).',
              belege: ['bund-berlinbonng'],
            },
            {
              text: 'Für den UN Campus im ehemaligen Parlamentsviertel stellt der Bund nach Angabe des Auswärtigen Amts etwa 50.000 Quadratmeter bereit, unter anderem im Langen Eugen und im Haus Carstanjen.',
              belege: ['aa-vn-bonn'],
            },
            {
              text: 'Von den 349 Gebäuden der Universität Bonn stehen nach ihrer Angabe 67 unter Denkmalschutz. Ihr Hauptgebäude ist das frühere Residenzschloss der Kölner Kurfürsten.',
              belege: ['uni-bonn-zahlen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Ob die Stadt oder die Bezirksregierung über Änderungen an Türen entscheidet, hängt bei diesen Häusern von Eigentum und Nutzung ab. Klären Sie außerdem, wer im Haus Schlüssel nachbestellen darf.',
        },
      ],
    },
    {
      id: 'denkmalbehoerden',
      titel: 'Baudenkmal in Bonn: Stadt oder Bezirksregierung',
      lead: 'In Nordrhein-Westfalen hängt die zuständige Behörde davon ab, wem ein Denkmal gehört und wer es nutzt. Die Regeln stehen im Denkmalschutzgesetz in der Fassung, die seit dem 1. September 2026 gilt.',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Wer über Änderungen an einem Bonner Baudenkmal entscheidet',
          eintraege: [
            {
              thema: 'Private und städtische Denkmäler',
              stelle: 'Stadt Bonn als Untere Denkmalbehörde',
              hinweis: 'Untere Denkmalbehörden sind die Gemeinden (§ 21 Abs. 1 Nr. 3). Sie erteilen die Erlaubnis nach § 9.',
              belege: ['nrw-dschg'],
            },
            {
              thema: 'Denkmäler, die dem Bund, dem Land, einer Landeshochschule, einem Universitätsklinikum oder einem Studierendenwerk gehören oder von ihnen genutzt werden',
              stelle: 'Bezirksregierung Köln',
              hinweis: 'Hier entscheidet anstelle der Stadt die zuständige Bezirksregierung (§ 21 Abs. 4). Bonn gehört zum Regierungsbezirk Köln.',
              belege: ['nrw-dschg', 'itnrw-bonn'],
            },
            {
              thema: 'Hochschulen des Landes, Universitätskliniken, Studierendenwerke sowie Liegenschaften des Landes oder des Bundes für Verteidigung, Bundespolizei, Zivil- und Katastrophenschutz, Unfallhilfe und Abwehr außergewöhnlicher Ereignisse',
              stelle: 'Bezirksregierung Köln als Obere Denkmalbehörde',
              hinweis: 'Vorhaben an diesen Baudenkmälern werden ihr vor Baubeginn zur Kenntnis gebracht. Widerspricht sie nicht innerhalb eines Monats nach Zugang, entfällt eine Zustimmung im Sinne einer Erlaubnis (§ 38a Abs. 1 und 2). Für die Hochschulen aus der Zeile davor gilt also dieses Verfahren statt der Erlaubnis. Obere Denkmalbehörden für kreisfreie Städte sind die Bezirksregierungen (§ 21 Abs. 1 Nr. 2).',
              belege: ['nrw-dschg'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer ein Baudenkmal oder einen Teil davon beseitigen, verändern oder versetzen will, braucht nach § 9 Abs. 1 eine Erlaubnis. Ohne Genehmigung bleiben Instandsetzungen, die nur Teile ohne Bedeutung für den Denkmalwert betreffen. Für die Häuser in § 38a gilt stattdessen die Kenntnisgabe.',
              belege: ['nrw-dschg'],
            },
          ],
        },
        {
          art: 'schritte',
          titel: 'Bevor Sie an einem Bonner Baudenkmal Schlösser tauschen',
          schritte: [
            {
              titel: 'Eigentum und Nutzung klären',
              text: 'Gehört das Gebäude dem Bund, dem Land, einer Landeshochschule, einem Universitätsklinikum oder einem Studierendenwerk, oder nutzen sie es, ist in der Regel die Bezirksregierung Köln zuständig. Sonst ist es die Stadt Bonn.',
              belege: ['nrw-dschg'],
            },
            {
              titel: 'Die Änderung genau beschreiben',
              text: 'Halten Sie fest, ob nur Zylinder im vorhandenen Schloss getauscht werden oder auch Schlösser, Beschläge und Türblätter. Diese Liste braucht die Behörde für ihre Antwort.',
            },
            {
              titel: 'Erst fragen, dann bestellen',
              text: 'Fragen Sie bei der zuständigen Behörde nach, auch wenn nur Zylinder getauscht werden, und bestellen Sie erst danach. So passt der Schließplan zur Antwort der Behörde.',
            },
            {
              titel: 'Schlüssel mit Nachweis bestellen',
              text: 'Für eine Schließanlage mit Sicherungskarte bestellt später nur nach, wer die Karte vorlegt. Legen Sie fest, wer im Haus die Karte verwahrt.',
            },
          ],
        },
      ],
    },
    {
      id: 'bestellwege',
      titel: 'Bestellwege für Bonn',
      lead: 'Alle Wege laufen über Versand oder eine Anfrage. Welcher Berechtigungsnachweis für Schlüssel gilt, steht an jedem Weg.',
      teile: [{ art: 'wege' }],
    },
    {
      id: 'von-der-werkstatt',
      titel: 'Von {werkstatt} nach Bonn',
      lead: 'Zwei Abläufe als Beispiel. Die übrigen stehen auf der Seite des jeweiligen Wegs.',
      teile: [{ art: 'ablauf' }, { art: 'werkstatt' }],
    },
    {
      id: 'orte-rund-um-bonn',
      titel: 'Orte rund um Bonn',
      lead: 'Größere Orte im Umkreis, nach Kreis geordnet, mit Luftlinie nach Bonn und zur Werkstatt. Für sie gelten dieselben Bestellwege.',
      teile: [{ art: 'umlandtabelle' }],
    },
  ],
  belege: [
    {
      id: 'bund-berlinbonng',
      titel: 'Gesetz zur Umsetzung des Beschlusses des Deutschen Bundestages vom 20. Juni 1991 zur Vollendung der Einheit Deutschlands (Berlin/Bonn-Gesetz), § 4',
      herausgeber: 'Bundesministerium der Justiz, gesetze-im-internet.de',
      url: 'https://www.gesetze-im-internet.de/berlin_bonng/__4.html',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Deutschland',
    },
    {
      id: 'aa-vn-bonn',
      titel: 'Die Vereinten Nationen (VN) in Bonn',
      herausgeber: 'Auswärtiges Amt',
      url: 'https://www.auswaertiges-amt.de/de/aussenpolitik/internationale-organisationen/uno/03-uno-in-deutschland/vn-campus-bonn/205652',
      stand: '08.08.2022',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'nrw-dschg',
      titel: 'Nordrhein-westfälisches Denkmalschutzgesetz (Denkmalschutzgesetz, DSchG NRW) vom 13. April 2022',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-denkmalschutzgesetz-dschg-nrw',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'itnrw-bonn',
      titel: 'Kommunalprofil Bonn, krfr. Stadt',
      herausgeber: 'IT.NRW, Statistisches Landesamt',
      url: 'https://statistik.nrw/sites/default/files/municipalprofiles/l05314.pdf',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'uni-bonn-zahlen',
      titel: 'Zahlen und Fakten',
      herausgeber: 'Universität Bonn',
      url: 'https://www.uni-bonn.de/de/universitaet/ueber-die-uni/zahlen-und-fakten',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
