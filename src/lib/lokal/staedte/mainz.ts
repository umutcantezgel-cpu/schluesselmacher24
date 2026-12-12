/*
 * Hub Mainz (Welle 1 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-mainz.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Mainz: Die Merkblätter der Feuerwehr Mainz zu Brandmeldeanlagen und Schlüsseldepots waren unter ihren
 * Adressen nicht mehr abrufbar, wohl aber das neue Merkblatt M-20 zu Brandwarnanlagen (April 2026). Es betrifft kleine
 * Hotels, Gaststätten, Kitas und Schulen und sagt ausdrücklich, dass es dort kein Depot gibt. Das steht vorn, mit
 * Schritten für die Schließung. Danach, wo in Rheinland-Pfalz die Regeln für Sonderbauten stehen, der Wohnungsbestand
 * mit den Wohnheimen, Bestellung und Werkstatt. Keine Umlandtabelle.
 */

import type { StadtHub } from '../typen';

export const MAINZ: StadtHub = {
  slug: 'mainz',
  gemeindeschluessel: '07315000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Mainz: Brandwarnanlage ohne Feuerwehr-Schlüsseldepot',
  kurzantwort:
    'Für kleine Hotels, Gaststätten, Kitas und Schulen kommt in Mainz eine Brandwarnanlage in Frage, und für sie sieht die Feuerwehr Mainz kein Schlüsseldepot vor. Wie die Schließanlage dazu passt, steht auf dieser Seite, Zylinder und Schlüssel liefern wir aus unserer Werkstatt in {werkstatt} per Versand.',
  informationsgewinn: [
    'Das Mainzer Merkblatt M-20 zu Brandwarnanlagen (Stand April 2026) mit seiner Folge für die Schließung: kein Feuerwehr-Schlüsseldepot, mögliche Schäden an Türen beim Einsatz, erreichbare Kontaktperson.',
    'Schritte für Betreiber in Mainz, wie Schlüssel und Kontaktliste zusammenpassen, getrennt nach Beleg und Empfehlung.',
    'Wo in Rheinland-Pfalz die Anforderungen an Versammlungsstätten, Verkaufsstätten, Beherbergungsstätten, Schulen, Pflegeeinrichtungen und Hochhäuser stehen, nach der Verwaltungsvorschrift Technische Baubestimmungen.',
    'Der Wohnungsbestand in Mainz nach dem Wohnungsmarktbericht 2025, mit dem Unterschied zwischen allen und marktaktiven Wohnungen.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 25,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'brandwarnanlage',
      titel: 'Brandwarnanlage in Mainz: kein Depot für die Feuerwehr',
      lead: 'Grundlage ist das Merkblatt M-20 der Feuerwehr Mainz, Stand 15. April 2026. Es ergänzt für das Stadtgebiet die Norm DIN VDE V 0826-2.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Eine Brandwarnanlage warnt die Menschen im Gebäude früh und unterstützt so die Selbstrettung. Sie alarmiert die Feuerwehr nicht automatisch.',
              belege: ['mainz-m20'],
            },
            {
              text: 'In Frage kommt sie nach dem Merkblatt zum Beispiel für kleine Hotels und Pensionen bis 60 Betten, Gaststätten bis 400 Gastplätze, Kindertagesstätten, Schulen und Nutzungseinheiten zwischen 400 und 800 m².',
              belege: ['mainz-m20'],
            },
            {
              text: 'Für Brandwarnanlagen ist kein Feuerwehr-Schlüsseldepot vorgesehen. Außerhalb der Betriebszeiten ist ein Zutritt ohne Zerstörung deshalb nicht gewährleistet, und Schäden an Fenstern oder Türen beim Öffnen sind nicht auszuschließen.',
              belege: ['mainz-m20'],
            },
            {
              text: 'An der Zentrale hängen die Kontaktdaten einer verantwortlichen Person, die möglichst zu jeder Zeit erreichbar ist, auch verteilt auf mehrere Personen. Der Betreiber prüft diese Daten einmal im Jahr.',
              belege: ['mainz-m20'],
            },
            {
              text: 'Der Gebäudezugang, der der Zentrale am nächsten liegt, bekommt ein rot-weißes Schild „Brandwarnanlage“ oder „BWA“, und die Zentrale sitzt möglichst direkt an diesem Zugang.',
              belege: ['mainz-m20'],
            },
            {
              text: 'Die Brandschutzdienststelle nimmt die Anlage nicht ab und prüft ihre Funktion nicht. Für die richtige Ausführung ist der Betreiber selbst verantwortlich.',
              belege: ['mainz-m20'],
            },
          ],
        },
        {
          art: 'schritte',
          titel: 'Was Betreiber in Mainz für die Schließung klären sollten',
          schritte: [
            {
              titel: 'Schlüssel für die Kontaktpersonen',
              text: 'Wer auf der Kontaktliste an der Zentrale steht, braucht einen Schlüssel für den gekennzeichneten Zugang und für die Bereiche mit Meldern. Sonst kann diese Person im Alarmfall nicht öffnen.',
            },
            {
              titel: 'Ein Schlüssel für alle Bereiche, wenige Gruppen darunter',
              text: 'Ein übergeordneter Schlüssel für Leitung und Kontaktpersonen, dazu Gruppenschlüssel für Personal und Reinigung. So bleibt die Zahl der Schlüssel klein und die Liste prüfbar.',
            },
            {
              titel: 'Kontaktdaten jährlich prüfen',
              text: 'Das Merkblatt verlangt, dass der Betreiber die Kontaktdaten an der Zentrale einmal im Jahr prüft.',
              belege: ['mainz-m20'],
            },
            {
              titel: 'Schlüssel bei derselben Prüfung zählen',
              text: 'Prüfen Sie im selben Termin, ob jede Person auf der Liste ihren Schlüssel noch hat. Fehlt einer, gehört das in den Schließplan.',
            },
            {
              titel: 'Nach einem Einsatz die Tür prüfen',
              text: 'Hat die Feuerwehr eine Tür gewaltsam geöffnet, kann der Zylinder beschädigt sein. Prüfen Sie danach, ob die Tür wieder schließt, und halten Sie für einen Ersatzzylinder die Sicherungskarte bereit.',
            },
          ],
        },
      ],
    },
    {
      id: 'sonderbauten-rlp',
      titel: 'Wo Rheinland-Pfalz die Regeln für Sonderbauten festlegt',
      lead: 'Anlage 2 der Verwaltungsvorschrift Technische Baubestimmungen von Rheinland-Pfalz vom 27. Juli 2023 nennt, wo die Anforderungen an einzelne Gebäudearten stehen.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Gebäudeart und maßgebliches Regelwerk',
          spalten: ['Gebäudeart', 'Wo die Anforderungen stehen'],
          zeilen: [
            {
              zellen: ['Versammlungsstätten', 'Versammlungsstättenverordnung (VStättVO) vom 13. März 2018'],
              belege: ['rlp-vvtb-anlage2'],
            },
            {
              zellen: ['Verkaufsstätten', 'Verkaufsstättenverordnung (VkVO) vom 8. Juli 1998, seitdem geändert'],
              belege: ['rlp-vvtb-anlage2'],
            },
            {
              zellen: ['Beherbergungsstätten', 'Keine eigene Verordnung. Verwiesen wird auf die Hinweise des Ministeriums der Finanzen vom 7. Mai 2019.'],
              belege: ['rlp-vvtb-anlage2'],
            },
            {
              zellen: ['Schulen', 'Keine eigene Verordnung. Verwiesen wird auf das Rundschreiben des Ministeriums der Finanzen vom 18. März 2004.'],
              belege: ['rlp-vvtb-anlage2'],
            },
            {
              zellen: ['Einrichtungen zur Pflege oder Betreuung', 'Rundschreiben des Ministeriums der Finanzen vom 30. November 2021 zu Einrichtungen nach dem Landesgesetz über Wohnformen und Teilhabe'],
              belege: ['rlp-vvtb-anlage2'],
            },
            {
              zellen: ['Hochhäuser', 'In der Anlage als „nicht besetzt“ geführt. Als Planungshilfe kann die Muster-Richtlinie über den Bau und Betrieb von Hochhäusern, Fassung 2012-02, angewendet werden.'],
              belege: ['rlp-vvtb-anlage2'],
            },
          ],
          fussnote: 'Stand der Anlage 2: 27. Juli 2023. Ob für Ihr Vorhaben eine spätere Fassung gilt, klärt die Bauaufsicht.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Die Regel für Türen in Rettungswegen und für Fluchttürtechnik steht je nach Gebäudeart an einer anderen Stelle. Klären Sie für Hotel, Schule oder Pflegeeinrichtung zuerst, welches Regelwerk für Ihr Haus gilt, und planen Sie die Zylinder danach.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/panik-und-fluchttuertechnik',
          text: 'Panik- und Fluchttürtechnik',
          erklaerung: 'Schlösser und Zylinder für Türen, die von innen immer zu öffnen sein müssen. Die Prüfung vor Ort, die die Seite beschreibt, bieten wir in Mainz nicht an.',
        },
      ],
    },
    {
      id: 'mainz-in-zahlen',
      titel: 'Wohnungen in Mainz: Bestand und Markt',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: 'rd. 121.800',
              einheit: 'Wohnungen im Jahr 2024',
              text: 'Den Bestand nennt der Wohnungsmarktbericht 2025 der Stadt Mainz. Ohne Wohnheime, zweckentfremdete und leerstehende Wohnungen bleiben rund 111.700. In Wohnheimen zählt der Bericht knapp 5.900 Einheiten, 2015 waren es rund 4.200, und nennt neue Studierendenwohnheime als spürbaren Grund für den Zuwachs.',
              belege: ['mainz-wohnungsmarkt', 'mainz-wohnungsmarktbericht'],
              folge: 'Wohnheime haben jedes Semester neue Bewohner. Zylinder mit Sicherungskarte, für die wir Schlüssel nur gegen Vorlage der Karte nachbestellen, halten die Ausgabe dort in der Hand der Verwaltung.',
            },
          ],
        },
      ],
    },
    {
      id: 'bestellung-mainz',
      titel: 'Bestellung aus Mainz',
      lead: 'Aus Mainz bestellen Sie über den Shop oder mit einer Anfrage, die alle Angaben enthält. Vor jedem Schlüssel prüfen wir die Berechtigung, und welcher Nachweis dafür gilt, steht beim Weg.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'werkstatt-und-versand',
      titel: 'Werkstatt in {werkstatt} und Versandarten',
      teile: [{ art: 'werkstatt' }, { art: 'versandarten' }],
    },
  ],
  belege: [
    {
      id: 'mainz-m20',
      titel: 'Merkblatt M-20: Errichtung und Betrieb von Brandwarnanlagen (BWA) im Stadtgebiet Mainz',
      herausgeber: 'Landeshauptstadt Mainz, Feuerwehr, Abteilung 37.04 Vorbeugender Brandschutz',
      url: 'https://www.mainz.de/microsite/feuerwehr/medien/bindata/M-20-Errichtung-und-Betrieb-von-Brandwarnanlagen-04-2026.pdf',
      stand: 'Stand 15. April 2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'rlp-vvtb-anlage2',
      titel: 'Anlage 2 zur Verwaltungsvorschrift Technische Baubestimmungen von Rheinland-Pfalz (VV TB RP)',
      herausgeber: 'Ministerium der Finanzen Rheinland-Pfalz',
      url: 'https://fm.rlp.de/fileadmin/04/Themen/Baurecht_und_Bautechnik/Technische_Baubestimmungen/Bekanntmachung_von_Technischen_Baubestimmungen_VV-TB/Anlage_2_VV_TB_RLP_23.pdf',
      stand: 'vom 27. Juli 2023',
      abgerufen: '2026-12-12',
      art: 'richtlinie',
      gebiet: 'Rheinland-Pfalz',
    },
    {
      id: 'mainz-wohnungsmarktbericht',
      titel: 'Wohnungsmarktbericht Mainz 2025',
      herausgeber: 'Landeshauptstadt Mainz',
      url: 'https://www.mainz.de/medien/internet/downloads/Wohnungsmarktbericht-Mainz-2025.pdf',
      stand: 'Bericht vom 17.03.2026, Bestand 2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'mainz-wohnungsmarkt',
      titel: 'Wesentliche Inhalte des Wohnungsmarktberichts 2025 der Landeshauptstadt Mainz',
      herausgeber: 'Landeshauptstadt Mainz',
      url: 'https://www.mainz.de/medien/internet/downloads/pressemitteilungen-downloads/pressemitteilungen-downloads-april-2026/20250415-Keyfacts-Wohnungsmarktbericht-2025-Mainz.pdf',
      stand: 'April 2026, Werte für 2024',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
  ],
};
