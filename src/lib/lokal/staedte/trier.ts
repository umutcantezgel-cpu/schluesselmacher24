/*
 * Hub Trier (Welle 15 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf
 * 13.12.2026); Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-trier.md. `{werkstatt}` setzt die Seite
 * aus den Einstellungen ein.
 *
 * Gliederung für Trier: Die Anschlussbedingungen der Integrierten Leitstelle gelten für die Stadt und fünf
 * Landkreise und regeln Generalschlüssel, Transponder und Batteriewechsel im Depot genauer als in anderen Städten.
 * Danach folgen die Feuerwehrschließung mit Anzeigepflicht, die Stundensätze der Beratung, die Erhaltungssatzung
 * Saarstraße und Südallee mit Genehmigung für Außentüren, die Gestaltungsregeln der Stadt und der Wohnungsbestand.
 */

import type { StadtHub } from '../typen';

export const TRIER: StadtHub = {
  slug: 'trier',
  gemeindeschluessel: '07211000',
  stand: '2026-12-13',
  titel: 'Generalschlüssel im Depot, Batterien für Transponder, Genehmigung für Außentüren an der Saarstraße: Vorgaben in Trier',
  kurzantwort:
    'In Trier gehört mindestens ein Generalschlüssel ins Feuerwehrschlüsseldepot, und für den Batteriewechsel aktiver Transponder darin ist der Betreiber verantwortlich. Zylinder und ganze Anlagen bauen wir in {werkstatt} und schicken sie nach Trier; weitere Schlüssel einer Anlage, auch den Generalschlüssel, nur gegen ihre Sicherungskarte.',
  informationsgewinn: [
    'Dass die Anschlussbedingungen der Leitstelle Trier auch für fünf Landkreise der Region gelten.',
    'Dass bis zu drei verschiedene Schlüssel oder Transponder ins Depot dürfen, fest verbunden mit dem Schlüssel des überwachten Halbzylinders.',
    'Dass der Betreiber bei aktiven Transpondern den Batteriewechsel und das Öffnen des Depots bezahlt.',
    'Dass Zylinder der Feuerwehrschließung nach Außerbetriebnahme nachweislich zerstört werden müssen.',
    'Was die Berufsfeuerwehr je Stunde für Beratung berechnet und was kostenfrei bleibt.',
    'Dass an Saarstraße und Südallee schon der Austausch einer Außentür genehmigungspflichtig ist.',
    'Dass die Trierer Gestaltungssatzungen vor allem Dächer regeln, nicht Türen oder Zäune.',
  ],
  kopfzeichnung: null,
  umland: { radiusKm: 30, mindestEinwohner: 50_000 },
  abschnitte: [
    {
      id: 'depot-trier',
      titel: 'Ein Generalschlüssel, bis zu drei Transponder, Batterien auf Kosten des Betreibers: das Trierer Depot',
      lead: 'Die Technischen Anschlussbedingungen für Brandmeldeanlagen gibt die Integrierte Leitstelle Trier heraus, Version 2.0 vom November 2024. Sie gelten für die Stadt und für fünf Landkreise der Region.',
      teile: [
        {
          art: 'regeln',
          hinweis: 'Technische Anschlussbedingungen für Brandmeldeanlagen auf die Integrierte Leitstelle Trier, Vers. 2.0 FINAL 11.2024.',
          regeln: [
            {
              fundstelle: 'Teil B, Abschnitt 2.3',
              geltung: 'Generalschlüssel',
              text: 'Im überwachten Depot vom Typ A, einem Feuerwehrschlüsseldepot der Klasse FSD 3, liegt mindestens ein Generalschlüssel des Gebäudes. So erreicht die Feuerwehr alle Bereiche mit Meldern ohne Gewalt.',
              belege: ['tr-tab'],
            },
            {
              fundstelle: 'Teil B, Abschnitt 2.3',
              geltung: 'Mehrere Schlüssel',
              text: 'Öffnet ein Schlüssel nicht alle überwachten Bereiche, dürfen bis zu drei verschiedene Schlüssel oder Transponder ins Depot. Sie sind untrennbar mit dem Schlüssel des überwachten Halbzylinders verbunden.',
              belege: ['tr-tab'],
            },
            {
              fundstelle: 'Teil B, Abschnitt 2.3',
              geltung: 'Transponder',
              text: 'Digitale Transponder für elektronische Zylinder sind zulässig, passive müssen dauerhaft lesbar bleiben. Bei aktiven Transpondern wechselt der Betreiber regelmäßig die Batterien.',
              belege: ['tr-tab'],
            },
            {
              fundstelle: 'Teil B, Abschnitt 2.3',
              geltung: 'Kosten des Batteriewechsels',
              text: 'Für den Wechsel öffnet der Kundendienst der Brandmeldeanlage das Depot im Beisein der Brandschutzdienststelle. Die Kosten dafür trägt der Betreiber.',
              belege: ['tr-tab'],
            },
            {
              fundstelle: 'Teil B, Abschnitt 2.3',
              geltung: 'Standort',
              text: 'Das Depot hängt im unmittelbaren Zugangsbereich der Feuerwehr, ein Freischaltelement direkt daneben. Der Weg dorthin hat festen Untergrund und bleibt frei von Hindernissen.',
              belege: ['tr-tab'],
            },
            {
              fundstelle: 'Teil B, Abschnitt 2.3',
              geltung: 'Aufschaltung',
              text: 'Wenn die Anlage auf die Leitstelle aufgeschaltet, also mit ihr verbunden wird, müssen die Objektschlüssel vorliegen.',
              belege: ['tr-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Wer elektronische Zylinder mit aktiven Transpondern wählt, bezahlt bei jedem Batteriewechsel einen Termin am Depot. Passive Transponder kommen ohne Batterie aus und ersparen diesen Termin.',
        },
        {
          art: 'verweis',
          href: '/elektronische-zutrittsloesungen',
          text: 'Elektronische Zutrittslösungen',
          erklaerung: 'Hier wählen Sie elektronische Zylinder und passende Transponder aus. In Trier montieren und programmieren wir nicht vor Ort. Transponder sind im Depot zulässig, aktive brauchen regelmäßig neue Batterien.',
        },
      ],
    },
    {
      id: 'schliessung-trier',
      titel: 'Halbzylinder ohne Schlüssel für den Betreiber, Anzeige bei jeder Änderung: die Feuerwehrschließung in Trier',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Informationszentrale, Depot und Freischaltelement erhalten Halbzylinder der Feuerwehrschließung nach Vorgabe der Brandschutzdienststelle. Der Betreiber bestellt und montiert sie nach deren Freigabe auf eigene Kosten.',
              belege: ['tr-tab'],
            },
            {
              text: 'Einen Schlüssel für diese Zylinder erhält der Betreiber nicht.',
              belege: ['tr-tab'],
            },
            {
              text: 'Geht die Anlage außer Betrieb, sind die Zylinder auszubauen und nachweislich dauerhaft zu zerstören. Alternativ übernimmt sie die Brandschutzdienststelle zur weiteren Verwendung.',
              belege: ['tr-tab'],
            },
            {
              text: 'Ändern sich Schließungen in den Zugangsbereichen der Feuerwehr oder in überwachten Bereichen, zeigt der Betreiber das umgehend schriftlich an. Dasselbe gilt für einen Wechsel des Eigentümers.',
              belege: ['tr-tab'],
            },
            {
              text: 'Die Aufschaltung findet im Beisein der Brandschutzdienststelle statt und kostet nach deren Gebührensatzung. Falschalarme stellt die zuständige Behörde nach ihrer Kostensatzung in Rechnung.',
              belege: ['tr-tab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Tauschen Sie nach einem Verlust die Zylinder Ihrer Anlage, gehört der neue Generalschlüssel ins Depot und die Änderung schriftlich zur Feuerwehr. Halbzylinder für Depot und Freischaltelement gehören nicht zu unserer Lieferung.',
        },
      ],
    },
    {
      id: 'beratung-trier',
      titel: 'Was die Berufsfeuerwehr Trier für eine Beratung berechnet und was kostenfrei bleibt',
      teile: [
        {
          art: 'tabelle',
          titel: 'Stundensätze der Abteilung Vorbeugender Gefahrenschutz',
          spalten: ['Leistung', 'Euro je Stunde'],
          zeilen: [
            { zellen: ['Beratung von Architekten und anderen im Haus der Berufsfeuerwehr', '81,00'], belege: ['tr-beratung'] },
            { zellen: ['Beratung von Architekten und anderen außerhalb der Berufsfeuerwehr', '93,00'], belege: ['tr-beratung'] },
            { zellen: ['Sonstige Prüfung von Unterlagen im Baugenehmigungsverfahren', '78,00'], belege: ['tr-beratung'] },
          ],
          fussnote:
            'Informationsblatt vom 05.05.2021. Erhoben werden auch Zeiten für Akteneinsicht, Prüfungen und Rücksprachen. Kostenfrei bleiben kurze, einfache Anfragen, kurze telefonische Auskünfte und Bürgeranfragen ohne wirtschaftliches Interesse.',
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Sammeln Sie Fragen zu Depot und Schließung für einen Termin.',
        },
      ],
    },
    {
      id: 'saarstrasse-trier',
      titel: 'Außentür tauschen an Saarstraße und Südallee: wann die Erhaltungssatzung eine Genehmigung verlangt',
      lead: 'Für das Gebiet zwischen Saarstraße 1 bis 55 und Südallee 10 bis 23 gilt seit 09.07.2013 eine Erhaltungssatzung nach § 172 BauGB. Das Stadtplanungsamt erklärt sie in einem Faltblatt vom Juli 2013.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Genehmigungspflichtig sind dort bauliche Instandsetzungen wie Anstrich, Verputz und Dacheindeckung sowie der Austausch von Fenstern, Fenstertüren und Außentüren.',
              belege: ['tr-erhaltung'],
            },
            {
              text: 'Genehmigungsfrei bleibt gleichartige Instandhaltung, etwa das Beseitigen von Mängeln durch Abnutzung, Alterung, Witterung oder Einwirkung Dritter.',
              belege: ['tr-erhaltung'],
            },
            {
              text: 'Bei Einfriedungen nennt das Faltblatt einen hohen Anteil versiegelter Fläche und ortsfremde Materialien als unzulässig.',
              belege: ['tr-erhaltung'],
            },
            {
              text: 'Nach der Landesbauordnung braucht im Geltungsbereich jede Änderung der äußeren Gestaltung einer baulichen Anlage eine Genehmigung.',
              belege: ['tr-erhaltung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Schloss nach einem Einbruch gleichartig zu ersetzen, gilt nach dem Faltblatt in der Regel als Instandhaltung. Wer die Haustür austauscht, braucht dagegen vorher die Genehmigung.',
        },
      ],
    },
    {
      id: 'gestaltung-trier',
      titel: 'Dachzone, Hecke statt Zaun: was die übrigen Trierer Gestaltungsregeln zum Eingang sagen',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Die Gestaltungssatzungen für Gartenfeld und das Gebiet an der Saarstraße zwischen Gilbert- und Hohenzollernstraße regeln vor allem die Dachzone. Nach dem Faltblatt der Stadt ist im Geltungsbereich einer Gestaltungssatzung aber jede Änderung der äußeren Gestaltung genehmigungsbedürftig.',
              belege: ['tr-gartenfeld', 'tr-saar-dach'],
            },
            {
              text: 'In Gartenfeld sind Häuser, die dem Denkmalrecht unterliegen, zusätzlich mit der Denkmalpflege abzustimmen.',
              belege: ['tr-gartenfeld'],
            },
            {
              text: 'Für das neue Irrbachquartier empfiehlt ein Gestaltungshandbuch der Stadt, an den Vorgärten möglichst ganz auf Einfriedungen zu verzichten. Wenn nötig, soll eine Hecke die Grenze bilden.',
              belege: ['tr-irrbach'],
            },
            {
              text: 'Privatgärten dürfen dort Zäune haben, wenn Hecken dazukommen. Als Sichtschutz sollen Einfriedungen höchstens 0,80 m hoch sein, bei hoher Privatsphäre in der Regel bis 1,25 m.',
              belege: ['tr-irrbach'],
            },
            {
              text: 'Türen und Schiebetore in der Einfriedung sollen zur übrigen Einfriedung passen. Das Handbuch versteht sich als Empfehlung, verbindlich wird die Entwurfsplanung als Anhang zum Kaufvertrag.',
              belege: ['tr-irrbach'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Bleibt der Vorgarten offen, sichert allein die Haustür den Zugang zum Haus. Prüfen Sie dann, ob Zylinder und Schutzbeschlag zur Lage der Tür passen.',
        },
      ],
    },
    {
      id: 'bestand-trier',
      titel: 'Knapp achtundsechzigtausend Wohnungen, gut achthundert neu genehmigt: der Trierer Bestand Ende 2022',
      lead: 'Die Zahlen stammen aus dem Bericht zur Bautätigkeit 2022, den die Stadt im Juli 2023 veröffentlicht hat. Einen Bestandsbericht einer städtischen Wohnungsgesellschaft haben wir für Trier nicht gefunden.',
      teile: [
        {
          art: 'zahlen',
          eintraege: [
            {
              art: 'wohnungen',
              zahl: '67.812',
              einheit: 'Wohnungen in Trierer Wohngebäuden, Stand Jahresende 2022',
              text: 'Gezählt sind dafür 21.677 Wohngebäude. Fortgeschrieben ist der Bestand auf Grundlage des Zensus 2011.',
              belege: ['tr-bau'],
            },
            {
              art: 'genehmigungen',
              zahl: '820',
              einheit: 'Wohnungen mit Baugenehmigung aus 2022, nach 935 im Vorjahr',
              text: 'Davon liegen 756 in neu zu errichtenden Wohngebäuden, rund 92 Prozent.',
              belege: ['tr-bau'],
            },
            {
              art: 'fertigstellungen',
              zahl: '504',
              einheit: 'fertiggestellte Neubauwohnungen 2022',
              text: 'Sie entstanden in 25 Einfamilienhäusern, 4 Zweifamilienhäusern und 25 Mehrfamilienhäusern.',
              belege: ['tr-bau'],
              folge: 'Bekommt ein neues Mehrfamilienhaus eine Schließanlage, gehört ihre Sicherungskarte zu den Unterlagen, die der Eigentümer sicher verwahrt.',
            },
          ],
        },
      ],
    },
    {
      id: 'stellen-trier',
      titel: 'Wer in Trier Aufschaltung, Beratung und Genehmigung bearbeitet',
      teile: [
        {
          art: 'zustaendigkeiten',
          titel: 'Stellen in Trier',
          eintraege: [
            {
              thema: 'Aufschaltung und Freigabe der Feuerwehrschließung',
              stelle: 'Brandschutzdienststelle, für die Stadt das Amt für Brand-, Zivilschutz und Rettungsdienst (Berufsfeuerwehr Trier)',
              hinweis: 'Ist bei der Aufschaltung dabei und gibt die Halbzylinder frei.',
              belege: ['tr-tab'],
            },
            {
              thema: 'Beratung zu Brandschutz und Depot',
              stelle: 'Berufsfeuerwehr Trier, Abteilung Vorbeugender Gefahrenschutz',
              hinweis: 'Berechnet Beratung nach Stundensatz, kurze Anfragen bleiben frei.',
              belege: ['tr-beratung'],
            },
            {
              thema: 'Bauanträge an Saarstraße und Südallee',
              stelle: 'Amt für Bauen, Umwelt, Denkmalpflege, Bauaufsicht',
              hinweis: 'Nimmt Bauvoranfragen und Bauanträge im Geltungsbereich der Erhaltungssatzung an.',
              belege: ['tr-erhaltung'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-trier',
      titel: 'Bestellen für Trier: Zylinder, Generalschlüssel fürs Depot und Transponder',
      lead: 'Den Generalschlüssel fürs Depot fertigen wir wie jeden Schlüssel einer Anlage nur gegen die Sicherungskarte. Die Halbzylinder der Feuerwehrschließung gehören nicht zu unserem Angebot.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-trier',
      titel: 'Paket nach Trier: Zylinder, Schlüssel und Transponder aus der Werkstatt',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'tr-tab',
      titel: 'Technische Anschlussbedingungen für Brandmeldeanlagen auf die Integrierte Leitstelle Trier',
      herausgeber: 'Integrierte Leitstelle Trier',
      url: 'https://feuerwehr.trier.de/File/tab-trier-2-0-komprimiert_1.pdf',
      stand: 'Vers. 2.0 FINAL 11.2024',
      abgerufen: '2026-12-13',
      art: 'richtlinie',
      gebiet: 'Stadt Trier und Landkreise im Bereich der Leitstelle',
    },
    {
      id: 'tr-beratung',
      titel: 'Informationsblatt über Gebührensatzung bei Beratungsleistungen',
      herausgeber: 'Stadt Trier, Berufsfeuerwehr, Abteilung Vorbeugender Gefahrenschutz',
      url: 'https://feuerwehr.trier.de/media/feuerwehr.trier.de/org/med_3352/6038_beratungsleistungen_vg.pdf',
      stand: 'Stand 05.05.2021',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Stadt Trier',
    },
    {
      id: 'tr-erhaltung',
      titel: 'Faltblatt Erhaltungssatzung zwischen Saarstraße 1 bis 55 und Südallee 10 bis 23',
      herausgeber: 'Stadt Trier, Stadtplanungsamt',
      url: 'https://www.trier.de/File/faltblatt-erhaltungssatzung-saarstrasse-suedallee.pdf',
      stand: 'Juli 2013, Satzung rechtsverbindlich seit 09.07.2013',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Saarstraße und Südallee',
    },
    {
      id: 'tr-gartenfeld',
      titel: 'Gestaltungssatzung Gartenfeld, Begründung mit Satzungstext',
      herausgeber: 'Stadt Trier, Stadtplanungsamt',
      url: 'https://www.trier.de/File/gss-gartenfeld-begruendung.pdf',
      stand: 'Juni 2020, Stand Satzungsbeschluss',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Gartenfeld',
    },
    {
      id: 'tr-saar-dach',
      titel: 'Faltblatt Gestaltungssatzung Saarstraße',
      herausgeber: 'Stadt Trier, Stadtplanungsamt',
      url: 'https://www.trier.de/File/gss-saarstrasse-faltblatt.pdf',
      stand: 'Mai 2013, Satzung rechtsverbindlich seit 03.07.2012',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Saarstraße',
    },
    {
      id: 'tr-irrbach',
      titel: 'Gestaltungshandbuch Irrbachquartier',
      herausgeber: 'Stadt Trier',
      url: 'https://www.trier.de/File/jaegerkaserne-gestaltungshandbuch.pdf',
      stand: 'Dezember 2018',
      abgerufen: '2026-12-13',
      art: 'dokument',
      gebiet: 'Irrbachquartier',
    },
    {
      id: 'tr-bau',
      titel: 'Bautätigkeit in der Stadt Trier 2022',
      herausgeber: 'Stadt Trier, StadtForschungEntwicklung',
      url: 'https://www.trier.de/File/bautaetigkeit-2022.pdf',
      stand: 'Juli 2023, Stichtag 31.12.2022',
      abgerufen: '2026-12-13',
      art: 'statistik',
      gebiet: 'Stadt Trier',
    },
  ],
};
