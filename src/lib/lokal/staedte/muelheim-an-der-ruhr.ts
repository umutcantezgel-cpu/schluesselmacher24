/*
 * Hub Mülheim an der Ruhr (Welle 9 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-muelheim-an-der-ruhr.md. `{werkstatt}` setzt
 * die Seite aus den Einstellungen ein.
 *
 * Gliederung für Mülheim: Die Anschlussbedingungen der Berufsfeuerwehr machen eine Generalschließanlage zur Bedingung
 * und verlangen für Transponder im Depot Nachweise bis zum Explosionsschutz. Das trägt die ersten beiden Abschnitte.
 * Danach eine Tabelle, wer an welcher Stelle welchen Schlüssel hat, weil der Betreiber für mehrere Feuerwehrzylinder
 * zahlt und keinen Schlüssel bekommt. Die Depotvereinbarung folgt als Schrittfolge vom Versicherer bis zur
 * Rückstellung der Schließung bei der Kündigung. Dann ein Denkmallistenblatt aus einer Zechenkolonie und der Anteil der Wohnungen in
 * Mehrfamilienhäusern nach der NRW.BANK. Eine Gestaltungssatzung mit Türregeln haben wir nicht gefunden; die Seite sagt
 * das. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const MUELHEIM_AN_DER_RUHR: StadtHub = {
  slug: 'muelheim-an-der-ruhr',
  gemeindeschluessel: '05117000',
  stand: '2026-12-13',
  titel: 'Generalschließanlage nach Vorgabe der Feuerwehr Mülheim an der Ruhr: Depot, Transponder und Vereinbarung',
  kurzantwort:
    'Ist die Brandmeldeanlage Ihres Mülheimer Gebäudes auf die Feuerwehr aufgeschaltet, braucht das Objekt eine Generalschließanlage, und ins Depot kommen grundsätzlich zwei Generalschlüssel. Diese Anlage bauen wir in {werkstatt} nach Ihrem Schließplan, Nachschlüssel für eine vorhandene Anlage nur gegen deren Sicherungskarte, die Ihre Berechtigung belegt.',
  informationsgewinn: [
    'Dass die Feuerwehr Mülheim für aufgeschaltete Brandmeldeanlagen ausdrücklich eine Generalschließanlage verlangt, mit grundsätzlich zwei Generalschlüsseln im Depot, die je ein Zylinder der Objektschließanlage überwacht, und höchstens drei Schließungen im Objekt.',
    'Welche Bedingungen ein Transponder im Mülheimer Depot erfüllen muss: verklebtes Gehäuse IP 66, regelmäßige Funktionsprüfung, zugelassene Aufnahme ohne Hilfszylinder, Prüfung nach den genannten Normen zum Explosionsschutz.',
    'Wer an Depot-Innentür, Freischaltelement, Leiterhalterung, Doppelboden-Hebergehäuse und Informationssystem welche Schließung hat, wer sie bezahlt und dass der Betreiber für den Zylinder am Freischaltelement keinen Schlüssel bekommt.',
    'Wie die Depotvereinbarung abläuft: Anzeige beim Versicherer, Einlegen der Schlüssel mit Protokoll, gebührenpflichtige Wartung mit der Feuerwehr, Kündigung mit vier Wochen Frist und Rückstellung der Schließung in ihre Ausgangsstellung.',
    'Wie hoch der Anteil der Wohnungen in Mehrfamilienhäusern in Mülheim im Vergleich zum Land ist.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'generalschliessanlage-muelheim',
      titel: 'Generalschließanlage als Bedingung der Feuerwehr Mülheim an der Ruhr',
      lead: 'Im Alarmfall will die Feuerwehr ohne Gewalt an jeden Teil der Brandmeldeanlage kommen. Deshalb schreibt sie die Generalschließanlage vor.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Anschlussbedingungen der Berufsfeuerwehr gelten für Brandmeldeanlagen, die direkt auf die Alarmübertragungsanlage der Stadt aufgeschaltet sind. Für solche Objekte verlangen sie eine Generalschließanlage.',
              belege: ['mh-ab'],
            },
            {
              text: 'In Absprache mit der Feuerwehr wird dazu ein Feuerwehrschlüsseldepot der Bauart FSD 3 eingebaut, ein Schlüsseltresor für die Feuerwehr, zusammen mit einem zusätzlichen Freischaltelement. Dieses hat eine Aufnahme für einen Profil-Halbzylinder, und die Brandmeldeanlage führt es als eigene Meldergruppe.',
              belege: ['mh-ab'],
            },
          ],
        },
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 1.5.1 AB',
              geltung: 'Schließung des Depots',
              text: 'Das FSD 3 bekommt grundsätzlich mindestens eine Doppelschließung, in begründeten Einzelfällen nach Absprache eine Mehrfachschließung. Nach der Vereinbarung liegen in der Regel zwei Generalschlüssel im Depot, jeder in einem eigenen Zylinder Ihrer Schließanlage überwacht.',
              belege: ['mh-ab', 'mh-vereinbarung'],
            },
            {
              fundstelle: 'Ziffer 1.6.1 AB',
              geltung: 'Bund je Aufnahmezylinder',
              text: 'Ein Aufnahmezylinder ist ein Zylinder Ihrer Schließanlage im Depot, in dem ein Generalschlüssel steckt und überwacht wird. Der Generalschlüsselbund je Aufnahmezylinder hat höchstens drei Schlüssel. Welche Schlüssel für die Zugänge gebraucht werden, wird im Planungsgespräch abgestimmt.',
              belege: ['mh-ab'],
            },
            {
              fundstelle: 'Anhang A, Vereinbarung',
              geltung: 'Zahl der Generalschlüssel',
              text: 'Grundsätzlich kommen nur zwei Generalschlüssel ins Depot. Jeden davon überwacht direkt ein Schließzylinder, der zur Schließanlage des Objekts gehört.',
              belege: ['mh-vereinbarung'],
            },
            {
              fundstelle: 'Anhang A, Vereinbarung',
              geltung: 'Weitere Schlüssel',
              text: 'Liegen aus besonderen Gründen mehr Schlüssel im Depot, sind sie untrennbar verbunden und tragen beschriftete Anhänger. Jeder muss dann zweifach vorliegen.',
              belege: ['mh-vereinbarung'],
            },
            {
              fundstelle: 'Anhang A, Vereinbarung',
              geltung: 'Schließungen im Objekt',
              text: 'Mehr als drei unterschiedliche Schließungen im Objekt, und damit mehr als drei verschiedene Objektschlüssel im Depot, sieht die Vereinbarung nicht vor. Die Schlüssel öffnen den direkten Weg zur Brandmelderzentrale und zu allen Sicherungsbereichen der Brandmeldeanlage.',
              belege: ['mh-vereinbarung'],
            },
            {
              fundstelle: 'Ziffer 1.6.2 AB',
              geltung: 'Brandfall',
              text: 'Fluchtwegterminals, Sperrelemente und andere Einrichtungen, die Türen oder Tore zuhalten, muss die Brandmeldeanlage im Brandfall selbsttätig freischalten.',
              belege: ['mh-ab'],
            },
          ],
          hinweis:
            'Anschlussbedingungen der Berufsfeuerwehr, Stand 05.08.2021, und das Muster der Depotvereinbarung aus ihrem Anhang A. In eigenen Worten; maßgeblich ist der Wortlaut.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Die Zylinder, die im Depot die Generalschlüssel festhalten, gehören deshalb in Ihren Schließplan. Wir bauen sie zusammen mit den Zylindern der Zugangstüren, damit der Generalschlüssel aus dem Depot auch diese Türen schließt.',
        },
      ],
    },
    {
      id: 'transponder-muelheim',
      titel: 'Transponder im Mülheimer Depot: verklebt, dicht und auf Explosionsschutz geprüft',
      lead: 'An den Zugangstüren will die Feuerwehr grundsätzlich mechanische Schließungen. Codekarte oder Transponder stimmt sie jeweils gesondert ab.',
      teile: [
        {
          art: 'tabelle',
          titel: 'Bedingungen für einen Transponder im Depot',
          spalten: ['Punkt', 'Was die Anschlussbedingungen verlangen'],
          zeilen: [
            {
              zellen: [
                'Gehäuse',
                'verklebt und in Schutzart IP 66 ausgeführt',
              ],
              belege: ['mh-ab'],
            },
            {
              zellen: [
                'Funktion',
                'Der Betreiber prüft sie in regelmäßigen Abständen, zum Beispiel bei der wiederkehrenden Prüfung durch Sachverständige alle drei Jahre.',
              ],
              belege: ['mh-ab'],
            },
            {
              zellen: [
                'Halterung',
                'eine geeignete und zugelassene Aufnahme im FSD 3; ein Hilfszylinder als Sicherung ist nicht zulässig',
              ],
              belege: ['mh-ab'],
            },
            {
              zellen: [
                'Explosionsschutz',
                'geprüft nach Richtlinie 94/9/EG, DIN EN 50014 und DIN EN 50020',
              ],
              belege: ['mh-ab'],
            },
          ],
          fussnote: 'Hinweis zu Ziffer 1.6.1 der Anschlussbedingungen, Stand August 2021. Die Normen sind so genannt, wie die Feuerwehr sie damals angab.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie vor der Bestellung bei der Feuerwehr nach, welche Prüfnachweise zum Explosionsschutz sie heute für einen neuen Transponder annimmt. Bitten Sie um eine schriftliche Antwort.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung:
            'Dort steht Allgemeines zu Transpondern und Codekarten. Einrichtung und Montage vor Ort bieten wir in Mülheim an der Ruhr nicht an, die Teile kommen per Versand.',
        },
      ],
    },
    {
      id: 'schluessel-feuerwehr-muelheim',
      titel: 'Wer an welcher Stelle den Schlüssel hat: Feuerwehrschließung und Betreiber',
      teile: [
        {
          art: 'tabelle',
          titel: 'Feuerwehrschließungen im und am Objekt',
          spalten: ['Stelle', 'Schloss oder Zylinder', 'Schlüssel'],
          zeilen: [
            {
              zellen: [
                'Innentür des Depots',
                'Doppelbart-Umstellschloss mit der Schließung „Feuerwehr Mülheim“',
                'Nur die Feuerwehr, in streng begrenzter Zahl. Der Betreiber besitzt keinen und darf sich keinen verschaffen.',
              ],
              belege: ['mh-ab', 'mh-vereinbarung'],
            },
            {
              zellen: [
                'Freischaltelement',
                'Profil-Halbzylinder, beschafft von der Feuerwehr, bezahlt vom Betreiber',
                'Der Betreiber erhält keinen.',
              ],
              belege: ['mh-ab'],
            },
            {
              zellen: [
                'Leiterhalterung für Melder in Zwischendecken',
                'Halbprofilzylinder der Feuerwehrschließanlage, bezahlt vom Betreiber',
                'Die Anschlussbedingungen regeln es nicht.',
              ],
              belege: ['mh-ab'],
            },
            {
              zellen: [
                'Gehäuse für den Doppelbodenheber',
                'Halbprofilzylinder der Feuerwehrschließanlage, bezahlt vom Betreiber',
                'Die Anschlussbedingungen regeln es nicht.',
              ],
              belege: ['mh-ab'],
            },
            {
              zellen: [
                'Informationssystem, Bedienfeld und Anzeigetableau',
                'Schließung liefert und baut die Feuerwehr ein, auf Kosten des Betreibers',
                'Die Anschlussbedingungen regeln es nicht.',
              ],
              belege: ['mh-ab'],
            },
          ],
          fussnote:
            'Bedienfeld und Anzeigetableau bekommen eine eigene Feuerwehrschließung nur, wenn sie nicht im Informationssystem sitzen.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für die Schließungen an Depot und Freischaltelement stellen Sie bei der Feuerwehr einen schriftlichen Antrag. Das Formular nennen die Anschlussbedingungen als Anhang F, in der veröffentlichten Datei ist es nicht enthalten.',
              belege: ['mh-ab'],
            },
            {
              text: 'Im Feuerwehrplan, den die Feuerwehr grundsätzlich für jedes Objekt mit Brandmeldeanlage verlangt, sind Tore, Schranken und Absperrungen zu kennzeichnen. Dazu gehört die Angabe, wie sie sich öffnen lassen, etwa mit Dreikant, Feuerwehrschließung oder über den Pförtner.',
              belege: ['mh-plaene'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Schlüssel für die Schließung „Feuerwehr Mülheim“ fertigen wir nicht. Unser Teil ist Ihre Objektschließanlage mit den Generalschlüsseln für das Depot.',
        },
      ],
    },
    {
      id: 'vereinbarung-muelheim',
      titel: 'Depotvereinbarung in Mülheim: Versicherer, Protokoll, Wartung, Kündigung',
      teile: [
        {
          art: 'schritte',
          titel: 'Vom Versicherer bis zur Kündigung',
          schritte: [
            {
              titel: 'Versicherer informieren',
              text: 'Schlüssel im Depot sind ein versicherungsrechtliches Risiko. Zeigen Sie das Depot Ihrem Einbruchdiebstahlversicherer an, denn in der Vereinbarung versichern Sie, dass er zugestimmt hat.',
              belege: ['mh-ab', 'mh-vereinbarung'],
            },
            {
              titel: 'Schlüssel einlegen',
              text: 'Bei der Inbetriebnahme legen Sie die Objektschlüssel selbst ins Depot, danach verschließt es die Feuerwehr in Ihrem Beisein. Beide unterschreiben ein Protokoll und behalten je ein Exemplar.',
              belege: ['mh-vereinbarung'],
            },
            {
              titel: 'Warten lassen',
              text: 'Das Depot wird vierteljährlich inspiziert und mindestens einmal im Jahr gewartet. Zur Wartung muss die Feuerwehr dabei sein, den Termin sprechen Sie rechtzeitig mit ihr ab. Inbetriebnahme und ihre Mitwirkung bei der Wartung sind gebührenpflichtig.',
              belege: ['mh-ab', 'mh-vereinbarung'],
            },
            {
              titel: 'Objektschlüssel tauschen',
              text: 'Für einen späteren Austausch der Objektschlüssel gilt dasselbe Verfahren, wieder mit Protokoll.',
              belege: ['mh-vereinbarung'],
            },
            {
              titel: 'Kündigen',
              text: 'Beide Seiten können jederzeit mit vier Wochen Frist und ohne Gründe kündigen. Die Feuerwehr öffnet dann das Depot in Ihrem Beisein, stellt die Schließung in ihre Ausgangsstellung zurück, im Wortlaut „0-Stellung“, und protokolliert, welche Schlüssel Sie entnehmen.',
              belege: ['mh-vereinbarung'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Verpflichtet, Depot und Objektschlüssel zu benutzen, ist die Feuerwehr nicht. Nach pflichtgemäßem Ermessen kann sie auch gewaltsam öffnen, vor allem wenn zuerst Kräfte ohne Depotschlüssel eintreffen.',
              belege: ['mh-vereinbarung'],
            },
            {
              text: 'Für Schäden aus Diebstahl oder Verlust der Depotschlüssel und der Objektschlüssel verzichtet der Betreiber auf Ersatzansprüche gegen die Stadt. Ausgenommen sind Schäden, die städtische Bedienstete vorsätzlich oder grob fahrlässig verursachen.',
              belege: ['mh-vereinbarung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Klären Sie vor der Inbetriebnahme mit Ihrem Versicherer, was er übernimmt, wenn ein Generalschlüssel aus dem Depot abhandenkommt. Ein solcher Verlust betrifft jede Tür, die dieser Schlüssel schließt.',
        },
      ],
    },
    {
      id: 'zechenhaus-muelheim',
      titel: 'Ein Denkmallistenblatt aus der Kolonie Wiesche: was es zu den Eingangstüren sagt',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In der Denkmalliste der Stadt beschreibt ein Listenblatt, was ein Denkmal ausmacht. Für die Mausegattstraße 58/60, ein Haus der ehemaligen Zechenkolonie Wiesche, nennt es zwei Segmentbogenfenster zwischen den beiden Hauseingangstüren und die Verdachungen über Fenstern und Türen.',
              belege: ['mh-mausegatt'],
            },
            {
              text: 'Das Blatt hat ein eigenes Feld für Erlaubnisse nach dem Denkmalschutzgesetz. Es weist auch darauf hin, dass Denkmalbereiche durch Satzung, Bebauungsplan oder Verordnung geschützt sein können.',
              belege: ['mh-mausegatt'],
            },
            {
              text: 'Für Veränderungen an einem Baudenkmal verlangt das Landesgesetz in § 9 Abs. 1 eine Erlaubnis. Bloße Instandsetzungen an Bauteilen, die zum Denkmalwert nichts beitragen, nimmt es davon aus.',
              belege: ['nrw-dschg'],
            },
            {
              text: 'Untere Denkmalbehörde ist die Stadt Mülheim an der Ruhr. Gehört das Haus dem Land oder dem Bund, entscheidet in der Regel die Bezirksregierung.',
              belege: ['nrw-dschg'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Nennt das Listenblatt Ihre Eingangstür, fragen Sie die Denkmalbehörde, bevor Sie Beschlag, Schloss oder Tür ändern. Am wenigsten greift ein Zylinder ein, der genau in das vorhandene Schloss passt.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Satzungen zu den Denkmalbereichen der Stadt und eine Gestaltungssatzung mit Regeln für Haustüren haben wir nicht im Wortlaut gefunden. Ob für Ihr Haus mehr gilt als das Listenblatt, weiß die Untere Denkmalbehörde.',
        },
      ],
    },
    {
      id: 'wohnungen-muelheim',
      titel: 'Rund sieben von zehn Mülheimer Wohnungen liegen in Mehrfamilienhäusern',
      teile: [
        {
          art: 'zahlen',
          hinweis:
            'Auswertung der NRW.BANK im Wohnungsmarktprofil 2025 auf Grundlage von Daten des Landes (IT.NRW), keine Zählung der Stadt.',
          eintraege: [
            {
              art: 'mehrfamilienhaeuser',
              zahl: '70,6',
              einheit: 'Prozent aller Mülheimer Wohnungen im Jahr 2024, gezählt in Mehrfamilienhäusern',
              text: 'Der Landeswert liegt bei 57,6 Prozent, Mülheim also deutlich darüber. Insgesamt zählt die Auswertung 91.229 Wohnungen in der Stadt.',
              belege: ['mh-nrwbank'],
              folge:
                'Wo sich mehrere Parteien Haustür und Keller teilen, kann in einer Zentralschlossanlage jeder Wohnungsschlüssel auch die gemeinsamen Türen öffnen. Fehlt später ein Schlüssel, zeigt der Schließplan, welche Türen betroffen sind.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-muelheim',
      titel: 'Ihre Generalschließanlage für Mülheim an der Ruhr: Anfrage und Ablauf',
      lead: 'Schicken Sie uns den Schließplan mit den Zylindern für Zugänge und Depot, dann bauen wir die Anlage in einem Zug. Eine Anlage, die schon besteht, erweitern wir nur, wenn Sie uns ihre Sicherungskarte vorlegen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-muelheim',
      titel: 'Paketweg nach Mülheim an der Ruhr',
      teile: [{ art: 'werkstatt' }, { art: 'versandarten' }],
    },
  ],
  belege: [
    {
      id: 'mh-ab',
      titel:
        'Anschlussbedingungen für die Aufschaltung von Brandmeldeanlagen auf die Alarmempfangsstelle der Feuerwehr der Stadt Mülheim an der Ruhr',
      herausgeber:
        'Stadt Mülheim an der Ruhr, Amt für Brandschutz, Rettungsdienst, Zivil- und Katastrophenschutz (Berufsfeuerwehr)',
      url: 'https://cms.muelheim-ruhr.de/sites/default/files/2025-07/2021-08_Anschlussbedingungen%20f%C3%BCr%20die%20Aufschaltung%20von%20Brandmeldeanlagen_.pdf',
      stand: 'Stand 05.08.2021',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'mh-vereinbarung',
      titel: 'Anhang A: Vereinbarung über den Betrieb eines Feuerwehrschlüsseldepots (FSD)',
      herausgeber: 'Stadt Mülheim an der Ruhr, Berufsfeuerwehr',
      url: 'https://cms.muelheim-ruhr.de/sites/default/files/2025-07/2021-08_Anhang%20A%20Vereinbarung%20%C3%BCber%20den%20Betrieb%20eines%20Feuerwehrschl%C3%BCsseldepots%20%28FSD%29_.pdf',
      stand: 'Muster zu den Anschlussbedingungen vom 05.08.2021',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'mh-plaene',
      titel: 'Gestaltungsrichtlinie zur Erstellung von Feuerwehrplänen',
      herausgeber: 'Feuerwehr Mülheim an der Ruhr, Einsatzplanung',
      url: 'https://cms.muelheim-ruhr.de/sites/default/files/2025-07/2022-01_Gestaltungsrichtlinien_2022_.pdf',
      stand: 'Stand 01/2022',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'mh-mausegatt',
      titel: 'Denkmalliste, Listenblatt Mausegattstraße 58/60',
      herausgeber: 'Stadt Mülheim an der Ruhr',
      url: 'https://www1.muelheim-ruhr.de/sites/www1.muelheim-ruhr.de/files/denkmal/unterschutzstellungsdokument/Mausegatt_58_60.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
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
      id: 'mh-nrwbank',
      titel: 'Wohnungsmarktprofil Mülheim an der Ruhr 2025',
      herausgeber: 'NRW.BANK, Wohnungsmarktbeobachtung',
      url: 'https://www.nrwbank.de/.galleries/downloads/Research/wob/WMP/kreisfreie-staedte/NRW.BANK-Wohnungsmarktprofil-Muelheim-an-der-Ruhr-2025.pdf',
      stand: 'Februar 2026, Daten für 2024',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
  ],
};
