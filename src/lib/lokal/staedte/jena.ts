/*
 * Hub Jena (Welle 15 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-jena.md. `{werkstatt}`
 * setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Jena: Die Feuerwehr hat keine Anschlussbedingungen für Brandmeldeanlagen veröffentlicht, aber ein
 * Merkblatt mit eigener Schließung für Tore, Schranken und Sperrpfosten. Die Seite beginnt deshalb an der Zufahrt:
 * Feuerwehrschließung, Schlüsselrohr, Sperren. Es folgen die Ensembles mit Erlaubnispflicht für Türen und Tore und
 * der Bestand der größten Wohnungsgesellschaft. Kennung der Schließung und Name des Fertigungsbetriebs fehlen
 * bewusst (R12).
 */

import type { StadtHub } from '../typen';

export const JENA: StadtHub = {
  slug: 'jena',
  gemeindeschluessel: '16053000',
  stand: '2026-12-13',
  titel: 'Schlüsselrohr ohne Generalschlüssel, Feuerwehrschließung nur über die Feuerwehr, Erlaubnis für Türen im Ensemble: Regeln in Jena',
  kurzantwort:
    'In Jena darf im Schlüsselrohr neben einem Feuerwehrzugang nur ein Schlüssel der Hausanlage liegen, kein Generalschlüssel. Aus {werkstatt} kommen Zylinder und ganze Anlagen per Paket nach Jena, Nachschlüssel einer Schließanlage nur gegen ihre Sicherungskarte.',
  informationsgewinn: [
    'Dass die Feuerwehr Jena eine eigene objektbezogene Schließung für Tore, Schranken und Sperrpfosten eingeführt hat.',
    'Dass Schlüssel dieser Schließung nur gegen eine Freigabebescheinigung nachbestellt werden.',
    'Dass im Schlüsselrohr neben dem Zugang kein Generalschlüssel liegen darf.',
    'Dass die Feuerwehr den schraubbaren Verschluss nach DIN 14925 für leicht zu öffnen hält.',
    'Dass in den Ensembles Villenviertel, Damenviertel und Erfurter Straße Türen, Zäune und Tore erlaubnispflichtig sind.',
    'Dass bei Ensembles nur die Stadt, nicht jeder Eigentümer, vom Schutz benachrichtigt wird.',
    'Wie viele Wohnungen, Garagen und Stellplätze jenawohnen hält und wie viele Mietverträge 2025 endeten.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'feuerwehrschliessung-jena',
      titel: 'Tor, Schranke, Sperrpfosten: wo die Jenaer Feuerwehrschließung sitzt und wer sie bekommt',
      lead: 'Die Feuerwehr Jena beschreibt ihre eigene Schließung im Merkblatt zu den Flächen für die Feuerwehr mit Stand Mai 2023. Herausgeber ist der Fachdienst Feuerwehr der Stadt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Schließung lässt sich in Zugänge, Tore, Schranken und Sperrpfosten von Feuerwehrzufahrten einbauen, als Profilzylinder oder Profilhalbzylinder. In Sperrpfosten sind auch Rundzylinder vorgesehen.',
              belege: ['je-fw'],
            },
            {
              text: 'Öffnen können sie Feuerwehr, Polizei und Rettungsdienst, aber auch der Eigentümer und andere ermächtigte Nutzer. Ein erworbener Schlüssel dieser Schließung sperrt nur im eigenen Objekt, nicht in fremden Anlagen.',
              belege: ['je-fw'],
            },
            {
              text: 'Wer eine Feuerwehrschließung vorhalten muss, beantragt sie bei der Feuerwehr. Weitere Schlüssel gibt es nur gegen eine Freigabebescheinigung.',
              belege: ['je-fw'],
            },
            {
              text: 'Anfertigen darf die Schließung nach dem Merkblatt wegen ihrer Einheitlichkeit nur ein einziger Betrieb in Jena.',
              belege: ['je-fw'],
            },
            {
              text: 'Bei Missbrauch oder Verlust eines Schlüssels schließt die Feuerwehr jede Haftung aus. Ändert sich das Schließsystem, trägt der Betreiber die Kosten für den nötigen Austausch.',
              belege: ['je-fw'],
            },
            {
              text: 'Eine Abbildung zeigt ein Zugangstor mit zwei Schließungen, das sich über die Gebäudeschließung oder über die Feuerwehrschließung öffnen lässt.',
              belege: ['je-fw'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Der Zylinder der Feuerwehrschließung kommt in Jena nie von uns. An einem solchen Tor liefern wir den Zylinder Ihrer eigenen Anlage, mit dem Bewohner und Beschäftigte es im Alltag öffnen.',
        },
      ],
    },
    {
      id: 'schluesselrohr-jena',
      titel: 'Schlüsselrohr neben dem Zugang: hinein gehört ein Schlüssel der Hausanlage, nie der Generalschlüssel',
      lead: 'Statt den Zylinder direkt in Tor oder Tür zu setzen, lässt die Feuerwehr Jena auch ein Schlüsselrohr mit Aufnahmeschale neben dem Zugang zu. Das Rohr trägt dann ein Schloss der Feuerwehrschließung.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Im Rohr hinterlegt der Nutzer einen Schlüssel der hauseigenen Anlage für den Zugang daneben. Einen Generalschlüssel darf er dort nach dem Merkblatt nicht hinterlegen.',
              belege: ['je-fw'],
            },
            {
              text: 'Das Merkblatt bildet ein Schlüsselrohr an einem Zugangstor und eines in einer Hauswand ab.',
              belege: ['je-fw'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Der Schließplan, also die Übersicht, welcher Schlüssel welche Tür öffnet, braucht dann einen Schlüssel, der genau diesen Zugang öffnet und keine Wohnung, keinen Keller und kein Büro. Legen Sie ihn als eigene Schließberechtigung an, bevor Sie Zylinder bestellen.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Nennen Sie uns beim Bestellen den Zugang, für den der Schlüssel im Rohr gedacht ist. Dann bleibt der Verlust des Schlüssels aus dem Rohr ein kleiner Schaden und betrifft nicht das ganze Haus.',
        },
      ],
    },
    {
      id: 'sperren-jena',
      titel: 'Dreikant, umklappbare Pfosten, freie Durchgänge: was die Feuerwehr Jena an Sperren und Zugängen verlangt',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Merkblatt Anforderungen an die Flächen für die Feuerwehr in der Stadt Jena, Stand Mai 2023.',
          regeln: [
            {
              fundstelle: 'Abschnitt 3.3 und 10',
              geltung: 'Sperrvorrichtungen',
              text: 'Sperrbalken, Ketten und Sperrpfosten sind in Zu- und Durchfahrten nur zulässig, wenn die Feuerwehr sie öffnen kann.',
              belege: ['je-fw'],
            },
            {
              fundstelle: 'Abschnitt 10',
              geltung: 'Schlüssel der Einsatzleitung',
              text: 'Wer zuerst als Einsatzleiter oder Gruppenführer ankommt, trägt je einen Schlüssel für den Dreikant und für die Feuerwehrschließung. Jede andere Verschlussart verlängert die Zeit bis zum Eintreffen deutlich.',
              belege: ['je-fw'],
            },
            {
              fundstelle: 'Abschnitt 10.1',
              geltung: 'Dreikant',
              text: 'Der Dreikantverschluss ist nach DIN 3223 ausgeführt, wie ihn das Merkblatt an einem Sperrpfosten zeigt.',
              belege: ['je-fw'],
            },
            {
              fundstelle: 'Abschnitt 10.2',
              geltung: 'Schraubverschluss',
              text: 'Den oft verwendeten schraubbaren Verschluss nach DIN 14925 können Unbefugte nach dem Merkblatt relativ leicht öffnen. Die Feuerwehrschließung biete dagegen den Standard üblicher Profilzylinder.',
              belege: ['je-fw'],
            },
            {
              fundstelle: 'Abschnitt 10',
              geltung: 'Umklappbare Pfosten',
              text: 'Umgeklappt dürfen Sperrpfosten nicht höher als 8 cm sein, so wie Stufen und Schwellen in einer Zufahrt.',
              belege: ['je-fw'],
            },
            {
              fundstelle: 'Abschnitt 2.1',
              geltung: 'Zugänge und Durchgänge',
              text: 'Jeder Zugang der Feuerwehr führt gerade und misst in der Breite nicht unter 1,25 m. Eine Tür darin darf ihn auf 1 m lichte Breite und 2 m lichte Höhe einengen.',
              belege: ['je-fw'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Einen Schraubverschluss können Unbefugte nach dem Merkblatt relativ leicht öffnen. Die Feuerwehrschließung bietet mehr Schutz, kommt aber nur über den Antrag bei der Feuerwehr.',
        },
      ],
    },
    {
      id: 'ensemble-jena',
      titel: 'Villenviertel, Damenviertel, Erfurter Straße: in Jenas Ensembles brauchen neue Türen, Zäune und Tore eine Erlaubnis',
      lead: 'Untere Denkmalschutzbehörde ist der Fachdienst Bauordnung und Denkmalschutz der Stadt. Seine Antworten auf häufige Fragen tragen den Stand Juli 2020.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer ein Kulturdenkmal oder einen Bestandteil eines Ensembles umgestalten, instand setzen oder im Äußeren verändern will, braucht vorher eine denkmalschutzrechtliche Erlaubnis.',
              belege: ['je-denkmal'],
            },
            {
              text: 'Als Ensembles nennt die Stadt das Villenviertel, das Damenviertel und die Erfurter Straße. Dort erfasst die Erlaubnispflicht vor allem die Fassade mit Fenstern und Türen sowie Mauern, Zäune und Tore.',
              belege: ['je-denkmal'],
            },
            {
              text: 'Auch der Bau einer Garage oder eines Carports braucht im Ensemble die Erlaubnis.',
              belege: ['je-denkmal'],
            },
            {
              text: 'Der Schutz entsteht ohne Bescheid. Bei Ensembles benachrichtigt das Landesamt nur die Stadt, die einzelnen Eigentümer erhalten keine eigene Mitteilung.',
              belege: ['je-denkmal'],
            },
            {
              text: 'Beantragen lässt sich die Erlaubnis formlos, auch per E-Mail, oder mit Formular. Verfahren und Beratung kosten nichts, und die Behörde empfiehlt ein Gespräch vor dem Antrag.',
              belege: ['je-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Im Villenviertel kann also schon ein neues Gartentor mit Schloss erlaubnispflichtig sein, auch wenn Sie nie einen Brief bekommen haben. Klären Sie das im kostenlosen Gespräch, bevor Sie bestellen.',
        },
      ],
    },
    {
      id: 'bestand-jena',
      titel: 'Knapp vierzehntausend Wohnungen und gut neunhundert Garagen: der Jenaer Bestand von jenawohnen',
      lead: 'Die jenawohnen GmbH gehört zu 94 Prozent einer Tochter der Stadtwerke Jena und zu 6 Prozent der Stadt selbst. Ihr Lagebericht 2025 nennt den Bestand zum 31.12.2025.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '13.961',
              einheit: 'eigene Wohnungen der Gesellschaft im Stadtgebiet, Stichtag 31.12.2025',
              text: 'Das sind 23 Prozent der 60.532 Wohnungen der Stadt. Rund 6.700 liegen in Lobeda und rund 3.500 in Winzerla.',
              belege: ['je-jw'],
            },
            {
              art: 'garagen',
              zahl: '941',
              einheit: 'vermietete Garagen, dazu 2.807 Stellplätze',
              text: 'Außerdem vermietet die Gesellschaft 245 Gewerbeeinheiten. Garagen und Stellplätze nennt der Bericht eine untergeordnete Tätigkeit neben den Wohnungen.',
              belege: ['je-jw'],
              folge: 'Steckt im Garagentor ein Zylinder der Hausanlage, bekommen Sie den passenden Schlüssel bei uns nur mit der Sicherungskarte dieser Anlage.',
            },
            {
              art: 'vertragsenden',
              zahl: '1.234',
              einheit: 'gekündigte oder beendete Wohnraummietverträge 2025, nach 1.271 im Vorjahr',
              text: 'Die Fluktuationsquote sank damit von 8,8 auf 8,6 Prozent.',
              belege: ['je-jw'],
            },
            {
              art: 'sanierung',
              zahl: 'rund 290',
              einheit: 'Wohnungen am Salvador-Allende-Platz in Lobeda, saniert von 2023 bis 2029',
              text: 'Fertig wird das Objekt Hauseingang für Hauseingang und wird dann vermietet. Insgesamt fördert der Freistaat bis 2029 rund 760 Wohnungen der Gesellschaft, darunter 143 schon 2021 und 2022 fertiggestellte.',
              belege: ['je-jw'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Wird ein Haus Eingang für Eingang saniert, sollte jeder Eingang gleich seinen Platz im Schließplan bekommen. Später eingeschobene Gruppen machen eine Anlage schnell unübersichtlich.',
        },
      ],
    },
    {
      id: 'stellen-jena',
      titel: 'Wer in Jena Feuerwehrschließung und Erlaubnis bearbeitet',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen in Jena',
          eintraege: [
            {
              thema: 'Feuerwehrschließung, Freigabe und Schlüsselrohr',
              stelle: 'Fachdienst Feuerwehr, Team Vorbeugende Gefahrenabwehr',
              hinweis: 'Nimmt den Antrag an und berät im Einzelfall zum Schließsystem.',
              belege: ['je-fw'],
            },
            {
              thema: 'Erlaubnis für Tür, Tor oder Zaun am Denkmal',
              stelle: 'Fachdienst Bauordnung und Denkmalschutz, Team Denkmalschutz',
              hinweis: 'Antrag formlos oder mit Formular, Beratung und Verfahren kostenlos.',
              belege: ['je-denkmal'],
            },
            {
              thema: 'Denkmalliste',
              stelle: 'Thüringisches Landesamt für Denkmalpflege und Archäologie',
              hinweis: 'Führt die Liste; einsehen lässt sie sich bei der Unteren Denkmalschutzbehörde.',
              belege: ['je-denkmal'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-jena',
      titel: 'Bestellen für Jena: Zylinder und Schlüssel der eigenen Anlage für Haus, Tor und Garage',
      lead: 'Für jeden weiteren Zylinder und Schlüssel einer bestehenden Schließanlage brauchen wir ihre Sicherungskarte, auch für den Schlüssel, der ins Schlüsselrohr kommt. Die Feuerwehrschließung läuft allein über Antrag und Freigabe der Feuerwehr.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-jena',
      titel: 'Ins Saaletal per Paket: Zylinder und Schlüssel für Jena',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'je-fw',
      titel: 'Merkblatt Anforderungen an die „Flächen für die Feuerwehr“ in der Stadt Jena',
      herausgeber: 'Stadt Jena, Fachbereich Ordnung und Sicherheit, Fachdienst Feuerwehr',
      url: 'https://feuerwehr.jena.de/fm/2150/merkblatt_fl%C3%A4chen_feuerwehr.pdf',
      stand: 'Stand Mai 2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Jena',
    },
    {
      id: 'je-denkmal',
      titel: 'Antworten auf häufig gestellte Fragen (FAQ) zum Thema Denkmalschutz',
      herausgeber: 'Stadtverwaltung Jena, Fachdienst Bauordnung und Denkmalschutz',
      url: 'https://service.jena.de/system/files/2020-07/FAQ_Denkmalschutz.pdf',
      stand: 'Stand Juli 2020',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Jena',
    },
    {
      id: 'je-jw',
      titel: 'Bericht über die Prüfung des Jahresabschlusses zum 31.12.2025 der jenawohnen GmbH, Lagebericht 2025',
      herausgeber: 'jenawohnen GmbH, veröffentlicht im Lobbyregister des Deutschen Bundestages',
      url: 'https://www.lobbyregister.bundestag.de/media/0b/9d/802997/jenawohnen-PwC-Bericht_Testat_2025.pdf',
      stand: 'Stichtag 31.12.2025, Lagebericht in Anlage I',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Jena, Blankenhain und Hermsdorf',
    },
  ],
};
