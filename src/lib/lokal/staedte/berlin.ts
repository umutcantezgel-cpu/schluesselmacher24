/*
 * Hub Berlin (Welle 2 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-berlin.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Berlin: Die Stadt der Mietshäuser beginnt mit dem Berliner Schlüssel, dem Durchsteckschloss mit
 * Schließzwang, und was ein Tausch bedeutet. Danach die Denkmalgenehmigung beim Bezirk mit den Fristen des
 * Schneller-Bauen-Gesetzes, die Schlüsselregeln der Berliner Feuerwehr (FSD 3, Schlüsselschrank), die Sperren auf
 * Feuerwehrflächen, die Türen beim Dachausbau im Altbau und die landeseigenen Wohnungen. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const BERLIN: StadtHub = {
  slug: 'berlin',
  gemeindeschluessel: '11000000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Berlin: vom Berliner Schlüssel zur Schließanlage',
  kurzantwort:
    'In manchen Berliner Mietshäusern schließt noch ein Durchsteckschloss mit Berliner Schlüssel die Haustür, und wer es an einem Denkmal ersetzt, braucht in der Regel die Genehmigung der Denkmalbehörde im Bezirk. Nach Berlin kommen Schließanlagen, Zylinder und Schlüssel per Versand aus unserer Werkstatt in {werkstatt}.',
  informationsgewinn: [
    'Was der Berliner Schlüssel ist, woher er stammt und warum ein Durchsteckschloss an Ausgängen und Fluchtwegen nicht passt, mit der Folge für den Tausch im ganzen Haus.',
    'Die Schlüsselregeln der Berliner Feuerwehr: höchstens drei Schlüssel im FSD 3, nur Umstellschloss, eigener Vertrag, Schlüsselschrank mit bis zu 60 Bereichsschlüsseln, mit Folge für den Schließplan.',
    'Wie Poller, Ketten, Schranken und Tore auf Berliner Feuerwehrflächen zu öffnen sein müssen (Dreikant, Bolzenschneider bis 6 mm, Notbedienung), mit Folge für Zylinder an Sperren.',
    'Die Denkmalgenehmigung beim Bezirk mit den Fristen nach dem Schneller-Bauen-Gesetz und der neuen Ermächtigung für genehmigungsfreie Maßnahmen.',
    'Wann Türen beim Dachausbau im Altbau nach § 48 Abs. 6 BauO Bln feuerhemmend, rauchdicht und selbstschließend sein müssen, damit die Erleichterung gilt.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'berliner-schluessel',
      titel: 'Der Berliner Schlüssel: Schließzwang an der Haustür',
      lead: 'In manchen Berliner Mietshäusern schließt die Haustür noch ein Durchsteckschloss. Was es leistet und wo es an Grenzen stößt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Der Berliner Schlüssel hat an beiden Enden den gleichen Bart. Nach dem Aufschließen schiebt man ihn durch das Schloss auf die andere Seite der Tür und kann ihn dort erst abziehen, wenn die Tür wieder verschlossen ist. Als Erfinder nennt das Museum der Dinge den Berliner Schlossermeister Johann Schweiger, als Hersteller ab 1912 die Firma Albert Kerfin & Co.',
              belege: ['museum-berliner-schluessel'],
            },
            {
              text: 'Tagsüber schaltete ein Hauswartschlüssel den Schließzwang ab. Nach dem Mauerbau konnte Kerfin nicht mehr in den Ostteil der Stadt liefern, dort verschwanden die Schlösser nach und nach. So schrieb es der Berliner Mieterverein 2005.',
              belege: ['mieterverein-doppelschluessel'],
            },
            {
              text: 'Heute ist das Durchsteckschloss nach BauNetz Wissen nur noch sehr selten zu finden. Weil ohne den Doppelbartschlüssel niemand hinein oder hinaus kommt, hält das Fachportal es für Ausgänge von Mehrfamilienhäusern und für Fluchtwege nicht für geeignet und nennt Panikschlösser als heutige Lösung.',
              belege: ['baunetz-durchsteckschloss'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer ein Durchsteckschloss ersetzt, wechselt die Schließung des ganzen Hauses, denn jede Mietpartei braucht danach einen neuen Haustürschlüssel. Planen Sie Haustür, Hoftür und Keller deshalb gemeinsam in einem Schließplan, zählen Sie vorher alle Parteien und klären Sie, ob das Haus ein Denkmal ist.',
        },
        {
          art: 'verweis',
          href: '/tuer-und-schliesstechnik/panik-und-fluchttuertechnik',
          text: 'Panik- und Fluchttürtechnik',
          erklaerung: 'Wie ein Panikschloss von innen ohne Schlüssel öffnet. Den Einbau oder die Prüfung vor Ort, die die Seite beschreibt, bieten wir in Berlin nicht an.',
        },
      ],
    },
    {
      id: 'denkmal-im-bezirk',
      titel: 'Denkmal in Berlin: Genehmigung beim Bezirk',
      lead: 'Ob ein Haus Denkmal ist, steht in der Berliner Denkmalliste. Über Änderungen entscheidet der Bezirk, in dem es steht.',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Wer in Berlin über Änderungen an Denkmalen entscheidet',
          eintraege: [
            {
              thema: 'Denkmale in einem der zwölf Bezirke',
              stelle: 'Untere Denkmalschutzbehörde des Bezirks',
              hinweis: 'Sie nimmt Anträge an, berät Bauherren und entscheidet im Einvernehmen mit dem Landesdenkmalamt.',
              belege: ['berlin-ud'],
            },
            {
              thema: 'Bundesministerien und besondere Bundesbauten',
              stelle: 'Landesdenkmalamt Berlin',
              hinweis: 'In diesen Fällen genehmigt das Landesdenkmalamt unmittelbar.',
              belege: ['lda-antrag'],
            },
            {
              thema: 'Denkmalgeschütztes Vermögen der Stiftung Preußische Schlösser und Gärten',
              stelle: 'Stiftung Preußische Schlösser und Gärten Berlin-Brandenburg',
              hinweis: 'Die Stiftung übernimmt hier Aufgaben einer Unteren Denkmalschutzbehörde.',
              belege: ['berlin-ud'],
            },
            {
              thema: 'Verbindliche Auskunft, ob ein Haus Denkmal ist',
              stelle: 'Landesdenkmalamt Berlin',
              hinweis: 'Es führt die Denkmalliste. Die Angaben der Denkmaldatenbank im Netz sind keine rechtsverbindliche Auskunft.',
              belege: ['lda-faq'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Nach § 11 Abs. 1 DSchG Bln dürfen Denkmale nur mit Genehmigung in ihrem Erscheinungsbild verändert, instand gesetzt oder wiederhergestellt werden. Das Landesdenkmalamt zählt Reparaturen und Erneuerungen ausdrücklich dazu und schreibt, dass auch die Innenausstattung eines Gebäudes zum Denkmal gehören kann, wenn die Denkmalliste sie nicht eigens nennt. Die Arbeiten dürfen erst beginnen, wenn die Genehmigung erteilt ist.',
              belege: ['lda-antrag'],
            },
            {
              text: 'Seit dem Schneller-Bauen-Gesetz prüft die Behörde binnen vier Wochen, ob die Unterlagen vollständig sind, und entscheidet binnen drei Monaten (§ 12 Abs. 1a DSchG Bln). Das Gesetz für einfaches Bauen, vom Abgeordnetenhaus am 2. Juli 2026 beschlossen, ermächtigt die Senatsverwaltung, genehmigungsfreie Maßnahmen durch Rechtsverordnung aufzulisten (§ 11b DSchG Bln).',
              belege: ['lda-ueberblick'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Steht Ihr Haus in der Denkmalliste, fragen Sie die Untere Denkmalschutzbehörde Ihres Bezirks, bevor an Haustür, Hoftor oder Wohnungstür ein Schloss, ein Beschlag oder ein Durchsteckschloss ersetzt wird. Gibt es die Liste genehmigungsfreier Maßnahmen, sehen Sie nach, ob Ihr Vorhaben darauf steht.',
        },
      ],
    },
    {
      id: 'feuerwehr-berlin',
      titel: 'Schlüssel für die Berliner Feuerwehr: FSD 3 und Schlüsselschrank',
      lead: 'Wird zu einer auf die Berliner Feuerwehr aufgeschalteten Brandmeldeanlage ein Feuerwehr-Schlüsseldepot 3 eingerichtet, gelten für die Objektschlüssel die Anschlussbedingungen vom 17. September 2022. Das Depot braucht einen eigenen Vertrag.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Vorgaben der Berliner Feuerwehr zu Schlüsseln',
          spalten: ['Thema', 'Vorgabe'],
          zeilen: [
            {
              zellen: ['Schlüssel im FSD 3', 'Höchstens drei Schlüssel. Aktive Transponder nur nach vorheriger Absprache mit der Berliner Feuerwehr.'],
              belege: ['bf-anschluss'],
            },
            {
              zellen: ['Schloss des Depots', 'Ausschließlich ein Umstellschloss. Die Feuerwehr baut es am Tag der Anschaltung mit der „Schließung Berliner Feuerwehr“ ein.'],
              belege: ['bf-anschluss'],
            },
            {
              zellen: ['Vertrag', 'Das Depot setzt einen eigenen Vertrag mit der Berliner Feuerwehr voraus. Nach einer Kündigung schließt sie das Umstellschloss neutral, und das Depot ist erkennbar außer Betrieb zu setzen oder abzubauen.'],
              belege: ['bf-anschluss'],
            },
            {
              zellen: ['Schlüsseltausch', 'Wer die Schlüssel im Depot auswechselt, zeigt das der Berliner Feuerwehr an.'],
              belege: ['bf-anschluss'],
            },
            {
              zellen: ['Bedienfeld und Anzeige', 'Die Türen von Erstinformationsstelle, Feuerwehr-Anzeigetableau und Feuerwehr-Bedienfeld haben je ein Kastenschloss für einen Halbzylinder nach DIN 18252.'],
              belege: ['bf-anschluss'],
            },
            {
              zellen: ['Raum der Brandmelderzentrale', 'Ist er verschlossen, liegt sein Schlüssel in der ständig besetzten Stelle, oder er passt zum Objektschlüssel im Depot.'],
              belege: ['bf-anschluss'],
            },
            {
              zellen: ['Feuerwehr-Schlüsselschrank', 'Nur zusammen mit einem FSD 3. Bis zu 60 Bereichsschlüssel, Steckplätze 80 bis 180 cm über dem Boden, Notfreigabe über einen Profilhalbzylinder mit der Schließung der Berliner Feuerwehr.'],
              belege: ['bf-schluesselschrank'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Drei Schlüssel müssen der Feuerwehr reichen, um überall hinzukommen. Planen Sie in der Schließanlage einen Generalschlüssel, der alle Wege der Feuerwehr öffnet, und den Raum der Brandmelderzentrale gleich mit. Sollen viele Bereiche getrennt bleiben, sieht die Berliner Feuerwehr dafür den Schlüsselschrank vor. Erneuern Sie die Schließanlage, melden Sie auch den Tausch der Depot-Schlüssel.',
        },
      ],
    },
    {
      id: 'feuerwehrflaechen',
      titel: 'Poller, Schranken und Tore auf Feuerwehrflächen',
      lead: 'Das Merkblatt der Berliner Feuerwehr zu Flächen für die Feuerwehr, Stand Juni 2026, sagt, wie Sperren auf diesen Flächen zu öffnen sein müssen.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Merkblatt Flächen für die Feuerwehr, Abschnitt 2.4',
              geltung: 'Sperrbalken, Ketten, Sperrpfosten',
              text: 'Zulässig nur mit einem Dreikant nach DIN 3223 oder wenn die Feuerwehr sie mit einfachen Mitteln öffnen kann. Genannt sind der Überflurhydrantenschlüssel Typ A, das Feuerwehrbeil und ein Bolzenschneider für Bügel bis 6 mm. Umgelegte Sperrpfosten sind höchstens 8 cm hoch.',
              belege: ['bf-flaechen'],
            },
            {
              fundstelle: 'Merkblatt Flächen für die Feuerwehr, Abschnitt 2.4',
              geltung: 'Tore und Schranken mit Antrieb',
              text: 'Auch bei Ausfall von Netzstrom oder Hydraulik muss die Feuerwehr sie öffnen und offen festsetzen können, rasch und ohne besondere Hilfsmittel. Eine Bedienungsanweisung für den Notbetrieb liegt vor Ort bereit.',
              belege: ['bf-flaechen'],
            },
          ],
          hinweis: 'In eigenen Worten wiedergegeben. Maßgeblich ist das Merkblatt in der jeweils geltenden Fassung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Poller oder ein Tor, das sich nur mit einem Profilzylinder öffnen lässt, passt nicht zu diesen Regeln. Wählen Sie Sperren mit Dreikant, auch wenn für den Alltag zusätzlich ein Zylinder Ihrer Schließanlage dazukommt. Ketten sichern Sie nur mit Bügelschlössern, deren Bügel nicht stärker als 6 mm ist.',
        },
      ],
    },
    {
      id: 'dachausbau-altbau',
      titel: 'Dachausbau im Altbau: wann Türen Feuerschutz brauchen',
      lead: 'Die Bauordnung für Berlin erleichtert den Ausbau von Dachgeschossen in bestehenden Häusern und knüpft das an Türen am Treppenraum. Grundlage ist die Synopse der Senatsverwaltung zum Siebten Änderungsgesetz vom 21. Januar 2026.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: '§ 48 Abs. 6 Satz 1 BauO Bln',
              geltung: 'Dachausbau oder Aufstockung, durch die ein Haus in Gebäudeklasse 4 kommt',
              text: 'Für die bestehende Konstruktion genügen die Anforderungen der Gebäudeklasse 3, wenn unter anderem die Türen vom Treppenraum zu den Kellern mindestens feuerhemmend, rauchdicht und selbstschließend sind. Die Wohnungstüren der neuen Wohnungen müssen das ebenfalls sein, wenn Treppe oder Bekleidungen im Treppenraum brennbar sind oder die übrigen Türen dort nicht § 35 Abs. 6 entsprechen.',
              belege: ['bauo-bln-synopse'],
            },
            {
              fundstelle: '§ 35 Abs. 6 Satz 1 BauO Bln',
              geltung: 'Türen am notwendigen Treppenraum',
              text: 'Kellertüren müssen danach mindestens feuerhemmend, rauchdicht und selbstschließend sein, Türen zu notwendigen Fluren rauchdicht und selbstschließend. Eine Wohnungstür am Treppenraum muss mindestens dicht schließen und selbst zufallen.',
              belege: ['bauo-bln-synopse'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Synopse der Senatsverwaltung. Sie ist eine Gegenüberstellung von altem und neuem Text, keine amtliche Fassung.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Bekommt ein Altbau beim Dachausbau neue Wohnungs- oder Kellertüren mit Feuerschutz, gehören Schloss und Zylinder zur Tür und zu ihrem Nachweis. Fragen Sie den Türhersteller, welche Zylinder er zulässt, bevor Sie die Schließanlage für das ganze Haus bestellen.',
        },
      ],
    },
    {
      id: 'landeseigene-wohnungen',
      titel: 'Landeseigene Wohnungsunternehmen in Berlin',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Wir nennen Einrichtungen und Zahlen nur, um den Bestand der Stadt einzuordnen. Über unsere Kunden sagt dieser Abschnitt nichts.',
          eintraege: [
            {
              art: 'lwu-bestand',
              zahl: '374.472',
              einheit: 'Wohnungen der sechs landeseigenen Gesellschaften am 31.12.2025',
              text: 'So viele Wohnungen hatten die sechs landeseigenen Wohnungsbaugesellschaften ohne die Berlinovo zum Jahresende 2025. Mit den kooperationsrelevanten Wohnungen der Berlinovo waren es 404.170.',
              belege: ['senat-lwu-2025'],
              folge: 'In Beständen dieser Größe zählt, dass nur berechtigte Stellen Schlüssel nachbestellen. Zylinder mit Sicherungskarte binden jede Nachbestellung an die Karte.',
            },
            {
              art: 'lwu-zukauf',
              zahl: '4.609',
              einheit: 'zugekaufte Wohnungen im Jahr 2025',
              text: 'Neben 4.692 neu gebauten Wohnungen kamen 2025 diese Wohnungen durch Zukauf zu den sechs Gesellschaften.',
              belege: ['senat-lwu-2025'],
              folge: 'Zugekaufte Häuser bringen ihre alte Schließung mit. Wer sie in eine bestehende Anlage aufnimmt, braucht für jedes Haus einen eigenen Schließplan und Zylinder, die zur Anlage passen.',
            },
          ],
        },
      ],
    },
    {
      id: 'bestellen-berlin',
      titel: 'So bestellen Sie aus Berlin',
      lead: 'Ersatz für ein Durchsteckschloss oder eine ganze Schließanlage bestellen Sie im Shop oder per vollständiger Anfrage. Für Schlüssel nennt jeder Weg den Nachweis, den wir vorher sehen müssen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-nach-berlin',
      titel: 'Versand aus {werkstatt} nach Berlin',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'museum-berliner-schluessel',
      titel: 'Ding des Monats Juli 2017: Berliner Schlüssel',
      herausgeber: 'Werkbundarchiv, Museum der Dinge',
      url: 'https://museumderdinge.de/ding-des-monats/berliner-schluessel/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'mieterverein-doppelschluessel',
      titel: 'Der Siegeszug des Doppelschlüssels',
      herausgeber: 'Berliner Mieterverein, MieterMagazin 11/2005',
      url: 'https://www.berliner-mieterverein.de/magazin/online/mm1105/110519.htm',
      stand: 'Artikel vom 28.11.2005',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'baunetz-durchsteckschloss',
      titel: 'Durchsteckschloss: Türschloss mit Schließzwang',
      herausgeber: 'BauNetz Wissen, Fenster und Türen',
      url: 'https://www.baunetzwissen.de/drucken/durchsteckschloss-8665821',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'berlin-ud',
      titel: 'Untere Denkmalschutzbehörden',
      herausgeber: 'Senatsverwaltung für Stadtentwicklung, Bauen und Wohnen Berlin',
      url: 'https://www.berlin.de/sen/stadtentwicklung/denkmal/untere-denkmalschutzbehoerden/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'lda-antrag',
      titel: 'Antrag auf denkmalrechtliche Genehmigung',
      herausgeber: 'Landesdenkmalamt Berlin',
      url: 'https://www.berlin.de/landesdenkmalamt/service/antrag-auf-denkmalrechtliche-genehmigung/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'lda-faq',
      titel: 'Häufig gestellte Fragen',
      herausgeber: 'Landesdenkmalamt Berlin',
      url: 'https://www.berlin.de/landesdenkmalamt/service/faq/',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'lda-ueberblick',
      titel: 'Landesgesetzliche Entwicklungen im Denkmalrecht 2023-26',
      herausgeber: 'Landesdenkmalamt Berlin',
      url: 'https://www.berlin.de/landesdenkmalamt/_assets/pdf-und-zip/service/ueberblick_denkmalschutzrechtliche_entwicklungen_2023-26.pdf',
      stand: 'Stand 08/2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bf-anschluss',
      titel: 'Merkblatt Anschlussbedingungen für die Aufschaltung von nicht öffentlichen Brandmeldeanlagen an die Alarmempfangsstelle in der Leitstelle der Berliner Feuerwehr',
      herausgeber: 'Berliner Feuerwehr',
      url: 'https://www.berliner-feuerwehr.de/fileadmin/bfw/dokumente/VB/Merkblaetter/Merkblatt_Anschlussbedingungen.pdf',
      stand: '17.09.2022, veröffentlicht im Amtsblatt für Berlin Nr. 39 vom 30.09.2022, Dokument Version 1 vom 27.06.2023',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bf-schluesselschrank',
      titel: 'Merkblatt zu Feuerwehr-Schlüsselschränken',
      herausgeber: 'Berliner Feuerwehr, Vorbeugender Brand- und Gefahrenschutz',
      url: 'https://www.berliner-feuerwehr.de/fileadmin/bfw/dokumente/VB/Merkblaetter/M_Feuerwehr_Schluesselschrank.pdf',
      stand: 'Stand 07/2019',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bf-flaechen',
      titel: 'Merkblatt Flächen für die Feuerwehr',
      herausgeber: 'Berliner Feuerwehr',
      url: 'https://www.berliner-feuerwehr.de/fileadmin/bfw/dokumente/VB/Merkblaetter/Merkblatt_Flaechen_fuer_die_Feuerwehr.pdf',
      stand: 'Stand 06.2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bauo-bln-synopse',
      titel: 'Synopse zur Änderung der Bauordnung für Berlin (BauO Bln) durch das Siebte Gesetz zur Änderung der Bauordnung Berlin und Artikel 3 Schneller-Bauen-Gesetz',
      herausgeber: 'Senatsverwaltung für Stadtentwicklung, Bauen und Wohnen, Oberste Bauaufsicht',
      url: 'https://www.berlin.de/sen/stadt/_assets/service/rechtsvorschriften/bereich-bauen/synopseaendbauobln_durch7aendgundart3sbg.pdf',
      stand: 'Siebtes Änderungsgesetz vom 21.01.2026, in Kraft seit 04.02.2026',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'senat-lwu-2025',
      titel: 'Landeseigene Wohnungsbaugesellschaften erhöhen Bestand an Wohnungen',
      herausgeber: 'Der Regierende Bürgermeister von Berlin, Senatskanzlei',
      url: 'https://www.berlin.de/rbmskzl/aktuelles/pressemitteilungen/2026/pressemitteilung.1672180.php',
      stand: 'Pressemitteilung vom 19.05.2026, Stichtag 31.12.2025',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
  ],
};
