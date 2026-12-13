/*
 * Hub Paderborn (Welle 11 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-paderborn.md. `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Paderborn: Für Brandmeldeanlagen gilt ein Regelwerk des Kreises, das ausführlich sagt, welche
 * elektronischen Schließsysteme die Feuerwehr annimmt. Die Seite stellt das als Tabelle in die Mitte, davor die
 * Depotregeln des Kreises, danach das Depot der Klasse 1 der Stadt mit Bestellweg und Entgelt. Es folgen der neue
 * Denkmalbereich Schloß Neuhaus mit dem Vorgehen nach der Gestaltungsfibel und der Bestand mit dem
 * Alanbrooke Quartier. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const PADERBORN: StadtHub = {
  slug: 'paderborn',
  gemeindeschluessel: '05774032',
  stand: '2026-12-13',
  titel: 'Transponder ja, Karte nein: was die Feuerwehr in Paderborn im Depot annimmt, und Türen im Denkmalbereich Schloß Neuhaus',
  kurzantwort:
    'Für Brandmeldeanlagen in Paderborn gelten die Aufschaltbedingungen des Kreises: Ins Depot kommen Generalhauptschlüssel oder Transponder, Karten und biometrische Systeme nimmt die Feuerwehr nicht an. Den Halbzylinder fürs Depot und die Schließanlage dahinter fertigen wir in {werkstatt}, Schlüssel zu einer bestehenden Anlage nur gegen ihre Sicherungskarte, die den Inhaber ausweist.',
  informationsgewinn: [
    'Welche Schließsysteme die Feuerwehr im Kreis Paderborn im Depot annimmt, von passiven Transpondern bis zu Karten und biometrischen Systemen, und warum ein nur optisches System nicht reicht.',
    'Dass die Feuerwehr betriebsinterne Schlüsselbezeichnungen ablehnt und an einem überwachten Objektschlüssel höchstens zwei weitere hängen dürfen.',
    'Wie ein Depot der Klasse 1 ohne Brandmeldeanlage in Paderborn bestellt und eingebaut wird und was die Feuerwehr je Viertelstunde berechnet.',
    'Was seit August 2025 im Denkmalbereich Schloß Neuhaus für Haustür, Tor und Einfriedung gilt und in welcher Reihenfolge Sie die Erlaubnis einholen.',
    'Wie viele Wohnungen die Genossenschaft und das Alanbrooke Quartier zählen.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 25, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-paderborn',
      titel: 'Ein Regelwerk für den ganzen Kreis: das Paderborner Depot nach den Aufschaltbedingungen vom November 2025',
      lead: 'Wie das Feuerwehr-Schlüsseldepot am Gebäude aussieht, also der Tresor, aus dem die Feuerwehr im Alarmfall die Schlüssel holt, regeln im ganzen Kreis dieselben Aufschaltbedingungen. Gemeint sind die Bedingungen für den Anschluss einer Brandmeldeanlage an die Feuerwehr, Stand 20. November 2025. Für die Stadt nennen sie die Abteilung Vorbeugende Gefahrenabwehr der Feuerwehr Paderborn.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Ziffer 2.1 TAB Kreis Paderborn',
              geltung: 'Lage und Höhe',
              text: 'Das Depot kommt in der Regel neben den Feuerwehrzugang an der Anfahrstelle. Seine Einbauhöhe liegt zwischen 1,2 m und 1,5 m über der Erdoberfläche davor.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1',
              geltung: 'Klasse und Schloss',
              text: 'Grundsätzlich ist ein Depot der Klasse 3 nach DIN 14675 verlangt, der höchsten der drei Klassen. Sein Umstellschloss ist auf die Schließung der Feuerwehr eingestellt und nur über die Unternehmen in der Anlage des Kreises erhältlich. Eingebaut wird es von der Feuerwehr bei Inbetriebnahme.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1',
              geltung: 'Schlüsselsätze',
              text: 'Die nötigen Generalhauptschlüssel, die alle Türen der Anlage schließen, stellt der Betreiber bereit. An einen überwachten Schlüssel des Gebäudes dürfen höchstens zwei weitere gehängt werden, und jeder Satz wird im Depot überwacht.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1',
              geltung: 'Halbzylinder im Depot',
              text: 'Spätestens bis zur Inbetriebnahme baut der Errichter der Brandmeldeanlage einen passenden Halbzylinder für den Generalschlüssel ins Depot, also einen Zylinder mit nur einer Schlüsselseite. Bezahlt wird er vom Betreiber.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1',
              geltung: 'Kennzeichnung',
              text: 'Jeder Schlüssel ist so gekennzeichnet, dass die Feuerwehr als betriebsfremde Einheit erkennt, wohin er gehört. Betriebsinterne Bezeichnungen lehnt sie ausdrücklich ab.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 2.1',
              geltung: 'mehr als drei Objektschlüssel',
              text: 'Liegen mehr als drei Objektschlüssel im Depot, wird es um eine zusätzliche Objektschlüsselüberwachung erweitert.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 5 und 8',
              geltung: 'Bedienfeld und roter Schrank',
              text: 'Das Feuerwehrbedienfeld, an dem die Feuerwehr die Brandmeldeanlage bedient, bekommt einen Halbzylinder ihrer Schließung, den sie selbst einbaut und der Betreiber bezahlt. Mit ihm schließt auch der rote Schrank für Bedienfeld, Anzeigetableau und Laufkarten, die Pläne zum ausgelösten Melder.',
              belege: ['pb-kreis-tab'],
            },
            {
              fundstelle: 'Ziffer 8',
              geltung: 'Laufkarten',
              text: 'Eine Einzelschließung am Fach der Laufkarten sorgt dafür, dass der Betreiber sie jederzeit ohne Hilfe der Feuerwehr erreicht.',
              belege: ['pb-kreis-tab'],
            },
          ],
          hinweis: 'Aufschaltbedingungen der Feuerwehren im Kreis Paderborn, Stand 20.11.2025, in unseren Worten. Bei Planung und Abnahme gilt der Text des Kreises.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Weil die Feuerwehr betriebsinterne Bezeichnungen ablehnt, beschriften Sie die Anhänger mit Gebäude und Bereich in Klartext. Ein Kürzel aus Ihrem Schließplan genügt dafür nicht.',
        },
      ],
    },
    {
      id: 'schliesssysteme-paderborn',
      titel: 'Transponder, Akku, Karte, Fingerabdruck: welches Schließsystem die Feuerwehr im Kreis Paderborn annimmt',
      teile: [
        {
          art: 'tabelle',
          titel: 'Schließsysteme des Betreibers für das Depot',
          spalten: ['System', 'Für die Feuerwehr', 'Bedingung'],
          zeilen: [
            {
              zellen: ['passiver Transponder oder elektronischer Schlüssel ohne eigene Batterie', 'zulässig, nach Möglichkeit bevorzugt', 'öffnet wie ein herkömmlicher Schlüssel durch Auslesen am Türzylinder'],
              belege: ['pb-kreis-tab'],
            },
            {
              zellen: ['aktiver Schlüssel oder Transponder mit Batterie', 'zulässig, wenn fürs Depot geeignet', 'jährliche Funktionsprüfung gegen Entgelt, Batterie oder Schlüssel wird unabhängig von Herstellerangaben getauscht'],
              belege: ['pb-kreis-tab'],
            },
            {
              zellen: ['System mit programmierbarer Berechtigung', 'zulässig', 'Die Berechtigung der Feuerwehr gilt uneingeschränkt und läuft zu keinem Zeitpunkt aus.'],
              belege: ['pb-kreis-tab'],
            },
            {
              zellen: ['System, das nur optisch öffnet', 'nicht ausreichend', 'Bei Rauch im Brandfall wäre es nicht sicher nutzbar.'],
              belege: ['pb-kreis-tab'],
            },
            {
              zellen: ['Karte', 'nicht zulässig', 'gilt für die Nutzung durch die Feuerwehr'],
              belege: ['pb-kreis-tab'],
            },
            {
              zellen: ['biometrisches Schließsystem', 'nicht zulässig', 'gilt für die Nutzung durch die Feuerwehr'],
              belege: ['pb-kreis-tab'],
            },
          ],
          fussnote: 'Ziffer 2.2 der Aufschaltbedingungen. Für jedes System gilt: Die Lesestelle muss für die Feuerwehr eindeutig gekennzeichnet sein. Einzelheiten klären Sie vorher mit der Feuerwehr Paderborn, Kosten für Material, Personal und Verwaltung trägt der Betreiber.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer seine Türen mit Karten öffnet, legt für das Depot einen Transponder oder einen mechanischen Generalhauptschlüssel derselben Anlage bereit. Planen Sie dafür einen eigenen Feuerwehrschlüssel im Schließplan, dessen Berechtigung kein Ablaufdatum hat.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Dort finden Sie Transponder und elektronische Zylinder mit Preis auf Anfrage und den Konfigurator für ein Angebot. Programmieren und montieren übernehmen Sie oder Ihr Errichter, vor Ort sind wir in Paderborn nicht.',
        },
      ],
    },
    {
      id: 'klasse1-paderborn',
      titel: 'Depot der Klasse 1 ohne Brandmeldeanlage: Bestellung über die Feuerwehrschließung der Stadt Paderborn',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Für Bereiche mit geringem Risiko beschreibt die Feuerwehr Paderborn ein Depot der Klasse 1 nach DIN 14675 ohne Anschluss an eine Gefahrenmeldeanlage. Hinein dürfen nur Einzelschlüssel, keine Generalschlüssel.',
              belege: ['pb-fsd1'],
            },
            {
              text: 'Die genannten Depots aus Edelstahl lassen sich auf oder unter Putz montieren. Depot oder zumindest Schließzylinder oder Umstellschloss bestellen Sie beim Hersteller unter der Schließung „Feuerwehrschließung Stadt Paderborn“.',
              belege: ['pb-fsd1'],
            },
            {
              text: 'Das Schloss geht dann direkt an die Feuerwehr Paderborn. Sobald Sie ihr den Einbau des Depots melden, baut sie es gegen Entgelt ein.',
              belege: ['pb-fsd1'],
            },
            {
              text: 'Für das Öffnen und Prüfen eines Depots, eines Bedienfelds oder eines Freischaltelements berechnet die Entgeltsatzung Personalkosten nach Zeitaufwand. Je angefangene Viertelstunde und je hauptamtlicher Kraft sind das 13,78 Euro netto, also 16,40 Euro brutto. Derselbe Satz gilt für Inbetriebnahme und Abnahme einer Brandmeldeanlage.',
              belege: ['pb-entgelt'],
            },
            {
              text: 'Für das fehlerhafte Auslösen einer Brandmeldeanlage nennt die Satzung pauschal 1.580,94 Euro.',
              belege: ['pb-entgelt'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Legen Sie ins Depot der Klasse eins nur einen Einzelschlüssel, der allein die Tür öffnet, für die das Depot gedacht ist. In einer Schließanlage ist das ein Schlüssel ohne übergeordnete Schließberechtigung.',
        },
      ],
    },
    {
      id: 'schloss-neuhaus-paderborn',
      titel: 'Haustür, Hoftor und Einfriedung im Denkmalbereich Schloß Neuhaus',
      lead: 'Seit dem 19. August 2025 ist der historische Ortskern von Schloß Neuhaus ein Denkmalbereich mit eigener Satzung. Geschützt ist damit das Ortsbild als Ganzes, nicht nur das einzelne Baudenkmal.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Gestaltungssatzung von 1982 für den alten Ortskern hat die Stadt mit einer Satzung vom 12. August 2025 aufgehoben, in Kraft seit dem 20. August 2025.',
              belege: ['pb-aufhebung'],
            },
            {
              text: 'Im Denkmalbereich gilt die Erlaubnispflicht nach § 9 DSchG NRW. Bei Gebäuden, die selbst kein Denkmal sind, betrifft sie nur Änderungen am äußeren Erscheinungsbild, und beantragt wird vor Beginn der Maßnahme.',
              belege: ['pb-denkmalbereich'],
            },
            {
              text: 'Zu den geschützten Merkmalen zählt die Satzung bei Putz- und Stuckfassaden die abgesetzten Einfassungen der Fenster und Türen, außerdem Mauern und Einzäunungen. Wer ohne Erlaubnis oder abweichend von ihr baut, handelt ordnungswidrig.',
              belege: ['pb-denkmalbereich'],
            },
            {
              text: 'Die Gestaltungsfibel der Stadt beschreibt die historischen Türen und Tore als handwerklich aus Holz gefertigt. Neue Türen orientieren sich in Gliederung, Gestaltung, Material und Farbe am historischen Bestand.',
              belege: ['pb-fibel'],
            },
            {
              text: 'Auch an Nebengebäuden soll das Tor zum Straßenbild passen, helle und ungegliederte Kunststofftore sollen vermieden werden. Ortstypisch sind Mauern aus Naturstein oder verputzt, Hecken und Zäune aus Holz oder dunklem Metall.',
              belege: ['pb-fibel'],
            },
            {
              text: 'Industrielle Stabgitterzäune, Gabionen, glänzendes Metall, Kunststoff und Glas nennt die Fibel für Einfriedungen im historischen Ortskern untypisch. Sie ist eine Empfehlung, die Erlaubnis selbst richtet sich nach dem Denkmalrecht.',
              belege: ['pb-fibel'],
            },
          ],
        },
        {
          art: 'schritte',
          titel: 'Vorgehen nach der Gestaltungsfibel Schloß Neuhaus',
          schritte: [
            {
              titel: 'Früh mit der Unteren Denkmalbehörde sprechen',
              text: 'Suchen Sie deutlich vor Beginn das Gespräch mit der Unteren Denkmalbehörde der Stadt. Für diese Beratung entstehen Eigentümern keine Kosten.',
              belege: ['pb-fibel'],
            },
            {
              titel: 'Angebote einholen',
              text: 'Sie selbst oder Ihr Planungsbüro holen Angebote der Handwerksbetriebe ein.',
              belege: ['pb-fibel'],
            },
            {
              titel: 'Erlaubnis beantragen',
              text: 'Beantragen Sie die Erlaubnis nach § 9 DSchG NRW und reichen Sie die Angebote mit ein.',
              belege: ['pb-fibel'],
            },
            {
              titel: 'Erst danach beginnen',
              text: 'Mit den Arbeiten beginnen Sie nach Erteilung der Erlaubnis. Änderungen während des Baus stimmen Sie mit der Unteren Denkmalbehörde ab.',
              belege: ['pb-fibel'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Tauschen Sie nur den Zylinder einer vorhandenen Holztür, bleibt das Bild der Tür meist unverändert. Ein anderer Beschlag oder eine neue Tür berührt das Erscheinungsbild, dann gehört das Angebot für Beschlag oder Tür zu den Unterlagen für die Erlaubnis. Ist das Haus selbst eingetragenes Denkmal, stimmen Sie auch kleine Änderungen an der Tür vorher mit der Unteren Denkmalbehörde ab.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'In der Innenstadt innerhalb der alten Stadtbefestigung gilt seit 1990 eine Gestaltungssatzung für den Kernbereich. Sie regelt Fassaden, Öffnungsanteile und Werbung, für Haustüren, Tore und Einfriedungen enthält sie keine eigenen Vorgaben.',
              belege: ['pb-kernbereich'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestand-paderborn',
      titel: 'Genossenschaft und Alanbrooke Quartier: Wohnungsbestand in Paderborn',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen aus dem Geschäftsbericht der Genossenschaft und einer Pressemitteilung der Stadt.',
          eintraege: [
            {
              art: 'genossenschaft',
              zahl: '3.023',
              einheit: 'Wohnungen der Spar- und Bauverein Paderborn eG zum 31.12.2025',
              text: 'Dazu kommen acht Gewerbeeinheiten und 1.430 Garagen und Stellplätze. 2021 waren es 2.990 Wohnungen, 2024 zwischenzeitlich 3.011.',
              belege: ['pb-spar'],
            },
            {
              art: 'alanbrooke',
              zahl: '317',
              einheit: 'Wohnungen der Wohnungsgesellschaft Paderborn im Alanbrooke Quartier, Stand April 2026',
              text: 'Davon sind 270 preisgebundene Mietwohnungen, 120 waren zu diesem Zeitpunkt bezogen. Am anderen Ende des Quartiers entsteht im Bereich der denkmalgeschützten Gebäude im Kreativquartier ein Heim für Studierende und Auszubildende mit 84 Plätzen.',
              belege: ['pb-alanbrooke'],
              folge: 'Weitere Schlüssel für eine Mietwohnung laufen über den Vermieter, denn er verwahrt in der Regel die Sicherungskarte der Anlage.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-paderborn',
      titel: 'Halbzylinder, Transponder und Schließanlage für Paderborn bestellen',
      lead: 'Zu einer bestehenden Anlage fertigen wir Schlüssel und Zylinder erst, wenn Sie uns deren Sicherungskarte vorlegen.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-paderborn',
      titel: 'Versand nach Paderborn und Schloß Neuhaus',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'pb-kreis-tab',
      titel: 'Technische Aufschaltbedingungen für Brandmeldeanlagen der Feuerwehren im Kreis Paderborn',
      herausgeber: 'Kreis Paderborn',
      url: 'https://www.kreis-paderborn.de/kreis_paderborn-wAssets/docs/38-bevoelkerungsschutz/bevoelkerungsschutz/Technische-Aufschaltbedingungen-fuer-BMA-der-FW-im-Kreis-Paderborn-Stand-20.11.2025.pdf',
      stand: 'Stand 20.11.2025',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Kreis Paderborn mit Stadt Paderborn',
    },
    {
      id: 'pb-fsd1',
      titel: 'Schlüsseldepots zur Verwahrung von Objektschlüsseln, FSD Klasse 1',
      herausgeber: 'Stadt Paderborn, Feuerwehr',
      url: 'https://www.paderborn.de/microsite/feuerwehr/download/Information_FSD_Klasse_1.pdf',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Paderborn',
    },
    {
      id: 'pb-entgelt',
      titel: 'Satzung über die Erhebung von Kostenersatz und Entgelten in der Stadt Paderborn bei Einsätzen der Feuerwehr',
      herausgeber: 'Stadt Paderborn',
      url: 'https://www.paderborn.de/rathaus-service/stadtverwaltung/satzungen/Freiwillige-Feuerwehr.php.media/380758/Satzung-ueber-die-Erhebung-von-Kostenersatz-und-Entgelten-fuer-Einsaetze-der-Feuerwehr-ab-10.10.2026.pdf',
      stand: 'vom 23.05.2017, Fassung der 5. Änderung, in Kraft ab 10.10.2026',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Stadt Paderborn',
    },
    {
      id: 'pb-denkmalbereich',
      titel: 'Denkmalbereichssatzung „Historischer Ortskern Schloß Neuhaus“',
      herausgeber: 'Stadt Paderborn',
      url: 'https://www.paderborn.de/wohnen-soziales/stadtentwicklung/denkmalschutz.php.media/305032/2025-08-12_Denkmalbereichssatzung_SN_INKRAFT.pdf',
      stand: 'vom 12.08.2025, in Kraft seit 19.08.2025',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Schloß Neuhaus, historischer Ortskern',
    },
    {
      id: 'pb-fibel',
      titel: 'Gestaltungsfibel Historischer Ortskern Schloß Neuhaus',
      herausgeber: 'Stadt Paderborn',
      url: 'https://www.paderborn.de/wohnen-soziales/stadtentwicklung/denkmalschutz.php.media/305033/2025-08_19_Gestaltungsfibel_SchlossNeuhaus.pdf',
      stand: '19.08.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Schloß Neuhaus, historischer Ortskern',
    },
    {
      id: 'pb-kernbereich',
      titel: 'Satzung über besondere Anforderungen an die äußere Gestaltung baulicher Anlagen, Werbeanlagen und Warenautomaten im Kernbereich der Stadt Paderborn',
      herausgeber: 'Stadt Paderborn',
      url: 'https://www.paderborn.de/rathaus-service/stadtverwaltung/satzungen/bauen-und-wohnen.php.media/90037/Satzung_ueber_besondere_Anforderungen_an_die_aeussere_Gestaltung_baulicher_Anlagen__Werbeanlagen_und_Warenautomaten_im_Kernbereich_der_Stadt_Paderborn.pdf',
      stand: 'vom 14.05.1990',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Kernbereich innerhalb der Stadtbefestigung',
    },
    {
      id: 'pb-aufhebung',
      titel: 'Satzung zur Aufhebung der Gestaltungssatzung für den alten Ortskern des Stadtteiles Schloß Neuhaus vom 06.01.1982',
      herausgeber: 'Stadt Paderborn',
      url: 'https://www.paderborn.de/rathaus-service/stadtverwaltung/satzungen/bauen-und-wohnen.php.media/305039/25-07-24-Aufhebungssatzung-Gestaltungssatzung.pdf',
      stand: 'Satzung vom 12.08.2025, in Kraft ab 20.08.2025',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Schloß Neuhaus, Paderborn',
    },
    {
      id: 'pb-spar',
      titel: 'Geschäftsbericht 2025',
      herausgeber: 'Spar- und Bauverein Paderborn eG',
      url: 'https://www.spar-und-bauverein.de/medium/m1018/SuB_Geschaftsbericht_2025_270526_WEB.pdf',
      stand: 'Bilanzstichtag 31.12.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'pb-alanbrooke',
      titel: 'Wohnen im Alanbrooke Quartier',
      herausgeber: 'Stadt Paderborn, Pressemitteilung',
      url: 'https://www.paderborn.de/pressearbeit/pressemitteilungen/2026/april/109010100000318101.php',
      stand: '18.04.2026',
      abgerufen: '2026-12-13',
      art: 'seite',
      gebiet: 'Stadt Paderborn',
    },
  ],
};
