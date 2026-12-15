import type { ImageSlot } from '@/lib/types';

import type { BerechtigungsSchema } from './berechtigungen';
import { aussageVon, type Aussage, type QuellenId, type SystemId } from './systeme';

/*
 * Objektseiten der elektronischen Zutrittslösungen (Paket B28-OBJEKT-02, Briefing der Inhaberin S. 12): Hotels,
 * Klinik und Pflege, Behörden und Verwaltung, Gewerbe und größere Betriebe. Vorher gab es dazu nur die Objektarten
 * im Zutrittskonfigurator und die Zielgruppen der mechanischen Schließanlagen; die Seiten erweitern das, statt es
 * zu doppeln. Jede Seite trägt eigenen Inhalt (R2, R3): Bereiche des Objekts, ein eigenes Berechtigungsschema,
 * die passenden Systeme mit Begründung, die Punkte der Planung und eigene Fragen.
 *
 * Herstellerangaben kommen nur über `aussageVon` aus `systeme.ts` (Quelle und Abruf dort). Antworten, die eine
 * Herstellerangabe aufgreifen, nennen ihre Quellen in `quellen`. Alles Übrige ist unsere Einordnung der Planung,
 * keine Produktaussage. Keine Preise, kein Versprechen zu Antrieben oder Software Dritter.
 */

export interface ObjektBereich {
  titel: string;
  text: string;
}

export interface ObjektSystem {
  id: SystemId;
  /** Warum das System für dieses Objekt in Frage kommt (unsere Einordnung). */
  warum: string;
  /** Belegte Herstellerangaben, die für dieses Objekt zählen. */
  aussagen: readonly Aussage[];
}

export interface ObjektFrage {
  question: string;
  answer: string;
  /** Quellen der Herstellerangaben in der Antwort (nicht sichtbar, zur Nachweisführung). */
  quellen?: readonly QuellenId[];
}

export interface ZutrittObjekt {
  slug: string;
  /** Pfad der Objektseite. */
  href: string;
  /** Kennung der Objektart im Zutrittskonfigurator (`OBJEKT`), für „Kostenlos anfragen“. */
  objekt: string;
  /** Kurzname, etwa in Verweisen. */
  name: string;
  /** Überschrift der Seite. */
  titel: string;
  lead: string;
  /** Text der Karte auf der Hauptseite. */
  karte: string;
  /** Medium der Kopfzeichnung. */
  medium: 'karte' | 'transponder';
  bereiche: readonly ObjektBereich[];
  bild: ImageSlot;
  /** Hinweis zu Toren mit Wandleser (Pflichtsatz zum Antrieb). */
  tore?: boolean;
  schema: BerechtigungsSchema;
  schemaHinweis: string;
  systeme: readonly ObjektSystem[];
  planung: readonly string[];
  /** Zweiter Bildplatz neben den Punkten der Planung. */
  planungBild?: ImageSlot;
  fragen: readonly ObjektFrage[];
}

const ZEICHNUNG = 'Bis zum Foto eine Zeichnung. Kein Stockfoto und kein Herstellerbild ohne Nutzungsrechte.';

