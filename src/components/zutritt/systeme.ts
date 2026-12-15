/*
 * Elektronische Zutrittssysteme von BKS und G-U (Paket B28-OBJEKT-02, Briefing der Inhaberin vom 28.11.2026,
 * Abschnitte 10 und 11).
 *
 * Herkunft: Jede Aussage stammt aus der Erhebung `_werkstatt/ausbau/erhebung/B28-hersteller-elektronik.md` und
 * dort nur aus Punkten mit „belegt“, in eigenen Worten (R4, R11). Jede Aussage nennt ihre Quelle (`quelle`), die
 * Quelle nennt die abgerufenen Herstellerseiten und den Abschnitt der Erhebung; abgerufen am 28.11.2026 (`ABRUF`).
 * Was die Erhebung als „unklar“ führt (Zykluszahlen, Funkfrequenz, Normnummern ohne Beleg, Kapazitäten des
 * KeyManagers, Unterschied ixalo SE und RFID, Transponder bei BKSremote, Funktionen von GEMOS hotel), steht hier
 * nicht. ixalo pro und BKS | smart werden nicht veröffentlicht (Briefing: erst nach Abstimmung).
 * `hinweis` ist keine Herstellerangabe, sondern unsere Einordnung: Planung, Prüfung im Einzelfall, kein Preis.
 * Keine Preise, keine Zusage, dass etwas mit einer bestimmten Tür, einem Antrieb oder einer Software zusammenarbeitet.
 * Herstellermarken nur sachlich (R12).
 */

/** Abrufdatum aller Herstellerseiten der Erhebung. */
export const ABRUF = '2026-11-28';
/** Dasselbe Datum, wie es auf der Seite steht. */
export const ABRUF_TEXT = '28.11.2026';

export interface Quelle {
  /** Domain des Herstellers, wie sie auf der Seite genannt wird. */
  domain: string;
  /** Abgerufene Seiten (Abruf `ABRUF`). */
  urls: readonly string[];
  /** Abschnitt der Erhebung. */
  erhebung: string;
}

const BKS_ELEKTRONIK = 'https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme';

export const QUELLEN = {
  'bks-ixalo-se': {
    domain: 'bks.de',
    urls: [`${BKS_ELEKTRONIK}/ixalo-se`],
    erhebung: 'Abschnitt 1',
  },
  'bks-ixalo-rfid': {
    domain: 'bks.de',
    urls: [`${BKS_ELEKTRONIK}/ixalo-rfid`, `${BKS_ELEKTRONIK}/komponenten-ixalo-karte-rfid`, `${BKS_ELEKTRONIK}/komponenten-ixalo-wandleser-rfid`],
    erhebung: 'Abschnitt 2',
  },
  'bks-ixalo-wandleser': {
    domain: 'bks.de',
    urls: [`${BKS_ELEKTRONIK}/komponenten-ixalo-wandleser-rfid`],
    erhebung: 'Abschnitte 2 und 9',
  },
  'bks-bksremote': {
    domain: 'bks.de',
    urls: [`${BKS_ELEKTRONIK}/bksremote`],
    erhebung: 'Abschnitt 4',
  },
  'bks-keymanager': {
    domain: 'bks.de',
    urls: ['https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/software/bks-keymanager'],
    erhebung: 'Abschnitt 5',
  },
  'gu-gemos-access': {
    domain: 'g-u.com',
    urls: ['https://www.g-u.com/it-en/products/door-technology/locking-and-access-control-systems/access-control-system'],
    erhebung: 'Abschnitt 6',
  },
  'bks-hotel': {
    domain: 'bks.de',
    urls: [`${BKS_ELEKTRONIK}/bks-hotel`],
    erhebung: 'Abschnitt 7',
  },
} as const satisfies Record<string, Quelle>;

export type QuellenId = keyof typeof QUELLEN;

/** Eine Herstellerangabe in eigenen Worten mit ihrer Quelle. */
export interface Aussage {
  /** Stabile Kennung, damit Objektseiten dieselbe Aussage samt Quelle verwenden. */
  id: string;
  text: string;
  quelle: QuellenId;
}

