/*
 * Hub Kiel (Welle 6 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 13.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-kiel.md (mit Nachtrag Runde 2). `{werkstatt}` setzt die
 * Seite aus den Einstellungen ein.
 *
 * Gliederung für Kiel: Die Kieler Anschlussbedingungen teilen das Feuerwehr-Informations- und Bediensystem in eine Tür
 * der Feuerwehr und eine Tür des Betreibers. Weil die zweite eine beliebige Schließung bekommt, steht das vorn. Danach
 * der Generalschlüssel im FSD 3 mit Plombe und roter Kappe, dann Schranken, Tore und Poller mit Feuerwehrschließung ohne
 * Gebäudezugang, danach in einer Tabelle, wer welche Teile bestellt und einbaut, und die Kosten bis zum Rückbau. Es
 * folgen die Unterlagen der Stadt für Arbeiten am Kulturdenkmal und Wohnheimplätze und Wohnungen mit Stichtag. Das
 * Landesrecht ist nur über die Stadtseite belegt, die Denkmalzahl der Stadt widerspricht der Landesliste und fehlt
 * deshalb. Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const KIEL: StadtHub = {
  slug: 'kiel',
  gemeindeschluessel: '01002000',
  stand: '2026-12-13',
  titel: 'Schließanlagen für Kiel: Generalschlüssel im Depot, Betreibertür und Schranke',
  kurzantwort:
    'In Kiel liegen im Feuerwehrdepot in der Regel Generalschlüssel, die je ein Profilhalbzylinder Ihrer eigenen Anlage überwacht, und batteriebetriebene Transponder sind dort ausgeschlossen. Generalschlüssel, Überwachungszylinder und den Halbzylinder für die Betreibertür des Informationssystems schicken wir aus {werkstatt} nach Kiel, Nachschlüssel einer bestehenden Anlage gegen Ihre Sicherungskarte.',
  informationsgewinn: [
    'Dass das Kieler Feuerwehr-Informations- und Bediensystem zwei Seiten hat: eine mit Feuerwehrschließung und eine Betreiberseite für Laufkarten mit beliebiger Schließung.',
    'Was ins Kieler FSD 3 gehört: je ein Generalschlüssel, überwacht vom Profilhalbzylinder der eigenen Anlage, mehrere Schlüssel nur verplombt, ab dem vierten ein Schlüsselwächter, keine aktiven Komponenten.',
    'Wie Schranken, Tore und Poller in Kiel zu schließen sind, warum die Feuerwehrschließung dort keinen Gebäudezugang geben darf und wann ein Depot am Eingangstor nur den Torschlüssel enthält.',
    'Wer in Kiel welche Teile bestellt, wohin sie geliefert werden und wer sie bei der Abnahme einbaut.',
    'Welche Tätigkeiten der Feuerwehr am Depot Kosten auslösen und was beim Rückbau mit Schlössern geschieht, die sich nicht in Nullstellung bringen lassen.',
    'Welche Unterlagen die Stadt für Arbeiten am Kulturdenkmal verlangt, mit Detailzeichnungen von Türen und der Entscheidung nach längstens drei Monaten.',
    'Wie viele Wohnheimplätze und Studierende der Hochschulort Kiel hat und wie stark die städtische Wohnungsgesellschaft gewachsen ist.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 20,
    mindestEinwohner: 50_000,
  },
  abschnitte: [
    {
      id: 'fibs-kiel',
      titel: 'Zwei Türen am Informationssystem: Feuerwehrseite und Betreiberseite',
      lead: 'Die Feuerwehr Kiel verlangt, Anzeigetableau, Bedienfeld, Laufkarten und Einsatzplan in einem Feuerwehr-Informations- und Bediensystem zusammenzufassen, kurz FIBS. Ihre Anschlussbedingungen für Brandmeldeanlagen tragen den Stand März 2025.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Eine Seite des FIBS sichert ein Halbzylinder mit Feuerwehrschließung. Mit ihm öffnet die Feuerwehr beide Türen.',
              belege: ['ki-ab'],
            },
            {
              text: 'Hinter der anderen Tür liegen nur die Laufkarten und ein vollständiger Feuerwehrplan des Objekts. Sie bekommt eine beliebige Schließung, damit der Betreiber jederzeit an die Unterlagen kommt und sie aktualisieren kann.',
              belege: ['ki-ab'],
            },
            {
              text: 'Die Feuerwehrschließung stellt die Feuerwehr gegen Entgelt zur Verfügung. Wo das FIBS sitzt, klären Sie schon in der Planung mit ihr, in Häusern mit Empfang wie Hotels gehört es dorthin.',
              belege: ['ki-ab'],
            },
            {
              text: 'Gibt es im Haus Handfeuermelder, liegt im FIBS gut sichtbar mindestens ein Schlüssel, der sie öffnet und zurückstellt. Das Bedienfeld ist nach DIN 14661 auszuführen und gehört ebenfalls ins FIBS.',
              belege: ['ki-ab'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Für die Betreibertür des FIBS eignet sich ein Halbzylinder Ihrer eigenen Schließanlage. Dann öffnet der Schlüssel, den Hausmeister oder Haustechnik ohnehin tragen, auch die Laufkarten, und Sie brauchen keinen Einzelschlüssel mehr.',
        },
      ],
    },
    {
      id: 'depot-kiel',
      titel: 'Generalschlüssel, Plombe, rote Kappe: was ins Kieler FSD 3 kommt',
      lead: 'Die Anschlussbedingungen und die Vereinbarung zum Feuerwehrschlüsseldepot, die jeder Betreiber unterschreibt, regeln Schlüssel und Überwachung.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'AB Ziffer 4.5',
              geltung: 'Depot und Überwachung',
              text: 'Vorgeschrieben ist ein FSD Typ 3, in dem sich mindestens zwei Objektschlüssel überwachen lassen. Überwacht werden sie mit Profilhalbzylindern aus dem vorhandenen Schließsystem des Gebäudes, Hilfszylinder nur in begründeten Ausnahmen.',
              belege: ['ki-ab'],
            },
            {
              fundstelle: 'AB Ziffer 4.5',
              geltung: 'Art der Schlüssel',
              text: 'Jeder Objektschlüssel soll ein Generalschlüssel sein. Mehrere Einzelschlüssel statt eines Generalschlüssels gehen nur ausnahmsweise nach Rücksprache.',
              belege: ['ki-ab'],
            },
            {
              fundstelle: 'AB Ziffer 4.5',
              geltung: 'Mehr als drei Schlüssel',
              text: 'Braucht es aus technischen Gründen mehr als drei Schlüssel oder Karten, kommt in Absprache ein Feuerwehr-Schlüsselwächter in den Bereich des FIBS. Das ist ein eigener überwachter Schlüsselkasten mit Schild nach DIN 4066.',
              belege: ['ki-ab'],
            },
            {
              fundstelle: 'Vereinbarung FSD Nr. 4',
              geltung: 'Mehrere Schlüssel',
              text: 'Liegen mehrere Schlüssel im Depot, verbindet sie eine VdS-anerkannte Schlüsselplombe untrennbar. Der Schlüssel für den inneren Zylinder trägt eine rote Kappe, die übrigen ein Schild mit ihrem Schließbereich.',
              belege: ['ki-vereinbarung'],
            },
            {
              fundstelle: 'Vereinbarung FSD Nr. 4',
              geltung: 'Vermietete Teile',
              text: 'Mit den Schlüsseln muss die Feuerwehr direkt zur Brandmelderzentrale und in jeden überwachten Bereich kommen. Das gilt auch für vermietete Räume, Etagen oder Gebäudeflügel.',
              belege: ['ki-vereinbarung'],
            },
            {
              fundstelle: 'AB Ziffer 4.5',
              geltung: 'Elektronik',
              text: 'Für Schlüssel und Karten im Depot sind keine aktiven Bauteile erlaubt, etwa Transponder mit Batterie.',
              belege: ['ki-ab'],
            },
          ],
          hinweis: 'Anschlussbedingungen für Brandmeldeanlagen und Anhang A, beide Stand März 2025.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Ein Kieler Haus mit vermieteten Flächen braucht also eine Anlage, deren Generalschlüssel auch die Mieträume schließt. Fehlt diese Ebene im Schließplan, stehen nur Ausnahmen offen, die Sie mit der Feuerwehr abstimmen müssen.',
        },
      ],
    },
    {
      id: 'zufahrt-kiel',
      titel: 'Schranke, Tor und Poller: Feuerwehrschließung ohne Zugang zum Gebäude',
      lead: 'Damit die Feuerwehr auf das Grundstück kommt, regeln Anschlussbedingungen und Vereinbarung auch die Hindernisse davor.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Schranken, Tore und Poller ohne elektrischen Antrieb bekommen eine Dreikant- oder eine Feuerwehrschließung. Eine Doppelschließung für Feuerwehr und Betreiber ist möglich. Lässt sich keine dieser Schließungen einbauen, kommt in Rücksprache ein zusätzlicher Feuerwehrschlüsselkasten dazu. Elektrisch betriebene Sperren steuert die Brandmeldeanlage an.',
              belege: ['ki-ab'],
            },
            {
              text: 'Die Feuerwehrschließung gibt es nur über die Feuerwehr Kiel. Sie darf keinen Zugang zum Gebäude öffnen.',
              belege: ['ki-ab'],
            },
            {
              text: 'Ein einfaches Depot ohne Doppeltür und Überwachung lässt die Vereinbarung nur unter Bedingungen zu. Es setzt die Zustimmung von Versicherer und Feuerwehr voraus und gilt nur für Häuser ohne VdS-angeschlossenen Sachversicherer oder ohne bedeutende Sachwerte. Geöffnet wird es mit dem Generalschlüssel für Alarmschließungen, den jedes Kieler Einsatzfahrzeug mitführt, und der Betreiber darf keinen Schlüssel dazu besitzen.',
              belege: ['ki-vereinbarung'],
            },
            {
              text: 'In besonderen Fällen sitzt ein solches Depot am Eingangstor der Umzäunung. Dann liegt darin nur der Torschlüssel. Die Gebäudeschlüssel bleiben im überwachten Depot am Zugang zur Brandmelderzentrale.',
              belege: ['ki-vereinbarung'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Klären Sie vor dem Kauf eines Zylinders für Tor oder Schranke, ob dort eine Doppelschließung möglich ist. Die Seite der Feuerwehr kommt nur von der Feuerwehr, für Ihre eigene Seite stimmen Sie mit dem Errichter ab, welcher Zylinder Ihrer Anlage passt.',
        },
      ],
    },
    {
      id: 'teile-kiel',
      titel: 'Wer bestellt, wer liefert, wer baut ein: Teile am Kieler Depot',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Neben dem Depot sitzt das Freischaltelement. Es gibt der Feuerwehr Zugriff auf das Depot und damit Zugang zum Gebäude, auch wenn die Brandmeldeanlage noch kein Feuer erkannt hat. Das Zuhalteschloss ist das Schloss im Depot selbst, die Feuerwehr baut es bei der Abnahme ein.',
              belege: ['ki-ab'],
            },
          ],
        },
        {
          art: 'tabelle',
          titel: 'Bezug und Einbau der Teile am Depot',
          spalten: ['Teil', 'Bezug', 'Einbau'],
          zeilen: [
            {
              zellen: ['Depot und Einbaurohr des Freischaltelements', 'VdS-anerkannt, der Betreiber bezieht sie direkt', 'keine eigene Vorgabe'],
              belege: ['ki-ab'],
            },
            {
              zellen: [
                'Zuhalteschloss im Depot und Zylinder des Freischaltelements',
                'der Errichter bestellt sie kostenpflichtig beim Vertragspartner der Feuerwehr für Schließtechnik, geliefert wird direkt an die Feuerwehr',
                'bei der Abnahme durch einen berechtigten Beamten der Feuerwehr',
              ],
              belege: ['ki-ab'],
            },
            {
              zellen: ['Profilhalbzylinder mit Feuerwehrschließung für FIBS oder Schlüsselkasten', 'stellt die Feuerwehr gegen Kosten bereit', 'bei der Abnahme durch die Feuerwehr'],
              belege: ['ki-ab'],
            },
            {
              zellen: ['Zylinder zur Überwachung der Objektschlüssel', 'wählt der Betreiber aus dem Schließsystem des Objekts, nach den Richtlinien des VdS', 'keine eigene Vorgabe'],
              belege: ['ki-ab', 'ki-vereinbarung'],
            },
          ],
          fussnote: 'Die dritte Spalte gibt wieder, was die Anschlussbedingungen zum Einbau sagen. Für Depot, Einbaurohr und Überwachungszylinder nennen sie keinen eigenen Einbauweg.',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Jede weitere Tätigkeit der Feuerwehr an der Anlage stellt sie in Rechnung, ausdrücklich auch den Schlüsseltausch. Nach der Vereinbarung kosten Inbetriebnahme und die Anwesenheit des Schlüsselträgers bei Wartung und Reparatur Gebühren.',
              belege: ['ki-ab', 'ki-vereinbarung'],
            },
            {
              text: 'Soll die Anlage dauerhaft außer Betrieb gehen, informiert der Betreiber die Feuerwehr zeitnah schriftlich mit Begründung. Zuhalteschloss, Feuerwehrzylinder und Freischaltelement baut die Feuerwehr nach Absprache zurück.',
              belege: ['ki-ab'],
            },
            {
              text: 'Lassen sich die Schlösser nicht in ihre Ausgangsstellung zurücksetzen, die Anschlussbedingungen nennen sie 0-Stellung, bleiben sie ersatzlos bei der Feuerwehr. Das schützt andere Betreiber.',
              belege: ['ki-ab'],
            },
          ],
        },
      ],
    },
    {
      id: 'denkmal-kiel',
      titel: 'Kulturdenkmal in Kiel: Detailzeichnung der Tür, Entscheidung binnen drei Monaten',
      lead: 'Was die Landeshauptstadt Kiel als untere Denkmalschutzbehörde vor Arbeiten an einem Kulturdenkmal verlangt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Ist ein Gebäude als Kulturdenkmal von besonderer Bedeutung erkannt, braucht jede Instandsetzung und bauliche Veränderung eine denkmalrechtliche Genehmigung. Die Stadt nennt dabei ausdrücklich auch Veränderungen im Inneren.',
              belege: ['ki-denkmal'],
            },
            {
              text: 'Den Antrag nimmt die Stadt auf Papier oder über ihr digitales Formular an, per E-Mail nicht. Zu den Unterlagen gehören ein Lageplan im Maßstab 1:500, Beschreibungen von Bestand und Maßnahme mit Begründung und aktuelle Fotos. Dazu kommen Bestandspläne im Maßstab 1:100, Umbaupläne in 1:100 oder 1:50 und Detailzeichnungen einzelner Bauteile wie Fenster und Türen.',
              belege: ['ki-denkmal'],
            },
            {
              text: 'Liegen alle Unterlagen vor, teilt die Stadt ihre Entscheidung nach längstens drei Monaten mit. Gebühren fallen für die Bearbeitung nicht an.',
              belege: ['ki-denkmal'],
            },
            {
              text: 'Beginnen dürfen Sie, sobald die Genehmigung vorliegt, sofern nicht noch andere fehlen, etwa für eine Grundstückszufahrt. Für die denkmalgeschützten Siedlungen am Probsteier Platz und im Afrikaviertel gibt die Stadt Gestaltungsfibeln als Leitfaden heraus.',
              belege: ['ki-denkmal'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Ändert die neue Schließanlage Türen oder Beschläge an einem Kieler Kulturdenkmal, planen Sie die Detailzeichnung der Türen von Anfang an ein. Ob Ihr Vorhaben eine Genehmigung braucht, klärt die kostenfreie Beratung der Stadt. Beginnen dürfen Sie erst mit der Genehmigung, bestellen Sie Zylinder und Schlüssel deshalb am besten danach.',
        },
      ],
    },
    {
      id: 'bestand-kiel',
      titel: 'Wohnheimplätze, Studierende und städtische Wohnungen in Kiel',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Zahlen des Deutschen Studierendenwerks und des Beteiligungsberichts der Landeshauptstadt. Aus unserem Versand stammt keine davon.',
          eintraege: [
            {
              art: 'wohnheimplaetze',
              zahl: '2.448',
              einheit: 'Wohnheimplätze in 17 Wohnheimen am Hochschulort Kiel, Stichtag 01.01.2026',
              text: 'Davon gehören 1.964 zu Studierendenwerken. Am selben Hochschulort zählt die Statistik 33.683 Studierende im Wintersemester 2025/2026, die Unterbringungsquote liegt bei 7,27 %.',
              belege: ['ki-dsw'],
              folge: 'Wohnheimplätze sind in Kiel knapp, jedes Zimmer soll also bewohnbar bleiben. Ein Zimmerzylinder, der sich nach Code nachbestellen lässt, hilft, wenn ein Schlüssel verloren geht.',
            },
            {
              art: 'wohnungen',
              zahl: '443',
              einheit: 'Wohnungen der Kieler Wohnungsgesellschaft am 31.12.2024',
              text: 'Ein Jahr zuvor waren es 362. Von den 443 Wohnungen sind 251 an Belegungsrechte gebunden, darunter 181 Neubauwohnungen.',
              belege: ['ki-beteiligung'],
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-kiel',
      titel: 'Anlage mit Betreibertür und Depotschlüsseln für Kiel anfragen',
      lead: 'Eine Anlage mit Generalschlüssel für Depot und Betreibertür stellen wir nach Ihrem Schließplan per Anfrage zusammen. Für Nachschlüssel einer bestehenden Anlage brauchen wir Ihre Sicherungskarte. Feuerwehrschließung und Zuhalteschloss liefern wir nicht, sie laufen über Feuerwehr und Errichter.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-kiel',
      titel: 'Versandarten für Kiel',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'ki-ab',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen im Stadtgebiet der Landeshauptstadt Kiel',
      herausgeber: 'Landeshauptstadt Kiel, Amt für Brandschutz, Rettungsdienst, Katastrophen- und Zivilschutz',
      url: 'https://www.kiel.de/de/gesundheit_soziales/feuerwehr/_dokumente_vorbeugender_brandschutz_und_gefahrenschutz_informationsblaetter/brandmeldeanlagen/anschlussbedingungen_fuer_brandmeldeanlagen_kiel.pdf',
      stand: 'Stand März 2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ki-vereinbarung',
      titel: 'Anhang A, Formular Vereinbarung Feuerwehrschlüsseldepot',
      herausgeber: 'Landeshauptstadt Kiel, Amt für Brandschutz, Rettungsdienst, Katastrophen- und Zivilschutz',
      url: 'https://www.kiel.de/de/gesundheit_soziales/feuerwehr/_dokumente_vorbeugender_brandschutz_und_gefahrenschutz_informationsblaetter/brandmeldeanlagen/Anhang_A-Formular_Vereinbarung_FSD.pdf',
      stand: 'Stand März 2025',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
    {
      id: 'ki-denkmal',
      titel: 'Denkmalschutz, Baudenkmale und Denkmalbereiche in Kiel',
      herausgeber: 'Landeshauptstadt Kiel',
      url: 'https://www.kiel.de/de/kiel_zukunft/wohnen/baudenkmale.php',
      abgerufen: '2026-12-13',
      art: 'seite',
    },
    {
      id: 'ki-dsw',
      titel: 'Wohnraum für Studierende, Statistische Übersicht 2026',
      herausgeber: 'Deutsches Studierendenwerk',
      url: 'https://www.studierendenwerke.de/fileadmin/user_upload/260916_DSW_Wohnen26_final.pdf',
      stand: 'Stichtag 01.01.2026',
      abgerufen: '2026-12-13',
      art: 'statistik',
    },
    {
      id: 'ki-beteiligung',
      titel: 'Beteiligungsbericht 2024 der Landeshauptstadt Kiel',
      herausgeber: 'Landeshauptstadt Kiel, Beteiligungsmanagement',
      url: 'https://www.kiel.de/de/wirtschaft_arbeit/_dokumente_beteiligungsmanagement/beteiligungsbericht.pdf',
      stand: 'Angaben zum 31.12.2024',
      abgerufen: '2026-12-13',
      art: 'dokument',
    },
  ],
};
