/*
 * Hub Köln (Pilot des Auftrags „Lokal“, vom Inhaber am 12.12.2026 freigegeben). Jede Aussage ist an der genannten Quelle
 * nachgelesen (Abruf 12.12.2026); Rechercheprotokolle in _werkstatt/lokal/protokolle/. `{werkstatt}` setzt die Seite aus
 * den Einstellungen ein.
 *
 * Gliederung für Köln: erst was es gibt, dann die großen Gebäudebestände der Stadt, dann das Kölner Feuerwehr-Schlüsseldepot
 * mit zwei Fassungen der Anschlussbedingungen, dann die Türregeln in NRW, Versand und Umland.
 */

import type { StadtHub } from '../typen';

export const KOELN: StadtHub = {
  slug: 'koeln',
  gemeindeschluessel: '05315000',
  stand: '2026-12-12',
  titel: 'Schließanlagen und Schlüssel für Köln, per Versand aus {werkstatt}',
  kurzantwort: 'Schlüssel nach Code, Zylinder und Schließanlagen bestellen Sie aus Köln online, wir liefern aus unserer Werkstatt in {werkstatt}. Außerdem steht hier, was in Köln für Schließtechnik gilt: die Anschlussbedingungen der Feuerwehr, das Landesrecht in Nordrhein-Westfalen und die großen Gebäudebestände der Stadt.',
  informationsgewinn: [
    'Kölner Anschlussbedingungen für Brandmeldeanlagen in beiden öffentlich einsehbaren Fassungen (2010 und 2018), mit Fundstelle und ihrer Folge für den Schließplan (zwei Halbzylinder der Schließanlage im Depot, höchstens drei Schlüssel).',
    'Türregeln aus Landesbauordnung, Sonderbauverordnung, Krankenhausbaurichtlinie und Arbeitsstättenverordnung je Gebäudeart mit Fundstelle, dazu Denkmalrecht mit zuständiger Behörde.',
    'Belegte Gebäudebestände der Stadt (Wohnungen, Schulstandorte, Hochschulen) und was sie für Schließanlagen bedeuten.',
    'Ehrliche Trennung von Versand und Vor-Ort-Leistung, mit Luftlinie zur Werkstatt und Umland aus dem amtlichen Gemeindeverzeichnis.',
  ],
  kopfzeichnung: 'umland',
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'wege',
      titel: 'Was Sie aus Köln bestellen können',
      lead: 'Diese Wege laufen über Versand, Post oder eine Anfrage, in Köln wie überall in Deutschland. Bei jedem Schlüsselweg steht, welchen Nachweis wir brauchen.',
      teile: [
        {
          art: 'wege',
        },
      ],
    },
    {
      id: 'bestaende',
      titel: 'Große Gebäudebestände in Köln',
      lead: 'Die Zahlen in diesem Abschnitt stammen von der Stadt Köln. Darunter steht jeweils, was ein Bestand dieser Größe für die Schließtechnik bedeutet.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnen',
              zahl: '573.369',
              einheit: 'Wohnungen Ende 2024',
              text: 'So viele Wohnungen zählte die Stadt Köln Ende 2024 in ihrer Auswertung der Bautätigkeitsstatistik.',
              belege: ['koeln-wohnungen'],
              folge: 'In Mehrfamilienhäusern soll ein Schlüssel oft Wohnungstür, Haustür und Keller schließen. Das leistet eine Schließanlage. Mit Sicherungskarte bestellt beim Mieterwechsel nur nach, wer dazu berechtigt ist.',
            },
            {
              art: 'schulen',
              zahl: '292',
              einheit: 'Schulstandorte der Stadt',
              text: 'Die Gebäudewirtschaft der Stadt Köln bewirtschaftet nach eigener Angabe 292 Schulstandorte, 87 Verwaltungsgebäude und 76 Kindertagesstätten.',
              belege: ['koeln-gebaeudewirtschaft'],
              folge: 'Bei Beständen dieser Größe trägt der Schließplan: Er legt fest, welcher Schlüssel welche Tür schließt. Geht ein Schlüssel verloren, sind nur die Zylinder zu tauschen, die er schließt.',
            },
            {
              art: 'hochschulen',
              zahl: '30',
              einheit: 'Hochschulen',
              text: 'In Köln gibt es nach Angabe der Stadt 30 Hochschulen und zwei hochschulähnliche Bildungseinrichtungen, 13 davon mit Hauptsitz in der Stadt, und etwa 100.000 Studierende.',
              belege: ['koeln-studieren'],
              folge: 'Hörsäle, Labore und Büros wechseln ihre Nutzer mit jedem Semester. Hier lohnt der Blick auf elektronische Schließsysteme, bei denen eine verlorene Karte gesperrt wird, statt einen Zylinder zu tauschen.',
            },
          ],
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
        },
      ],
    },
    {
      id: 'feuerwehr',
      titel: 'Feuerwehr-Schlüsseldepot in Köln',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Eine Brandmeldeanlage kann einen Alarm direkt an die Feuerwehr Köln melden. Das Gerät dafür heißt Übertragungseinrichtung. Für solche Anlagen verlangen die Kölner Anschlussbedingungen, dass die Feuerwehr das Gebäude ohne Gewalt betreten kann. Dazu gehört, in Absprache mit der Feuerwehr, ein Feuerwehr-Schlüsseldepot (FSD). Das ist ein gesicherter Behälter für Gebäudeschlüssel, in der Regel neben dem Feuerwehrzugang. Über ein Freischaltelement (FSE) löst die Feuerwehr die Übertragungseinrichtung aus. Depot und Freischaltelement müssen vom VdS anerkannt sein, der Prüfstelle der Sachversicherer.',
              belege: ['koeln-tab-bma', 'koeln-tab-bma-2018'],
            },
            {
              text: 'Im Depot sitzen zwei gleichschließende Halbzylinder Ihrer Schließanlage, wenn im Planungsgespräch nichts anderes vereinbart ist. Ein Halbzylinder ist ein Schließzylinder, der nur von einer Seite schließt. In die beiden Zylinder gehören zwei gleiche Generalschlüssel. Generalschlüssel heißt hier: ein Schlüssel, mit dem die Feuerwehr in jeden überwachten Raum kommt.',
              belege: ['koeln-tab-bma', 'koeln-tab-bma-2018'],
            },
            {
              text: 'Die Fassung von 2018 regelt dazu genauer: Verlangt ist ein Depot der Klasse 3. Statt eines Generalschlüssels ist ein Satz aus höchstens drei Schlüsseln möglich. Die Schließanlage ist so abzustimmen, dass die Feuerwehr mit höchstens drei verschiedenen Schlüsseln auskommt. Jeder Schlüsselsatz bekommt eine Plombe aus Stahldraht, die erst im Beisein der Feuerwehr angebracht wird. Elektronische Schlüssel brauchen in beiden Fassungen eine Absprache mit der Feuerwehr Köln. Kartensysteme lehnt sie nach der Fassung von 2018 im Regelfall ab.',
              belege: ['koeln-tab-bma-2018', 'koeln-tab-bma'],
            },
            {
              text: 'Öffentlich einsehbar sind zwei Fassungen der Anschlussbedingungen: Stand Mai 2010 in der E-Pflicht-Sammlung der Universitäts- und Landesbibliothek Bonn und Stand 1. November 2018 als Kopie auf einem Fachportal. Welche Fassung heute gilt, konnten wir nicht feststellen. Die Feuerwehrgebührensatzung der Stadt vom 16. Dezember 2024 nennt die Anschlussbedingungen, aber keine Fassung. Fachleuten stellt die Abteilung Gefahrenvorbeugung der Feuerwehr Köln die Anschlussbedingungen auf Wunsch zur Verfügung.',
              belege: [
                'koeln-tab-bma',
                'koeln-tab-bma-2018',
                'koeln-gebuehrensatzung',
                'koeln-brandmeldeanlagen',
              ],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Für Ihren Schließplan heißt das: Planen Sie die zwei Generalschlüssel und die zwei Halbzylinder für das Depot von Anfang an als eigene Zeilen ein. Klären Sie mit der Feuerwehr, welche Türen diese Schlüssel schließen sollen. Wollen Sie elektronische Schlüssel einsetzen, sprechen Sie das früh mit der Feuerwehr ab. Zylinder und Schlüssel der Anlage liefern wir nach Ihrem Plan. Depot, Brandmeldeanlage und Freischaltelement gehören in die Hand der Fachfirma, die die Brandmeldeanlage errichtet.',
        },
        {
          art: 'zustaendigkeiten',
          titel: 'Wer wofür zuständig ist',
          eintraege: [
            {
              thema: 'Brandmeldeanlagen und Anschlussbedingungen',
              stelle: 'Feuerwehr Köln, Abteilung Gefahrenvorbeugung',
              hinweis: 'Berät Fachleute und stellt die technischen Anschlussbedingungen auf Wunsch zur Verfügung. Dort fordern Sie auch die besonderen Vereinbarungen zum Schlüsseldepot an.',
              belege: ['koeln-brandmeldeanlagen', 'koeln-tab-bma-2018'],
            },
            {
              thema: 'Veränderungen an Baudenkmälern',
              stelle: 'Stadt Köln als Untere Denkmalbehörde',
              hinweis: 'Erteilt die Erlaubnis, bevor ein Baudenkmal verändert wird. Das kann auch Türen, Schlösser und Beschläge betreffen.',
              belege: ['nrw-dschg'],
            },
          ],
        },
      ],
    },
    {
      id: 'rettungswege',
      titel: 'Rettungswege und Panikfunktion in Nordrhein-Westfalen',
      lead: 'Ob eine Tür im Rettungsweg von innen ohne Schlüssel aufgehen muss, regeln das Land und, für Arbeitsstätten, der Bund. In Köln gelten die Landesbauordnung und die Sonderbauverordnung von Nordrhein-Westfalen, für Krankenhäuser auch die Krankenhausbaurichtlinie des Landes.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 33 Abs. 1 BauO NRW',
              geltung: 'Wohnungen, Praxen, selbstständige Betriebsstätten',
              text: 'In jedem Geschoss mit Aufenthaltsräumen müssen mindestens zwei voneinander unabhängige Rettungswege ins Freie vorhanden sein. Aufenthaltsräume sind Räume, in denen sich Menschen nicht nur vorübergehend aufhalten sollen oder können. Beide Rettungswege dürfen im Geschoss über denselben notwendigen Flur führen. Für eingeschossige Einheiten zu ebener Erde genügt einer, wenn im Brandfall ein direkter Ausgang ins Freie die Rettung ermöglicht.',
              belege: ['nrw-bauo'],
            },
            {
              fundstelle: '§ 36 Abs. 1 und 3 BauO NRW',
              geltung: 'Notwendige Flure',
              text: 'Notwendige Flure sind die Flure, über die der Rettungsweg zum Ausgang in einen notwendigen Treppenraum oder ins Freie führt. Sie sind durch nicht abschließbare, rauchdichte und selbstschließende Abschlüsse in Rauchabschnitte zu unterteilen.',
              belege: ['nrw-bauo'],
            },
            {
              fundstelle: 'Anhang Nr. 2.3 Abs. 2 ArbStättV',
              geltung: 'Arbeitsstätten',
              text: 'Türen im Verlauf von Fluchtwegen und Türen von Notausgängen müssen sich von innen ohne besondere Hilfsmittel jederzeit leicht öffnen lassen, solange Beschäftigte in der Arbeitsstätte sind. Türen von Notausgängen müssen sich nach außen öffnen lassen.',
              belege: ['bund-arbstaettv'],
            },
            {
              fundstelle: '§ 9 Abs. 3 SBauVO NRW',
              geltung: 'Versammlungsstätten',
              text: 'Türen in Rettungswegen müssen in Fluchtrichtung aufschlagen und dürfen keine Schwellen haben. Solange Personen in der Versammlungsstätte sind, müssen sie jederzeit von innen leicht und in voller Breite aufgehen.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: '§ 9 Abs. 4 SBauVO NRW',
              geltung: 'Versammlungsstätten',
              text: 'Schiebetüren sind in Rettungswegen unzulässig, ausgenommen automatische Schiebetüren, die den Rettungsweg nicht beeinträchtigen. Pendeltüren brauchen eine Vorrichtung gegen Durchpendeln.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: '§ 31 Abs. 3 SBauVO NRW',
              geltung: 'Versammlungsstätten im Betrieb',
              text: 'Während des Betriebs müssen alle Türen von Rettungswegen unverschlossen sein.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: '§ 57 Abs. 1 SBauVO NRW',
              geltung: 'Beherbergungsstätten',
              text: 'Türen im Zuge von Rettungswegen dürfen nicht versperrt werden und müssen jederzeit von innen leicht aufgehen.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: '§ 74 Abs. 1 bis 3 SBauVO NRW',
              geltung: 'Verkaufsstätten',
              text: 'Das gilt für Türen notwendiger Treppenräume, für Türen notwendiger Flure für Kundinnen und Kunden und für Türen ins Freie. Sie dürfen nur in Fluchtrichtung aufschlagen und keine Schwellen haben. Während der Betriebszeit müssen sie von innen leicht in voller Breite zu öffnen sein. Elektrische Verriegelungen sind nur zulässig, wenn die Türen im Gefahrenfall jederzeit geöffnet werden können.',
              belege: ['nrw-sbauvo'],
            },
            {
              fundstelle: 'Nr. 5.5 KhBauR NRW',
              geltung: 'Krankenhäuser',
              text: 'Türen im Zuge von Rettungswegen müssen in Fluchtrichtung aufschlagen, bei zwei Fluchtrichtungen in Richtung des ersten Rettungswegs. Sie müssen von innen leicht in voller Breite zu öffnen sein und dürfen keine Schwellen haben. Türen, die zur sicheren Unterbringung von Personen verschlossen bleiben, muss das Personal im Gefahrenfall ohne Zeitverzug öffnen können. Ihre elektrischen Verriegelungen richten sich nach der Muster-Richtlinie über elektrische Verriegelungssysteme von Türen in Rettungswegen (Fassung Dezember 1997, in der jeweils geltenden Fassung).',
              belege: ['nrw-khbaur'],
            },
          ],
          hinweis: 'Die Regeln sind in eigenen Worten zusammengefasst und ersetzen weder den Wortlaut noch die Brandschutzplanung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wo eine Tür von innen jederzeit leicht aufgehen muss, ist ein Panikschloss mit passendem Zylinder ein üblicher Weg. Welche Ausführung genügt, klärt die Brandschutzplanung Ihres Gebäudes.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/panik-und-fluchttuertechnik',
          text: 'Panik- und Fluchttürtechnik',
          erklaerung: 'Was Panikschlösser und Fluchttürtechnik leisten. Eine Prüfung der Tür vor Ort, wie die Seite sie beschreibt, bieten wir in Köln nicht an.',
        },
        {
          art: 'zwischentitel',
          text: 'Baudenkmäler',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Wer ein Baudenkmal oder einen Teil davon verändern will, braucht nach § 9 Abs. 1 DSchG NRW die Erlaubnis der Unteren Denkmalbehörde. Das kann auch historische Türen, Schlösser und Beschläge betreffen. Ausgenommen sind Instandsetzungen an Teilen, die für den Denkmalwert ohne Bedeutung sind.',
              belege: ['nrw-dschg'],
            },
            {
              text: 'Untere Denkmalbehörden sind nach § 21 Abs. 1 DSchG NRW die Gemeinden, in Köln also die Stadt Köln. Ist das Land, der Bund oder eine der in § 38a Abs. 2 genannten Einrichtungen als Eigentümer oder Nutzer betroffen, entscheidet nach § 21 Abs. 4 die Bezirksregierung. Fragen Sie nach, bevor Sie in einem Baudenkmal ein Schloss oder einen Zylinder tauschen lassen.',
              belege: ['nrw-dschg'],
            },
          ],
        },
      ],
    },
    {
      id: 'versand',
      titel: 'So kommt Ihre Bestellung nach Köln',
      lead: 'Bestellungen nach Köln kommen per Versand. Zwei Abläufe als Beispiel, die übrigen stehen auf der Seite des jeweiligen Wegs.',
      teile: [
        {
          art: 'ablauf',
        },
        {
          art: 'versandarten',
        },
        {
          art: 'werkstatt',
        },
      ],
    },
    {
      id: 'umland',
      titel: 'Köln und Umland',
      lead: 'Für die Orte rund um Köln gelten dieselben Wege per Versand. Die Tabelle zeigt die größeren Orte im Umkreis von 30 Kilometern mit ihrem Kreis und der Luftlinie zu unserer Werkstatt.',
      teile: [
        {
          art: 'umlandtabelle',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Landesbauordnung, Sonderbauverordnung und Denkmalschutzgesetz gelten in ganz Nordrhein-Westfalen. Die Regeln oben treffen also auch auf die Nachbarstädte und Kreise zu.',
              belege: ['nrw-bauo', 'nrw-sbauvo', 'nrw-dschg'],
            },
            {
              text: 'Die Kölner Anschlussbedingungen gelten für Anlagen an der Alarmübertragungsanlage der Stadt Köln. Steht Ihr Gebäude in einer Nachbarstadt oder einem Nachbarkreis, fragen Sie die dort zuständige Feuerwehr nach ihren Bedingungen.',
              belege: ['koeln-tab-bma'],
            },
            {
              text: 'Untere Denkmalbehörde ist grundsätzlich die Gemeinde; in bestimmten Fällen übernimmt der Kreis diese Aufgabe. Im Umland fragen Sie zuerst bei Ihrer Stadt oder Gemeinde.',
              belege: ['nrw-dschg'],
            },
          ],
        },
      ],
    },
  ],
  belege: [
    {
      id: 'koeln-tab-bma',
      titel: 'Anschlussbedingungen für die Anschaltung von Brandmeldeanlagen an die AÜA der Stadt Köln',
      herausgeber: 'Stadt Köln, Der Oberbürgermeister (E-Pflicht-Sammlung der ULB Bonn)',
      url: 'https://epflicht.ulb.uni-bonn.de/content/titleinfo/335211',
      stand: 'Stand Mai 2010',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'koeln-tab-bma-2018',
      titel: 'Anschlussbedingungen für die Anschaltung von Brandmeldeanlagen an die Alarmübertragungsanlage der Stadt Köln',
      herausgeber: 'Stadt Köln, Berufsfeuerwehr (Kopie auf dem Fachportal din-14675.de)',
      url: 'https://www.din-14675.de/tab/TAB_Koeln_11.2018.pdf',
      stand: 'Stand 01.11.2018',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'koeln-gebuehrensatzung',
      titel: 'Satzung über die Erhebung von Gebühren für die Leistungen der Berufsfeuerwehr und der Freiwilligen Feuerwehr der Stadt Köln (Feuerwehrgebührensatzung)',
      herausgeber: 'Stadt Köln',
      url: 'https://www.stadt-koeln.de/mediaasset/content/bekanntmachungen/2024/2024.12.18_0292-01_feuerwehrgebuehrensatzung_2025.pdf',
      stand: 'Satzung vom 16.12.2024, bekannt gemacht am 18.12.2024',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Köln',
    },
    {
      id: 'koeln-brandmeldeanlagen',
      titel: 'Brandmeldeanlagen, Automatische Alarmierung',
      herausgeber: 'Stadt Köln, Feuerwehr',
      url: 'https://www.stadt-koeln.de/artikel/02225/index.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'nrw-bauo',
      titel: 'Bauordnung für das Land Nordrhein-Westfalen (Landesbauordnung 2018, BauO NRW 2018)',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-landesbauordnung-2018-bauo-nrw-2018/',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-12',
      art: 'gesetz',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'nrw-sbauvo',
      titel: 'Verordnung über Bau und Betrieb von Sonderbauten (Sonderbauverordnung, SBauVO)',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/rechtsverordnung/15112019-verordnung-ueber-bau-und-betrieb-von-sonderbauten/',
      stand: 'Fassung gültig ab 15.11.2019',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'bund-arbstaettv',
      titel: 'Verordnung über Arbeitsstätten (Arbeitsstättenverordnung, ArbStättV), Anhang',
      herausgeber: 'Bundesministerium der Justiz, gesetze-im-internet.de',
      url: 'https://www.gesetze-im-internet.de/arbst_ttv_2004/anhang.html',
      abgerufen: '2026-12-12',
      art: 'verordnung',
      gebiet: 'Deutschland',
    },
    {
      id: 'nrw-khbaur',
      titel: 'Richtlinie über bauaufsichtliche Anforderungen an den Bau und Betrieb von Krankenhäusern (Krankenhausbaurichtlinie, KhBauR)',
      herausgeber: 'Ministerium für Heimat, Kommunales, Bau und Digitalisierung NRW, MB.NRW 2026 Nr. 279',
      url: 'https://recht.nrw.de/mbnrw/2026-279/',
      stand: 'Runderlass vom 22.09.2026',
      abgerufen: '2026-12-12',
      art: 'richtlinie',
      gebiet: 'Nordrhein-Westfalen',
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
      id: 'koeln-wohnungen',
      titel: 'Auswertung der Kölner Bautätigkeitsstatistik 2024: Wohnungsbestand und Bauüberhang haben zugenommen',
      herausgeber: 'Stadt Köln, Pressemitteilung vom 22.05.2025',
      url: 'https://www.stadt-koeln.de/politik-und-verwaltung/presse/mitteilungen/27613/index.html',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
    {
      id: 'koeln-gebaeudewirtschaft',
      titel: 'Über uns, Gebäudewirtschaft der Stadt Köln',
      herausgeber: 'Stadt Köln',
      url: 'https://www.stadt-koeln.de/artikel/67729/index.html',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'koeln-studieren',
      titel: 'Studieren in Köln',
      herausgeber: 'Stadt Köln',
      url: 'https://www.stadt-koeln.de/leben-in-koeln/bildung-und-schule/studieren-in-koeln',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
