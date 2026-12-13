/*
 * Hub Bergisch Gladbach (Welle 15 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen
 * (Abruf 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-bergisch-gladbach.md.
 * `{werkstatt}` setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Bergisch Gladbach: Anschlussbedingungen für Brandmeldeanlagen hat die Feuerwehr nicht
 * veröffentlicht. Dafür nennt die Entgeltordnung der Brandschutzdienststelle das Einrichten von Schließanlagen und
 * das Einlegen von Schlüsseln als bezahlte Leistung. Die Seite beginnt deshalb bei dieser Leistung, geht zum
 * Zylinder im Bedienfeld des Gebäudefunks, zu den Kosten nach Fehlalarm, zur Erhaltungssatzung Gronauer Wald und
 * zum Wohnbau der Stadt nach Gebäudearten. Eine städtische Wohnungsgesellschaft mit Bericht ist nicht belegt.
 */

import type { StadtHub } from '../typen';

export const BERGISCH_GLADBACH: StadtHub = {
  slug: 'bergisch-gladbach',
  gemeindeschluessel: '05378004',
  stand: '2026-12-13',
  titel: 'Entgelt der Feuerwehr fürs Schlüsseleinlegen, Zylinder im Funkbedienfeld von der Feuerwehr, Genehmigung im Gronauer Wald: Bergisch Gladbach',
  kurzantwort:
    'In Bergisch Gladbach berechnet die Brandschutzdienststelle das Einrichten von Schließanlagen und das Einlegen von Schlüsseln mit 48 Euro netto je Person und angefangener halber Stunde. Für Ihre eigene Schließanlage fertigen wir in {werkstatt} Zylinder und Schlüssel, Nachbestellungen nur mit der Sicherungskarte der Anlage.',
  informationsgewinn: [
    'Dass die Brandschutzdienststelle Schließanlagen auf Auftrag einrichtet und Schlüssel einlegt, ohne Rechtsanspruch und nach Entgelttarif.',
    'Dass den Zylinder im Bedienfeld des Gebäudefunks die Feuerwehr erst nach der Abnahme einbaut.',
    'Welche Stundensätze die Kostenersatzsatzung von 2024 nennt und was eine Brandverhütungsschau kostet.',
    'Dass im Gronauer Wald auch sonst genehmigungsfreie Änderungen eine Genehmigung brauchen.',
    'Wie sich die Wohnungen der Stadt auf Einfamilienhäuser und größere Häuser verteilen.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'leistungen-bergisch-gladbach',
      titel: 'Schließanlage einrichten, Schlüssel einlegen: was die Brandschutzdienststelle auf Auftrag übernimmt',
      lead: 'Die Entgeltordnung der Brandschutzdienststelle gilt seit dem 1. Oktober 2023. Sie nennt Leistungen, die über die gesetzlichen Aufgaben der Feuerwehr hinausgehen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Auf mündlichen oder schriftlichen Auftrag kann die Dienststelle unter anderem Schließanlagen einrichten und überprüfen und Schlüssel in eine Schließanlage einlegen. In derselben Liste stehen das Überprüfen von Brandmeldeanlagen und das Freigeben von Feuerwehrplänen.',
              belege: ['bg-entgelt'],
            },
            {
              text: 'Einen Rechtsanspruch auf diese Leistungen gibt es nicht. Über Zeitpunkt, Art und Umfang entscheidet die Dienststelle nach pflichtgemäßem Ermessen.',
              belege: ['bg-entgelt'],
            },
            {
              text: 'Das Entgelt schuldet, wer den Auftrag erteilt. Es wird mit der Leistung fällig und ist innerhalb einer Woche nach Zugang der Rechnung zu zahlen.',
              belege: ['bg-entgelt'],
            },
          ],
        },
        {
          art: 'zahlen',
          hinweis: 'Entgelttarif zur Entgeltordnung vom 05.09.2023. Die Beträge sind netto, Umsatzsteuer kommt hinzu, soweit die Leistung ihr unterliegt.',
          eintraege: [
            {
              art: 'entgelt',
              zahl: '48,00',
              einheit: 'Euro je Person für jede angefangene halbe Stunde',
              text: 'Maßgeblich sind die Dauer und die Zahl der beteiligten Personen. Für die Fahrt zum Ortstermin berechnet der Tarif pauschal 27,00 Euro für das Fahrzeug.',
              belege: ['bg-entgelt'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Klären Sie mit der Brandschutzdienststelle, ob und welche Schlüssel Ihrer Anlage sie einlegt, bevor Sie diese bei uns bestellen. Schlösser, die nur die Feuerwehr öffnet, liefern wir nicht.',
        },
      ],
    },
    {
      id: 'gebaeudefunk-bergisch-gladbach',
      titel: 'Zylinder im Funkbedienfeld erst nach der Abnahme: die Bedingungen für den Gebäudefunk',
      lead: 'Was die Feuerwehr Bergisch Gladbach von Betreibern einer Brandmeldeanlage verlangt, steht in keinem Merkblatt, das wir finden konnten. Für den Gebäudefunk gibt es dagegen eigene Bedingungen aus dem Februar 2009.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Bedingungen zur Planung und Errichtung von Feuerwehr-Gebäudefunkanlagen, Feuerwehr Bergisch Gladbach, Stand Februar 2009.',
          regeln: [
            {
              fundstelle: 'Abschnitt 9.1',
              geltung: 'Schließzylinder',
              text: 'Den Schließzylinder im Bedienfeld des Gebäudefunks baut die Feuerwehr Bergisch Gladbach ein, und zwar erst nach erfolgreicher Abnahme.',
              belege: ['bg-funk'],
            },
            {
              fundstelle: 'Abschnitt 9.1',
              geltung: 'Brandmeldeanlage',
              text: 'Gibt es im Objekt eine Brandmeldeanlage, schaltet sich der Gebäudefunk bei ihrem Alarm selbst ein. Zurückgesetzt wird er nur von Hand.',
              belege: ['bg-funk'],
            },
            {
              fundstelle: 'Abschnitt 9.2',
              geltung: 'Standort',
              text: 'Wo das Bedienfeld hängt, ist mit der Feuerwehr abzuklären. In der Regel sitzt es am Anlaufpunkt der Feuerwehr für Brandmeldeanlagen oder im Bereich der Zufahrt.',
              belege: ['bg-funk'],
            },
            {
              fundstelle: 'Abschnitt 6.1',
              geltung: 'Kosten',
              text: 'Beschaffung, technische Änderungen und Betrieb der Anlage gehen zu Lasten des Betreibers, ebenso anfallende Gebühren.',
              belege: ['bg-funk'],
            },
            {
              fundstelle: 'Abschnitt 9.5',
              geltung: 'Feuerwehrplan',
              text: 'Den Standort des Bedienfelds kennzeichnet der Feuerwehrplan mit dem Symbol nach DIN 14034-6.',
              belege: ['bg-funk'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Den Zylinder im Bedienfeld setzt allein die Feuerwehr ein. Er gehört deshalb nicht zu dem, was Sie für Ihre Anlage bei uns bestellen.',
        },
      ],
    },
    {
      id: 'kosten-bergisch-gladbach',
      titel: 'Fehlalarm und Brandverhütungsschau: was die Satzungen von 2023 und 2024 berechnen',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Löst eine Brandmeldeanlage nicht bestimmungsgemäß oder missbräuchlich aus, trägt ihr Eigentümer oder Nutzer die Kosten des Einsatzes. Hat ein Sicherheitsdienst die Meldung ohne Prüfung weitergegeben, wird er selbst herangezogen.',
              belege: ['bg-kosten'],
            },
          ],
        },
        {
          art: 'zahlen',
          hinweis: 'Kostenersatzsatzung vom 03.07.2024 (Ratsbeschluss 02.07.2024) mit Gebührentarif vom 01.08.2024; Gebührensatzung zur Brandverhütungsschau, in Kraft seit 01.10.2023.',
          eintraege: [
            {
              art: 'personal',
              zahl: '56,00 bis 76,00',
              einheit: 'Euro je Stunde für Personal vom Brandmeister bis zum Hauptbrandmeister mit Amtszulage',
              text: 'Fahrzeuge kommen je Stunde hinzu, ein Hilfeleistungslöschfahrzeug etwa mit 100,00 Euro.',
              belege: ['bg-kosten'],
            },
            {
              art: 'brandschau',
              zahl: '96,00',
              einheit: 'Euro je Person für die erste angefangene Stunde einer Brandverhütungsschau',
              text: 'Jede weitere angefangene halbe Stunde kostet 48,00 Euro je Person, das Fahrzeug zum Ortstermin pauschal 27,00 Euro.',
              belege: ['bg-brandschau'],
            },
          ],
        },
      ],
    },
    {
      id: 'gronauer-wald-bergisch-gladbach',
      titel: 'Genehmigung auch für sonst freie Vorhaben: die Erhaltungssatzung Gartensiedlung Gronauer Wald',
      lead: 'Für die Gartensiedlung Gronauer Wald hat der Rat am 16.12.2014 eine Erhaltungssatzung beschlossen. Ihr Gebiet reicht von Lerbachaue und Talweg im Norden bis zum Bahndamm im Westen.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ob Rückbau, Umbau, neue Nutzung oder Neubau: Im Gronauer Wald braucht jede dieser Maßnahmen an einer baulichen Anlage die Genehmigung der Stadt. Das gilt ausdrücklich auch für Vorhaben, die nach der Landesbauordnung genehmigungsfrei wären.',
              belege: ['bg-gronau'],
            },
            {
              text: 'Eine Änderung darf die Stadt nur ablehnen, wenn die Anlage allein oder mit anderen das Ortsbild, die Stadtgestalt oder das Landschaftsbild prägt oder sonst städtebaulich bedeutsam ist, etwa geschichtlich oder künstlerisch.',
              belege: ['bg-gronau'],
            },
            {
              text: 'Den Antrag stellen Sie schriftlich bei der Bauaufsicht. Vor der Entscheidung bespricht die Stadt die erheblichen Tatsachen mit dem Eigentümer.',
              belege: ['bg-gronau'],
            },
            {
              text: 'Ungenehmigter Rückbau oder eine ungenehmigte Änderung ist eine Ordnungswidrigkeit, für die eine Geldbuße bis 25.000 Euro droht. Eigene Regeln zu Haustür, Tor oder Zaun enthält der Satzungstext nicht.',
              belege: ['bg-gronau'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ob eine neue Haustür oder ein neues Garagentor im Gronauer Wald als Änderung gilt, klären Sie vor der Bestellung mit der Bauaufsicht. Zum bloßen Zylinderwechsel sagt der Satzungstext nichts.',
        },
      ],
    },
    {
      id: 'wohnbau-bergisch-gladbach',
      titel: 'Gut achtzehntausend Einfamilienhäuser, über die Hälfte der Wohnungen in größeren Häusern: Wohnbau 2025',
      lead: 'Eine städtische Wohnungsgesellschaft mit eigenem Bericht haben wir für Bergisch Gladbach nicht gefunden. Die Kreisstatistik zählt dafür den gesamten Wohnbau der Stadt nach Gebäudearten.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Kreisstatistik des Rheinisch-Bergischen Kreises, Stichtag 31.12.2025.',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '57.392',
              einheit: 'Wohnungen in 26.436 Wohngebäuden',
              text: 'Ende 2014 zählte die Statistik 53.413 Wohnungen in 25.538 Gebäuden. Seit 2024 beruht die Zählung auf dem Zensus 2022, die Werte davor auf dem Zensus 2011.',
              belege: ['bg-wohnbau'],
            },
            {
              art: 'einfamilienhaeuser',
              zahl: '18.086',
              einheit: 'Wohngebäude mit nur einer Wohnung',
              text: 'Hinzu kommen 3.156 Gebäude mit zwei Wohnungen.',
              belege: ['bg-wohnbau'],
              folge: 'Im Einfamilienhaus lassen sich Haustür, Garage und Gartentor mit gleichschließenden Zylindern auf einen einzigen Schlüssel bringen.',
            },
            {
              art: 'mehrfamilienhaeuser',
              zahl: '32.671',
              einheit: 'Wohnungen in 5.185 Gebäuden mit drei und mehr Wohnungen',
              text: 'Damit liegt mehr als die Hälfte aller Wohnungen der Stadt in solchen Häusern.',
              belege: ['bg-wohnbau'],
              folge: 'In Häusern mit mehreren Parteien schließen Haus- und Wohnungstüren oft in einer gemeinsamen Anlage. Für jeden weiteren Schlüssel dieser Anlage brauchen wir die Sicherungskarte, die zu ihr gehört.',
            },
          ],
        },
      ],
    },
    {
      id: 'stellen-bergisch-gladbach',
      titel: 'Wer in Bergisch Gladbach Schlüssel einlegt, Funkbedienfelder abnimmt und Anträge prüft',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen in Bergisch Gladbach',
          eintraege: [
            {
              thema: 'Schließanlage einrichten, Schlüssel einlegen, Feuerwehrpläne',
              stelle: 'Brandschutzdienststelle der Stadt Bergisch Gladbach',
              hinweis: 'Übernimmt diese Leistungen auf Auftrag und nach Ermessen.',
              belege: ['bg-entgelt'],
            },
            {
              thema: 'Gebäudefunk und Bedienfeld',
              stelle: 'Feuerwehr Bergisch Gladbach',
              hinweis: 'Stimmt den Standort ab und setzt den Zylinder nach der Abnahme ein.',
              belege: ['bg-funk'],
            },
            {
              thema: 'Genehmigung im Gronauer Wald',
              stelle: 'Stadt Bergisch Gladbach, Bauaufsicht',
              hinweis: 'Nimmt den schriftlichen Antrag an.',
              belege: ['bg-gronau'],
            },
            {
              thema: 'Denkmalliste',
              stelle: 'Untere Denkmalbehörde der Stadt',
              hinweis: 'Führt die Liste in vier Teilen, einer davon für Denkmalbereiche. Einsehen lässt sie sich dort und auf der Internetseite der Stadt.',
              belege: ['bg-denkmal'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-bergisch-gladbach',
      titel: 'Bestellen für Bergisch Gladbach: gleichschließende Zylinder fürs Einfamilienhaus, Nachschlüssel für die Hausanlage',
      lead: 'Gehört der bestellte Zylinder oder Schlüssel zu einer Schließanlage, beginnt die Fertigung erst mit der Sicherungskarte dieser Anlage. Zylinder für Bedienfelder der Feuerwehr setzt die Feuerwehr selbst ein.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-bergisch-gladbach',
      titel: 'Zustellung nach Bergisch Gladbach: Zylinder, Schlüssel und Anlagen im Paket',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'bg-entgelt',
      titel: 'Entgeltordnung für sonstige Leistungen der Brandschutzdienststelle der Stadt Bergisch Gladbach mit Entgelttarif',
      herausgeber: 'Stadt Bergisch Gladbach',
      url: 'https://www.bergischgladbach.de/37-3-1.pdfx',
      stand: 'Ratsbeschluss 05.09.2023, in Kraft seit 01.10.2023',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Bergisch Gladbach',
    },
    {
      id: 'bg-funk',
      titel: 'Bedingungen zur Planung und Errichtung von Feuerwehr-Gebäudefunkanlagen für die Nutzung durch die Feuerwehr Bergisch Gladbach',
      herausgeber: 'Feuerwehr Bergisch Gladbach',
      url: 'https://bergischgladbach.de/module/Behoerdenlotse/Formularhandler.aspx?id=2417',
      stand: 'Stand Februar 2009',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Bergisch Gladbach',
    },
    {
      id: 'bg-kosten',
      titel: 'Satzung über die Erhebung von Kostenersatz für Leistungen der Feuerwehr der Stadt Bergisch Gladbach mit Gebührentarif',
      herausgeber: 'Stadt Bergisch Gladbach',
      url: 'https://www.bergischgladbach.de/37-5.pdfx',
      stand: 'Ratsbeschluss 02.07.2024, Gebührentarif vom 01.08.2024',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Bergisch Gladbach',
    },
    {
      id: 'bg-brandschau',
      titel: 'Satzung über die Erhebung von Gebühren für die Durchführung der Brandverhütungsschau in der Stadt Bergisch Gladbach',
      herausgeber: 'Stadt Bergisch Gladbach',
      url: 'https://www.bergischgladbach.de/37-3.pdfx',
      stand: 'Ratsbeschluss 05.09.2023, in Kraft seit 01.10.2023',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Bergisch Gladbach',
    },
    {
      id: 'bg-gronau',
      titel: 'Satzung der Stadt Bergisch Gladbach zur Erhaltung baulicher Anlagen und der Eigenart von Gebieten (Erhaltungssatzung) für den Bereich der Gartensiedlung Gronauer Wald',
      herausgeber: 'Stadt Bergisch Gladbach',
      url: 'https://www.bergischgladbach.de/erhs-gron-wald-satzungstext-141124.pdfx',
      stand: 'Ratsbeschluss 16.12.2014',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Gartensiedlung Gronauer Wald',
    },
    {
      id: 'bg-denkmal',
      titel: 'Fachbeitrag Denkmalschutz und Denkmalpflege zum Flächennutzungsplan',
      herausgeber: 'Stadt Bergisch Gladbach, Untere Denkmalbehörde',
      url: 'https://www.bergischgladbach.de/fachbeitrag-denkmalschutz-und-denkmalpflege.pdfx',
      stand: 'August 2017, Denkmalliste Stand 21.08.2017',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Bergisch Gladbach',
    },
    {
      id: 'bg-wohnbau',
      titel: 'Wohngebäude, Wohnraum und Wohnfläche 2014 bis 2025 in Bergisch Gladbach',
      herausgeber: 'Rheinisch-Bergischer Kreis, Kreisstatistik Kataster, Bauen und Wohnen',
      url: 'https://www.rbk-direkt.de/2025-wohnen-bg.pdfx',
      stand: 'Stichtag 31.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
      gebiet: 'Stadt Bergisch Gladbach',
    },
  ],
};
