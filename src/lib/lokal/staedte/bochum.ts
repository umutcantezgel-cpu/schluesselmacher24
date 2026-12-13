/*
 * Hub Bochum (Welle 4 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-bochum.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Bochum: Auf dem Stadtserver liegen zwei Fassungen der Anschlussbedingungen der Feuerwehr, Stand 03.2014
 * und Stand 01.01.2027; die neue tritt mit ihrer Veröffentlichung in Kraft. Darum steht der Vergleich der Depotregeln
 * vorn, danach die Schlüsselverwaltung und die Absperrungen im Feuerwehrplan. Dann das Denkmalrecht mit dem
 * Denkmalbereich Langendreer Alter Bahnhof und zuletzt die Bestände von VBW und Ruhr-Universität. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const BOCHUM: StadtHub = {
  slug: 'bochum',
  gemeindeschluessel: '05911000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Bochum: Gebäudehauptschlüssel, Feuerwehrplan und Denkmalbereich',
  kurzantwort:
    'In Bochum gehören ins Schlüsseldepot der Feuerwehr mindestens zwei Gebäudehauptschlüssel, die die Brandmeldezentrale und alle überwachten Bereiche schließen. Nach Bochum versenden wir aus {werkstatt} Zylinder Ihrer Anlage, Gebäudehauptschlüssel und ganze Schließanlagen.',
  informationsgewinn: [
    'Was sich zwischen den Anschlussbedingungen der Feuerwehr Bochum von 03.2014 und der Fassung mit Stand 01.01.2027 beim Schlüsseldepot ändert.',
    'Ab wann die neue Fassung gilt und für welche bestehenden Anlagen.',
    'Welche Schlüssel als Gebäudehauptschlüssel taugen und wer sie nach den Bedingungen verwaltet.',
    'Dass Tore, Schranken und Sperrpfosten im Bochumer Feuerwehrplan mit ihrer Öffnung beschriftet werden.',
    'Wie lange die Untere Denkmalbehörde für eine Erlaubnis braucht und was im Denkmalbereich Langendreer Alter Bahnhof erlaubnispflichtig ist.',
    'Bestand und Wechselquote der VBW zum 31.12.2023 sowie Türen und Räume auf dem Campus der Ruhr-Universität.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'zwei-fassungen-bochum',
      titel: 'Zwei Fassungen der Bochumer Anschlussbedingungen im Vergleich',
      lead: 'Die Feuerwehr Bochum stellt ihre Anschlussbedingungen für Brandmeldeanlagen in einer Fassung von 03.2014 und einer neuen Fassung mit Stand 01.01.2027 bereit. Beim Schlüsseldepot unterscheiden sie sich so.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Schlüsseldepot nach beiden Fassungen',
          spalten: ['Punkt', 'Fassung 03.2014', 'Stand 01.01.2027'],
          zeilen: [
            {
              zellen: [
                'Sicherungszylinder im Depot',
                'Zwei',
                'Mindestens zwei, als Zylinder Ihrer Objektschließung',
              ],
              belege: ['bo-tab-2014', 'bo-tab-2027'],
            },
            {
              zellen: [
                'Gebäudehauptschlüssel',
                'Zwei',
                'Mindestens zwei, untereinander gleich',
              ],
              belege: ['bo-tab-2014', 'bo-tab-2027'],
            },
            {
              zellen: [
                'Weitere Schlüssel je Sicherungszylinder',
                'Zwei',
                'Bis zu drei an einer Sicherungsplombe, einer davon für den Sicherungszylinder',
              ],
              belege: ['bo-tab-2014', 'bo-tab-2027'],
            },
            {
              zellen: [
                'Kennzeichnung',
                'Keine Vorgabe',
                'Jeder hinterlegte Schlüssel mit Beschriftungsanhänger',
              ],
              belege: ['bo-tab-2014', 'bo-tab-2027'],
            },
            {
              zellen: [
                'Umstellschloss der Innentür',
                'Bestellt der Betreiber direkt beim Hersteller, eingesetzt von der Errichterfirma',
                'Schließung „Feuerwehr Bochum“, bestellt über den Errichter, geliefert an die Feuerwehr',
              ],
              belege: ['bo-tab-2014', 'bo-tab-2027'],
            },
          ],
          fussnote: 'Sicherungszylinder halten die Schlüssel im Depot fest und überwachen sie, das Umstellschloss verschließt die Innentür und wird auf die Schließung der Feuerwehr eingestellt. Die Kosten für beides trägt nach beiden Fassungen der Betreiber.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die neue Fassung tritt nach ihrem Kapitel 12 mit der Veröffentlichung durch die Feuerwehr in Kraft und ersetzt alle bisherigen. Sie gilt für jeden Neuanschluss und für bestehende Anlagen, sobald sie geändert oder erweitert werden.',
              belege: ['bo-tab-2027'],
            },
            {
              text: 'Wer die Schließungen der Feuerwehr bestellt, beschreibt die neue Fassung nicht einheitlich. Für die Bedieneinrichtungen nennt sie den Betreiber, in Kapitel 8 den Errichter.',
              belege: ['bo-tab-2027'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie eine neue Anlage oder ändern Sie eine bestehende, rechnen Sie mit der neuen Fassung: zwei gleiche Gebäudehauptschlüssel. Je Sicherungszylinder kommen bis zu drei weitere Schlüssel an einer Plombe dazu, einer davon für den Sicherungszylinder. Welche Fassung für Ihr Objekt gilt und wer bestellt, klären Sie im Planungsgespräch mit der Feuerwehr.',
        },
      ],
    },
    {
      id: 'schluesselverwaltung-bochum',
      titel: 'Gebäudehauptschlüssel und Schlüsselverwaltung',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Stand 01.01.2027, Kapitel 2.3',
              geltung: 'Reichweite',
              text: 'Die hinterlegten Schlüssel müssen der Feuerwehr den direkten Zugang zur Brandmeldezentrale und zu allen überwachten Bereichen der Anlage geben.',
              belege: ['bo-tab-2027'],
            },
            {
              fundstelle: 'Stand 01.01.2027, Kapitel 8',
              geltung: 'Verwaltung',
              text: 'Für die Schlüsselverwaltung und ihre Aktualität ist der Betreiber verantwortlich. Änderungen an Depot, Freischaltelement (dem Schalter, mit dem die Feuerwehr das Depot öffnet) oder Schließsystemen stimmt er mit der Feuerwehr ab, Änderungen an den Schlüsseln unverzüglich.',
              belege: ['bo-tab-2027'],
            },
            {
              fundstelle: 'Stand 01.01.2027, Kapitel 6 und 8',
              geltung: 'Laufkartenschrank',
              text: 'Die Laufkarten liegen in einem gekennzeichneten Schrank mit CL1-Schließung, der Platz für mindestens zwei vollständige Sätze bietet. Diese Schließung ist frei erhältlich; der Errichter beschafft und baut sie ein.',
              belege: ['bo-tab-2027'],
            },
          ],
          hinweis: 'In eigenen Worten nach der Fassung mit Stand 01.01.2027.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Gebäudehauptschlüssel ist in einer Schließanlage der Schlüssel, der über alle Türen zur Zentrale und zu den überwachten Bereichen schließt, meist der Hauptschlüssel. Legen Sie im Schließplan fest, welcher das ist, und bestellen Sie ihn zweimal gleich für das Depot.',
        },
      ],
    },
    {
      id: 'absperrungen-feuerwehrplan-bochum',
      titel: 'Tore, Schranken und Sperrpfosten im Feuerwehrplan',
      lead: 'Der Leitfaden der Stadt Bochum zur Erstellung von Feuerwehrplänen, Stand Januar 2025, verlangt die Öffnung jeder Absperrung im Plan.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Leitfaden Feuerwehrpläne, Übersichtsplan, Buchstabe d',
              geltung: 'Übersichtsplan',
              text: 'Absperrungen in Zufahrten, Einfriedungen und auf dem Grundstück, etwa Tore, Schranken und Sperrpfosten, erhalten im Plan ein rot umrandetes Textfeld. Es beschreibt, wie sie sich öffnen lassen, zum Beispiel mit Dreikant oder Feuerwehrschließung.',
              belege: ['bo-leitfaden-fwp'],
            },
            {
              fundstelle: 'Leitfaden Feuerwehrpläne, Prüfliste',
              geltung: 'Prüfung',
              text: 'Die Prüfliste fragt, ob Zufahrten, Tore, Schranken und Sperrpfosten mit ihrer Öffnungsmöglichkeit dargestellt sind.',
              belege: ['bo-leitfaden-fwp'],
            },
          ],
          hinweis: 'Der Leitfaden schreibt keine bestimmte Schließung vor. Er verlangt, dass die Öffnung im Plan steht.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Sichern Sie ein Tor oder einen Sperrpfosten nur mit einem Zylinder Ihrer Anlage, kommt die Feuerwehr ohne Schlüssel nicht durch. Das Textfeld im Plan bleibt dann ohne Öffnungsweg. Klären Sie daher vor dem Kauf, wie die Feuerwehr die Absperrung öffnet, und übernehmen Sie die Antwort in den Plan.',
        },
      ],
    },
    {
      id: 'denkmal-langendreer-bochum',
      titel: 'Denkmalrechtliche Erlaubnis und der Denkmalbereich Langendreer Alter Bahnhof',
      lead: 'Die Untere Denkmalbehörde gehört in Bochum zum Amt für Stadtplanung und Wohnen. Mit der Eintragung in die Denkmalliste wird nach Angabe der Stadt jede Maßnahme im und am Denkmal erlaubnispflichtig.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Kleinere Maßnahmen beantragen Sie in der Regel schriftlich mit den Vordrucken der Behörde. Die Stadt nennt eine Bearbeitungszeit von höchstens drei Monaten, die Sie einplanen sollten. Begonnen werden darf erst mit der schriftlichen Erlaubnis.',
              belege: ['bo-denkmal'],
            },
            {
              text: 'Wer Steuererleichterungen nutzen will, braucht eine Bescheinigung, für die Gebühren anfallen. Voraussetzung ist der Erlaubnisbescheid nach § 9 Denkmalschutzgesetz.',
              belege: ['bo-denkmal'],
            },
          ],
        },
        {
          art: 'zwischentitel',
          text: 'Langendreer Alter Bahnhof',
        },
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Denkmalbereichssatzung, Erläuterung der Stadt',
              geltung: 'Gebiet',
              text: 'Die Satzung ist am 19.11.2018 in Kraft getreten. Sie schützt Grundriss, Gebäude und Raumstruktur des Viertels um das Straßendreieck aus Ümminger Straße, Mansfelder Straße und Alter Bahnhofstraße, das im Wesentlichen zwischen 1860 und 1918 entstand.',
              belege: ['bo-langendreer-seite'],
            },
            {
              fundstelle: 'Denkmalbereichssatzung, § 4 Abs. 2',
              geltung: 'Fassaden',
              text: 'Typisch für die Bauten dieser Zeit sind stehende Fenster- und Türformate. Auch Gebäude der vierten Kategorie, auf die sich das Schutzziel nicht vorrangig erstreckt, unterliegen wegen ihrer Lage der Erlaubnispflicht.',
              belege: ['bo-langendreer-satzung'],
            },
            {
              fundstelle: 'Denkmalbereichssatzung, §§ 6 und 7',
              geltung: 'Erlaubnis',
              text: 'Wer im Bereich bauliche Anlagen verändern will, braucht die Erlaubnis der Unteren Denkmalbehörde, unabhängig von baurechtlichen Genehmigungen und auch bei genehmigungsfreien Vorhaben.',
              belege: ['bo-langendreer-satzung'],
            },
          ],
          hinweis: 'In eigenen Worten nach Satzung und Erläuterung der Stadt.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Wollen Sie in Langendreer Schloss, Beschlag oder Tür ändern, klären Sie zuerst die Erlaubnis. Stellen Sie den Antrag früh, denn die Stadt rechnet mit bis zu drei Monaten. Die Bestellung bei uns hat bis dahin Zeit.',
        },
      ],
    },
    {
      id: 'vbw-ruhr-universitaet-bochum',
      titel: 'VBW und Ruhr-Universität: Wohnungen, Türen, Räume',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Die Zahlen beschreiben die Größe zweier Bochumer Bestände; Aufträge an uns stecken nicht darin.',
          eintraege: [
            {
              art: 'vbw-wohnungen',
              zahl: '12.936',
              einheit: 'eigene Wohnungen der VBW zum 31.12.2023',
              text: 'Verwaltet hat die VBW 13.096 Wohnungen. Die Fluktuationsquote lag 2023 bei 6,6 Prozent, nach 7,0 Prozent im Vorjahr, mit 838 Kündigungen im Jahr.',
              belege: ['bo-vbw-2023'],
              folge: 'Jede Kündigung bedeutet eine Schlüsselübergabe. Fehlt danach ein Schlüssel, fertigen wir den Ersatz nur gegen den Berechtigungsnachweis, den der Bestellweg unten nennt.',
            },
            {
              art: 'rub-tueren',
              zahl: '72.000',
              einheit: 'Türen auf dem Campus der Ruhr-Universität, nach ihrer Seite mit Zahlen und Fakten',
              text: 'Dazu kommen 28.000 Räume. Eingeschrieben sind nach derselben Seite 37.653 Studierende.',
              belege: ['bo-rub-fakten'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-bochum',
      titel: 'Gebäudehauptschlüssel und Zylinder für Bochum bestellen',
      lead: 'Wer in Bochum eine Anlage mit Brandmeldeanlage neu plant, schickt uns den Schließplan als Anfrage. Ersatzzylinder und Schlüssel nach Code gibt es direkt im Shop.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-bochum',
      titel: 'Versand nach Bochum, Werkstatt in {werkstatt}',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'bo-tab-2027',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen im Zuständigkeitsbereich der Stadt Bochum',
      herausgeber: 'Stadt Bochum, Feuerwehr und Rettungsdienst',
      url: 'https://www.bochum.de/C125830C0042AB74/vwContentByKey/W2BJ2DFA910BOCMDE/$FILE/Anschlussbedingungen_FW_Bochum.pdf',
      stand: 'Stand 01.01.2027',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bo-tab-2014',
      titel: 'Anschlussbedingungen für die Aufschaltung von Brandmeldeanlagen an die Brandmeldeempfangszentrale der Feuerwehr',
      herausgeber: 'Stadt Bochum, Feuerwehr und Rettungsdienst',
      url: 'https://www.bochum.de/C125830C0042AB74/vwContentByKey/8B76C60F06D63B34C12584B600358104/$FILE/Anschlussbedingungen.pdf',
      stand: 'Stand 03.2014',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bo-leitfaden-fwp',
      titel: 'Leitfaden Erstellung von Feuerwehrplänen',
      herausgeber: 'Stadt Bochum, Feuerwehr und Rettungsdienst',
      url: 'https://www.bochum.de/C125830C0042AB74/vwContentByKey/W2BXENMB624BOCMDE/$FILE/Leitfaden_Feuerwehrplaene.pdf',
      stand: 'Stand Januar 2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bo-denkmal',
      titel: 'Denkmalschutz und Denkmalpflege',
      herausgeber: 'Stadt Bochum, Amt für Stadtplanung und Wohnen',
      url: 'https://www.bochum.de/amt-fuer-stadtplanung-und-wohnen/Dienstleistungen-und-Infos/Denkmalschutz-/-Denkmalpflege',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'bo-langendreer-seite',
      titel: 'Denkmalbereich Langendreer Alter Bahnhof',
      herausgeber: 'Stadt Bochum',
      url: 'https://www.bochum.de/Denkmalschutz-/-Denkmalpflege/Denkmalliste-der-Stadt-Bochum/Denkmalbereich-Langendreer',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'bo-langendreer-satzung',
      titel: 'Satzung über den Denkmalbereich Langendreer Alter Bahnhof',
      herausgeber: 'Stadt Bochum',
      url: 'https://www.bochum.de/C125830C0042AB74/vwContentByKey/W2B6JFU4251BOCMDE/$File/Denkmalbereichssatzung_Langendreer.pdf',
      stand: 'in Kraft seit 19.11.2018',
      abgerufen: '2026-12-12',
      art: 'satzung',
      gebiet: 'Denkmalbereich Langendreer Alter Bahnhof, Bochum',
    },
    {
      id: 'bo-vbw-2023',
      titel: 'Jahresabschluss 2023',
      herausgeber: 'VBW Bauen und Wohnen GmbH',
      url: 'https://www.vbw-bochum.de/fileadmin/user_upload/Geschaeftsberichte/VBW-Digitaler-Geschaeftsbericht-2023/img/pdf/VBW_Jahresabschluss_2023.pdf',
      stand: 'Geschäftsjahr 2023',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bo-rub-fakten',
      titel: 'Facts and figures',
      herausgeber: 'Ruhr-Universität Bochum',
      url: 'https://uni.ruhr-uni-bochum.de/en/facts-and-figures',
      stand: 'Rev. Mai 2026',
      abgerufen: '2026-12-12',
      art: 'statistik',
    },
  ],
};
