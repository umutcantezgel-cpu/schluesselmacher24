/*
 * Hub Neuss (Welle 11 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokolle in _werkstatt/lokal/protokolle/recherche-neuss.md und recherche-neuss-nachtrag.md.
 * `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Neuss: Die Feuerwehr hat einen eigenen Leitfaden für Sperren in Zufahrten und Zugängen, mit Tabelle
 * der zugelassenen Öffnungen und festen Maßen. Die Seite beginnt deshalb an der Zufahrt, dann folgt der Torschlüssel
 * im Depot vom Typ 1 als Ablauf, das Depot vom Typ 3 als Regelblock, der Sonderfall Poller und Schranke und der
 * Bestand des Bauvereins. Entgelte und die Bedienfeld-Schließung lässt die Seite weg, weil sie Leverkusen gleichen.
 * Hersteller und die Bezugsstelle der Feuerwehrschließung bleiben ungenannt.
 */

import type { StadtHub } from '../typen';

export const NEUSS: StadtHub = {
  slug: 'neuss',
  gemeindeschluessel: '05162024',
  stand: '2026-12-13',
  titel: 'Kette, Dreikant, Schwenkgittertor: Sperren in der Feuerwehrzufahrt und Schließtechnik für Neuss',
  kurzantwort:
    'In Neuss sind Sperren in Feuerwehrzufahrten erlaubt, wenn die Feuerwehr sie jederzeit öffnen kann: mit Dreikant, Beil, Bolzenschneider oder einem hinterlegten Schlüssel. Torschließung, Depotschlüssel und Gebäudeanlage entstehen in {werkstatt}, und weitere Schlüssel zu einer vorhandenen Anlage gibt es nur, wenn deren Sicherungskarte vorliegt.',
  informationsgewinn: [
    'Welche sieben Öffnungswege die Feuerwehr Neuss für Sperren in Zufahrt und Zugang zulässt, vom Hydrantenschlüssel bis zur Brandmeldeanlage.',
    'Die festen Maße: Dreikantöffnung mindestens 30 Millimeter, Kette und Vorhängeschloss höchstens 5 Millimeter, Depotwand mindestens 3 Millimeter.',
    'Dass in Durchfahrten nur ein Schwenkgittertor zugelassen ist und das Schild „Feuerwehrzugang“ direkt an Tür oder Tor gehört.',
    'Wie der Torschlüssel ins Depot vom Typ 1 kommt, während das Schloss direkt an die Feuerwehr geliefert wird.',
    'Dass der Besteller für den Zylinder mit Feuerwehrschließung an Poller oder Schranke keinen Schlüssel erhält.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'sperren-neuss',
      titel: 'Womit die Feuerwehr Neuss Sperren in Zufahrt und Zugang öffnet',
      lead: 'Was in einer Feuerwehrzufahrt sperren darf, regelt der Leitfaden 20.13 des Amts für Brandschutz und Rettungswesen mit Stand August 2023. Er listet die zugelassenen Verschlüsse in einer Tabelle und nennt feste Maße.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Zugelassene Öffnungen laut Tabelle 1 des Leitfadens',
          spalten: ['Öffnung mit', 'Grundlage', 'So kommt die Feuerwehr durch'],
          zeilen: [
            {
              zellen: ['Schlüssel A für Überflurhydranten', 'DIN 3223', 'mit dem Dreikanteinsatz am Schlüssel'],
              belege: ['ne-sperren'],
            },
            {
              zellen: ['Feuerwehrbeil', 'DIN 14924', 'mit Dreikanteinsatz oder Hebelschneide'],
              belege: ['ne-sperren'],
            },
            {
              zellen: ['Bolzenschneider', 'keine Norm genannt', 'gewaltsam, etwa durch Kette oder Vorhängeschloss'],
              belege: ['ne-sperren'],
            },
            {
              zellen: [
                'Schlüssel im Depot vom Typ 1',
                'VdS-Richtlinie 2105',
                'hinterlegter Schlüssel, der nur die Freiflächen des Grundstücks öffnet',
              ],
              belege: ['ne-sperren'],
            },
            {
              zellen: [
                'Schlüssel im Depot vom Typ 3',
                'DIN 14675, VdS-Richtlinie 2105, gegebenenfalls Anschlussbedingungen',
                'hinterlegter Gebäudeschlüssel für den Weg ins Haus',
              ],
              belege: ['ne-sperren'],
            },
            {
              zellen: [
                'Ansteuerung über die Brandmeldeanlage',
                'DIN 14675, DIN 14661, DIN 57 833 und VDE 0833, gegebenenfalls Anschlussbedingungen für Brandmeldeanlagen',
                'Tor oder Schranke öffnet bei Auslösung; vorher mit der Feuerwehr abstimmen',
              ],
              belege: ['ne-sperren'],
            },
            {
              zellen: ['Feuerwehrschließung', 'keine Norm genannt', 'Schlüssel nur bei der Feuerwehr; nur in Sonderfällen zugelassen'],
              belege: ['ne-sperren'],
            },
          ],
          fussnote: 'Tabelle 1 steht auf Seite 4 des Leitfadens 20.13.',
        },
        {
          art: 'zahlen',
          hinweis: 'Maße aus dem Leitfaden 20.13, die Montagehöhe des Depots aus dem Infoblatt 10.19.',
          eintraege: [
            {
              art: 'dreikant',
              zahl: '30',
              einheit: 'Millimeter Öffnungsdurchmesser am Dreikantverschluss, mindestens',
              text: 'Ein Dreikantverschluss geht mit einem Werkzeug auf, dessen Spitze ein Dreikant ist, hier dem Schlüssel A oder dem Feuerwehrbeil. Laut Leitfaden darf die Öffnung in keinem Fall kleiner sein.',
              belege: ['ne-sperren'],
              folge: 'Prüfen Sie ein Dreikantschloss für Tor oder Schranke vor dem Kauf auf dieses Maß und nicht nur auf die Form des Dreikants.',
            },
            {
              art: 'kette',
              zahl: '5',
              einheit: 'Millimeter Materialstärke für Kette und Vorhängeschloss, höchstens',
              text: 'Solche Sperren öffnet die Feuerwehr mit dem Bolzenschneider und zerstört dabei Kette oder Schloss.',
              belege: ['ne-sperren'],
              folge: 'Für die Zufahrtskette kommt nur ein Schloss infrage, dessen Bügel dieses Höchstmaß einhält. Soll die Sperre fester sein, planen Sie Tor oder Schranke mit Schlüssel im unüberwachten Depot.',
            },
            {
              art: 'depotwand',
              zahl: '3',
              einheit: 'Millimeter Wandstärke, mindestens, für das Depot vom Typ 1 aus V2A-Edelstahl',
              text: 'Der Betreiber bringt es neben Zugang oder Zufahrt an. Laut Infoblatt 10.19 liegt die Unterkante zwischen 0,80 und 1,40 Meter über dem Boden.',
              belege: ['ne-sperren', 'ne-schliessungen'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Keine Sperre darf die lichte, also frei nutzbare Breite oder Höhe von Zugängen, Durchgängen, Zufahrten und Durchfahrten verringern. Dasselbe gilt für die Flächen, auf denen Feuerwehrfahrzeuge stehen und rangieren.',
              belege: ['ne-sperren'],
            },
            {
              text: 'Kommt in eine Durchfahrt ein Tor, darf es nur ein Schwenkgittertor sein, also ein Gittertor mit seitlich aufschwenkenden Flügeln. Einem Rolltor stimmt die Feuerwehr Neuss nicht zu.',
              belege: ['ne-sperren'],
            },
            {
              text: 'Ist der Zugang eine Tür oder ein Tor, gehört das Schild „Feuerwehrzugang“ nach DIN 4066 direkt auf dieses Bauteil. Bei einem Durchgang lautet die Aufschrift „Feuerwehrdurchgang“.',
              belege: ['ne-kennzeichnung'],
            },
          ],
        },
      ],
    },
    {
      id: 'torschluessel-neuss',
      titel: 'Der Torschlüssel im Depot vom Typ 1: Ablauf in Neuss',
      lead: 'Ins Depot vom Typ 1 kommen Schlüssel für Toranlagen, Zauntüren oder Schranken, die nur die Freiflächen des Grundstücks öffnen. Schlüssel für den Weg ins Gebäude sind dort unzulässig, und das Depot hängt an keiner Meldeanlage.',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Bestellen bis zum hinterlegten Schlüssel',
          schritte: [
            {
              titel: 'Einbauort abstimmen',
              text: 'Den genauen Platz neben Zugang oder Zufahrt legen Sie vorab mit der Feuerwehr fest.',
              belege: ['ne-sperren'],
            },
            {
              titel: 'Depot und Schloss bestellen',
              text: 'Das Depot kommt zu Ihnen. Sein vom VdS geprüftes Doppelbart-Umstellschloss geht dagegen direkt an die Feuerwehr Neuss. Den Schlüssel dazu besitzt nur sie.',
              belege: ['ne-sperren'],
            },
            {
              titel: 'Depot anbringen',
              text: 'Das Depot wird bauseits am abgestimmten Ort montiert, also von Ihnen oder Ihrem Handwerksbetrieb.',
              belege: ['ne-sperren'],
            },
            {
              titel: 'Termin mit der Feuerwehr',
              text: 'Die Feuerwehr setzt das Umstellschloss vor Ort ein. Der Torschlüssel wird ihr übergeben und in Ihrem Beisein ins Depot gelegt.',
              belege: ['ne-sperren'],
            },
            {
              titel: 'Torschlüssel rechtzeitig bestellen',
              text: 'Lassen Sie den Schlüssel fürs Depot mit der Schließung von Tor oder Schranke fertigen, damit er zum Termin vorliegt.',
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Ins unüberwachte Depot darf nur ein Schlüssel, der Tor, Zauntür oder Schranke öffnet und keine Tür ins Gebäude. Legen Sie die Schließung dafür so an, dass dieser Schlüssel allein die Freiflächen erreicht.',
        },
      ],
    },
    {
      id: 'gebaeude-neuss',
      titel: 'Gebäudeschlüssel nur ins Depot vom Typ 3: mindestens zwei Generalschlüssel, höchstens drei Schlüssel je Satz',
      lead: 'Für den Weg ins Gebäude sieht Neuss das Depot vom Typ 3 vor. Es hängt an einer Gefahrenmeldeanlage, etwa einer Brandmeldeanlage, und wird nur von zertifizierten Errichtern eingebaut.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Leitfaden 20.13, Ziffer 5.2',
              geltung: 'Bauart',
              text: 'Zugelassen sind nur Depots nach DIN 14675 und VdS mit geprüftem Doppelbart-Umstellschloss, und zwar in der Ausführung für übergroße oder überlange Schlüssel.',
              belege: ['ne-sperren'],
            },
            {
              fundstelle: 'Ziffer 5.2',
              geltung: 'Generalschlüssel',
              text: 'Ob die Generalschlüssel im Depot liegen, wird elektrisch überwacht. Dafür hinterlegen Sie mindestens zwei, jeder in einem eigenen Halbzylinder. Ein Generalschlüssel öffnet alle Türen seiner Anlage. Die Kontakte brauchen eindeutige Stellungen für die Schaltpunkte.',
              belege: ['ne-sperren'],
            },
            {
              fundstelle: 'Infoblatt 10.19, Ziffer 3.3',
              geltung: 'Weitere Schlüssel',
              text: 'Hängen am Generalschlüssel weitere Schlüssel, sind nach DIN 14675 höchstens drei je Satz erlaubt. Mehr geht nur mit besonderen Maßnahmen, etwa einem überwachten Schlüsselmanagement nach Absprache.',
              belege: ['ne-schliessungen'],
            },
            {
              fundstelle: 'Infoblatt 10.19, Ziffer 3.4',
              geltung: 'Freischaltelement',
              text: 'Zum Depot vom Typ 3 gehört in unmittelbarer Nähe ein vom VdS anerkanntes Freischaltelement, ein Schalter für die Feuerwehr, mit Rundzylinder der Schließung „Feuerwehr Neuss“.',
              belege: ['ne-schliessungen'],
            },
            {
              fundstelle: 'Leitfaden 20.13, Ziffer 5.2',
              geltung: 'Abstimmung',
              text: 'Einbauort und Depot klären Sie vor der Installation mit dem Sachgebiet Vorbeugender Brandschutz der Feuerwehr.',
              belege: ['ne-sperren'],
            },
          ],
          hinweis: 'In eigenen Worten nach dem Leitfaden 20.13 und dem Infoblatt 10.19, beide mit Stand August 2023.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Teilen Sie die Generalschlüssel so auf, dass mindestens zwei im Depot bleiben und jeder Satz klein bleibt. Für den Betrieb bestellen Sie weitere Schlüssel derselben Anlage dazu.',
        },
      ],
    },
    {
      id: 'poller-neuss',
      titel: 'Hubpoller und Schranke auf öffentlicher Fläche: ein Zylinder ohne Schlüssel für Sie',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Feuerwehrschließung, deren Schlüssel nur die Feuerwehr Neuss hat, lässt sie an Sperren nur in Sonderfällen zu. Beispiele sind Hubpoller oder Schranken, vor allem auf öffentlichen Flächen.',
              belege: ['ne-sperren'],
            },
            {
              text: 'Den Profilhalbzylinder stellt der Bauherr, bezogen nur über die Stelle, die der Leitfaden nennt. Er wird an den Auftraggeber geliefert und in der Regel im Beisein der Feuerwehr eingebaut.',
              belege: ['ne-sperren', 'ne-schliessungen'],
            },
            {
              text: 'Wer ihn bestellt, bekommt laut Leitfaden selbst keinen Schlüssel dafür. Verwechseln darf man die Feuerwehrschließung nicht mit der Schließung der Umstellschlösser in den Depots.',
              belege: ['ne-sperren'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Für einen Zylinder mit Feuerwehrschließung fertigen wir keinen Schlüssel, auch nicht nach Code. Wer selbst durch Poller oder Schranke muss, braucht dafür eine eigene Lösung, abgestimmt mit der Feuerwehr.',
        },
      ],
    },
    {
      id: 'bauverein-neuss',
      titel: 'Wohnungen der Stadt: der Neusser Bauverein nach dem Geschäftsjahr 2024',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Gesellschafter des Neusser Bauvereins ist die Neusser Bau und Immobilienmanagement GmbH, eine hundertprozentige Tochter der Stadt. Sein Wohnungsbestand stieg im Geschäftsjahr 2024 auf 7.522 Einheiten.',
              belege: ['ne-bauverein'],
            },
            {
              text: 'Hinzu kamen vier Mehrfamilienhäuser „Am Hohen Weg“ mit 48 öffentlich geförderten Wohnungen. Die Leerstandsquote nennt die Gesellschaft mit 0,5 Prozent.',
              belege: ['ne-bauverein'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-neuss',
      titel: 'Schließanlage, Depotschlüssel und Torschließung für Neuss bestellen',
      lead: 'Gibt es die Anlage schon, legen Sie uns vor jeder Fertigung ihre Sicherungskarte vor, mit der der Eigentümer Nachbestellungen freigibt.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-neuss',
      titel: 'Neuss erreichen Zylinder und Schlüssel als Paket',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ne-sperren',
      titel: 'Leitfaden 20.13: Sperrvorrichtungen in Feuerwehr-Zufahrten und Feuerwehr-Zugängen',
      herausgeber: 'Stadt Neuss, Amt für Brandschutz und Rettungswesen',
      url: 'https://www.neuss.de/fileadmin/Redaktion/downloads/themen/infos/brandschutz/brandschutz-neuss_fachinformation_20-13_sperrvorrichtungen-in-feuerwehrzufahrten-und-zugaengen.pdf',
      stand: 'Stand August 2023',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Neuss',
    },
    {
      id: 'ne-schliessungen',
      titel: 'Infoblatt 10.19: Schließungen der Feuerwehr Neuss',
      herausgeber: 'Stadt Neuss, Amt für Brandschutz und Rettungswesen',
      url: 'https://www.neuss.de/fileadmin/Redaktion/downloads/themen/infos/brandschutz/brandschutz-neuss_fachinformation_10-19_schliessungen-der-feuerwehr-neuss.pdf',
      stand: 'Stand August 2023',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Neuss',
    },
    {
      id: 'ne-kennzeichnung',
      titel: 'Leitfaden 20.12: Kennzeichnung von Flächen für die Feuerwehr',
      herausgeber: 'Stadt Neuss, Amt für Brandschutz und Rettungswesen',
      url: 'https://www.neuss.de/fileadmin/Redaktion/downloads/themen/infos/brandschutz/brandschutz-neuss_fachinformation_20-12_kennzeichnung-von-flaechen-fuer-die-feuerwehr.pdf',
      stand: 'Stand September 2019',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Neuss',
    },
    {
      id: 'ne-bauverein',
      titel: 'Geschäftsbericht 2024: Positive Bilanz und soziale Gestaltung in wirtschaftlich herausfordernden Zeiten',
      herausgeber: 'Neusser Bauverein GmbH, im Pressedienst der Stadt Neuss',
      url: 'https://www.neuss.de/fileadmin/Pressedienst/pdf/20250812-0_10.pdf',
      stand: 'Pressemitteilung vom 12.08.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
