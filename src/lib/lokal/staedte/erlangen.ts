/*
 * Hub Erlangen (Welle 14 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-erlangen.md. `{werkstatt}`
 * setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Erlangen: Die Anschaltbedingungen der Feuerwehr von 2020 waren nicht abrufbar. Die Seite beginnt
 * deshalb mit der Feuerwehrgebührensatzung, die eine jährliche Inspektion des Depots mit der Person für die Innentür
 * verlangt. Es folgen die Brandschutzordnung der Universität zu Fluchttüren, das Merkblatt für Feuerwehrflächen, der
 * Milieuschutz in zwei Gebieten, der Bestand der GEWOBAU und eine Übersicht der zuständigen Stellen.
 */

import type { StadtHub } from '../typen';

export const ERLANGEN: StadtHub = {
  slug: 'erlangen',
  gemeindeschluessel: '09562000',
  stand: '2026-12-13',
  titel: 'Jährliche Depotinspektion mit der Feuerwehr an der Innentür, Fluchttüren ohne Schlüsselkasten an der Universität: Vorgaben in Erlangen',
  kurzantwort:
    'In Erlangen nimmt an der jährlichen Inspektion eines Schlüsseldepots die Person der Feuerwehr für die Innentür teil; die Stadt berechnet dafür 130 Euro netto je Anschluss. Für Erlangen bauen wir Zylinder und Schließanlagen in {werkstatt} und schicken sie per Paket; Nachschlüssel einer Anlage gibt es nur mit der Sicherungskarte.',
  informationsgewinn: [
    'Dass die jährliche Inspektion des Schlüsseldepots nach der Satzung eine Pflicht des Betreibers ist.',
    'Dass daran eine Person der Feuerwehr teilnimmt, die für die Innentür des Depots verantwortlich ist, und die Stadt dafür pauschal abrechnet.',
    'Was ein Brandmeldealarm je Viertelstunde nach der Satzung kostet und dass alle Beträge netto sind.',
    'Dass die Universität an Fluchttüren keine Schlüsselkästen zulässt und Türwächter oder Panikschlösser verlangt.',
    'Welche Breite das Merkblatt der Feuerwehr an Türen in Feuerwehrzugängen genügen lässt.',
    'Dass Umbauten in den Milieuschutzgebieten Jaminstraße und östliche Hertleinstraße eine zusätzliche Genehmigung brauchen.',
    'Wie viele Wohnungen, Garagenplätze und Gewerbeeinheiten die GEWOBAU Ende 2024 bewirtschaftet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-erlangen',
      titel: 'Eine Pauschale im Jahr, die Feuerwehr an der Innentür: die Inspektion des Schlüsseldepots in Erlangen',
      lead: 'Die Feuerwehrgebührensatzung der Stadt gilt in der Fassung vom 28.11.2024. Ihre Anlage nennt eine Servicepauschale für das Feuerwehr-Schlüsseldepot, also den Wandtresor für die Schlüssel des Gebäudes.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Pauschalen aus Nummer 6 der Anlage rund um Brandmeldeanlage und Depot',
          spalten: ['Leistung', 'Betrag netto', 'Abrechnung'],
          zeilen: [
            {
              zellen: [
                'Servicepauschale: jährliche Inspektion des Depots, an der die für die Innentür verantwortliche Person der Feuerwehr teilnimmt',
                '130,00 Euro',
                'je Anschluss und Jahr',
              ],
              belege: ['er-gebuehr'],
            },
            {
              zellen: ['Brandmeldealarm, Löschzug', '373,10 Euro', 'je 15 Minuten, dazu Streckenkosten'],
              belege: ['er-gebuehr'],
            },
            {
              zellen: [
                'Brandmeldealarm, Löschzug bei Objekten mit besonderer Personengefährdung',
                '406,40 Euro',
                'je 15 Minuten, dazu Streckenkosten',
              ],
              belege: ['er-gebuehr'],
            },
            {
              zellen: ['Brandmeldealarm, Halb-Zug', '244,90 Euro', 'je 15 Minuten, dazu Streckenkosten'],
              belege: ['er-gebuehr'],
            },
          ],
          fussnote:
            'Die Satzung nennt Nettogebühren, die Umsatzsteuer kommt nach § 1 Abs. 5 hinzu. Streckenkosten fallen je angefangenem Kilometer von der Wache zum Einsatzort und zurück an.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die jährliche Inspektion des Depots ist nach der Satzung eine Pflicht des Betreibers. Für die Innentür verantwortlich ist dabei eine Person der Stadt, genannt ist das Sachgebiet 4 der Feuerwehr.',
              belege: ['er-gebuehr'],
            },
            {
              text: 'Die Satzung verweist dabei auf die Richtlinie VdS 2105 und die Norm DIN 14675.',
              belege: ['er-gebuehr'],
            },
            {
              text: 'Die Aufschaltung einer Brandmeldeanlage auf die Integrierte Leitstelle Nürnberg beantragt der Betreiber bei der Stadt. Sie speichert dafür einen Ansprechpartner für den Einsatzfall und erhebt wiederkehrende Gebühren.',
              belege: ['er-ds'],
            },
            {
              text: 'Löst die Anlage aus, kann die Stadt eine technisch unterwiesene Person des Betreibers an die Einsatzstelle rufen.',
              belege: ['er-ds'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Die Satzung sieht die Feuerwehr bei der Inspektion an der Innentür vor. Stimmen Sie den Termin deshalb früh mit dem Sachgebiet ab und nicht nur mit Ihrer Wartungsfirma.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Wenn Sie Zylinder an Türen tauschen, die die Feuerwehr mit dem Objektschlüssel öffnet, bestellen Sie den neuen Schlüssel fürs Depot gleich mit. Probieren Sie ihn an der Tür, bevor er ins Depot kommt.',
        },
      ],
    },
    {
      id: 'universitaet-erlangen',
      titel: 'Fluchttüren ohne Schlüssel, keine Schlüsselkästen: die Brandschutzordnung der Friedrich-Alexander-Universität',
      lead: 'Die Universität Erlangen-Nürnberg regelt Türen in ihren Gebäuden in einer eigenen Brandschutzordnung mit Stand 01.02.2019. Sie richtet sich an Beschäftigte, Studierende und Fremdfirmen, eine neuere Fassung haben wir nicht gefunden.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Türen im Verlauf von Flucht- und Rettungswegen und Notausgänge müssen sich in Fluchtrichtung jederzeit ohne Schlüssel öffnen lassen. Schlüsselkästen lässt die Ordnung dafür nicht zu.',
              belege: ['er-fau'],
            },
            {
              text: 'Soll eine solche Tür gegen Unbefugte gesichert werden, verlangt die Ordnung besondere schließtechnische Maßnahmen. Als Beispiele nennt sie Türwächter, die beim Öffnen Alarm geben, und Panikschlösser.',
              belege: ['er-fau'],
            },
            {
              text: 'Keile und andere Gegenstände, die Türen im Fluchtweg offen halten, sind sofort zu entfernen. Die Ordnung weist darauf hin, dass ihr Gebrauch den Straftatbestand des § 145 Abs. 2 StGB erfüllt.',
              belege: ['er-fau'],
            },
            {
              text: 'Brand- und Rauchschutztüren fallen bei Rauch oder Stromausfall von selbst zu. Eine Feststellanlage, die eine solche Tür offen hält, beantragen Beschäftigte bei der Abteilung G der Universität.',
              belege: ['er-fau'],
            },
          ],
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/panik-und-fluchttuertechnik',
          text: 'Panik- und Fluchttürtechnik',
          erklaerung: 'Unsere Fachseite zu Schlössern, die eine Fluchttür von innen ohne Schlüssel freigeben. Einbau und Prüfung vor Ort bieten wir in Erlangen nicht an.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Eine Schlüsselordnung der Universität haben wir nicht gefunden. Klären Sie deshalb vor einer Bestellung mit der Universität, wer über Zylinder in ihren Gebäuden entscheidet.',
        },
      ],
    },
    {
      id: 'zufahrt-erlangen',
      titel: 'Beschilderte Zufahrten, ein Meter an jeder Tür im Zugang: das Erlanger Merkblatt für Feuerwehrflächen',
      lead: 'Das Amt für Brand- und Katastrophenschutz gibt Bauherren und Planern ein Merkblatt mit den Maßen an die Hand, die Fahrzeuge und Trupps der Feuerwehr brauchen. Vier Ziffern betreffen Türen, Sperren und Baustellen.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Merkblatt FwEr-M02 „Flächen für die Feuerwehr und Anforderungen bei Baustelleneinrichtungen“, Stand 17.05.2020.',
          regeln: [
            {
              fundstelle: 'Ziffer 3.15',
              geltung: 'Zu- und Durchgänge',
              text: 'Zu- und Durchgänge für die Feuerwehr verlaufen geradlinig und sind mindestens 1,25 m breit. An Türen und anderen kurzen Engstellen genügt eine lichte Breite von 1 m.',
              belege: ['er-merkblatt'],
            },
            {
              fundstelle: 'Ziffer 3.7',
              geltung: 'Sperrvorrichtungen',
              text: 'Sperrbalken, Ketten und Sperrpfosten sind in Zu- und Durchfahrten erlaubt, wenn der Feuerwehr-Dreikantschlüssel nach DIN 3223 in Größe M12 sie öffnet.',
              belege: ['er-merkblatt'],
            },
            {
              fundstelle: 'Ziffer 4.1',
              geltung: 'Zufahrten bei Bauarbeiten',
              text: 'Beschilderte und künftig von der Feuerwehr gesiegelte Zufahrten auf Privatgrund bleiben auch während Bauarbeiten ohne Einschränkung erhalten. Lässt sich das nicht vermeiden, ist vorher ein Ausgleich mit dem Vorbeugenden Brandschutz abzustimmen.',
              belege: ['er-merkblatt'],
            },
            {
              fundstelle: 'Ziffer 4.2',
              geltung: 'Zugangswege in Baustellen',
              text: 'Zu jedem Gebäude bleibt ein geradliniger Weg frei, mindestens 2 m breit und 2 m hoch, eben und ohne Stolperstellen.',
              belege: ['er-merkblatt'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die amtliche Kennzeichnung einer Feuerwehrzufahrt wird bei der Stadt beantragt. Sie gibt die Kennzeichnung an die Straßenverkehrsbehörde und die Polizeiinspektion Erlangen weiter, damit die Zufahrt frei bleibt.',
              belege: ['er-ds'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Gartentor im Zugang der Feuerwehr braucht geöffnet die lichte Breite aus dem Merkblatt. Messen Sie zwischen Rahmen und offenem Flügel samt Drücker, bevor Sie Tor und Schloss bestellen.',
        },
      ],
    },
    {
      id: 'milieuschutz-erlangen',
      titel: 'Jaminstraße und östliche Hertleinstraße: Modernisieren im Milieuschutzgebiet nur mit Genehmigung',
      lead: 'Erlangen hat zwei Milieuschutzsatzungen, also Erhaltungssatzungen nach § 172 Abs. 1 Satz 1 Nr. 2 BauGB. Sie sollen Luxussanierungen verhindern und die Zusammensetzung der Wohnbevölkerung erhalten.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In beiden Gebieten müssen geplante Modernisierungen, Veränderungen und bauliche Maßnahmen zusätzlich genehmigt werden.',
              belege: ['er-erhaltung'],
            },
            {
              text: 'Braucht ein Vorhaben keine Baugenehmigung, geht der Antrag direkt an das Sozialamt, Abteilung Wohnungswesen. Sonst reichen Sie ihn mit dem Bauantrag beim Bauamt ein, das eine Stellungnahme dieser Abteilung einholt.',
              belege: ['er-erhaltung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ob schon eine neue Gegensprechanlage oder eine elektronische Zutrittslösung als Modernisierung zählt, sagt die Stadtseite nicht. Fragen Sie in beiden Gebieten beim Sozialamt nach, bevor Sie bestellen.',
        },
      ],
    },
    {
      id: 'bestand-erlangen',
      titel: 'Rund neuntausend Wohnungen und gut siebzehnhundert Garagenplätze: der Bestand der GEWOBAU Ende 2024',
      lead: 'Die GEWOBAU Erlangen Wohnungsbaugesellschaft gehört zu 96 Prozent der Stadt und zu 4 Prozent der Sparkasse. Ihren Bestand zum Jahresende 2024 nennt der Erlanger Beteiligungsbericht 2023/2024 im Abschnitt zur Gesellschaft.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '8.849',
              einheit: 'eigene Wohnungen am 31.12.2024, davon 2.793 mit Preis- oder Belegungsbindung',
              text: 'Dazu bewirtschaftet die Gesellschaft 59 Gewerbeeinheiten und verwaltet 91 weitere Wohn- und Gewerbeeinheiten für Dritte.',
              belege: ['er-bb'],
            },
            {
              art: 'garagen',
              zahl: '1.741',
              einheit: 'Garagen- und Tiefgaragenstellplätze, dazu 2.764 offene Stellplätze',
              text: 'Ende 2023 wurde das Parkhaus der GEWOBAU in der Jaminstraße fertig.',
              belege: ['er-bb'],
              folge: 'Gehört Ihr Garagenschlüssel zur Schließanlage des Hauses, fertigen wir ihn wie jeden Schlüssel dieser Anlage nur gegen Vorlage der Sicherungskarte nach.',
            },
            {
              art: 'fluktuation',
              zahl: '4,9',
              einheit: 'Prozent Fluktuationsrate im Geschäftsjahr 2024, gerundet',
              text: 'Im Vorjahr lag die Rate bei 6,5 Prozent. Sie misst, wie viele von hundert Wohnungen im Jahr den Mieter wechseln.',
              belege: ['er-bb'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Mehrere Wohnblöcke in Büchenbach mit zusammen 520 Wohnungen saniert die GEWOBAU energetisch. Für zwei Bauabschnitte weiterer Sanierungsprojekte mit zusammen 400 Wohnungen begann 2024 die Bauvorbereitung.',
              belege: ['er-bb'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Steht Ihr Haus vor einer Sanierung, fragen Sie die Verwaltung, ob Haustür und Schließanlage dabei erneuert werden. Bestellen Sie Zylinder oder Nachschlüssel erst danach.',
        },
      ],
    },
    {
      id: 'stellen-erlangen',
      titel: 'Feuerwehr, Sozialamt, Universität: wen Sie in Erlangen vor einer Bestellung fragen',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Ansprechstellen für Depot, Zufahrt, Milieuschutz und Universität',
          eintraege: [
            {
              thema: 'Inspektion des Schlüsseldepots',
              stelle: 'Feuerwehr Erlangen, Sachgebiet 4',
              hinweis: 'Nimmt nach der Gebührensatzung als verantwortliche Stelle für die Innentür an der jährlichen Inspektion teil.',
              belege: ['er-gebuehr'],
            },
            {
              thema: 'Zufahrten und Baustellen auf Privatgrund',
              stelle: 'Amt für Brand- und Katastrophenschutz, Sachgebiet 4, Vorbeugender Brandschutz',
              hinweis: 'Beantwortet Bauanfragen und stimmt Ausgleichsmaßnahmen ab, wenn eine Baustelle eine Zufahrt einschränkt.',
              belege: ['er-merkblatt'],
            },
            {
              thema: 'Sperrungen und Baustellen im öffentlichen Raum',
              stelle: 'Amt für Brand- und Katastrophenschutz, Sachgebiet 7, Einsatzvorbereitung',
              hinweis: 'Ansprechpartner für Baustellen, Straßensperrungen und Anfahrten der Feuerwehr auf öffentlichem Grund.',
              belege: ['er-merkblatt'],
            },
            {
              thema: 'Umbau im Milieuschutzgebiet',
              stelle: 'Sozialamt, Abteilung Wohnungswesen',
              hinweis: 'Vollzieht die beiden Erhaltungssatzungen und nimmt Anträge für Vorhaben ohne Baugenehmigung entgegen.',
              belege: ['er-erhaltung'],
            },
            {
              thema: 'Fluchttüren und Feststellanlagen an der Universität',
              stelle: 'Sachgebiet Arbeitssicherheit und Abteilung G der Universität',
              hinweis: 'Das Sachgebiet berät zur Sicherung von Fluchttüren, die Abteilung G nimmt Anträge auf Feststellanlagen an.',
              belege: ['er-fau'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-erlangen',
      titel: 'Bestellen für Erlangen: Objektschlüssel fürs Depot, Garagenschlüssel und Zylinder der Hausanlage',
      lead: 'Für Schlüssel einer Schließanlage schicken Sie uns die Sicherungskarte mit. Ohne sie fertigen wir für keine Anlage nach, auch nicht den Objektschlüssel fürs Depot oder den Schlüssel der Tiefgarage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-erlangen',
      titel: 'Versand nach Mittelfranken: Schlüssel und Zylinder für Erlangen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'er-gebuehr',
      titel: 'Satzung über Aufwendungs- und Kostenersatz für Einsätze und andere Leistungen der Feuerwehr in der Stadt Erlangen (Feuerwehrgebührensatzung)',
      herausgeber: 'Stadt Erlangen',
      url: 'https://erlangen.de/uwao-api/faila/files/bypath/Dokumente/Stadtrecht/062_10_feuerwehrgebuehrensatzung.pdf',
      stand: 'vom 22.02.2018 in der Fassung vom 28.11.2024, in Kraft seit 13.12.2024',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Erlangen',
    },
    {
      id: 'er-ds',
      titel: 'Datenschutzhinweise zur amtlichen Kennzeichnung von Feuerwehrzufahrten und zur Aufschaltung von Brandmeldeanlagen auf die Integrierte Leitstelle Nürnberg',
      herausgeber: 'Stadt Erlangen, Amt für Brand- und Katastrophenschutz',
      url: 'https://erlangen.de/uwao-api/faila/files/bypath/Dokumente/Datenschutzhinweise/37_bma_fw_zufahrt.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'er-merkblatt',
      titel: 'Merkblatt Flächen für die Feuerwehr und Anforderungen bei Baustelleneinrichtungen (FwEr-M02)',
      herausgeber: 'Stadt Erlangen, Amt für Brand- und Katastrophenschutz',
      url: 'https://erlangen.de/uwao-api/faila/files/bypath/Dokumente/PDF-Formulare/33_Buergeramt/merkblatt_flaechen_feuerwehr.pdf',
      stand: 'Stand 17.05.2020',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'er-fau',
      titel: 'Brandschutzordnung, Notfallplan Anlage Z 07',
      herausgeber: 'Friedrich-Alexander-Universität Erlangen-Nürnberg',
      url: 'https://www.doc.zuv.fau.de/AS/Brandschutz/Universitaet/Brandschutzordnung_FAU_2019.pdf',
      stand: 'Stand 01.02.2019',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'er-erhaltung',
      titel: 'Erhaltungssatzungen (Milieuschutz) in Erlangen',
      herausgeber: 'Stadt Erlangen',
      url: 'https://erlangen.de/aktuelles/erhaltungssatzung',
      stand: 'Stand 18.05.2022',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'er-bb',
      titel: 'Beteiligungsbericht der Stadt Erlangen 2023/2024, Abschnitt GEWOBAU Erlangen Wohnungsbaugesellschaft der Stadt Erlangen mbH',
      herausgeber: 'Stadt Erlangen',
      url: 'https://erlangen.de/uwao-api/faila/files/bypath/Dokumente/PDF-Formulare/Wirtschaft/beteiligungsbericht_der_stadt_erlangen_2023-2024.pdf',
      stand: 'Stichtag 31.12.2024, S. 77 bis 80',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
