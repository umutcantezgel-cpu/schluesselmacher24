/*
 * Hub Siegen (Welle 15 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll mit Nachtrag in _werkstatt/lokal/protokolle/recherche-siegen.md. `{werkstatt}`
 * setzt die Seite aus den Einstellungen ein.
 *
 * Gliederung für Siegen: Veröffentlichte Anschlussbedingungen für Brandmeldeanlagen haben wir nicht gefunden. Dafür
 * regeln zwei Gestaltungssatzungen Haustür und Einfriedung im Wortlaut. Die Seite beginnt
 * deshalb an der Haustür in Eiserfeld und im Hinteren Wenscht, geht dann zu Schranke und Tor im Feuerwehrplan, zu
 * den Satzungen über Kosten, zum Entwurf für die Innenstadt und zu Parkhäusern und Garagen der städtischen
 * Entwicklungsgesellschaft.
 */

import type { StadtHub } from '../typen';

export const SIEGEN: StadtHub = {
  slug: 'siegen',
  gemeindeschluessel: '05970040',
  stand: '2026-12-13',
  titel: 'Haustür nach Gestaltungssatzung in Eiserfeld und im Hinteren Wenscht, Schranke und Tor im Feuerwehrplan: was in Siegen gilt',
  kurzantwort:
    'In der Ortsmitte Eiserfeld und in der Siedlung Hinteres Wenscht regeln Gestaltungssatzungen, wie Haustür und Einfriedung aussehen dürfen. Zylinder und Schlüssel Ihrer Anlage schicken wir aus {werkstatt} nach Siegen, Nachschlüssel nur gegen die Sicherungskarte.',
  informationsgewinn: [
    'Was die Satzungen für Eiserfeld und das Hintere Wenscht zu Haustür, Garagentor und Einfriedung im Wortlaut sagen.',
    'Dass Schranken, Sperrpfosten und Tore im Siegener Feuerwehrplan mit ihrer Öffnung stehen und der Plan alle zwei Jahre geprüft wird.',
    'Welche Stundensätze die Feuerwehrsatzung seit 2025 nennt und was eine Viertelstunde Brandverhütungsschau kostet.',
    'Dass eine neue Satzung für rund 82 Hektar Innenstadt im Entwurf vorliegt.',
    'Wie viele Parkplätze, Wohnungen und Garagen die städtische Entwicklungsgesellschaft 2021 bewirtschaftete.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'haustuer-siegen',
      titel: 'Haustür, Garagentor und Zaun in Eiserfeld und im Hinteren Wenscht: was die Gestaltungssatzungen verlangen',
      lead: 'Für die Ortsmitte Eiserfeld und für die Siedlung Hinteres Wenscht in Geisweid hat die Stadt örtliche Bauvorschriften erlassen. Beide nennen Tür und Einfriedung im Wortlaut.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Beide Satzungen leiten aus der Bauordnung von 2000 ab, dass der Einbau oder Austausch von Fenstern und Türen in ihrem Gebiet nicht genehmigungsfrei ist.',
              belege: ['si-eiserfeld', 'si-wenscht'],
            },
            {
              text: 'Die geltende Bauordnung NRW führt Fenster und Türen als verfahrensfrei. Die Anforderungen der Satzungen gelten trotzdem weiter.',
              belege: ['nrw-bauo'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Tür und Einfriedung nach den beiden Gestaltungssatzungen',
          spalten: ['Thema', 'Ortsmitte Eiserfeld', 'Hinteres Wenscht'],
          zeilen: [
            {
              zellen: [
                'Haustür',
                'historische Hauseingänge mit Türblatt, Rahmen und Gewände an der ursprünglichen Stelle pflegen; Akzentfarben für Türen nach Anlage 1',
                'Außentüren ohne metallisch glänzende Oberfläche, matte Metalloberflächen zulässig; Vordach am Eingang bis 2,00 m breit',
              ],
              belege: ['si-eiserfeld', 'si-wenscht'],
            },
            {
              zellen: [
                'Einfriedung zur Straße',
                'höchstens 1,20 m, Mauern straßenseitig bis 0,50 m; keine Flechtzäune, waagerechten Weide- und Bretterzäune oder Jägerzäune',
                'Hecken aus standortgerechten Laubgehölzen bis 80 cm',
              ],
              belege: ['si-eiserfeld', 'si-wenscht'],
            },
            {
              zellen: [
                'Übrige Einfriedung',
                'Mauern bis 1,00 m, schlicht ausgeführt',
                'bauliche Einfriedung bis 1,80 m; schmiedeeisern nur als Tor',
              ],
              belege: ['si-eiserfeld', 'si-wenscht'],
            },
          ],
          fussnote: 'Gewände nennt man die seitliche Einfassung einer Tür- oder Fensteröffnung im Mauerwerk.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Im Hinteren Wenscht darf das Tor einer Garage nicht höher als 2,30 m sein.',
              belege: ['si-wenscht'],
            },
            {
              text: 'Die Siedlung entstand zwischen 1953 und 1955 als Teil der Gartenstadt Das Wenscht. Haustüren und Fenster wurden dort laut Begründung der Satzung vielfach erneuert, in Kunststoff statt Holz.',
              belege: ['si-wenscht'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Planen Sie in einem der beiden Gebiete eine neue Haustür, klären Sie Gestaltung und Verfahren vor der Bestellung mit der Bauaufsicht der Stadt. Einen neuen Zylinder in der vorhandenen Tür nennen die Satzungen nicht.',
        },
      ],
    },
    {
      id: 'feuerwehrplan-siegen',
      titel: 'Schranke, Sperrpfosten, Tor: wie sie im Siegener Feuerwehrplan stehen',
      lead: 'Veröffentlichte Anschlussbedingungen der Feuerwehr Siegen für Brandmeldeanlagen haben wir nicht gefunden. Öffentlich sind ihre Hinweise zur Erstellung von Feuerwehrplänen mit Stand Oktober 2021.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Hinweise zur Erstellung von Feuerwehrplänen, Universitätsstadt Siegen, Feuerwehr, Stand Oktober 2021.',
          regeln: [
            {
              fundstelle: 'Abschnitt 7.3, Punkt 2.3',
              geltung: 'Sperrvorrichtungen',
              text: 'Schranken, Sperrpfosten oder Tore stehen im Plan mit einem Hinweis darauf, wie sie sich öffnen lassen. Als Beispiel nennen die Hinweise die Feuerwehrschließung.',
              belege: ['si-fwp'],
            },
            {
              fundstelle: 'Abschnitt 6',
              geltung: 'Prüfung',
              text: 'Der Betreiber lässt die Pläne mindestens alle zwei Jahre von einer sachkundigen Person prüfen. Ändern sich Nutzung oder Einrichtungen für die Feuerwehr, wird der Plan umgehend aktualisiert und der Brandschutzdienststelle zur Freigabe geschickt.',
              belege: ['si-fwp'],
            },
            {
              fundstelle: 'Abschnitt 8',
              geltung: 'Ablage',
              text: 'Ist die Brandmeldeanlage aufgeschaltet, liegt der Plan in der Feuerwehr-Informationszentrale. Sonst liegt er im Eingangsbereich, nach Abstimmung mit der Brandschutzdienststelle.',
              belege: ['si-fwp'],
            },
            {
              fundstelle: 'Abschnitt 4',
              geltung: 'Begriffe',
              text: 'Für Depot und Freischalt-Element nennen die Hinweise keine Zahl von Schlüsseln. Fragen Sie dazu die Brandschutzdienststelle.',
              belege: ['si-fwp'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Bekommt ein Tor oder eine Schranke aus dem Feuerwehrplan einen neuen Zylinder Ihrer Anlage, prüfen Sie, ob der Hinweis zur Öffnung noch stimmt. Für die Feuerwehrschließung an diesem Tor sind wir nicht der richtige Lieferant.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Fragen Sie vor dem Einbau eines Depots die Brandschutzdienststelle nach den geltenden Vorgaben für Objektschlüssel und Halbzylinder. Mit diesen Angaben und der Sicherungskarte Ihrer Anlage fertigen wir die Schlüssel, die ins Depot kommen.',
        },
      ],
    },
    {
      id: 'kosten-siegen',
      titel: 'Stundensätze seit 2025, Brandverhütungsschau nach Viertelstunden: was die Feuerwehr Siegen berechnet',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Kostenersatz verlangt die Stadt von Eigentümer, Besitzer oder Nutzer einer Brandmeldeanlage, wenn der Einsatz Folge einer nicht bestimmungsgemäßen oder missbräuchlichen Auslösung ist.',
              belege: ['si-kosten'],
            },
          ],
        },
        {
          art: 'zahlen',
          hinweis: 'Feuerwehrsatzung 37.020 in der Fassung der 2. Änderung, in Kraft seit 01.01.2025, und Gebührensatzung 37.040 zur Brandverhütungsschau vom 30.11.2016.',
          eintraege: [
            {
              art: 'stundensatz',
              zahl: '40,00 und 52,00',
              einheit: 'Euro je Stunde für Beamte des mittleren und des gehobenen feuerwehrtechnischen Dienstes',
              text: 'Werktags von 22 bis 6 Uhr sowie an Sonn- und Feiertagen steigen die Sätze auf 48,00 und 62,00 Euro. Abgerechnet wird auch je Viertelstunde.',
              belege: ['si-kosten'],
            },
            {
              art: 'brandschau',
              zahl: '14,50',
              einheit: 'Euro je angefangene Viertelstunde einer Brandverhütungsschau am Objekt',
              text: 'Bemessen wird sie an der Zeit, die die Schau am Objekt dauert.',
              belege: ['si-brandschau'],
            },
          ],
        },
      ],
    },
    {
      id: 'innenstadt-siegen',
      titel: 'Rund 82 Hektar im Entwurf: die überarbeiteten Satzungen für die Siegener Innenstadt',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Erhaltungs- und die Gestaltungssatzung für die Innenstadt stammen von 2014. Nach zehn Jahren Anwendung hat die Stadt sie überarbeitet, als Erhaltungs-, Gestaltungs- und Werbeanlagensatzung.',
              belege: ['si-innenstadt'],
            },
            {
              text: 'Die Entwürfe lagen vom 1. bis 30. September 2025 öffentlich aus. Ihr Geltungsbereich umfasst rund 82 Hektar, der Bereich der Erhaltungssatzung ist deutlich kleiner.',
              belege: ['si-innenstadt'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ob der Rat die neuen Satzungen schon beschlossen hat, fragen Sie vor einer neuen Haustür oder einem neuen Tor in der Innenstadt bei der Stadtplanung nach.',
        },
      ],
    },
    {
      id: 'bestand-siegen',
      titel: 'Parkhäuser, Wohnungen, Garagen: was die Kommunale Entwicklungsgesellschaft Siegen bewirtschaftet',
      lead: 'Die Kommunale Entwicklungsgesellschaft Siegen mbH gehört ganz der Stadt. Ihre Zahlen für 2021 stehen im Beteiligungsbericht der Stadt.',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Einen jüngeren Bericht mit diesen Angaben bietet siegen.de nach unserer Suche nicht an.',
          eintraege: [
            {
              art: 'parkplaetze',
              zahl: '3.012',
              einheit: 'Parkplätze 2021 in 6 Parkhäusern, auf 5 Parkplätzen und in 2 Parkpaletten für Anwohner',
              text: 'Wegen Corona ging die Auslastung der Parkflächen im Berichtsjahr um 6 Prozent zurück.',
              belege: ['si-bb'],
            },
            {
              art: 'wohnungen',
              zahl: '308',
              einheit: 'Wohnungen, dazu 6 gewerblich genutzte Objekte',
              text: 'Die Wohnungen liegen am Wellersberg und am Fischbacherberg mit Heidenberg. Ihre Belegungsquote lag 2021 im Schnitt bei 98 Prozent, nach 97 Prozent im Vorjahr.',
              belege: ['si-bb'],
            },
            {
              art: 'garagen',
              zahl: '217',
              einheit: 'Garagen und Carports',
              text: 'Für die Stadt verwaltete die Gesellschaft 2021 zusätzlich 124 Objekte als Treuhänder, darunter Garagen und Stellplätze.',
              belege: ['si-bb'],
              folge: 'Gehört ein Garagenschlüssel zur Schließanlage eines Wohnhauses, fertigen wir ihn nur gegen die Sicherungskarte dieser Anlage nach. Klären Sie bei verwalteten Objekten vorher, wer die Karte vorlegt.',
            },
          ],
        },
      ],
    },
    {
      id: 'stellen-siegen',
      titel: 'Wer in Siegen Feuerwehrplan, Haustürantrag und Parkhaus betreut',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen in Siegen',
          eintraege: [
            {
              thema: 'Feuerwehrplan und Hinterlegung',
              stelle: 'Feuerwehr Siegen, Brandschutzdienststelle',
              hinweis: 'Prüft und gibt aktualisierte Feuerwehrpläne frei.',
              belege: ['si-fwp'],
            },
            {
              thema: 'Neue Satzungen für die Innenstadt',
              stelle: 'Universitätsstadt Siegen, Stadtplanung',
              hinweis: 'Hat die Beteiligung zu den Entwürfen geführt.',
              belege: ['si-innenstadt'],
            },
            {
              thema: 'Parkhäuser und Wohnungen der Gesellschaft',
              stelle: 'Kommunale Entwicklungsgesellschaft Siegen mbH',
              hinweis: 'Bewirtschaftet Parkraum, eigene Wohnungen und Objekte der Stadt.',
              belege: ['si-bb'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-siegen',
      titel: 'Bestellen für Siegen: Zylinder für Haustür, Garage und Tor aus Ihrer eigenen Anlage',
      lead: 'Passt der neue Zylinder zu einer bestehenden Schließanlage, brauchen wir vor der Fertigung deren Sicherungskarte, ebenso für jeden Nachschlüssel. Die Feuerwehrschließung an Toren und Schranken bleibt außen vor.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-siegen',
      titel: 'Lieferung ins Siegerland: so kommen Zylinder und Schlüssel nach Siegen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'nrw-bauo',
      titel: 'Bauordnung für das Land Nordrhein-Westfalen (Landesbauordnung 2018, BauO NRW 2018), § 60 Abs. 2 und § 62 Abs. 1 Satz 1 Nr. 11 Buchst. c',
      herausgeber: 'Land Nordrhein-Westfalen, recht.nrw.de',
      url: 'https://recht.nrw.de/lrgv/gesetz/01092026-landesbauordnung-2018-bauo-nrw-2018/',
      stand: 'Fassung gültig ab 01.09.2026',
      abgerufen: '2026-12-13',
      art: 'gesetz',
      gebiet: 'Nordrhein-Westfalen',
    },
    {
      id: 'si-eiserfeld',
      titel: 'Satzung über die Örtlichen Bauvorschriften für die Ortsmitte Eiserfeld (Gestaltungssatzung „Ortsmitte Eiserfeld“) mit 1. und 2. Änderung',
      herausgeber: 'Universitätsstadt Siegen',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/BauenUndWohnen/Bauleitplanung/Gestaltungssatzungen/Gestaltungssatzung_Eiserfeld_1._2.AEnderung-.pdf',
      stand: 'Satzung vom 29.04.2013, bekannt gemacht am 04.05.2013, mit 1. und 2. Änderung',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Ortsmitte Eiserfeld',
    },
    {
      id: 'si-wenscht',
      titel: 'Örtliche Bauvorschriften im Geltungsbereich des Bebauungsplanes Nr. 361.1 „Hinteres Wenscht“ (Gestaltungssatzung „Hinteres Wenscht“) mit 1. Änderung',
      herausgeber: 'Universitätsstadt Siegen',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/BauenUndWohnen/Bauleitplanung/Gestaltungssatzungen/Gestaltungssatzung_Wenscht_Hinteres_1.AEnderung-.pdf',
      stand: 'Ratsbeschluss 21.01.2009, mit 1. Änderung und Begründung',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Siedlung Hinteres Wenscht in Geisweid',
    },
    {
      id: 'si-fwp',
      titel: 'Hinweise zur Erstellung von Feuerwehrplänen',
      herausgeber: 'Universitätsstadt Siegen, Der Bürgermeister, Feuerwehr Siegen',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/citkoBuerger/HinweiseZurErstellungVonFeuerwehrplaenen.pdf',
      stand: 'Stand Oktober 2021',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Universitätsstadt Siegen',
    },
    {
      id: 'si-kosten',
      titel: 'Satzung über die Erhebung von Kostenersatz und Entgelten für Einsätze und Leistungen der Feuerwehr der Universitätsstadt Siegen (Feuerwehrsatzung), Ordnungsziffer 37.020',
      herausgeber: 'Universitätsstadt Siegen',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/RathausUndPolitik/Ortsrecht/37_020.pdf',
      stand: '2. Änderungssatzung, Ratsbeschluss 18.12.2024, in Kraft seit 01.01.2025',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Universitätsstadt Siegen',
    },
    {
      id: 'si-brandschau',
      titel: 'Satzung über die Erhebung von Gebühren für die Durchführung der Brandverhütungsschau, Ordnungsziffer 37.040',
      herausgeber: 'Universitätsstadt Siegen',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/RathausUndPolitik/Ortsrecht/37_040.pdf',
      stand: 'Ratsbeschluss 30.11.2016, bekannt gemacht am 31.12.2016',
      abgerufen: '2026-12-13',
      art: 'satzung',
      gebiet: 'Universitätsstadt Siegen',
    },
    {
      id: 'si-innenstadt',
      titel: 'Bekanntmachung: Erhaltungs-, Gestaltungs- und Werbeanlagensatzung für die Siegener Innenstadt, Information der Öffentlichkeit',
      herausgeber: 'Universitätsstadt Siegen, Der Bürgermeister',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/RathausUndPolitik/Bekanntmachungen/Bekanntmachung_Satzungen_Innenstadt-Offenlage.pdf',
      stand: 'Bekanntmachung vom 26.08.2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Siegener Innenstadt',
    },
    {
      id: 'si-bb',
      titel: 'Beteiligungsbericht 2021 der Universitätsstadt Siegen, Abschnitt Kommunale Entwicklungsgesellschaft Siegen mbH',
      herausgeber: 'Universitätsstadt Siegen',
      url: 'https://www.siegen.de/fileadmin/user_upload/Dokumente/RathausUndPolitik/HaushaltUndFinanzen/BeteiligungsberichtSiegen2021.pdf',
      stand: 'Berichtsjahr 2021, Abschnitt 3.4.1.1',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Universitätsstadt Siegen',
    },
  ],
};