export type SystemId = 'ixalo-se' | 'ixalo-rfid' | 'bksremote' | 'bks-keymanager' | 'gemos-access' | 'bks-hotel' | 'gemos-hotel';

export interface ZutrittSystem {
  /** Kennung, zugleich Anker auf der Hauptseite (`#ixalo-se`). */
  id: SystemId;
  /** Produktname in der Schreibweise des Herstellers. */
  name: string;
  /** Einordnung in einem Wort oder kurzen Ausdruck. */
  art: string;
  /** Ein, zwei Sätze zum Einstieg, aus den Aussagen unten zusammengefasst. */
  kurz: string;
  /** Womit geöffnet wird, zusammengefasst aus den Aussagen (gleiche Quelle). */
  geoeffnetMit?: string;
  /** Wichtigste Bauteile, zusammengefasst aus den Aussagen (gleiche Quelle). */
  bauteile?: string;
  aussagen: readonly Aussage[];
  /** Unsere Einordnung, keine Herstellerangabe. */
  hinweis?: string;
  /** Nur als Ausblick genannt, ohne Herstellerangaben. */
  ausblick?: boolean;
}

export const SYSTEME: readonly ZutrittSystem[] = [
  {
    id: 'ixalo-se',
    name: 'ixalo\u00a0|\u00a0SE',
    art: 'Elektronisches Schließsystem',
    kurz:
      'Zylinder, Beschläge und Wandleser, die mit einem Transponder öffnen. Lässt sich laut Hersteller mit vorhandener '
      + 'Mechanik kombinieren und später ausbauen.',
    geoeffnetMit: 'Transponder',
    bauteile: 'Zylinder, Schloss, Beschläge, Wandleser',
    aussagen: [
      { id: 'kombinierbar', text: 'Lässt sich mit vorhandenen mechanischen Schließkomponenten kombinieren und später ausbauen.', quelle: 'bks-ixalo-se' },
      {
        id: 'bauteile',
        text: 'Zum System gehören Zylinder, Schloss, Beschlag, Schutzbeschlag, Wandleser, Transponder und ein Programmiergerät.',
        quelle: 'bks-ixalo-se',
      },
      { id: 'janus', text: 'Der janus-Zylinder SE verbindet das Wendeschlüsselsystem janus8000 mit ixalo\u00a0|\u00a0SE.', quelle: 'bks-ixalo-se' },
      { id: 'zylinder', text: 'Zylinder gibt es auch mit Panikfunktion, beidseitig lesend und als Knaufhalbzylinder.', quelle: 'bks-ixalo-se' },
      { id: 'transponder', text: 'Der Transponder arbeitet aktiv; seinen Batterieverbrauch beschreibt der Hersteller als gering.', quelle: 'bks-ixalo-se' },
      {
        id: 'verlust',
        text: 'Bei Verlust wird der Transponder neu programmiert oder in der Software gelöscht. Den Zylinder müssen Sie dafür nicht tauschen.',
        quelle: 'bks-ixalo-se',
      },
      { id: 'sicherheit', text: 'Der Hersteller nennt eine Verschlüsselung nach AES-128 und ein Konzept gegen Aufbohren.', quelle: 'bks-ixalo-se' },
      {
        id: 'wandleser',
        text:
          'Der Wandleser steuert Motorschlösser, Mehrfachverriegelungen, Drehtürantriebe und Parkschranken. Er speichert '
          + 'Ereignisse und wird berührungslos programmiert.',
        quelle: 'bks-ixalo-se',
      },
      { id: 'verwaltung', text: 'Verwaltet wird mit der Software BKS KeyManager.', quelle: 'bks-ixalo-se' },
    ],
  },
  {
    id: 'ixalo-rfid',
    name: 'ixalo\u00a0|\u00a0RFID',
    art: 'Elektronisches Schließsystem mit RFID',
    kurz:
      'Zylinder, Beschläge und Wandleser, die Karte, Schlüsselanhänger oder Transponder lesen, auf Wunsch auch das '
      + 'Smartphone. Arbeitet laut Hersteller mit RFID-Technik von MIFARE.',
    geoeffnetMit: 'Karte, Schlüsselanhänger, Transponder, Smartphone mit ixalo key',
    bauteile: 'Zylinder, Beschläge, Wandleser',
    aussagen: [
      { id: 'technik', text: 'Arbeitet mit RFID-Technik von MIFARE und unterstützt MIFARE Classic und MIFARE DESFire.', quelle: 'bks-ixalo-rfid' },
      {
        id: 'medien',
        text: 'Als Medien nennt der Hersteller Karte, Schlüsselanhänger und Transponder. Die Karte eignet sich laut Hersteller für Offline-, Online- und „Data on Transponder“-Anlagen.',
        quelle: 'bks-ixalo-rfid',
      },
      {
        id: 'smartphone',
        text: 'Mit „ixalo key“ dient das Smartphone als Medium: Die Berechtigung wird im BKS KeyManager vergeben und auf dem Telefon aktiviert.',
        quelle: 'bks-ixalo-rfid',
      },
      { id: 'zeit', text: 'Berechtigungen auf Karten lassen sich zeitlich begrenzen und bei Verlust sperren.', quelle: 'bks-ixalo-rfid' },
      { id: 'leuchtring', text: 'Ein grüner Leuchtring am Zylinder zeigt an, dass der Zutritt freigegeben ist.', quelle: 'bks-ixalo-rfid' },
      {
        id: 'bauteile',
        text: 'Zylinder als Doppelknauf, Halbknauf, mit Panikfunktion oder beidseitig lesend, dazu Beschlag, Schutzbeschlag, Wandleser und Programmiergerät.',
        quelle: 'bks-ixalo-rfid',
      },
      {
        id: 'wandleser',
        text: 'Der Wandleser läuft online oder offline, speichert Ereignisse und verschlüsselt die Datenübertragung nach AES-128.',
        quelle: 'bks-ixalo-wandleser',
      },
      { id: 'schutzart', text: 'Der Wandleser hat Schutzart IP 20, mit Dichtmanschette IP 44.', quelle: 'bks-ixalo-wandleser' },
      { id: 'verwaltung', text: 'Verwaltet wird ebenfalls mit dem BKS KeyManager.', quelle: 'bks-ixalo-rfid' },
    ],
    // Die Erhebung nennt keinen fachlichen Unterschied zwischen SE und RFID: keiner wird behauptet.
    hinweis: 'Welches der beiden ixalo-Systeme zu Ihren Türen passt, klären wir in der Planung.',
  },
  {
    id: 'bksremote',
    name: 'BKSremote',
    art: 'Nachrüstung per Funk',
    kurz: 'Elektronischer Zutritt über Funk, ohne Kabel in der Tür. Geöffnet wird mit Funkhandsender oder Codetastatur.',
    geoeffnetMit: 'Funkhandsender, Codetastatur',
    bauteile: 'Zylinder, Beschlag, Funk-Batterieschloss, Funk-Wandmodul',
    aussagen: [
      { id: 'funk', text: 'Gesteuert wird über Zwei-Wege-Funk; Kabel in der Tür sind nicht nötig.', quelle: 'bks-bksremote' },
      {
        id: 'einbau',
        text: 'Eingebaut wird durch Tausch des Schlosses. Laut Hersteller bleibt die Brandschutzklasse dabei erhalten, nachjustiert werden muss nicht.',
        quelle: 'bks-bksremote',
      },
      {
        id: 'handsender',
        text: 'Master-Funkhandsender mit einem oder vier Kanälen für bis zu vier Empfänger, bedienbar aus bis zu 10 m Entfernung.',
        quelle: 'bks-bksremote',
      },
      { id: 'tastatur', text: 'Codetastatur für bis zu 999 Nutzercodes, Schutzart IP65, innen wie außen.', quelle: 'bks-bksremote' },
      { id: 'verschluesselung', text: 'Funkhandsender und Codetastatur arbeiten mit AES-128-Verschlüsselung.', quelle: 'bks-bksremote' },
      {
        id: 'feuerwehr',
        text:
          'Für den Ernstfall gibt es eine Feuerwehrfunktion: Ein mechanischer Profilzylinder mit elektronischer Abfrage soll '
          + 'den Zugang auch ohne elektronischen Schlüssel sichern.',
        quelle: 'bks-bksremote',
      },
      {
        id: 'bauteile',
        text:
          'Bauteile: Zylinder für Türen mit Profilzylinder-Lochung, Beschlag für Flucht- und Brandschutztüren, '
          + 'Funk-Batterieschloss für Flucht-, Brand- und Rauchschutztüren und ein Funk-Wandmodul zur Anbindung an '
          + 'bestehende Zutrittskontrollsysteme.',
        quelle: 'bks-bksremote',
      },
      {
        id: 'zulassung',
        text: 'Der Hersteller nennt Zulassungen nach EN 179 und EN 1125 und die Eignung für einbruchhemmende Türen bis RC 4.',
        quelle: 'bks-bksremote',
      },
    ],
    hinweis: 'Ob Ihre Tür für die Nachrüstung geeignet ist, prüfen wir vor dem Angebot.',
  },
  {
    id: 'bks-keymanager',
    name: 'BKS KeyManager',
    art: 'Software zur Verwaltung',
    kurz: 'Software, mit der Sie Schließanlagen, Personen, Transponder und Berechtigungen verwalten. Kein Zylinder, sondern das Werkzeug dahinter.',
    geoeffnetMit: 'Öffnet selbst keine Tür',
    bauteile: 'Software für Personen, Medien und Berechtigungen',
    aussagen: [
      {
        id: 'umfang',
        text: 'Verwaltet, dokumentiert und programmiert mechanische, mechatronische und elektronische Schließanlagen; die Software ist netzwerkfähig.',
        quelle: 'bks-keymanager',
      },
      {
        id: 'personen',
        text:
          'Ein Personalstamm für mehrere Anlagen. Je Person stehen die ausgegebenen Schlüssel mit Ausgabe- und Rückgabedatum; '
          + 'ein Terminkalender hilft bei befristeter Ausgabe.',
        quelle: 'bks-keymanager',
      },
      {
        id: 'quittung',
        text:
          'Zur Transponderverwaltung gehört ein Quittungsdruck. Quittungen lassen sich auch per E-Mail mit eigenen Vorlagen '
          + 'verschicken; eine digitale Bestätigung per Signaturpad ist vorgesehen.',
        quelle: 'bks-keymanager',
      },
      {
        id: 'berechtigungen',
        text:
          'Berechtigungen an mechanischen und elektronischen Zutrittspunkten lassen sich anzeigen, drucken und anpassen, '
          + 'auch Generalschlüssel mit Einzelschließungen. Elektronische Komponenten werden über einen Schließplan in '
          + 'Tabellenform programmiert.',
        quelle: 'bks-keymanager',
      },
      { id: 'formulare', text: 'Vordrucke für Ausgabe, Rückgabe und Zylindereinbau gehören dazu.', quelle: 'bks-keymanager' },
      { id: 'supervisor', text: 'Eine Supervisor-Funktion schützt die Verwaltung mit einem Passwort.', quelle: 'bks-keymanager' },
      {
        id: 'system',
        text: 'Läuft laut Hersteller unter Windows 10 und 11 sowie Windows Server 2016, mit mindestens 2 GB Arbeitsspeicher.',
        quelle: 'bks-keymanager',
      },
    ],
    // Briefing: ausdrücklich kein Zylinderartikel mit Stückpreis. Kapazitäten und Lizenzen sind in der Erhebung unklar.
    hinweis:
      'Den KeyManager führen wir nicht als Artikel mit Stückpreis. Ob und wie er in Ihrer Anlage eingesetzt wird, klären '
      + 'wir in der Planung.',
  },
  {
    id: 'gemos-access',
    name: 'GEMOS access',
    art: 'Zutrittskontrolle für größere Gebäude',
    kurz: 'Modulare Zutrittskontrolle auf der Plattform GEMOS 5, vom kleinen Standort bis zur großen Anlage. Dafür stellen Sie eine Planungsanfrage.',
    geoeffnetMit: 'Mehr als 30 Ausweistypen',
    bauteile: 'Plattform GEMOS 5 mit Weboberfläche',
    aussagen: [
      {
        id: 'plattform',
        text: 'Modulares Zutrittskontrollsystem auf Basis der Plattform GEMOS 5, für kleine Standorte bis hin zu großen Anlagen.',
        quelle: 'gu-gemos-access',
      },
      { id: 'web', text: 'Bedient wird über eine Weboberfläche, ohne Programminstallation am Arbeitsplatz.', quelle: 'gu-gemos-access' },
      {
        id: 'lizenzen',
        text:
          'Vier Lizenzstufen: Smart, Light, Standard und Professional. Bis zu 1.000 Zeitprofile und serienmäßig mehr als '
          + '30 Ausweistypen, darunter LEGIC advant, MIFARE Classic und DESFire, HID und OSS-SO.',
        quelle: 'gu-gemos-access',
      },
      {
        id: 'funktionen',
        text:
          'Funktionen laut Hersteller: Rechte- und Rollenkonzept, Zutrittsprotokolle, Anwesenheitsliste, '
          + 'Zweipersonen-Zutrittskontrolle, Aufzugssteuerung, Scharfschalten von Einbruchmeldeanlagen über GEMOS I/O und '
          + 'Anzeige des Türzustands im Grundriss.',
        quelle: 'gu-gemos-access',
      },
      { id: 'grenzen', text: 'Ausgelegt für bis zu 20.000 Zutrittspunkte und 2.000 GEMOS-access-Controller.', quelle: 'gu-gemos-access' },
    ],
    // Briefing: Planungsanfrage statt Kaufpreis. Die Zertifizierungsangabe der Seite ist ohne Grad und Nummer: weggelassen.
    hinweis:
      'GEMOS access planen wir als Projekt; einen Kaufpreis gibt es dafür nicht. Zutrittsprotokolle und Anwesenheitslisten '
      + 'enthalten personenbezogene Daten. Ob sie genutzt werden, entscheiden Sie als Betreiber.',
  },
  {
    id: 'bks-hotel',
    name: 'BKS\u00a0|\u00a0hotel',
    art: 'Zutritt für Hotels',
    kurz: 'Hotellösung aus Hardware für die Zutrittspunkte und einer Hotelsoftware, die den Zugang zu Gästezimmern und weiteren Bereichen steuert.',
    geoeffnetMit: 'Gästekarte',
    bauteile: 'Hotelbeschlag, Wandleser, Knaufzylinder, Schutzbeschlag, Hotelsoftware',
    aussagen: [
      { id: 'aufbau', text: 'Hotellösung aus Hardware für die Zutrittspunkte und einer Hotelsoftware.', quelle: 'bks-hotel' },
      { id: 'beschlag', text: 'Gästezimmer bekommen den ixalo-Hotelbeschlag, innen mit Schalter für „Bitte nicht stören“.', quelle: 'bks-hotel' },
      {
        id: 'weitere',
        text:
          'Dazu kommen ixalo-Wandleser, ixalo-Knaufzylinder für Innentüren ohne Beschlag oder Wandleser und der '
          + 'ixalo-Schutzbeschlag (SE) für Neben- und Lieferanteneingänge.',
        quelle: 'bks-hotel',
      },
      {
        id: 'bereiche',
        text:
          'Die Hotelsoftware steuert, je nach Konfiguration, den Zugang zu Gästezimmern und zu Sonderbereichen wie '
          + 'Parkplatz, Fitness, Wellness und Tagungsräumen.',
        quelle: 'bks-hotel',
      },
      {
        id: 'schnittstelle',
        text:
          'Über eine Schnittstelle zur Reservierungssoftware entstehen die Gästekarten laut Hersteller automatisch. '
          + 'Einzelne Reservierungssysteme nennt der Hersteller nicht.',
        quelle: 'bks-hotel',
      },
    ],
    // Keine Behauptung automatischer Verbindung mit jedem Hotelsystem (Briefing). Die Datenschutzaussage der Seite
    // bezieht sich nur auf die Software und bleibt deshalb weg (R10).
    hinweis: 'Ob Ihre Reservierungssoftware angebunden werden kann, prüfen wir im Einzelfall. Eine Verbindung mit jedem System sagen wir nicht zu.',
  },
  {
    id: 'gemos-hotel',
    name: 'GEMOS hotel',
    art: 'Ausblick',
    kurz: 'Eine eigene, weiterführende Lösung für Hotels. Sie ist nicht dasselbe wie BKS\u00a0|\u00a0hotel.',
    // Einordnung als weiterführende Lösung laut Briefing der Inhaberin (S. 11 und 12), keine Herstellerangabe. Die
    // Erhebung (Abschnitt 6) führt GEMOS hotel nur mit Suchausschnitten, also „unklar“: darum keine Funktionen.
    aussagen: [],
    hinweis:
      'Ob GEMOS hotel für Ihr Haus in Frage kommt und was es dort leisten soll, besprechen wir mit Ihnen persönlich. '
      + 'Einzelne Funktionen nennen wir hier noch nicht.',
    ausblick: true,
  },
];

