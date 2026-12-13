/*
 * Hub Koblenz (Welle 14 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-koblenz.md. `{werkstatt}`
 * setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Koblenz: Anschlussbedingungen der Feuerwehr sind nicht veröffentlicht. Die Seite beginnt deshalb
 * mit dem Merkblatt der Unteren Denkmalschutzbehörde, das Haustür und Wohnungseingangstüren nennt und schon
 * Reparaturen genehmigungspflichtig macht. Es folgen zwei Bebauungspläne mit Regeln zu Müllnischen und Garagenhöfen,
 * der Tarif der Feuerwehr von 2001 und der Bestand der städtischen Wohnungsbaugesellschaft.
 */

import type { StadtHub } from '../typen';

export const KOBLENZ: StadtHub = {
  slug: 'koblenz',
  gemeindeschluessel: '07111000',
  stand: '2026-12-13',
  titel: 'Genehmigung schon für die Reparatur der Denkmaltür, verschließbare Müllnischen in Ehrenbreitstein: Vorgaben in Koblenz',
  kurzantwort:
    'In Koblenz braucht jede Veränderung an einem Kulturdenkmal vorab eine Genehmigung, auch eine Reparatur, und Haustür wie Wohnungseingangstür können zu seinen denkmalwerten Bestandteilen gehören. Aus {werkstatt} schicken wir Zylinder und ganze Schließanlagen nach Koblenz; einen Nachschlüssel für eine Anlage gibt es bei uns erst gegen die Sicherungskarte.',
  informationsgewinn: [
    'Dass die Untere Denkmalschutzbehörde auch Instandsetzung und Reparatur an einem Kulturdenkmal genehmigen muss.',
    'Dass das Merkblatt Haustür und Wohnungseingangstüren als denkmalwerte Bestandteile nennt.',
    'Dass ein Gebäude in Rheinland-Pfalz auch ohne Eintrag in der Liste ein Denkmal sein kann.',
    'Dass in Ehrenbreitstein verschließbare Wandnischen für Mülltonnen zur Straße zulässig sind.',
    'Dass Garagenhöfe am Oberen Moselweißer Hang nicht durch Zäune oder Mauern abgetrennt werden dürfen.',
    'Was die Feuerwehr nach ihrem Tarif von 2001 für Aufschalten einer Brandmeldeanlage mit Schlüsselkasten berechnet.',
    'Wie viele Wohnungen, Schulen und Mensen die städtische Wohnungsbaugesellschaft hält und wie oft sie neu vermietet.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'denkmal-koblenz',
      titel: 'Haustür und Wohnungseingangstür als Teil des Denkmals: was die Koblenzer Denkmalbehörde vorab genehmigt',
      lead: 'Die Untere Denkmalschutzbehörde der Stadt gibt Eigentümern ein Merkblatt mit Stand November 2022 an die Hand. Koblenz gehört danach zum Welterbe Oberes Mittelrheintal und zum Welterbe Obergermanisch-rätischer Limes.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Jede Veränderung am äußeren und inneren Erscheinungsbild und an der Bausubstanz eines Kulturdenkmals ist rechtzeitig vorab zu beantragen. Das Merkblatt schließt Instandsetzung und Reparatur ausdrücklich ein.',
              belege: ['ko-denkmal'],
            },
            {
              text: 'Als Merkmale, die ein Kulturdenkmal ausmachen können, nennt es unter anderem Fenster, Klappläden, die Haustür, Wohnungseingangstüren und Treppen.',
              belege: ['ko-denkmal'],
            },
            {
              text: 'In Rheinland-Pfalz ist ein Gebäude kraft Gesetzes ein Denkmal, wenn es die Merkmale erfüllt. Die Denkmalliste führt es nur nachrichtlich, ein fehlender Eintrag schließt den Denkmalschutz also nicht aus.',
              belege: ['ko-denkmal'],
            },
            {
              text: 'Neben dem Antragsformular verlangt die Behörde Pläne, Dokumentationen, Fotografien, Gutachten sowie Kosten- und Wirtschaftlichkeitsberechnungen.',
              belege: ['ko-denkmal'],
            },
            {
              text: 'Ungenehmigte Veränderungen sind nach § 33 des Denkmalschutzgesetzes Ordnungswidrigkeiten. Zusätzlich kann die Behörde Rückbau oder Wiederherstellung anordnen.',
              belege: ['ko-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ob schon ein neuer Zylinder im vorhandenen Schloss einer denkmalwerten Haustür als Veränderung gilt, sagt das Merkblatt nicht. Fragen Sie die Behörde, bevor Sie Schloss, Beschlag oder Zylinder tauschen.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fotografieren Sie Tür, Schloss und Beschlag von innen und außen, bevor Sie den Antrag stellen. Fotografien gehören nach dem Merkblatt ohnehin zu den Unterlagen.',
        },
      ],
    },
    {
      id: 'ehrenbreitstein-koblenz',
      titel: 'Verschließbare Müllnische, Abstimmung vor jedem Umbau: der Bebauungsplan für das Tal Ehrenbreitstein',
      lead: 'Im Tal Ehrenbreitstein gilt für ein Gebiet zwischen Am Markt, Wambachstraße und Friedrich-Wilhelm-Straße der Bebauungsplan Nr. 164c, seine 2. Änderung trägt das Datum April 2019. Das Gebiet liegt in einem Erhaltungsbereich von 1993 und in der Denkmalzone Tal Ehrenbreitstein von 1998. Beide schützen das Gesamtbild der Straßen und Plätze, über das einzelne Gebäude hinaus.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Bebauungsplan Nr. 164c „Sanierungsgebiet Ehrenbreitstein“, 2. Änderung, Textfestsetzungen, April 2019.',
          regeln: [
            {
              fundstelle: 'Nr. 4.3',
              geltung: 'Mülltonnen',
              text: 'Abfall- und Wertstoffbehälter stehen, außer an den festgesetzten Standorten, auf der von der Straße abgewandten Seite des Grundstücks. Zulässig sind auch verschließbare Wandnischen zur Straße, wenn sie den Verkehr nicht behindern.',
              belege: ['ko-164c'],
            },
            {
              fundstelle: 'Nr. 4.3',
              geltung: 'Standorte im Freien',
              text: 'Stehen private Behälter oder Sammelanlagen im Freien, sind sie einzuhausen und so der Sicht und der Sonne zu entziehen.',
              belege: ['ko-164c'],
            },
            {
              fundstelle: 'Nr. 4.1',
              geltung: 'Garagen',
              text: 'Garagen, Carports und Tiefgaragen sind im besonderen Wohngebiet nur auf den überbaubaren Flächen zulässig. Auf eigens gekennzeichneten Flächen ist eine Gemeinschaftstiefgarage erlaubt.',
              belege: ['ko-164c'],
            },
            {
              fundstelle: 'Hinweis 9.1',
              geltung: 'Umbauten',
              text: 'Neu-, Um-, Aus- und Rückbauten im Plangebiet sind frühzeitig vor dem Eingriff mit der Unteren Denkmalschutzbehörde abzustimmen.',
              belege: ['ko-164c'],
            },
            {
              fundstelle: 'Hinweis 9.9',
              geltung: 'Farbe und Material',
              text: 'Die tatsächliche Farb- und Materialwahl der Gebäude ist wegen der Denkmalzone abschließend mit der Unteren Denkmalschutzbehörde abzustimmen.',
              belege: ['ko-164c'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Nimmt das Schloss der Müllnische einen Profilzylinder auf, lässt sich die Nische meist in die Schließanlage des Hauses einbinden, sofern die Anlage erweiterbar ist. Klären Sie Farbe und Material der Nischentür vorher mit der Denkmalbehörde.',
        },
      ],
    },
    {
      id: 'moselweiss-koblenz',
      titel: 'Kein Zaun vor dem Garagenhof, Vorgärten offen: die Gestaltungssatzung am Oberen Moselweißer Hang',
      lead: 'Zum Bebauungsplan Nr. 39 „Oberer Moselweißer Hang“ gehört eine Gestaltungssatzung, ausgefertigt am 15.09.1987. Die Stadt stellt sie im Geoportal mit dem Plan bereit, eine Aufhebung haben wir nicht gefunden.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Satzung über die äußere Gestaltung baulicher Anlagen im Geltungsbereich des Bebauungsplanes Nr. 39, Ratsbeschluss 16.07.1987.',
          regeln: [
            {
              fundstelle: '§ 3 Nr. 5',
              geltung: 'Garagenhöfe',
              text: 'Garagenhöfe samt Zufahrten sind in Material und Farbe einheitlich zu gestalten. Sie dürfen nicht durch Zäune, Mauern oder ähnliche Absperrungen abgetrennt werden.',
              belege: ['ko-b39'],
            },
            {
              fundstelle: '§ 3 Nr. 4',
              geltung: 'Gruppengaragen',
              text: 'Gruppengaragen sind äußerlich einheitlich zu gestalten, mit gleicher Bauflucht, Tiefe und Höhe.',
              belege: ['ko-b39'],
            },
            {
              fundstelle: '§ 4 Nr. 1 und 2',
              geltung: 'Vorgärten',
              text: 'Einfriedungen von Vorgärten dürfen zur Straße höchstens 1,00 m hoch sein. Hausgruppen erhalten eine einheitliche Einfriedung.',
              belege: ['ko-b39'],
            },
            {
              fundstelle: '§ 4 Nr. 3',
              geltung: 'Material der Einfriedung',
              text: 'Geschlossene Mauern und Einfriedungen aus Holz oder anderem undurchsichtigem Material sind unzulässig. Sockelmauern sind ausnahmsweise bis 0,30 m Höhe erlaubt.',
              belege: ['ko-b39'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach § 5 treten die Gestaltungsregeln zurück, soweit die Planzeichnung oder der Text des Bebauungsplans etwas anderes festsetzen.',
              belege: ['ko-b39'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Weil der Garagenhof nicht abgesperrt werden darf, sitzt die Sicherung am einzelnen Garagentor. Bei Gruppengaragen bietet sich eine Schließanlage an, in der jeder Schlüssel nur sein eigenes Tor schließt.',
        },
      ],
    },
    {
      id: 'feuerwehr-koblenz',
      titel: 'Aufschalten mit Schlüsselkasten nach einem Tarif von 2001: die Gebührensatzung der Feuerwehr Koblenz',
      lead: 'Anschlussbedingungen der Berufsfeuerwehr für Brandmeldeanlagen und Schlüsseldepots haben wir nicht veröffentlicht gefunden. Die Gebührensatzung von 1995 nennt in ihrer Tarifanlage aber den Posten „Aufschalten einer Brandmeldeanlage / Schlüsselkasten“.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Posten der Tarifanlage rund um Brandmeldeanlage und Schlüsselkasten',
          spalten: ['Posten', 'Euro', 'DM laut Anlage'],
          zeilen: [
            { zellen: ['Grundgebühr für die Neuaufschaltung', '205,00', '400,95'], belege: ['ko-gebuehr'] },
            { zellen: ['Erweiterung', '123,00', '240,57'], belege: ['ko-gebuehr'] },
            { zellen: ['Abschalten', '82,00', '160,38'], belege: ['ko-gebuehr'] },
            { zellen: ['Allgemeine technische Beratung, je Stunde', '41,00', '80,19'], belege: ['ko-gebuehr'] },
            {
              zellen: ['Grob fahrlässig oder vorsätzlich herbeigeführter Fehlalarm einer Brandmeldeanlage', '570,00', '1.114,82'],
              belege: ['ko-gebuehr'],
            },
          ],
          fussnote:
            'Die Anlage ist auf den 06.09.2001 datiert und nennt jeden Betrag in DM und Euro. Beim Fehlalarm bleiben vertragliche Vereinbarungen nach der Anlage unberührt.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Den Schlüsselkasten nennt die Satzung nur als Teil dieses Postens. Zu Bauart, Schließung oder Zahl der Schlüssel sagt sie nichts.',
              belege: ['ko-gebuehr'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie die Berufsfeuerwehr vor der Planung nach ihren aktuellen Vorgaben für Schlüsselkasten und Objektschlüssel. Mit diesen Angaben fertigen wir die Zylinder Ihrer Objektschließung und die Objektschlüssel, die ins Depot kommen. Für Schloss und Zylinder der Feuerwehrschließung sind wir nicht der Lieferant.',
        },
      ],
    },
    {
      id: 'bestand-koblenz',
      titel: 'Gut dreitausend Wohnungen, zwei Schulen, drei Mensen: der Bestand der Koblenzer Wohnungsbaugesellschaft',
      lead: 'Die Koblenzer Wohnungsbaugesellschaft ist eine Eigengesellschaft der Stadt Koblenz. Ihr Geschäftsjahr 2023 beschreibt der Beteiligungsbericht 2024.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '3.195',
              einheit: 'Wohnungen im Liegenschaftsbestand, Geschäftsjahr 2023',
              text: 'Dazu kommen mehrere Gewerbe, viele Garagen und Stellplätze sowie zwei Schulen, eine Sporthalle, ein Bürgerzentrum und drei Schulmensen, die die Gesellschaft der Stadt überlässt.',
              belege: ['ko-bb'],
              folge: 'Auch für Schlüssel einer Schule oder Mensa aus diesem Bestand gilt die Sicherungskarte der jeweiligen Anlage. Klären Sie vorher, ob Gesellschaft oder Stadt sie vorlegt.',
            },
            {
              art: 'neuvermietungen',
              zahl: '266',
              einheit: 'neu vermietete Wohnungen 2023, nach 216 im Vorjahr',
              text: 'Als Fluktuationsquote, also Anteil der Wohnungen mit Mieterwechsel, nennt der Bericht für 2023 rund 7,10 Prozent. In 31 Wohnungen nutzte die Gesellschaft den Mieterwechsel für eine umfassende Sanierung.',
              belege: ['ko-bb'],
            },
            {
              art: 'sprechanlagen',
              zahl: '11',
              einheit: 'Tausend Euro für den Ersteinbau von Sprechanlagen 2023, nach 266 Tausend Euro im Vorjahr',
              text: 'Der Bericht führt diesen Einbau unter den Modernisierungen, für die 2023 insgesamt 1.790 Tausend Euro ausgegeben wurden.',
              belege: ['ko-bb'],
            },
            {
              art: 'bauueberhang',
              zahl: '795',
              einheit: 'genehmigte, noch nicht fertiggestellte Wohnungen in der ganzen Stadt am 31.12.2025',
              text: 'Fertig gemeldet wurden 2025 nur 64 Neubauwohnungen. Mehr als die Hälfte der seit 2021 fertiggestellten Neubauwohnungen liegt in Moselweiß, Lützel und Metternich.',
              belege: ['ko-wohnbau'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Zieht Ihr Betrieb oder Ihre Hausgemeinschaft in einen Neubau, fragen Sie den Bauherrn früh nach dem Schließplan. Eine Anlage lässt sich vor dem Einbau der Türen am einfachsten planen.',
        },
      ],
    },
    {
      id: 'auftrag-koblenz',
      titel: 'Bestellen für Koblenz: Zylinder für Haustür, Müllnische und Garagentor',
      lead: 'Gehört der Zylinder zu einer Schließanlage, legen Sie der Bestellung die Sicherungskarte bei. Ohne sie fertigen wir weder Schlüssel noch Zylinder dieser Anlage, auch nicht für Nische oder Garage.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-koblenz',
      titel: 'Paketweg an Rhein und Mosel: Zylinder und Schlüssel für Koblenz',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ko-denkmal',
      titel: 'Merkblatt zum Denkmalrecht',
      herausgeber: 'Stadt Koblenz, Untere Denkmalschutzbehörde',
      url: 'https://www.koblenz.de/umwelt-und-planung/stadtplanung/denkmalschutz/denkmalschutzgesetz/merkblatt-zum-denkmalrecht-nov-2022.pdf?cid=2unj',
      stand: 'Stand November 2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ko-164c',
      titel: 'Textfestsetzungen zum Bebauungsplan Nr. 164c „Sanierungsgebiet Ehrenbreitstein“, 2. Änderung',
      herausgeber: 'Stadt Koblenz, Amt für Stadtentwicklung und Bauordnung',
      url: 'https://geoportal.koblenz.de/planvw/b_164c_ae2_text.pdf',
      stand: 'Satzungsfassung April 2019',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Plangebiet 164c in Ehrenbreitstein',
    },
    {
      id: 'ko-b39',
      titel: 'Satzung der Stadt Koblenz über die äußere Gestaltung baulicher Anlagen im Geltungsbereich des Bebauungsplanes Nr. 39: Oberer Moselweißer Hang',
      herausgeber: 'Stadt Koblenz',
      url: 'https://geoportal.koblenz.de/planvw/b_39_gestaltungssatzung.pdf',
      stand: 'Ratsbeschluss 16.07.1987, ausgefertigt 15.09.1987',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Bebauungsplan Nr. 39, Moselweiß',
    },
    {
      id: 'ko-gebuehr',
      titel: 'Satzung der Stadt Koblenz über den Kostenersatz und die Gebührenerhebung beim Einsatz und bei der Inanspruchnahme der Feuerwehr, mit Tarifanlage',
      herausgeber: 'Stadt Koblenz',
      url: 'https://www.koblenz.de/downloads/aemter-und-eigenbetriebe/buero-ob/ortsrecht/06-gebuehren-beitraege-abgaben-entgelte/06-16-gebuehrensatzung-und-kostenersatz-feuerwehr.pdf?cid=288',
      stand: 'Satzung vom 22.12.1995, in Kraft seit 01.01.1996, Tarifanlage vom 06.09.2001',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Koblenz',
    },
    {
      id: 'ko-bb',
      titel: 'Beteiligungsbericht 2024 der Stadt Koblenz, Abschnitt Koblenzer Wohnungsbaugesellschaft mbH',
      herausgeber: 'Stadt Koblenz',
      url: 'https://www.koblenz.de/downloads/aemter-und-eigenbetriebe/presse-und-oeffentlichkeitsarbeit/beteiligungsberichte/beteiligungsbericht-2024.pdf?cid=3fi6',
      stand: 'Geschäftsjahr 2023, S. 15 bis 25',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Koblenz',
    },
    {
      id: 'ko-wohnbau',
      titel: 'Wohnbautätigkeit in Koblenz, Berichtsjahr 2025',
      herausgeber: 'Stadt Koblenz, Kommunalstatistik und Stadtforschung',
      url: 'https://www.koblenz.de/downloads/aemter-und-eigenbetriebe/statistikstelle/bauen-und-wohnen/wohnbaubericht/wohnbautaetigkeit-in-koblenz-2025.pdf?cid=3ooz',
      stand: 'Publikation April 2026, Stichtag 31.12.2025',
      abgerufen: '2026-12-13',
      art: 'statistik',
      gebiet: 'Stadt Koblenz',
    },
  ],
};