export const ZUTRITT_OBJEKTE: readonly ZutrittObjekt[] = [
  {
    slug: 'hotels',
    href: '/elektronische-zutrittsloesungen/hotels',
    objekt: 'hotel',
    name: 'Hotels',
    titel: 'Zutrittslösungen für Hotels',
    lead:
      'Gäste öffnen mit ihrer Karte das eigene Zimmer und die Bereiche, die für sie freigegeben sind. Personal und '
      + 'Technik bekommen eigene Rechte. Wir planen das mit Ihnen, zum Beispiel mit BKS\u00a0|\u00a0hotel.',
    karte: 'Gästezimmer, Sonderbereiche wie Wellness oder Parkplatz, Personal und Lieferanteneingang. Mit BKS\u00a0|\u00a0hotel und GEMOS hotel als Ausblick.',
    medium: 'karte',
    bereiche: [
      {
        titel: 'Gästezimmer',
        text: 'Die Karte öffnet das gebuchte Zimmer. Bei BKS\u00a0|\u00a0hotel hat der Zimmerbeschlag innen einen Schalter für „Bitte nicht stören“.',
      },
      {
        titel: 'Sonderbereiche',
        text: 'Parkplatz, Fitness, Wellness oder Tagungsraum lassen sich je nach Konfiguration für einzelne Gäste freigeben.',
      },
      {
        titel: 'Personal',
        text: 'Housekeeping, Haustechnik und Rezeption brauchen andere Türen als Gäste, oft nur zu bestimmten Zeiten. Diese Gruppen planen wir getrennt.',
      },
      {
        titel: 'Neben- und Lieferanteneingang',
        text: 'Hier sieht BKS\u00a0|\u00a0hotel einen Schutzbeschlag vor. Wer liefert, bekommt nur diesen Eingang.',
      },
    ],
    bild: {
      stelle: 'zutritt-hotels',
      // Registerbild L55 statt der Zeichnung, solange kein eigenes Foto da ist (Runde 5, Rückfall hinter dem Inhaberfoto).
      bildId: 'L55',
      motif: 'Hotelkorridor mit Zimmertüren und elektronischen Beschlägen',
      ratio: '4/3',
      note: `Eigenes Foto aus einem Haus mit dessen Freigabe, ohne Gäste. ${ZEICHNUNG}`,
      // Anderes Medium als die Kopfzeichnung, damit nicht zweimal dieselbe Zeichnung steht.
      visual: { generator: 'zutritt-signal', params: { medium: 'transponder' } },
    },
    schema: {
      tueren: ['Zimmer 101', 'Zimmer 102', 'Parkplatz', 'Wellness', 'Tagungsraum', 'Lieferanteneingang'],
      gruppen: [
        { name: 'Gast Zimmer 101', tueren: ['Zimmer 101', 'Parkplatz', 'Wellness'], zusatz: 'mit Parkplatz' },
        { name: 'Gast Zimmer 102', tueren: ['Zimmer 102', 'Wellness'] },
        { name: 'Tagungsgast', tueren: ['Tagungsraum'] },
        { name: 'Housekeeping', tueren: ['Zimmer 101', 'Zimmer 102', 'Wellness'] },
        { name: 'Haustechnik', tueren: ['Zimmer 101', 'Zimmer 102', 'Parkplatz', 'Wellness', 'Tagungsraum', 'Lieferanteneingang'] },
        { name: 'Lieferdienst', tueren: ['Lieferanteneingang'] },
      ],
    },
    schemaHinweis: 'Welche Sonderbereiche ein Gast nutzen darf, legen Sie fest. Bei BKS\u00a0|\u00a0hotel geschieht das je nach Konfiguration über die Hotelsoftware.',
    systeme: [
      {
        id: 'bks-hotel',
        warum: 'Die Hotellösung von BKS für Gästezimmer, Sonderbereiche und Nebeneingänge.',
        aussagen: [
          aussageVon('bks-hotel', 'aufbau'),
          aussageVon('bks-hotel', 'beschlag'),
          aussageVon('bks-hotel', 'weitere'),
          aussageVon('bks-hotel', 'bereiche'),
          aussageVon('bks-hotel', 'schnittstelle'),
        ],
      },
      {
        id: 'gemos-hotel',
        // Einordnung laut Briefing (weiterführende Lösung), keine Herstellerangabe.
        warum: 'Ausblick für Häuser, die mehr als den Zutritt planen.',
        aussagen: [],
      },
    ],
    planung: [
      'Welche Reservierungssoftware Sie nutzen und ob sie angebunden werden kann',
      'Welche Türen einen Beschlag, einen Wandleser oder einen Knaufzylinder bekommen',
      'Welche Sonderbereiche für Gäste freigegeben werden',
      'Wie Personal, Fremdfirmen und Lieferanten getrennt werden',
      'Wer an der Rezeption die Karten ausgibt und die Software bedient',
    ],
    planungBild: {
      stelle: 'zutritt-hotels-rezeption',
      // Registerbild L23 statt der Zeichnung, solange kein eigenes Foto da ist (Dokument 09, Abschnitt 3.10; Dokument 12).
      bildId: 'L23',
      motif: 'Rezeption mit Ausgabe der Gästekarten',
      ratio: '16/9',
      note: `Eigenes Foto mit Freigabe des Hauses, ohne Personen. ${ZEICHNUNG}`,
      // Zeichnung nach der Herstellerangabe „Gästekarten entstehen über die Schnittstelle zur Reservierung“ (bks-hotel).
      visual: { generator: 'ablauf', params: { schritte: 'Reservierung|Gästekarte|Zimmer öffnen' } },
    },
    fragen: [
      {
        question: 'Arbeitet BKS\u00a0|\u00a0hotel mit unserer Reservierungssoftware zusammen?',
        answer:
          'Der Hersteller nennt eine Schnittstelle zur Reservierungssoftware, über die die Gästekarten entstehen, aber keine '
          + 'einzelnen Systeme. Ob Ihr System angebunden werden kann, prüfen wir im Einzelfall, bevor Sie ein Angebot bekommen.',
        quellen: ['bks-hotel'],
      },
      {
        question: 'Was unterscheidet BKS\u00a0|\u00a0hotel von GEMOS hotel?',
        answer:
          'BKS\u00a0|\u00a0hotel ist die Zutrittslösung für Gästezimmer und Sonderbereiche. GEMOS hotel ist eine eigene, weiterführende '
          + 'Lösung und nicht dasselbe. Ob sie für Ihr Haus in Frage kommt, besprechen wir mit Ihnen.',
        quellen: ['bks-hotel'],
      },
      {
        question: 'Gibt es einen Preis je Zimmer?',
        answer:
          'Nein. Der Preis hängt von Zahl und Art der Türen, den Sonderbereichen, der Software und der Montage ab. Nach Ihrer '
          + 'Anfrage bekommen Sie ein Angebot.',
      },
    ],
  },
  {
    slug: 'klinik-und-pflege',
    href: '/elektronische-zutrittsloesungen/klinik-und-pflege',
    objekt: 'klinik',
    name: 'Klinik und Pflege',
    titel: 'Zutrittslösungen für Klinik und Pflege',
    lead:
      'Stationen, Personalräume und Medikamentenräume brauchen klar getrennte Rechte, oft nach Bereich und nach Uhrzeit. '
      + 'Wir planen eine Lösung, die zu Ihren Abläufen passt.',
    karte: 'Stationen, Personal- und Medikamentenräume, Flucht- und Brandschutztüren. Rechte getrennt nach Bereich und Zeit.',
    medium: 'karte',
    bereiche: [
      {
        titel: 'Stationen',
        text: 'Jede Station hat ihren eigenen Kreis an Berechtigten. Wechselt jemand die Station, ändern Sie die Rechte, statt Schlüssel einzusammeln.',
      },
      {
        titel: 'Personalräume',
        text: 'Umkleiden und Aufenthaltsräume sind nur für Beschäftigte, getrennt von den Bereichen für Patienten, Bewohner und Besucher.',
      },
      {
        titel: 'Medikamentenräume',
        text:
          'Nur ein kleiner, fest benannter Kreis darf hinein. Wer welches Medium hat, lässt sich in der Verwaltung mit '
          + 'Ausgabe- und Rückgabedatum festhalten.',
      },
      {
        titel: 'Flucht- und Brandschutztüren',
        text: 'Hier gelten besondere Anforderungen an Schloss und Beschlag. Das klären wir für jede Tür einzeln.',
      },
    ],
    bild: {
      stelle: 'zutritt-klinik',
      // Registerbild L56 statt der Zeichnung, solange kein eigenes Foto da ist (Runde 5, Rückfall hinter dem Inhaberfoto).
      bildId: 'L56',
      motif: 'Klinikflur mit Stationstür und Wandleser',
      ratio: '4/3',
      note: `Eigenes Foto mit Freigabe des Hauses, ohne Personen. ${ZEICHNUNG}`,
      visual: { generator: 'zutritt-signal', params: { medium: 'transponder' } },
    },
    schema: {
      tueren: ['Station 1', 'Station 2', 'Personalraum', 'Medikamente', 'Technik'],
      gruppen: [
        { name: 'Pflege Station 1', tueren: ['Station 1', 'Personalraum'] },
        { name: 'Pflege Station 2', tueren: ['Station 2', 'Personalraum'] },
        { name: 'Stationsleitung', tueren: ['Station 1', 'Station 2', 'Personalraum', 'Medikamente'] },
        { name: 'Haustechnik', tueren: ['Technik'] },
        { name: 'Reinigung', tueren: ['Station 1', 'Station 2', 'Personalraum'], zusatz: 'befristet, je nach System' },
      ],
    },
    schemaHinweis: 'Rechte, die nur zu bestimmten Zeiten gelten, etwa für Nachtdienst, Reinigung oder Fremdfirmen, sind je nach System möglich.',
    systeme: [
      {
        id: 'ixalo-rfid',
        warum: 'Für Rechte, die nur eine bestimmte Zeit gelten sollen, und für Karten, die bei Verlust gesperrt werden.',
        aussagen: [aussageVon('ixalo-rfid', 'zeit'), aussageVon('ixalo-rfid', 'medien'), aussageVon('ixalo-rfid', 'leuchtring')],
      },
      {
        id: 'bks-keymanager',
        warum: 'Für den Überblick, wer welches Medium hat, und für befristete Ausgaben.',
        aussagen: [aussageVon('bks-keymanager', 'personen'), aussageVon('bks-keymanager', 'quittung'), aussageVon('bks-keymanager', 'supervisor')],
      },
      {
        id: 'bksremote',
        warum: 'Für Flucht-, Brand- und Rauchschutztüren, die ohne Kabel in der Tür nachgerüstet werden sollen.',
        aussagen: [aussageVon('bksremote', 'einbau'), aussageVon('bksremote', 'bauteile'), aussageVon('bksremote', 'feuerwehr')],
      },
      {
        id: 'ixalo-se',
        warum: 'Für Türen, an denen ein Zylinder mit Panikfunktion gebraucht wird.',
        aussagen: [aussageVon('ixalo-se', 'zylinder'), aussageVon('ixalo-se', 'verlust')],
      },
    ],
    planung: [
      'Welche Stationen und Bereiche getrennt werden',
      'Welche Rechte nur zu bestimmten Zeiten gelten sollen, etwa Nachtdienst, Reinigung oder Fremdfirmen',
      'Welche Türen Flucht-, Brand- oder Rauchschutztüren sind',
      'Wie der Zugang im Notfall geregelt ist',
      'Ob Zutritte aufgezeichnet werden sollen und wer darüber entscheidet',
    ],
    fragen: [
      {
        question: 'Können wir Rechte nur für bestimmte Zeiten vergeben?',
        answer:
          'Je nach System ja. Bei ixalo\u00a0|\u00a0RFID lassen sich Berechtigungen auf Karten laut Hersteller zeitlich begrenzen, und '
          + 'der BKS KeyManager hat einen Terminkalender für befristet ausgegebene Schlüssel. Welche Zeiten Sie brauchen, '
          + 'nehmen wir in der Anfrage auf.',
        quellen: ['bks-ixalo-rfid', 'bks-keymanager'],
      },
      {
        question: 'Was gilt an Flucht- und Brandschutztüren?',
        answer:
          'Dort gelten besondere Anforderungen an Schloss und Beschlag. Für BKSremote nennt der Hersteller ein '
          + 'Funk-Batterieschloss und einen Beschlag für solche Türen und gibt an, dass die Brandschutzklasse beim Einbau '
          + 'erhalten bleibt. Ob das für Ihre Tür gilt, prüfen wir vor dem Angebot.',
        quellen: ['bks-bksremote'],
      },
      {
        question: 'Werden Zutritte aufgezeichnet?',
        answer:
          'Nur wenn Sie das wollen und es zulässig ist. Einige Leser haben laut Hersteller einen Ereignisspeicher. Ob und wie '
          + 'protokolliert wird, entscheiden Sie als Betreiber. Dazu gehören Zweck, Umfang, Aufbewahrungsdauer und die '
          + 'Beteiligung betroffener Personen oder einer Interessenvertretung.',
        quellen: ['bks-ixalo-se', 'bks-ixalo-wandleser'],
      },
    ],
  },
  {
    slug: 'behoerden-und-verwaltung',
    href: '/elektronische-zutrittsloesungen/behoerden-und-verwaltung',
    objekt: 'behoerde',
    name: 'Behörden und Verwaltung',
    titel: 'Zutrittslösungen für Behörden und Verwaltung',
    lead:
      'Abteilungen, Besucherverkehr, Technikräume und viele Beschäftigte: Wir planen mit Ihnen, wer wohin darf, und eine '
      + 'Verwaltung, die zu Ihrer Organisation passt.',
    karte: 'Abteilungen, öffentliche Bereiche, Technik- und Serverräume. Rechte nach Gruppen und Rollen, auch für große Häuser.',
    medium: 'karte',
    bereiche: [
      {
        titel: 'Abteilungen',
        text: 'Jede Abteilung hat eigene Räume. Rechte vergeben Sie für Gruppen und passen sie an, wenn sich die Organisation ändert.',
      },
      {
        titel: 'Besucherverkehr',
        text: 'Eingang, Wartebereich und Bürgerbüro sind öffentlich, die Büros dahinter nicht. Diese Grenze legen wir in der Planung fest.',
      },
      {
        titel: 'Technik- und Serverräume',
        text:
          'Nur wenige Personen dürfen hinein. Für besonders geschützte Räume kommt etwa eine Zweipersonen-Zutrittskontrolle '
          + 'in Frage, wie sie der Hersteller bei GEMOS access nennt.',
      },
      {
        titel: 'Beschäftigte',
        text: 'Eintritt, Austritt oder Vertretung: Rechte ändern Sie in der Verwaltung, die Zylinder bleiben.',
      },
    ],
    bild: {
      stelle: 'zutritt-behoerden',
      // Registerbild L57 statt der Zeichnung, solange kein eigenes Foto da ist (Runde 5, Rückfall hinter dem Inhaberfoto).
      bildId: 'L57',
      motif: 'Bürozugang mit Wandleser in einem Verwaltungsgebäude',
      ratio: '4/3',
      note: `Eigenes Foto mit Freigabe, ohne Personen und ohne lesbare Schilder. ${ZEICHNUNG}`,
      visual: { generator: 'zutritt-signal', params: { medium: 'transponder' } },
    },
    schema: {
      tueren: ['Haupteingang', 'Bürgerbüro', 'Abteilung A', 'Abteilung B', 'Archiv', 'Serverraum'],
      gruppen: [
        { name: 'Bürgerbüro', tueren: ['Haupteingang', 'Bürgerbüro'] },
        { name: 'Abteilung A', tueren: ['Haupteingang', 'Abteilung A', 'Archiv'] },
        { name: 'Abteilung B', tueren: ['Haupteingang', 'Abteilung B'] },
        { name: 'IT', tueren: ['Haupteingang', 'Serverraum'] },
        { name: 'Hausdienst', tueren: ['Haupteingang', 'Bürgerbüro', 'Abteilung A', 'Abteilung B', 'Archiv'] },
      ],
    },
    schemaHinweis: 'Besucher bekommen in diesem Beispiel kein eigenes Medium. Sie bleiben im öffentlichen Bereich oder werden begleitet.',
    systeme: [
      {
        id: 'gemos-access',
        warum: 'Für größere Häuser mit Rollen, besonders geschützten Räumen und Anbindung an Gebäudetechnik.',
        aussagen: [
          aussageVon('gemos-access', 'plattform'),
          aussageVon('gemos-access', 'web'),
          aussageVon('gemos-access', 'funktionen'),
          aussageVon('gemos-access', 'grenzen'),
        ],
      },
      {
        id: 'bks-keymanager',
        warum: 'Für die Verwaltung von Personen, Medien und Berechtigungen, auch über mehrere Anlagen.',
        aussagen: [
          aussageVon('bks-keymanager', 'personen'),
          aussageVon('bks-keymanager', 'berechtigungen'),
          aussageVon('bks-keymanager', 'supervisor'),
          aussageVon('bks-keymanager', 'system'),
        ],
      },
      {
        id: 'ixalo-rfid',
        warum: 'Für Türen mit Karte oder Transponder, verwaltet offline oder online.',
        aussagen: [aussageVon('ixalo-rfid', 'medien'), aussageVon('ixalo-rfid', 'wandleser'), aussageVon('ixalo-rfid', 'smartphone')],
      },
    ],
    planung: [
      'Wie Ihre Organisation in Gruppen und Rollen abgebildet wird',
      'Welche Bereiche öffentlich sind und wo die Grenze zu den Büros liegt',
      'Welche Räume besonders geschützt werden',
      'Ob die Verwaltung in Ihrem Netz läuft und wer sie bedient; das stimmen wir mit Ihrer IT ab',
      'Ob Zutritte protokolliert werden; dabei sind Datenschutz und Interessenvertretung zu beachten',
    ],
    fragen: [
      {
        question: 'Brauchen wir für viele Türen eine große Zutrittskontrolle?',
        answer:
          'Das hängt von der Zahl der Türen, Ihrer Organisation und den gewünschten Funktionen ab. Ein elektronisches '
          + 'Schließsystem mit Verwaltungssoftware ist ein Weg, eine Zutrittskontrolle wie GEMOS access ein anderer. Sie ist '
          + 'laut Hersteller modular und reicht vom kleinen Standort bis zur großen Anlage. Was passt, klären wir mit Ihren Angaben.',
        quellen: ['gu-gemos-access'],
      },
      {
        question: 'Läuft die Verwaltung in unserem Netz?',
        answer:
          'Der BKS KeyManager ist laut Hersteller netzwerkfähig und läuft unter Windows 10 und 11 sowie Windows Server 2016. '
          + 'GEMOS access wird über eine Weboberfläche bedient, ohne Installation am Arbeitsplatz. Die Einbindung stimmen wir '
          + 'mit Ihrer IT ab.',
        quellen: ['bks-keymanager', 'gu-gemos-access'],
      },
      {
        question: 'Was kostet GEMOS access?',
        answer:
          'Einen festen Kaufpreis gibt es dafür nicht. Sie stellen eine Planungsanfrage; Umfang und Lizenz hängen vom Gebäude '
          + 'ab, und Sie bekommen ein Angebot.',
      },
    ],
  },
  {
    slug: 'gewerbe-und-betriebe',
    href: '/elektronische-zutrittsloesungen/gewerbe-und-betriebe',
    objekt: 'gewerbe',
    name: 'Gewerbe und größere Betriebe',
    titel: 'Zutrittslösungen für Gewerbe und größere Betriebe',
    lead:
      'Lager, Büros, Tore, mehrere Standorte und externe Dienstleister: Wir planen mit Ihnen, wer wohin darf und wie Sie '
      + 'Rechte ändern, ohne Zylinder zu tauschen.',
    karte: 'Lager und Tore, Büros, mehrere Standorte und externe Dienstleister mit befristetem Zutritt.',
    medium: 'transponder',
    bereiche: [
      {
        titel: 'Lager und Tore',
        text: 'Rolltore, Tiefgaragen und Schranken lassen sich über einen Wandleser ansteuern. Wer welches Tor öffnet, legen Sie je Gruppe fest.',
      },
      {
        titel: 'Büros',
        text: 'Büros, Besprechung und Sozialräume bekommen elektronische Zylinder oder Beschläge. Die Rechte gelten je Abteilung.',
      },
      {
        titel: 'Mehrere Standorte',
        text:
          'Sollen Beschäftigte an mehreren Standorten mit demselben Medium hinein, planen wir das von Anfang an. Der BKS '
          + 'KeyManager führt laut Hersteller einen Personalstamm über mehrere Anlagen.',
      },
      {
        titel: 'Externe Dienstleister',
        text: 'Wartung, Reinigung oder Handwerk bekommen nur die Türen, die sie brauchen, und je nach System nur befristet.',
      },
    ],
    bild: {
      stelle: 'zutritt-gewerbe',
      // Registerbild L58 statt der Zeichnung, solange kein eigenes Foto da ist (Runde 5, Rückfall hinter dem Inhaberfoto).
      bildId: 'L58',
      motif: 'Bürozugang mit Transponderleser in einem Gewerbebetrieb',
      ratio: '4/3',
      note: `Eigenes Foto mit Freigabe des Betriebs, ohne Personen. ${ZEICHNUNG}`,
      visual: { generator: 'zutritt-signal', params: { medium: 'karte' } },
    },
    tore: true,
    schema: {
      tueren: ['Haupteingang', 'Büro', 'Lager', 'Rolltor', 'Serverraum', 'Standort 2'],
      gruppen: [
        { name: 'Büro', tueren: ['Haupteingang', 'Büro', 'Standort 2'] },
        { name: 'Lager und Versand', tueren: ['Haupteingang', 'Lager', 'Rolltor'] },
        { name: 'Außendienst', tueren: ['Haupteingang', 'Standort 2'] },
        { name: 'IT-Dienstleister', tueren: ['Haupteingang', 'Serverraum'], zusatz: 'befristet, je nach System' },
        { name: 'Reinigung', tueren: ['Haupteingang', 'Büro', 'Lager'], zusatz: 'befristet, je nach System' },
      ],
    },
    schemaHinweis: 'Für den zweiten Standort gilt dasselbe Medium, wenn beide Standorte gemeinsam verwaltet werden. Das legen wir zu Beginn fest.',
    systeme: [
      {
        id: 'ixalo-se',
        warum: 'Wenn vorhandene Mechanik bleiben und Schritt für Schritt ergänzt werden soll.',
        aussagen: [aussageVon('ixalo-se', 'kombinierbar'), aussageVon('ixalo-se', 'wandleser'), aussageVon('ixalo-se', 'verlust')],
      },
      {
        id: 'ixalo-rfid',
        warum: 'Für Karten und Transponder mit befristeten Rechten, etwa für Dienstleister.',
        aussagen: [aussageVon('ixalo-rfid', 'zeit'), aussageVon('ixalo-rfid', 'wandleser'), aussageVon('ixalo-rfid', 'schutzart')],
      },
      {
        id: 'bksremote',
        warum: 'Für Türen, an denen kein Kabel verlegt werden soll, und für Codes statt Medien.',
        aussagen: [aussageVon('bksremote', 'funk'), aussageVon('bksremote', 'tastatur'), aussageVon('bksremote', 'handsender')],
      },
      {
        id: 'bks-keymanager',
        warum: 'Für mehrere Standorte und den Überblick über ausgegebene Medien.',
        aussagen: [aussageVon('bks-keymanager', 'personen'), aussageVon('bks-keymanager', 'quittung'), aussageVon('bks-keymanager', 'berechtigungen')],
      },
    ],
    planung: [
      'Welche Türen und Tore elektronisch werden und welche mechanisch bleiben',
      'Ob mehrere Standorte gemeinsam verwaltet werden',
      'Wie externe Dienstleister Zutritt bekommen und wie lange',
      'Welche Tore über einen Wandleser laufen sollen; die Anbindung an den Torantrieb prüfen wir im Einzelfall',
      'Wer die Verwaltung im Betrieb übernimmt',
    ],
    fragen: [
      {
        question: 'Können wir Rolltor oder Garagentor über einen Leser öffnen?',
        answer:
          'Ein Wandleser steuert laut Hersteller über Relais oder Schnittstellen zum Beispiel Rolltore, Schranken oder '
          + 'Türöffner an. Ein Garagentor nennt der Hersteller nicht ausdrücklich. Die Anbindung an den Torantrieb und die '
          + 'nötigen Komponenten prüfen wir im Einzelfall.',
        quellen: ['bks-ixalo-wandleser'],
      },
      {
        question: 'Müssen wir alle Türen auf einmal umrüsten?',
        answer:
          'Nein. ixalo\u00a0|\u00a0SE lässt sich laut Hersteller mit vorhandenen mechanischen Komponenten kombinieren und später '
          + 'ausbauen. Oft werden zuerst die Türen elektronisch, an denen die Nutzer wechseln.',
        quellen: ['bks-ixalo-se'],
      },
      {
        question: 'Wie bekommt ein Dienstleister befristet Zutritt?',
        answer:
          'Je nach System über eine zeitlich begrenzte Berechtigung. Bei ixalo\u00a0|\u00a0RFID nennt der Hersteller das für Karten; '
          + 'der BKS KeyManager hat einen Terminkalender für befristete Ausgaben.',
        quellen: ['bks-ixalo-rfid', 'bks-keymanager'],
      },
    ],
  },
];

export function objektVon(slug: string): ZutrittObjekt {
  const objekt = ZUTRITT_OBJEKTE.find((o) => o.slug === slug);
  if (!objekt) throw new Error(`Unbekannte Objektseite: ${slug}`);
  return objekt;
}
