/*
 * Hub Bielefeld (Welle 4 des Auftrags „Lokal“). Jede Aussage ist an der genannten Quelle nachgelesen (Abruf 12.12.2026);
 * Rechercheprotokoll in _werkstatt/lokal/protokolle/recherche-bielefeld.md. `{werkstatt}` setzt die Seite aus den
 * Einstellungen ein.
 *
 * Gliederung für Bielefeld: Die Anschlussbedingungen der Feuerwehr von 03/2025 sind kurz, aber genau bei Schlüsselsätzen,
 * Zufahrtsdepot und den Halbzylindern, die die Feuerwehr selbst mitbringt. Darum zuerst die Schlüssel im Depot mit den
 * Laufkarten, dann der Weg zur Feuerwehrschließung samt Hilfsmitteln. Danach die Merkblätter der Unteren Denkmalbehörde,
 * die Beschläge ausdrücklich verlangen, mit den zehn Erhaltungs- und Gestaltungssatzungen. Zuletzt die Bestände.
 * Keine Umlandzeichnung.
 */

import type { StadtHub } from '../typen';

export const BIELEFELD: StadtHub = {
  slug: 'bielefeld',
  gemeindeschluessel: '05711000',
  stand: '2026-12-12',
  titel: 'Schließanlagen für Bielefeld: zwei Schlüsselsätze, Zufahrtsdepot und Tür am Denkmal',
  kurzantwort:
    'In Bielefeld liegen im Schlüsseldepot der Feuerwehr in der Regel zwei Schlüsselsätze mit je höchstens drei Schlüsseln, und an Zufahrten ist ein Rohrdepot nicht zulässig. Die Zylinder Ihrer Anlage und beide Schlüsselsätze für das Depot kommen per Paket aus {werkstatt} nach Bielefeld.',
  informationsgewinn: [
    'Wie viele Schlüssel nach den Anschlussbedingungen von 03/2025 ins Bielefelder Depot kommen und welches Depot an Toren und Schranken gilt.',
    'Wie die Türen, die der hinterlegte Schlüssel öffnet, auf den Laufkarten zu kennzeichnen sind und was das für den Schließplan heißt.',
    'Wie die Feuerwehrschließung bestellt wird, welche Halbzylinder die Feuerwehr zur Abnahme mitbringt und was sie kosten.',
    'Dass die Bielefelder Denkmalbehörde im Antrag für Türen die Beschläge beschrieben haben will und welche Unterlagen dazugehören.',
    'Welche zehn Erhaltungs- und Gestaltungssatzungen es in Bielefeld gibt und dass sie auch genehmigungsfreie Vorhaben erfassen.',
    'Bestände der BGW und des Studierendenwerks mit Stand 2024 und was eine fast volle Belegung für den Zylindertausch bedeutet.',
  ],
  kopfzeichnung: null,
  umland: {
    radiusKm: 30,
    mindestEinwohner: 40_000,
  },
  abschnitte: [
    {
      id: 'schluesselsaetze-bielefeld',
      titel: 'Zwei Schlüsselsätze im Depot, Klasse 1 an der Zufahrt',
      lead: 'Die Anschlussbedingungen für Brandmeldeanlagen der Stadt Bielefeld, Stand 03/2025, ersetzen die Fassung von 10/2023. Zur Schließtechnik stehen die Regeln auf den Seiten 5, 6 und 9.',
      teile: [
        {
          art: 'regeln',
          regeln: [
            {
              fundstelle: 'Anschlussbedingungen 03/2025, Seite 6',
              geltung: 'Objektschlüssel',
              text: 'Für Objektschlüssel dient ein Schlüsseldepot der Klasse 3, das überwacht an der Brandmeldeanlage hängt. In der Regel liegen darin zwei Schlüsselsätze, jeder für sich mit einem Halbzylinder gesichert. Ein Satz hat höchstens drei Schlüssel.',
              belege: ['bi-anschlussbedingungen'],
            },
            {
              fundstelle: 'Anschlussbedingungen 03/2025, Seiten 6 und 9',
              geltung: 'Schlüsselzahl',
              text: 'Standort und Ausführung stimmen Sie im Planungsgespräch mit dem Feuerwehramt ab, die Zahl der Schlüssel legt es dort fest. Vor der Abnahme muss diese Zahl nach der Checkliste vorliegen.',
              belege: ['bi-anschlussbedingungen'],
            },
            {
              fundstelle: 'Anschlussbedingungen 03/2025, Seite 6',
              geltung: 'Tor und Schranke',
              text: 'An Zufahrten kommt ein einfaches Depot der Klasse 1 mit einem Schlüssel für Tor oder Schranke zum Einsatz. Rohrdepots, bei denen der Schlüssel in einem Rohr steckt, sind nicht zulässig. Sonderausführungen sind nach Rücksprache möglich.',
              belege: ['bi-anschlussbedingungen'],
            },
            {
              fundstelle: 'Anschlussbedingungen 03/2025, Seite 5, Nr. 7',
              geltung: 'Laufkarten',
              text: 'Türen, die sich mit dem Schlüssel aus dem Depot öffnen lassen, tragen auf der Vorderseite der Laufkarte ein schwarzes Dreieck. Die Laufkarte zeigt der Feuerwehr den Weg zum Melder.',
              belege: ['bi-anschlussbedingungen'],
            },
          ],
          hinweis: 'Zusammengefasst aus den Seiten 5, 6 und 9. Abweichungen stimmt das Feuerwehramt nach Seite 8 im Einzelfall ab.',
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Welche Türen das schwarze Dreieck bekommen, ergibt sich aus Ihrem Schließplan: Es sind die Türen, die der hinterlegte Schlüssel schließt. Legen Sie den Schließplan deshalb vor den Laufkarten fest, und bestellen Sie die Schlüssel für das Depot als zwei gleiche Sätze, sofern das Planungsgespräch nichts anderes festlegt.',
        },
      ],
    },
    {
      id: 'feuerwehrschliessung-bielefeld',
      titel: 'Feuerwehrschließung: Freigabe, Abnahme und Halbzylinder für 22,65 Euro',
      lead: 'Das Umstellschloss für die Innentür des Depots und den Zylinder des Freischaltelements, des Schalters, mit dem die Feuerwehr das Depot öffnet, bestellen Sie selbst. Das geht nach Freigabe durch das Feuerwehramt beim Hersteller der Feuerwehrschließung. Geliefert wird an die Feuerwehr, die beides zur Abnahme mitbringt, ebenso ihre übrigen Halbzylinder.',
      teile: [
        {
          art: 'schritte',
          titel: 'Ablauf nach den Anschlussbedingungen',
          schritte: [
            {
              titel: 'Freigabe schriftlich beantragen',
              text: 'Für die Bestellung beim Hersteller der Feuerwehrschließung holen Sie die Freigabe des Feuerwehramts ein. Es braucht Anschrift von Objekt und Auftraggeber, Kundennummer und Produktbezeichnung. Die Auftragsbestätigung des Herstellers an die Feuerwehr weiterzuleiten, empfehlen die Anschlussbedingungen, und die Checkliste führt es als Schritt vor der Freigabe.',
              belege: ['bi-anschlussbedingungen'],
            },
            {
              titel: 'Lieferung an die Feuerwehr',
              text: 'Umstellschloss und Zylinder des Freischaltelements gehen an die Feuerwehr. Sie bringt beides zum Abnahmetermin mit und baut es ein.',
              belege: ['bi-anschlussbedingungen'],
            },
            {
              titel: 'Halbzylinder zählen und melden',
              text: 'Halbzylinder für die Erstinformationsstelle, den Anlaufpunkt mit Bedienfeld und Laufkarten, für den Leiterhalter und den Doppelbodenheber bringt die Feuerwehr in der nötigen Zahl mit. Jeder kostet 22,65 Euro zum Selbstkostenpreis. Die Zahl teilen Sie dem Feuerwehramt vor der Abnahme mit. Die Abnahme selbst berechnet es zusätzlich nach Aufwand.',
              belege: ['bi-anschlussbedingungen'],
            },
          ],
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Leiter und Doppelbodenheber für Melder in Zwischendecken und Doppelböden werden mit der Schließung der Feuerwehr Bielefeld gesichert. Werkzeug für verdeckte Melder, etwa ein Dreikant oder Vierkant, liegt beschriftet in der Erstinformationsstelle.',
              belege: ['bi-anschlussbedingungen'],
            },
            {
              text: 'Das Freischaltelement sitzt im Handbereich neben dem Depot, in einer freistehenden Säule oder in der Hauswand, bedienbar ohne Leiter. Löst es aus, darf es außer einem Zufahrtstor keine Brandfallsteuerung und keinen internen Alarm auslösen.',
              belege: ['bi-anschlussbedingungen'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'folge',
          text: 'Umstellschloss und Halbzylinder der Feuerwehr bringt in Bielefeld die Feuerwehr selbst mit. Von uns kommen die Zylinder Ihrer Anlage, aus denen die beiden Schlüsselsätze für das Depot stammen.',
        },
      ],
    },
    {
      id: 'denkmaltuer-bielefeld',
      titel: 'Tür am Bielefelder Baudenkmal: Beschläge gehören in den Antrag',
      lead: 'Nach Angabe der Stadt Bielefeld braucht jede Maßnahme an einem Denkmal vor Beginn eine Erlaubnis nach dem Denkmalschutzgesetz. Zuständig ist die Untere Denkmalbehörde im Bauamt.',
      teile: [
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Oberster Grundsatz der Unteren Denkmalbehörde ist der Erhalt von Substanz, Konstruktion und Struktur. Wer davon abweichen will, begründet das im Einzelnen. Ohne Erlaubnis gibt es auch keine steuerliche Erleichterung.',
              belege: ['bi-erlaubnisantrag'],
            },
            {
              text: 'Nach dem Merkblatt für Fenster und Türen verlieren Änderungen an Öffnungen und Teilung historische Information, und das gilt für Außentüren entsprechend. Zum Istzustand gehören Art, Gestaltung, Material, Beschläge und Anstrich. Eine Neuanfertigung zeigt Planung und Bestand im Vergleich, wieder mit Material, Beschlägen und Anstrich.',
              belege: ['bi-merkblatt-fenster-tueren'],
            },
            {
              text: 'Das Antragsformular nennt eine Beschreibung der Maßnahme mit Materialangaben und Unternehmerangebot, ihre Begründung und Objektfotos. Dazu kommen Bestandspläne im Maßstab 1:100, Detailschnitte 1:20 oder in einem anderen geeigneten Maßstab und ein Übersichtsplan mit den Eingriffsbereichen. Was je Maßnahme dazukommt, stimmen Sie am besten früh mit der Behörde ab.',
              belege: ['bi-erlaubnisantrag'],
            },
          ],
        },
        {
          art: 'einschaetzung',
          form: 'kasten',
          text: 'Unser Rat: Sitzt in der alten Haustür ein Kastenschloss ohne Profilzylinder, ändert der Umbau auf einen Zylinder Schloss und Beschlag. Stimmen Sie den Umbau vorher mit der Denkmalbehörde ab, beantragen Sie die Erlaubnis und legen Sie Fotos von Schloss, Drücker und Rosette mit den Maßen bei. Erst wenn Schloss und Beschlag feststehen, steht die Zylinderlänge fest.',
        },
        {
          art: 'zwischentitel',
          text: 'Zehn Erhaltungs- und Gestaltungssatzungen',
        },
        {
          art: 'absaetze',
          aussagen: [
            {
              text: 'Erhaltungssatzungen gibt es für Altstadt, Kirchdornberg, Schildesche Ortskern und Schildesche Achenkamp. Erhaltungs- und Gestaltungssatzungen gelten für Wellensiek und Joseph-Haydn-Straße. Gestaltungssatzungen haben Bahnhofstraße, Neues Bahnhofsviertel und Kösterkamp, dazu kommt die Werbesatzung Altstadt.',
              belege: ['bi-satzungen'],
            },
            {
              text: 'Für Gebiete mit Erhaltungs- und Gestaltungssatzung erklärt die Stadt: Bauliche Änderung, Nutzungsänderung, Abbruch und Errichtung eines Gebäudes brauchen einen Antrag, auch wenn das Vorhaben nach der Bauordnung sonst genehmigungsfrei ist. Geprüft werden die Erhaltungsziele und die gestalterischen Festsetzungen.',
              belege: ['bi-satzungen'],
            },
          ],
        },
      ],
    },
    {
      id: 'bestand-bielefeld',
      titel: 'BGW und Studierendenwerk: Bestände mit Stand 2024',
      teile: [
        {
          art: 'zahlen',
          hinweis: 'Die Zahlen zeigen, wie viele Wohnungen und Wohnplätze BGW und Studierendenwerk halten. Aufträge an uns stecken nicht darin.',
          eintraege: [
            {
              art: 'bgw-wohneinheiten',
              zahl: '12.063',
              einheit: 'Wohneinheiten der BGW nach dem Geschäftsbericht 2024',
              text: 'Rund ein Drittel davon ist öffentlich gefördert. 2024 kamen 186 neue Wohneinheiten in drei Objekten hinzu. Für die ganze Stadt nennt der Bericht nach dem Wohnungsmarktbarometer 2024 eine Fluktuation von 6,9 Prozent und rund 0,2 Prozent strukturellen Leerstand.',
              belege: ['bgw-gb-2024'],
            },
            {
              art: 'stw-wohnplaetze',
              zahl: '2.541',
              einheit: 'Plätze in Bielefelder Wohnheimen des Studierendenwerks, Jahr 2024',
              text: 'Insgesamt stellte das Studierendenwerk 2.818 Wohnplätze bereit. Die Auslastung lag 2024 bei 98,2 Prozent.',
              belege: ['stw-bielefeld-gb-2024'],
              folge: 'Bei fast voller Belegung bleibt zwischen Auszug und Einzug kaum Zeit. Ein Zylinder, der nach einem Schlüsselverlust getauscht werden muss, sollte deshalb vorrätig sein, bevor das Zimmer neu vergeben wird.',
            },
          ],
        },
      ],
    },
    {
      id: 'auftrag-bielefeld',
      titel: 'Zylinder und Schlüsselsätze aus Bielefeld bestellen',
      lead: 'Für eine Anlage mit Depot schicken Sie uns aus Bielefeld den Schließplan als Anfrage. Einzelne Zylinder oder Schlüssel nach Code legen Sie direkt in den Warenkorb.',
      teile: [{ art: 'wege' }, { art: 'ablauf' }],
    },
    {
      id: 'versand-bielefeld',
      titel: 'Wie Pakete aus {werkstatt} Bielefeld erreichen',
      teile: [{ art: 'versandarten' }, { art: 'werkstatt' }],
    },
  ],
  belege: [
    {
      id: 'bi-anschlussbedingungen',
      titel: 'Anschlussbedingungen für Brandmeldeanlagen der Stadt Bielefeld',
      herausgeber: 'Stadt Bielefeld, Feuerwehramt, Vorbeugender Brandschutz',
      url: 'https://www.bielefeld.de/sites/default/files/datei/2026/Anschlussbedingungen-BMA-BI_03.2025_0.pdf',
      stand: 'Stand 03/2025',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bi-erlaubnisantrag',
      titel: 'Antrag auf Erteilung einer Erlaubnis nach dem Denkmalschutzgesetz NRW mit Merkblatt',
      herausgeber: 'Stadt Bielefeld, Untere Denkmalbehörde',
      url: 'https://www.bielefeld.de/sites/default/files/datei/2022/Antragsformular-Denkmalrechtliche-Erlaubnis-mit-Hinweis.pdf',
      stand: 'Stand 09.22',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bi-merkblatt-fenster-tueren',
      titel: 'Merkblatt Denkmalschutz: Fenster und Türen',
      herausgeber: 'Stadt Bielefeld, Untere Denkmalbehörde',
      url: 'https://www.bielefeld.de/sites/default/files/datei/2020/Merkblatt%20Fenster%20und%20Tueren600.pdf',
      stand: 'Stand 11.18',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'bi-satzungen',
      titel: 'Erhaltungs- und Gestaltungssatzungen',
      herausgeber: 'Stadt Bielefeld',
      url: 'https://www.bielefeld.de/node/3923',
      abgerufen: '2026-12-12',
      art: 'seite',
    },
    {
      id: 'bgw-gb-2024',
      titel: 'Geschäftsbericht 2024',
      herausgeber: 'BGW Bielefelder Gesellschaft für Wohnen und Immobiliendienstleistungen',
      url: 'https://www.bgw-bielefeld.de/wp-content/uploads/2025/06/2024_BGW_Geschaeftsbericht.pdf',
      stand: 'Geschäftsjahr 2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
    {
      id: 'stw-bielefeld-gb-2024',
      titel: 'Geschäftsbericht 2024',
      herausgeber: 'Studierendenwerk Bielefeld',
      url: 'https://www.studierendenwerk-bielefeld.de/fileadmin/user_upload/pdf/Verwaltung/Geschaeftsbericht_2024.pdf',
      stand: 'Geschäftsjahr 2024',
      abgerufen: '2026-12-12',
      art: 'dokument',
    },
  ],
};
