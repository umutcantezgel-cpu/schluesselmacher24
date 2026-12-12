/*
 * Hub Köln (Pilot des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokolle in _werkstatt/lokal/protokolle/. `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 * Gewichtung für Köln: Gebäudebestände und Brandschutz vor dem Landesrecht, weil die Stadt sehr große Bestände hat.
 */

import type { StadtHub } from '../typen';

export const KOELN: StadtHub = {
  slug: 'koeln',
  gemeindeschluessel: '05315000',
  stand: '2026-12-12',
  titel: 'Schließanlagen und Schlüssel für Köln, per Versand aus {werkstatt}',
  kurzantwort:
    'Schlüssel nach Code, Zylinder und Schließanlagen bestellen Sie aus Köln online, wir liefern aus unserer Werkstatt in {werkstatt}. '
    + 'Außerdem steht hier, was in Köln für Schließtechnik gilt: die Anschlussbedingungen der Feuerwehr, das Landesrecht in Nordrhein-Westfalen und die großen Gebäudebestände der Stadt.',
  gewichtung: ['leistungen', 'bestaende', 'brandschutz', 'rettungswege', 'versand', 'umland'],
  informationsgewinn: [
    'Kölner Anschlussbedingungen für Brandmeldeanlagen mit Stand, Fundstelle und ihrer Folge für den Schließplan (zwei Halbzylinder der Schließanlage im Depot).',
    'Türregeln der Sonderbauverordnung NRW je Gebäudeart mit Paragraf, dazu Denkmalrecht mit zuständiger Behörde.',
    'Belegte Gebäudebestände der Stadt (Wohnungen, Schulstandorte, Hochschulen) und was sie für Schließanlagen bedeuten.',
    'Ehrliche Trennung von Versand und Vor-Ort-Leistung, mit Luftlinie zur Werkstatt und Umland aus dem amtlichen Gemeindeverzeichnis.',
  ],
  bestaende: {
    titel: 'Große Gebäudebestände in Köln',
    einleitung:
      'Viele Türen, viele Nutzer und häufige Wechsel bei Mietern und Personal sind in Köln der Normalfall. Die Zahlen stammen von der Stadt Köln.',
    eintraege: [
      {
        art: 'wohnen',
        zahl: '573.369',
        einheit: 'Wohnungen Ende 2024',
        text: 'So viele Wohnungen zählte die Stadt Köln Ende 2024 in ihrer Auswertung der Bautätigkeitsstatistik.',
        belege: ['koeln-wohnungen'],
        folge:
          'In Mehrfamilienhäusern soll ein Schlüssel oft Wohnungstür, Haustür und Keller schließen. Das leistet eine Schließanlage; mit Sicherungskarte bestellt beim Mieterwechsel nur nach, wer dazu berechtigt ist.',
      },
      {
        art: 'schulen',
        zahl: '292',
        einheit: 'Schulstandorte der Stadt',
        text: 'Die Gebäudewirtschaft der Stadt Köln betreut nach eigener Angabe 292 Schulstandorte, 87 Verwaltungsgebäude und 76 Kindertagesstätten.',
        belege: ['koeln-gebaeudewirtschaft'],
        folge:
          'Bei Beständen dieser Größe trägt der Schließplan: Er legt fest, welcher Schlüssel welche Tür schließt. Geht ein Schlüssel verloren, sind nur die Zylinder zu tauschen, die er schließt.',
      },
      {
        art: 'hochschulen',
        zahl: '30',
        einheit: 'Hochschulen',
        text: 'In Köln gibt es nach Angabe der Stadt 30 Hochschulen und zwei hochschulähnliche Bildungseinrichtungen, 13 davon mit Hauptsitz in der Stadt, und etwa 100.000 Studierende.',
        belege: ['koeln-studieren'],
        folge:
          'Hörsäle, Labore und Büros wechseln ihre Nutzer mit jedem Semester. Hier lohnt der Blick auf elektronische Schließsysteme, bei denen eine verlorene Karte gesperrt wird, statt einen Zylinder zu tauschen.',
      },
    ],
    hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
  },
  brandschutz: {
    titel: 'Feuerwehr-Schlüsseldepot in Köln',
    einleitung: [
      {
        text:
          'Läuft eine Brandmeldeanlage bei der Feuerwehr Köln auf, muss die Feuerwehr das Gebäude ohne Gewalt betreten können. Die Kölner Anschlussbedingungen verlangen dafür, in Absprache mit der Feuerwehr, ein Feuerwehr-Schlüsseldepot (FSD) und ein Freischaltelement (FSE), das vom VdS anerkannt ist, der Prüfstelle der Sachversicherer. Über das Freischaltelement löst die Feuerwehr die Übertragungseinrichtung aus.',
        belege: ['koeln-tab-bma'],
      },
      {
        text:
          'Im Depot sitzen, wenn im Planungsgespräch nichts anderes vereinbart ist, zwei Halbzylinder Ihrer Schließanlage, die zwei Generalschlüssel aufnehmen. Je Objekt dürfen höchstens drei Schlüssel an einem gesicherten Generalschlüsselbund hängen. Elektronische Schlüssel brauchen eine Absprache mit der Feuerwehr Köln.',
        belege: ['koeln-tab-bma'],
      },
      {
        text:
          'Die öffentlich einsehbare Fassung der Anschlussbedingungen trägt den Stand Mai 2010. Die Feuerwehrgebührensatzung der Stadt vom 16. Dezember 2024 verweist weiter auf sie. Die aktuelle Fassung gibt die Abteilung Gefahrenvorbeugung der Feuerwehr Köln auf Wunsch heraus.',
        belege: ['koeln-tab-bma', 'koeln-gebuehrensatzung', 'koeln-brandmeldeanlagen'],
      },
    ],
    zustaendigkeiten: [
      {
        thema: 'Brandmeldeanlagen und Anschlussbedingungen',
        stelle: 'Feuerwehr Köln, Abteilung Gefahrenvorbeugung',
        hinweis: 'Berät und stellt die technischen Anschlussbedingungen auf Wunsch zur Verfügung.',
        belege: ['koeln-brandmeldeanlagen'],
      },
      {
        thema: 'Feuerwehr-Laufkarten',
        stelle: 'Feuerwehr Köln, Abteilung Informationssysteme (Stand 2010)',
        hinweis: 'Je Meldergruppe liegt eine Laufkarte an der Brandmelderzentrale; die Muster sind mit dieser Abteilung abzustimmen.',
        belege: ['koeln-tab-bma'],
      },
      {
        thema: 'Veränderungen an Baudenkmälern',
        stelle: 'Stadt Köln als Untere Denkmalbehörde',
        hinweis: 'Erteilt die Erlaubnis, bevor Türen, Schlösser oder Beschläge eines Baudenkmals verändert werden.',
        belege: ['nrw-dschg'],
      },
    ],
    schliessplan:
      'Für Ihren Schließplan heißt das: Planen Sie die zwei Generalschlüssel und die zwei Halbzylinder für das Depot von Anfang an als eigene Zeilen ein, und klären Sie mit der Feuerwehr, welche Türen diese Schlüssel schließen sollen. Zylinder und Schlüssel der Anlage liefern wir nach Ihrem Plan. Depot, Brandmeldeanlage und Freischaltelement gehören in die Hand der Fachfirma, die die Brandmeldeanlage errichtet.',
  },
  rettungswege: {
    titel: 'Rettungswege und Panikfunktion in Nordrhein-Westfalen',
    einleitung:
      'Ob eine Tür im Rettungsweg von innen ohne Schlüssel aufgehen muss, regelt das Land. In Köln gelten die Landesbauordnung und die Sonderbauverordnung von Nordrhein-Westfalen. Wo eine Tür während des Betriebs von innen leicht zu öffnen sein muss, ist ein Panikschloss mit passendem Zylinder der übliche Weg; welche Ausführung genügt, klärt die Brandschutzplanung Ihres Gebäudes.',
    regeln: [
      {
        fundstelle: '§ 33 Abs. 1 BauO NRW',
        geltung: 'Wohnungen, Praxen, Betriebsstätten',
        text: 'In jedem Geschoss mit Aufenthaltsräumen braucht es mindestens zwei voneinander unabhängige Rettungswege ins Freie. Beide dürfen im Geschoss über denselben notwendigen Flur führen.',
        belege: ['nrw-bauo'],
      },
      {
        fundstelle: '§ 9 Abs. 3 SBauVO NRW',
        geltung: 'Versammlungsstätten',
        text: 'Türen in Rettungswegen schlagen in Fluchtrichtung auf und haben keine Schwellen. Solange Personen in der Versammlungsstätte sind, müssen sie jederzeit von innen leicht und in voller Breite aufgehen.',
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
        text: 'Während des Betriebs sind alle Türen von Rettungswegen unverschlossen.',
        belege: ['nrw-sbauvo'],
      },
      {
        fundstelle: '§ 57 Abs. 1 SBauVO NRW',
        geltung: 'Beherbergungsstätten',
        text: 'Türen im Zuge von Rettungswegen dürfen nicht versperrt werden und müssen jederzeit von innen leicht aufgehen.',
        belege: ['nrw-sbauvo'],
      },
      {
        fundstelle: '§ 74 Abs. 3 SBauVO NRW',
        geltung: 'Verkaufsstätten',
        text: 'Türen in Rettungswegen und ins Freie schlagen nur in Fluchtrichtung auf, haben keine Schwellen und gehen während der Betriebszeit von innen leicht in voller Breite auf. Elektrische Verriegelungen sind nur zulässig, wenn die Türen im Gefahrenfall jederzeit geöffnet werden können.',
        belege: ['nrw-sbauvo'],
      },
      {
        fundstelle: 'Nr. 5.5 KhBauR NRW',
        geltung: 'Krankenhäuser',
        text: 'Türen, die zur sicheren Unterbringung von Personen verschlossen bleiben, muss das Personal im Gefahrenfall ohne Zeitverzug öffnen können.',
        belege: ['nrw-khbaur'],
      },
    ],
    denkmal: [
      {
        text:
          'Wer ein Baudenkmal oder einen Teil davon verändern will, braucht nach § 9 Abs. 1 DSchG NRW die Erlaubnis der Unteren Denkmalbehörde. Das kann auch historische Türen, Schlösser und Beschläge betreffen; ausgenommen sind Instandsetzungen an Teilen, die für den Denkmalwert ohne Bedeutung sind.',
        belege: ['nrw-dschg'],
      },
      {
        text: 'Untere Denkmalbehörden sind nach § 21 Abs. 1 DSchG NRW die Gemeinden, in Köln also die Stadt Köln. Fragen Sie dort nach, bevor Sie in einem Baudenkmal ein Schloss oder einen Zylinder tauschen lassen.',
        belege: ['nrw-dschg'],
      },
    ],
  },
  versand: {
    titel: 'So kommt Ihre Bestellung nach Köln',
    aussagen: [],
  },
  umland: {
    titel: 'Köln und Umland',
    einleitung:
      'Für die Orte rund um Köln gelten dieselben Wege per Versand. Die Tabelle zeigt die größeren Orte im Umkreis von 30 Kilometern mit ihrem Kreis und der Luftlinie zu unserer Werkstatt.',
    radiusKm: 30,
    mindestEinwohner: 50_000,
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
  belege: [
    {
      id: 'koeln-tab-bma',
      titel: 'Anschlussbedingungen für die Anschaltung von Brandmeldeanlagen an die AÜA der Stadt Köln',
      herausgeber: 'Stadt Köln, Der Oberbürgermeister, Berufsfeuerwehr (Pflichtexemplar der ULB Bonn)',
      url: 'https://epflicht.ulb.uni-bonn.de/download/pdf/335211',
      stand: 'Stand Mai 2010',
      abgerufen: '2026-12-12',
    },
    {
      id: 'koeln-gebuehrensatzung',
      titel: 'Satzung über die Erhebung von Gebühren für die Leistungen der Berufsfeuerwehr und der Freiwilligen Feuerwehr der Stadt Köln (Feuerwehrgebührensatzung)',
      herausgeber: 'Stadt Köln',
      url: 'https://www.stadt-koeln.de/mediaasset/content/bekanntmachungen/2024/2024.12.18_0292-01_feuerwehrgebuehrensatzung_2025.pdf',
      stand: 'Satzung vom 16.12.2024, bekannt gemacht am 18.12.2024',
      abgerufen: '2026-12-12',
    },
    {
      id: 'koeln-brandmeldeanlagen',
      titel: 'Brandmeldeanlagen, Automatische Alarmierung',
      herausgeber: 'Stadt Köln, Feuerwehr',
      url: 'https://www.stadt-koeln.de/artikel/02225/index.html',
      abgerufen: '2026-12-12',
    },
    {
      id: 'nrw-bauo',
      titel: 'Bauordnung für das Land Nordrhein-Westfalen (Landesbauordnung 2018, BauO NRW 2018)',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-landesbauordnung-2018-bauo-nrw-2018/',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-12',
    },
    {
      id: 'nrw-sbauvo',
      titel: 'Verordnung über Bau und Betrieb von Sonderbauten (Sonderbauverordnung, SBauVO)',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/rechtsverordnung/15112019-verordnung-ueber-bau-und-betrieb-von-sonderbauten/',
      stand: 'Fassung vom 15.11.2019',
      abgerufen: '2026-12-12',
    },
    {
      id: 'nrw-khbaur',
      titel: 'Richtlinie über bauaufsichtliche Anforderungen an den Bau und Betrieb von Krankenhäusern (Krankenhausbaurichtlinie, KhBauR)',
      herausgeber: 'Ministerium für Heimat, Kommunales, Bau und Digitalisierung NRW, MB.NRW 2026 Nr. 279',
      url: 'https://recht.nrw.de/mbnrw/2026-279/',
      stand: 'Runderlass vom 22.09.2026',
      abgerufen: '2026-12-12',
    },
    {
      id: 'nrw-dschg',
      titel: 'Gesetz zum Schutz und zur Pflege der Denkmäler im Land Nordrhein-Westfalen (Denkmalschutzgesetz, DSchG NRW)',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-denkmalschutzgesetz-dschg-nrw',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-12',
    },
    {
      id: 'koeln-wohnungen',
      titel: 'Auswertung der Kölner Bautätigkeitsstatistik 2024: Wohnungsbestand und Bauüberhang haben zugenommen',
      herausgeber: 'Stadt Köln, Pressemitteilung vom 22.05.2025',
      url: 'https://www.stadt-koeln.de/politik-und-verwaltung/presse/mitteilungen/27613/index.html',
      abgerufen: '2026-12-12',
    },
    {
      id: 'koeln-gebaeudewirtschaft',
      titel: 'Über uns, Gebäudewirtschaft der Stadt Köln',
      herausgeber: 'Stadt Köln',
      url: 'https://www.stadt-koeln.de/artikel/67729/index.html',
      abgerufen: '2026-12-12',
    },
    {
      id: 'koeln-studieren',
      titel: 'Studieren in Köln',
      herausgeber: 'Stadt Köln',
      url: 'https://www.stadt-koeln.de/leben-in-koeln/bildung-und-schule/studieren-in-koeln',
      abgerufen: '2026-12-12',
    },
  ],
};