/**
 * Wandleser ohne Türzylinder (Erhebung Abschnitt 9, Seite des ixalo-Wandlesers RFID): Grundlage für das Beispiel
 * mit zwei Garagentoren. Ein Garagentor oder einen bestimmten Torantrieb nennt der Hersteller nicht; die Anbindung
 * prüfen wir darum im Einzelfall (`TOR_HINWEIS`). Relaiswerte sind in der Erhebung widersprüchlich: weggelassen.
 */
export const WANDLESER_AUSSAGEN: readonly Aussage[] = [
  {
    id: 'ohne-zylinder',
    text:
      'Ein Wandleser braucht keinen Türzylinder. Er prüft das Medium berührungslos und steuert darüber Tore, Schranken, '
      + 'Aufzüge oder barrierefreie Zugänge an.',
    quelle: 'bks-ixalo-wandleser',
  },
  {
    id: 'ansteuerung',
    text:
      'Angesteuert wird über Relais oder Schnittstellen. Als Einsatzorte nennt der Hersteller unter anderem '
      + 'Haupteingänge, Tiefgaragen, Serverräume, Parkschranken und Rolltore.',
    quelle: 'bks-ixalo-wandleser',
  },
  { id: 'aussen', text: 'Im Außenbereich sitzt nur der Leser; die Steuerelektronik kann geschützt innen liegen.', quelle: 'bks-ixalo-wandleser' },
  { id: 'programmierung', text: 'Programmiert wird berührungslos mit dem Programmiergerät oder online über einen Bus.', quelle: 'bks-ixalo-wandleser' },
];

