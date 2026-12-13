/*
 * Hub Kaiserslautern (Welle 16 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen
 * (Abruf 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-kaiserslautern.md.
 * `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Kaiserslautern: Anschlussbedingungen der Berufsfeuerwehr sind nicht veröffentlicht, dafür nennt die
 * Gebührensatzung von 2023 eine jährliche Prüfung des Schlüsselkastens nach VdS 2105. Die Seite beginnt deshalb beim
 * größten städtischen Bestand, der Bau AG mit ihren Garagen und Mieterwechseln, geht dann zur Gebühr für Aufschaltung
 * und Prüfung des Kastens, zur Gebühr, wenn die Feuerwehr ohne Gefahr eine Tür öffnet, und endet bei den
 * Gestaltungssatzungen und der Genehmigung an Kulturdenkmälern. Landesrecht war nicht abrufbar und bleibt außen vor.
 */

import type { StadtHub } from '../typen';

export const KAISERSLAUTERN: StadtHub = {
  slug: 'kaiserslautern',
  gemeindeschluessel: '07312000',
  stand: '2026-12-13',
  titel: 'Schlüsselkasten jährlich nach VdS 2105 geprüft, 763 Garagenplätze der Bau AG, Zauntor mit Abstand zur Straße: Kaiserslautern',
  kurzantwort:
    'In Kaiserslautern prüft die Feuerwehr einen aufgeschalteten Schlüsselkasten jedes Jahr nach VdS 2105 und berechnet dafür eine eigene Pauschale. Die Objektschlüssel für den Kasten und die Zylinder Ihrer Schließanlage fertigen wir in {werkstatt}, nur gegen Vorlage der Sicherungskarte.',
  informationsgewinn: [
    'Wie viele Wohnungen, Garagen und Gewerbeeinheiten die städtische Bau AG bewirtschaftet und wie oft dort Mieter wechseln.',
    'Was die Feuerwehr Kaiserslautern für das Aufschalten und die jährliche Prüfung eines Schlüsselkastens berechnet.',
    'Wann die Feuerwehr eine Gebühr verlangt, wenn sie ohne Gefahr eine Tür öffnet, und wer sie zahlt.',
    'Welche Regeln die Gestaltungssatzungen für Türen und Fenster in der Altstadt und für Tore an der Mannheimer Straße enthalten.',
    'Dass an Kulturdenkmälern und in Denkmalzonen jede Veränderung genehmigt werden muss.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'bau-ag-kaiserslautern',
      titel: 'Gut fünftausend Wohnungen, 763 Garagen, über dreihundert Neuvermietungen im Jahr: die Bau AG',
      lead: 'Die Bau AG Kaiserslautern gehört vollständig der Stadt. Ihr Bestand zum Jahresende 2024 zeigt, wo in der Stadt viele Schlüssel im Umlauf sind.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Beteiligungsbericht 2025 der Stadt Kaiserslautern, Geschäftsjahr 2024, Bestand am 31.12.2024, gedruckte Seite 24.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '5.098',
              einheit: 'Wohnungen im bewirtschafteten Bestand',
              text: 'Davon sind 931 Altbauwohnungen. Die Zahl hat sich gegenüber 2023 nicht verändert.',
              belege: ['kl-bericht'],
            },
            {
              art: 'garagen',
              zahl: '763',
              einheit: 'Plätze in Garagen und Tiefgaragen',
              text: 'Dazu kommen 602 weitere Abstellplätze sowie 87 Boxen für Motorräder und Rollatoren.',
              belege: ['kl-bericht'],
            },
            {
              art: 'gewerbe',
              zahl: '27',
              einheit: 'gewerbliche Einheiten',
              text: 'Sie haben zusammen rund 10.000 Quadratmeter Nutzfläche.',
              belege: ['kl-bericht'],
            },
            {
              art: 'wechsel',
              zahl: '322',
              einheit: 'Wohnungen im Jahr 2024 neu vermietet',
              text: 'Im selben Jahr gingen 334 Kündigungen ein, eine Quote von 6,55 Prozent nach 7,73 Prozent im Vorjahr.',
              belege: ['kl-bericht'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für andere Eigentümer verwaltet die Bau AG außerdem vier Wohnanlagen mit 94 Eigentumswohnungen sowie 87 Wohnungen, 20 Garagen und 245 Abstellplätze.',
              belege: ['kl-bericht'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Zieht ein Mieter aus, kommt es darauf an, dass er jeden ausgehändigten Schlüssel abgibt. Fehlt einer, klärt der Vermieter mit dem Schließplan, welche Zylinder ersetzt werden müssen, und bestellt sie mit der Sicherungskarte.',
        },
      ],
    },
    {
      id: 'kasten-kaiserslautern',
      titel: 'Einmal fürs Aufschalten, jedes Jahr für die Prüfung: was der Schlüsselkasten an Gebühren kostet',
      lead: 'Was in den Kasten gehört und welche Schließung er trägt, regelt in Kaiserslautern kein Dokument, das die Feuerwehr veröffentlicht hätte. Ihre Gebührensatzung von 2023 nennt aber zwei feste Posten.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Anlage zur Satzung über den Kostenersatz und die Gebührenerhebung der Feuerwehr vom 12.04.2023, Ziffer VII „Aufschalten von Brandmeldeanlagen/Schlüsselkästen“.',
          eintraege: [
            {
              art: 'aufschalten',
              zahl: '251,43',
              einheit: 'Euro Grundgebühr für das Aufschalten',
              text: 'Zusätzliche Arbeiten und weitere Abnahmetermine berechnet die Feuerwehr nach Zeitaufwand.',
              belege: ['kl-gebuehr'],
            },
            {
              art: 'pruefung',
              zahl: '195,38',
              einheit: 'Euro je jährlicher Überprüfung der Schlüsselkästen nach VdS 2105',
              text: 'Die Pauschale fällt Jahr für Jahr an, solange der Kasten aufgeschaltet ist.',
              belege: ['kl-gebuehr'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach Zeitaufwand heißt nach Stundensätzen, die halbstundenweise abgerechnet werden. Für hauptamtliche Kräfte nennt die Anlage zurzeit Sätze zwischen 66,22 und 103,32 Euro, je nach Besoldungsgruppe.',
              belege: ['kl-gebuehr'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie vor der Bestellung bei der Abteilung Vorbeugender Brandschutz nach, welche und wie viele Schlüssel in den Kasten gehören. Die Satzung regelt nur die Gebühr, nicht den Inhalt des Kastens.',
        },
      ],
    },
    {
      id: 'tuer-kaiserslautern',
      titel: 'Tür geöffnet, obwohl keine Gefahr bestand: wann die Feuerwehr Kaiserslautern eine Gebühr erhebt',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Satzung über den Kostenersatz und die Gebührenerhebung der Feuerwehr Kaiserslautern vom 12.04.2023, in Kraft seit 24.04.2023.',
          regeln: [
            {
              fundstelle: '§ 2',
              geltung: 'Gefahrenabwehr',
              text: 'Maßnahmen zur Abwehr von Brandgefahren und anderen Gefahren sind unentgeltlich, soweit § 3 nichts anderes bestimmt.',
              belege: ['kl-gebuehr'],
            },
            {
              fundstelle: '§ 3 Abs. 2 Buchst. a',
              geltung: 'Gebührenpflicht',
              text: 'Gebühren soll die Stadt für Leistungen außerhalb der Gefahrenabwehr erheben, die überwiegend im privaten Interesse liegen. Als Beispiel nennt die Satzung das Öffnen und Absichern von Türen, Fenstern, Eigentumssicherungen und Aufzügen.',
              belege: ['kl-gebuehr'],
            },
            {
              fundstelle: '§ 4 Abs. 2',
              geltung: 'Wer zahlt',
              text: 'Gebührenschuldner ist, wer die Leistung anfordert. Wird die Feuerwehr im Interesse eines Mieters oder Pächters gerufen, haftet dieser nur, wenn der Einsatz seinem wirklichen oder mutmaßlichen Willen entspricht.',
              belege: ['kl-gebuehr'],
            },
            {
              fundstelle: '§ 5 Abs. 1 und 5',
              geltung: 'Berechnung',
              text: 'Abgerechnet wird nach Stundensätzen für Kräfte und Fahrzeuge, halbstundenweise aufgerundet. Für die Einsatzzentrale kommen zehn Prozent der Personalkosten hinzu.',
              belege: ['kl-gebuehr'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Einen festen Betrag für das Öffnen einer Tür enthält die Tarifanlage nicht. Wie hoch die Gebühr ausfällt, hängt deshalb von Dauer, Personal und Fahrzeugen ab.',
              belege: ['kl-gebuehr'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bewahren Sie die Sicherungskarte Ihrer Schließanlage getrennt vom Schlüsselbund auf. Nur mit ihr fertigen wir Ersatzschlüssel, auch wenn der ganze Bund weg ist.',
        },
      ],
    },
    {
      id: 'satzungen-kaiserslautern',
      titel: 'Türen im Maß der Nachbarhäuser, Tor mit Abstand zur Straße: drei Gestaltungssatzungen',
      lead: 'Zur Haustür selbst, zum Briefkasten oder zur Klingel schweigen alle drei gelesenen Satzungen. Vorgaben machen sie für Größe und Verteilung der Wandöffnungen von Türen und für Tore in Zäunen.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Regeln zu Türen und Toren in drei Kaiserslauterer Gebieten',
          spalten: ['Gebiet und Satzung', 'Was für Türen und Tore gilt', 'Was nicht geregelt ist'],
          zeilen: [
            {
              zellen: [
                'Altstadt, Bebauungsplan Ludwig-, Stein- und Salzstraße, Satzung vom 19.02.1981, geändert 2001',
                'In der Umgebung schutzwürdiger Gebäude übernehmen Fassaden deren Gliederung, besonders Verteilung, Größe und Proportion der Öffnungen für Fenster und Türen (§ 5 Abs. 2)',
                'Haustür, Briefkasten, Klingel und Einfriedung',
              ],
              belege: ['kl-altstadt'],
            },
            {
              zellen: [
                'Richard-Wagner-Straße, Satzung vom 28.09.1981, geändert 2001',
                'Dieselbe Regel für die Öffnungen von Fenstern und Türen (§ 5 Abs. 2). Erhaltenswerte Fassaden sind dort ausdrücklich kein Kulturdenkmal (§ 3 Abs. 2)',
                'Haustür, Briefkasten, Klingel und Einfriedung',
              ],
              belege: ['kl-wagner'],
            },
            {
              zellen: [
                'Sondergebiet Mannheimer Straße 234 bis 236, Satzung vom 12.10.1988',
                'Höhere Einfriedung aus Maschendraht bis 2,00 Meter samt Türen und Toren erst ab 1,50 Meter Abstand zu Straßen und Wegen; der Streifen davor wird begrünt (§ 6)',
                'Haustür und Schließtechnik',
              ],
              belege: ['kl-mannheimer'],
            },
          ],
          fussnote: 'Das Sondergebiet liegt zwischen Mannheimer Straße, Panzerstraße und Daennerstraße.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ist ein Gebäude ein Kulturdenkmal oder liegt es in einer Denkmalzone, sind nach der Bauinformation der Stadt alle Veränderungen genehmigungspflichtig.',
              belege: ['kl-bauinfo'],
            },
            {
              text: 'Über die Genehmigung entscheidet die Untere Denkmalschutzbehörde im Einvernehmen mit der Denkmalfachbehörde. Für den Antrag nennt die Stadt Lageplan, Skizzen und Entwürfe.',
              belege: ['kl-bauinfo', 'kl-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Soll an einem Kulturdenkmal eine neue Haustür kommen, reichen Sie den Antrag vor der Bestellung ein. Den Zylinder in der vorhandenen Tür nennen weder die Bauinformation noch die Satzungen.',
        },
      ],
    },
    {
      id: 'stellen-kaiserslautern',
      titel: 'Wer in Kaiserslautern Schlüsselkästen aufschaltet, Denkmalgenehmigungen erteilt und Bauanträge bündelt',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen für Kaiserslautern',
          eintraege: [
            {
              thema: 'Aufschaltung, Schlüsselkasten, Gebühren',
              stelle: 'Referat Feuerwehr und Katastrophenschutz, Abteilung Vorbeugender Brandschutz',
              hinweis: 'Erstellt auch die brandschutztechnischen Gutachten, die in die Baugenehmigung einfließen.',
              belege: ['kl-gebuehr', 'kl-bauinfo'],
            },
            {
              thema: 'Genehmigung an Kulturdenkmälern',
              stelle: 'Untere Denkmalschutzbehörde der Stadt',
              hinweis: 'Die Serviceseite zum Denkmalschutz führt sie bei der Stadtentwicklung und nennt auch die Beratung von Bauherren und Architekten.',
              belege: ['kl-denkmal'],
            },
            {
              thema: 'Baugenehmigung',
              stelle: 'Referat Bauordnung',
              hinweis: 'Holt die Stellungnahmen der übrigen Stellen ein und fasst sie in der Genehmigung zusammen.',
              belege: ['kl-bauinfo'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-kaiserslautern',
      titel: 'Für Kaiserslautern bestellen: Objektschlüssel für den Kasten, Wohnungszylinder, Garagenzylinder',
      lead: 'Ohne die Sicherungskarte der vorhandenen Anlage entsteht bei uns weder ein Objektschlüssel noch ein Wohnungszylinder. Das Schloss des Schlüsselkastens selbst gehört der Feuerwehr.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-kaiserslautern',
      titel: 'In die Westpfalz verschickt: Zylinder und Schlüssel per Paket nach Kaiserslautern',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'kl-bericht',
      titel: 'Beteiligungsbericht 2025, Abschnitt Bau AG Kaiserslautern',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/mb/themen/stadtverwaltung/beteiligungen/pdf/beteiligungsbericht_2025_online-version.pdf',
      stand: 'Geschäftsjahr 2024, Bestand am 31.12.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'kl-gebuehr',
      titel: 'Satzung über den Kostenersatz und die Gebührenerhebung für die Hilfe- und Dienstleistungen der städtischen Feuerwehr Kaiserslautern und der städtischen Einheiten des Katastrophenschutzes, mit Anlage',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/mb/themen/stadtverwaltung/ortsrecht/3.6_feuerwehrsatzung_kostenersatz_und_geb%C3%BChrenerhebung_mit_anlage.pdf',
      stand: 'Satzung vom 12.04.2023, in Kraft seit 24.04.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Kaiserslautern',
    },
    {
      id: 'kl-bauinfo',
      titel: 'Bauinformationsbroschüre der Stadt Kaiserslautern',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/mb/themen/pbw/bauinfobroschuere/bauinformationsbrosch%C3%BCre-kl.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'kl-denkmal',
      titel: 'Serviceportal: Denkmalschutz',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/serviceportal/dl/032215/index.html.de',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'kl-altstadt',
      titel: 'Satzung zur Wahrung der baugeschichtlichen Bedeutung des Stadtgebietes Kaiserslautern im Bereich der „Altstadt“ (Gestaltungssatzung 6/25)',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/mb/themen/stadtverwaltung/ortsrecht/pdf/6_25_satzung_ludwig_stein_salz.pdf',
      stand: 'Satzung vom 19.02.1981, zuletzt geändert am 18.12.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Altstadt, Bebauungsplan Ludwig-, Stein- und Salzstraße',
    },
    {
      id: 'kl-wagner',
      titel: 'Satzung zur Wahrung der baugeschichtlichen Bedeutung des Stadtgebietes Kaiserslautern im Bereich der Richard-Wagner-Straße (Gestaltungssatzung 6/26)',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/mb/themen/stadtverwaltung/ortsrecht/pdf/6_26_satzung_richardwagner.pdf',
      stand: 'Satzung vom 28.09.1981, geändert am 18.12.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Richard-Wagner-Straße',
    },
    {
      id: 'kl-mannheimer',
      titel: 'Satzung über örtliche Bauvorschriften gestalterischer Art im Bereich des Bebauungsplanes „Sondergebiet Mannheimer Straße 234 bis 236“ (Gestaltungssatzung 6/27)',
      herausgeber: 'Stadt Kaiserslautern',
      url: 'https://www.kaiserslautern.de/mb/themen/stadtverwaltung/ortsrecht/pdf/6_27_satzung_sondergebiet_mannheimer.pdf',
      stand: 'Satzung vom 12.10.1988',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Sondergebiet Mannheimer Straße 234 bis 236',
    },
  ],
};