/** Pflichtsatz bei jedem Tor (Briefing S. 11): kein Versprechen zum Antrieb. */
export const TOR_HINWEIS = 'Ein Garagentor nennt der Hersteller nicht ausdrücklich. Die Anbindung an den Torantrieb und die nötigen Komponenten prüfen wir im Einzelfall.';

export function systemVon(id: SystemId): ZutrittSystem {
  const system = SYSTEME.find((s) => s.id === id);
  if (!system) throw new Error(`Unbekanntes System: ${id}`);
  return system;
}

/** Eine Aussage eines Systems; wirft bei unbekannter Kennung, damit keine Aussage ohne Quelle entsteht. */
export function aussageVon(systemId: SystemId, aussageId: string): Aussage {
  const aussage = systemVon(systemId).aussagen.find((a) => a.id === aussageId);
  if (!aussage) throw new Error(`Unbekannte Aussage: ${systemId}/${aussageId}`);
  return aussage;
}

/** Domains der Quellen, aus denen eine Liste von Aussagen stammt, für die sichtbare Herkunftsangabe. */
export function quellenDomains(aussagen: readonly Aussage[]): string[] {
  return [...new Set(aussagen.map((a) => QUELLEN[a.quelle].domain))];
}

/** Anker eines Systems auf der Hauptseite. */
export function systemHref(id: SystemId): string {
  return `/elektronische-zutrittsloesungen#${id}`;
}
