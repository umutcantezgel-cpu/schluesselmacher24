/*
 * Projektanfrage elektronische Zutrittslösung (Paket B28-OBJEKT-01, Briefing der Inhaberin vom 28.11.2026,
 * Seite 13): Objekt und Umfang, vorhandene Technik, Nutzung, besondere Türen, gewünschte Lösung, Projektablauf
 * und vollständige Kontaktdaten. Erfasst wird der Bedarf; Preise, Systeme und Produkte gehören ins Angebot.
 * Der Konfigurator im Browser (`zutritt-konfigurator.tsx`) und die Aktion `submitRecord` nutzen dieselben
 * Regeln; die Zusammenfassung baut der Server selbst. Reine Funktionen, nur relative Importe.
 */

import { z } from 'zod';

import { nameMitAnrede } from '../anrede';
import { formatNumber } from '../format';
import type { ContactDetails, InfoHint, SummarySection, UploadRef } from '../types';
import { FREIE_ANGABEN_HINWEIS } from './schliessanlage';

export { FREIE_ANGABEN_HINWEIS };

/** Kennung im payload, an der der Server eine Anfrage aus dem Zutrittskonfigurator erkennt. */
export const ZUTRITT_QUELLE = 'zutritt-projekt';

export interface Choice {
  id: string;
  title: string;
  description?: string;
  info?: InfoHint;
}

/* ---------- 1 Objekt ----------------------------------------------------- */

export const OBJEKT: Choice[] = [
  {
    id: 'hotel',
    title: 'Hotel oder Pension',
    description: 'Gästezimmer, Gemeinschaftsbereiche und Räume für das Personal.',
    info: {
      title: 'Gäste und Personal',
      body:
        'Gäste öffnen meist nur ihr Zimmer und die Bereiche, die für sie freigegeben sind. Das Personal '
        + 'braucht je nach Aufgabe andere Türen und Zeiten. Beides planen wir getrennt.',
    },
  },
  // Objektseite „Klinik und Pflege“ (B28-OBJEKT-02) belegt diese Wahl vor; die Kennung bleibt `klinik`.
  { id: 'klinik', title: 'Klinik oder Pflege', description: 'Stationen, Behandlungs- und Personalräume, Lager und Technik.' },
  { id: 'behoerde', title: 'Behörde', description: 'Verwaltung mit Publikumsverkehr und internen Bereichen.' },
  { id: 'buero', title: 'Büro', description: 'Verwaltung, Kanzlei, Agentur oder ähnliche Büronutzung.' },
  {
    id: 'praxis',
    title: 'Praxis',
    description: 'Räume mit Publikumsverkehr und getrennten Innenbereichen.',
    info: {
      title: 'Warum Praxen gesondert betrachtet werden',
      body:
        'In Praxen liegen Empfang, Behandlungsräume und Bereiche mit besonders schützenswerten '
        + 'Unterlagen dicht beieinander. Häufig sollen nicht alle Beschäftigten überall hinein. '
        + 'Das lässt sich über Gruppen sauber trennen.',
    },
  },
  { id: 'industrie', title: 'Industrie', description: 'Produktion, Fertigung, Werksgelände und Lager.' },
  { id: 'gewerbe', title: 'Gewerbe', description: 'Werkstatt, Lager oder Handel.' },
  {
    id: 'hausverwaltung',
    title: 'Hausverwaltung',
    description: 'Mehrparteienhaus oder Mietobjekt mit wechselnden Parteien.',
    info: {
      title: 'Besonderheit bei Mietobjekten',
      body:
        'Bei Mieterwechseln ist der Umgang mit Medien entscheidend: Elektronisch wird das alte '
        + 'Medium gesperrt und ein neues ausgegeben, ohne Zylinder zu tauschen. Gemeinschaftstüren '
        + 'wie Haus- und Kellereingang und die Wohnungstüren werden dabei getrennt betrachtet.',
    },
  },
  { id: 'privat', title: 'Privates Wohnobjekt', description: 'Haus oder Wohnung mit festem Nutzerkreis.' },
  {
    id: 'mehrere-standorte',
    title: 'Mehrere Standorte',
    description: 'Ein Betrieb mit mehreren Liegenschaften oder Filialen.',
    info: {
      title: 'Mehrere Standorte gemeinsam verwalten',
      body:
        'Sollen Personen an mehreren Standorten mit demselben Medium hineinkommen, muss das von '
        + 'Beginn an geplant werden. Nachträglich getrennte Anlagen zusammenzuführen ist deutlich '
        + 'aufwendiger.',
    },
  },
  { id: 'anderes', title: 'Anderes Gebäude', description: 'Bitte beschreiben Sie es kurz.' },
];

/* ---------- Vorbelegung aus der Adresse (B28-OBJEKT-02) ------------------- */

/** Adresse der Projektanfrage für elektronische Zutrittslösungen. */
export const ZUTRITT_ANFRAGE = '/elektronische-zutrittsloesungen/konfigurator';

/**
 * Objektart aus der Adresse (`?objekt=hotel`): Die Objektseiten und das Beispiel „Büro“ belegen damit die erste
 * Frage vor. Nur bekannte Kennungen gelten; „Anderes Gebäude“ nicht, weil es eine Beschreibung verlangt.
 * Alles andere ergibt keine Vorbelegung. Der Kunde kann die Wahl jederzeit ändern.
 */
export function objektAusAdresse(wert: unknown): string {
  const roh = Array.isArray(wert) ? wert[0] : wert;
  if (typeof roh !== 'string') return '';
  const id = roh.trim().toLowerCase();
  return id !== 'anderes' && OBJEKT.some((o) => o.id === id) ? id : '';
}

/** Link „Kostenlos anfragen“, auf Wunsch mit vorbelegter Objektart. */
export function zutrittAnfrageHref(objekt?: string): string {
  const id = objektAusAdresse(objekt);
  return id ? `${ZUTRITT_ANFRAGE}?objekt=${id}` : ZUTRITT_ANFRAGE;
}

/* ---------- 2 Umfang ----------------------------------------------------- */

export const TUEREN_INFO: InfoHint = {
  title: 'Was zählt als Tür?',
  body:
    'Gezählt wird jede Tür, die später ein Medium erkennen soll — Hauseingang, Nebeneingang, '
    + 'Büro, Technik- und Lagerraum. Türen, die mechanisch bleiben sollen, zählen hier nicht mit; '
    + 'die erfassen wir in Abfrage 7.',
};

export const NUTZER_INFO: InfoHint = {
  title: 'Wer zählt als Nutzer?',
  body:
    'Jede Person, die eine eigene Berechtigung erhält — also ein eigenes Medium oder einen '
    + 'eigenen PIN. Ein gemeinsamer Code für eine ganze Gruppe zählt als eine Berechtigung, ist '
    + 'aber bei Personalwechsel weniger flexibel.',
};

export const TUEREN: Choice[] = [
  { id: '1', title: 'Eine Tür' },
  { id: '2-5', title: '2 bis 5 Türen' },
  { id: '6-15', title: '6 bis 15 Türen' },
  { id: '16-40', title: '16 bis 40 Türen' },
  { id: 'mehr-40', title: 'Mehr als 40 Türen' },
  { id: 'unklar', title: 'Noch nicht bekannt' },
];

export const NUTZER: Choice[] = [
  { id: 'bis-5', title: 'Bis 5 Personen' },
  { id: '6-20', title: '6 bis 20 Personen' },
  { id: '21-50', title: '21 bis 50 Personen' },
  { id: '51-200', title: '51 bis 200 Personen' },
  { id: 'mehr-200', title: 'Mehr als 200 Personen' },
  { id: 'unklar', title: 'Noch nicht bekannt' },
];

export const ERWEITERUNG_INFO: InfoHint = {
  title: 'Warum wir nach später fragen',
  body:
    'Wie viele Türen und Nutzer ein System verwalten kann, hängt von seiner Auslegung ab. '
    + 'Wer spätere Ergänzungen früh nennt, bekommt eine Anlage, die mitwachsen kann, statt sie '
    + 'später umbauen zu müssen.',
};

export const ERWEITERUNG: Choice[] = [
  { id: 'keine', title: 'Nein, der Umfang bleibt so' },
  { id: 'tueren', title: 'Ja, weitere Türen' },
  { id: 'nutzer', title: 'Ja, weitere Nutzer' },
  { id: 'beides', title: 'Ja, weitere Türen und Nutzer' },
  { id: 'unklar', title: 'Noch nicht absehbar' },
];

/** Nur bei einem klaren Ja fragt der Konfigurator nach dem ungefähren Zuwachs. */
export function fragtZuwachs(erweiterung: string): boolean {
  return ['tueren', 'nutzer', 'beides'].includes(erweiterung);
}

/* ---------- 3 Gewünschte Lösung: Identmedium und Bausteine --------------- */

export const MEDIEN: Choice[] = [
  {
    id: 'karte',
    title: 'Zutrittskarte',
    description: 'Karte im Scheckkartenformat, passt ins Portemonnaie.',
    info: {
      title: 'Zutrittskarte',
      body:
        'Unabhängig von Strom und Mobilfunk, für alle Nutzergruppen gleich bedienbar und einfach '
        + 'zu beschriften. Eine Karte kann verloren gehen — sie wird dann gesperrt und ersetzt.',
    },
  },
  {
    id: 'transponder',
    title: 'Transponder oder Schlüsselanhänger',
    description: 'Kleines Medium am Schlüsselbund.',
    info: {
      title: 'Transponder',
      body:
        'Funktioniert wie die Karte, ist aber robuster und bleibt am Schlüsselbund. Sinnvoll, wenn '
        + 'zusätzlich noch mechanische Schlüssel mitgeführt werden.',
    },
  },
  {
    id: 'smartphone',
    title: 'Smartphone und App',
    description: 'Berechtigung auf dem Mobiltelefon.',
    info: {
      title: 'Smartphone',
      body:
        'Spart die Übergabe eines Gegenstands und ist für kurzfristige Berechtigungen praktisch. '
        + 'Setzt voraus, dass alle Beteiligten ein geeignetes Gerät besitzen und es nutzen wollen. '
        + 'Wird deshalb meist zusätzlich zu Karte oder Transponder geführt.',
    },
  },
  {
    id: 'pin',
    title: 'PIN-Code an einer Tastatur',
    description: 'Zutritt über eine Zahlenkombination.',
    info: {
      title: 'PIN-Code',
      body:
        'Es muss nichts mitgeführt werden. Dafür muss der Code vertraulich bleiben: Wird er '
        + 'weitergegeben, lässt sich später nicht mehr nachvollziehen, wer ihn kennt. Codes je '
        + 'Person oder Gruppe zu vergeben, erleichtert den Wechsel.',
    },
  },
  { id: 'offen', title: 'Noch offen — bitte beraten', description: 'Wir schlagen ein passendes Medium vor.' },
];

/** Bausteine der gewünschten Lösung (Briefing S. 13), Mehrfachauswahl, freiwillig. */
export const LOESUNG: Choice[] = [
  { id: 'wandleser', title: 'Wandleser', description: 'Leser neben der Tür, etwa am Eingang.' },
  { id: 'beschlag', title: 'Elektronischer Beschlag', description: 'Beschlag mit Leser direkt an der Tür.' },
  { id: 'nachruestung', title: 'Nachrüstung vorhandener Türen', description: 'Bestehende Türen sollen elektronisch werden.' },
  { id: 'software', title: 'Verwaltung per Software', description: 'Berechtigungen am Computer pflegen und ändern.' },
  { id: 'offen', title: 'Noch offen — bitte beraten', description: 'Wir schlagen eine passende Lösung vor.' },
];

/* ---------- 4 Verwaltung ------------------------------------------------- */

export const VERWALTUNG: Choice[] = [
  {
    id: 'lokal',
    title: 'Lokal verwaltet',
    description: 'Änderungen werden direkt an der Tür eingespielt.',
    info: {
      title: 'Lokal verwaltete Systeme',
      body:
        'Berechtigungen werden mit einem Programmiergerät oder einem Mastermedium an die jeweilige '
        + 'Tür gebracht. Vorteil: unabhängig von Netz und laufender Verbindung, technisch einfach. '
        + 'Nachteil: Bei jeder Änderung muss jemand zu den betroffenen Türen gehen — bei vielen '
        + 'Türen wird das aufwendig.',
    },
  },
  {
    id: 'online',
    title: 'Online verwaltet',
    description: 'Änderungen und Sperren wirken ohne Gang zur Tür.',
    info: {
      title: 'Online verwaltete Systeme',
      body:
        'Die Türen sind mit einer Verwaltungsstelle verbunden. Vorteil: Sperren wirken unmittelbar, '
        + 'Änderungen sind auch bei vielen Türen schnell erledigt. Nachteil: Es braucht eine '
        + 'Verbindung und eine laufende Betreuung des Systems.',
    },
  },
  { id: 'offen', title: 'Noch offen — bitte beraten', description: 'Wir empfehlen anhand von Türanzahl und Änderungsrhythmus.' },
];

/* ---------- 5 Nutzung und Berechtigungen --------------------------------- */

export const BERECHTIGUNGEN: Choice[] = [
  {
    id: 'zeitlich-begrenzt',
    title: 'Zeitlich begrenzte Berechtigungen',
    description: 'Gültig ab einem Datum und bis zu einem Datum.',
    info: {
      title: 'Zeitlich begrenzt',
      body:
        'Die Berechtigung läuft von selbst ab — etwa für Handwerk, Reinigung oder befristete '
        + 'Verträge. So bleiben keine alten Berechtigungen unbemerkt bestehen.',
    },
  },
  {
    id: 'gruppen',
    title: 'Berechtigungsgruppen',
    description: 'Rechte werden an der Gruppe gepflegt, nicht je Person.',
    info: {
      title: 'Gruppen statt Einzelrechte',
      body:
        'Personen mit gleichen Aufgaben werden zusammengefasst — etwa Verwaltung, Werkstatt, '
        + 'Reinigung. Neue Personen übernehmen die Rechte ihrer Gruppe, Änderungen wirken auf alle '
        + 'Mitglieder. Ab etwa zehn Nutzern spart das spürbar Aufwand.',
    },
  },
  {
    id: 'wochentage',
    title: 'Berechtigungen nach Wochentag',
    description: 'Zutritt nur an bestimmten Tagen.',
    info: {
      title: 'Nach Wochentag',
      body:
        'Zum Beispiel Reinigung nur dienstags und donnerstags. Feiertage und Ausnahmen sind je '
        + 'nach System gesondert zu pflegen — das klären wir vor der Einrichtung.',
    },
  },
  {
    id: 'uhrzeiten',
    title: 'Berechtigungen nach Uhrzeit',
    description: 'Zutritt nur innerhalb bestimmter Zeitfenster.',
    info: {
      title: 'Nach Uhrzeit',
      body:
        'Ein Medium öffnet nur innerhalb des hinterlegten Zeitfensters, etwa werktags zwischen '
        + 'Öffnung und Schließung. Zeitfenster können je Tür und je Gruppe unterschiedlich sein.',
    },
  },
  { id: 'keine', title: 'Keine Einschränkungen nötig', description: 'Alle berechtigten Personen dürfen jederzeit überall hinein.' },
];

/* ---------- 6 Standorte -------------------------------------------------- */

export const STANDORTE: Choice[] = [
  { id: 'ein-objekt', title: 'Ein Objekt', description: 'Alle Türen befinden sich an einer Adresse.' },
  {
    id: 'mehrere',
    title: 'Mehrere Liegenschaften',
    description: 'Türen verteilen sich auf mehrere Adressen.',
    info: {
      title: 'Mehrere Liegenschaften',
      body:
        'Wichtig ist die Frage, ob dieselben Personen an mehreren Standorten hineinkommen sollen. '
        + 'Ist das der Fall, wird die Anlage von Beginn an gemeinsam aufgebaut. Sollen die '
        + 'Standorte getrennt bleiben, planen wir sie als eigenständige Einheiten.',
    },
  },
];

/* ---------- 7 Vorhandene Technik ----------------------------------------- */

export const VORHANDEN: Choice[] = [
  { id: 'mechanisch', title: 'Mechanische Schließanlage', description: 'Zylinder und Schlüssel, eventuell mit Sicherungskarte.' },
  { id: 'elektronisch', title: 'Elektronische Anlage', description: 'Zum Beispiel digitale Zylinder oder eine Zutrittskontrolle.' },
  { id: 'beschlaege', title: 'Türbeschläge', description: 'Drücker, Knäufe oder Beschläge, die bleiben oder ersetzt werden sollen.' },
  { id: 'leser', title: 'Leser', description: 'Leser an Türen oder Wänden.' },
  { id: 'medien', title: 'Zutrittsmedien', description: 'Karten, Transponder oder Codes, die schon im Umlauf sind.' },
  { id: 'keine', title: 'Nichts davon', description: 'Bisher gibt es keine Anlage.' },
  { id: 'unbekannt', title: 'Weiß ich nicht', description: 'Wir sehen uns den Bestand an.' },
];

export const INTEGRATION: Choice[] = [
  {
    id: 'ja',
    title: 'Ja, vorhandene mechanische Anlage einbinden',
    description: 'Mechanik bleibt teilweise bestehen und wird mitgeplant.',
    info: {
      title: 'Was Einbindung bedeutet',
      body:
        'Elektronisch werden nur die Türen ausgestattet, an denen sich der Nutzerkreis ändert. '
        + 'Alle übrigen Türen bleiben mechanisch. Beide Teile werden gemeinsam geplant, damit die '
        + 'Übersicht stimmig bleibt und Personen nicht doppelt ausgestattet werden müssen.',
    },
  },
  { id: 'nein', title: 'Nein, rein elektronische Lösung', description: 'Die betroffenen Türen werden vollständig elektronisch ausgestattet.' },
  { id: 'unklar', title: 'Noch unklar', description: 'Wir sehen uns den Bestand an und schlagen etwas vor.' },
];

/* ---------- 8 Besondere Türen -------------------------------------------- */

export const BESONDERE_TUEREN: Choice[] = [
  { id: 'haupteingang', title: 'Haupteingang' },
  { id: 'nebeneingang', title: 'Nebeneingang' },
  {
    id: 'garagentor',
    title: 'Garagentor',
    description: 'Ob ein Tor über einen Leser geöffnet werden kann, hängt vom Antrieb ab. Das prüfen wir im Einzelfall.',
  },
  {
    id: 'fluchtweg',
    title: 'Tür im Fluchtweg',
    description: 'Notausgang oder Paniktür.',
    info: {
      title: 'Türen in Flucht- und Rettungswegen',
      body:
        'Sie müssen sich in Fluchtrichtung jederzeit ohne Schlüssel öffnen lassen. Welche Ausführung '
        + 'dort in Frage kommt, prüfen wir vor dem Angebot.',
    },
  },
  { id: 'brandschutz', title: 'Brandschutztür', description: 'Hier gelten besondere Anforderungen an die Ausführung. Das sehen wir uns vorab an.' },
  { id: 'technikraum', title: 'Technikraum', description: 'Zum Beispiel Server-, Heizungs- oder Elektroraum.' },
  { id: 'keine', title: 'Keine besonderen Türen' },
];

/* ---------- 9 Projektablauf ---------------------------------------------- */

export const PLANUNGSSTAND: Choice[] = [
  { id: 'idee', title: 'Erste Überlegung', description: 'Sie möchten wissen, was möglich ist.' },
  { id: 'planung', title: 'Planung läuft', description: 'Das Vorhaben steht, Einzelheiten sind noch offen.' },
  { id: 'ausschreibung', title: 'Ausschreibung oder Angebotsvergleich', description: 'Es gibt ein Leistungsverzeichnis oder feste Vorgaben.' },
  { id: 'umsetzung', title: 'Bau oder Umbau läuft', description: 'Türen werden gerade eingebaut oder erneuert.' },
];

export const WUNSCHZEITRAUM: Choice[] = [
  { id: 'sofort', title: 'So bald wie möglich' },
  { id: 'naechste-monate', title: 'In den nächsten Monaten' },
  { id: 'laufendes-jahr', title: 'Im laufenden Jahr' },
  { id: 'offen', title: 'Zeitraum noch offen' },
];

export const SERVICE: Choice[] = [
  {
    id: 'montage',
    title: 'Montage vor Ort',
    description: 'Einbau der Zylinder, Beschläge und Leser durch uns.',
    info: {
      title: 'Montage',
      body:
        'Wir bauen die Komponenten ein und prüfen, ob die Türen sauber schließen. Bei Brand- und '
        + 'Fluchttüren gelten besondere Anforderungen an die Ausführung; das sehen wir uns vorab an.',
    },
  },
  {
    id: 'einrichtung',
    title: 'Einrichtung des Systems',
    description: 'Anlegen von Nutzern, Gruppen, Türen und Zeitfenstern.',
    info: {
      title: 'Einrichtung',
      body:
        'Wir legen die Struktur gemeinsam mit Ihnen an: welche Gruppen es gibt, welche Türen dazu '
        + 'gehören und welche Zeitfenster gelten. Danach übergeben wir die Verwaltung an Sie.',
    },
  },
  {
    id: 'einweisung',
    title: 'Einweisung vor Ort',
    description: 'Wir zeigen der verantwortlichen Person die Bedienung.',
    info: {
      title: 'Einweisung',
      body:
        'Die Person, die später Medien ausgibt und sperrt, sollte den Ablauf einmal selbst '
        + 'durchgeführt haben — Medium anlegen, Rechte vergeben, Medium sperren, Ersatz ausgeben.',
    },
  },
  { id: 'keine', title: 'Kein Service nötig', description: 'Einbau und Einrichtung übernehmen Sie selbst.' },
];

/* ---------- Daten -------------------------------------------------------- */

export interface ZutrittData {
  objekt: string;
  /** Nur bei „Anderes Gebäude“ (B28-OBJEKT-01). */
  objektAnders: string;
  /** Anzahl Gebäude und Etagen (B28-OBJEKT-01). */
  gebaeude: number;
  etagen: number;
  tueren: string;
  nutzer: string;
  umfangNotiz: string;
  /** Spätere Erweiterung (FA-17-18): ob Türen oder Nutzer hinzukommen sollen. */
  erweiterung: string;
  /** Ungefährer Zuwachs, freiwillig. */
  erweiterungUmfang: string;
  medien: string[];
  /** Gewünschte Bausteine der Lösung (B28-OBJEKT-01), freiwillig. */
  loesung: string[];
  verwaltung: string;
  /** Mitarbeitende, Gäste und Gruppen getrennt, nur Ziffern, freiwillig (B28-OBJEKT-01). */
  mitarbeitende: string;
  gaeste: string;
  gruppen: string;
  berechtigungen: string[];
  /** Wer soll wann welche Tür öffnen? (B28-OBJEKT-01) */
  berechtigungenNotiz: string;
  standorte: string;
  standorteNotiz: string;
  /** Vorhandene Technik (B28-OBJEKT-01). */
  vorhandeneTechnik: string[];
  bekannteProdukte: string;
  integration: string;
  integrationNotiz: string;
  /** Besondere Türen (B28-OBJEKT-01). */
  besondereTueren: string[];
  tuerenNotiz: string;
  /** Projektablauf (B28-OBJEKT-01). */
  planungsstand: string;
  wunschzeitraum: string;
  wunschtermin: string;
  service: string[];
  serviceNotiz: string;
  anrede: string;
  vorname: string;
  nachname: string;
  firma: string;
  email: string;
  telefon: string;
  /** Vollständige Anschrift (B28-OBJEKT-01). */
  strasse: string;
  plz: string;
  ort: string;
  /** Anschrift des Objekts, falls sie von der Kontaktanschrift abweicht. */
  objektAdresse: string;
  nachricht: string;
}

export const INITIAL: ZutrittData = {
  objekt: '',
  objektAnders: '',
  gebaeude: 1,
  etagen: 1,
  tueren: '',
  nutzer: '',
  umfangNotiz: '',
  erweiterung: '',
  erweiterungUmfang: '',
  medien: [],
  loesung: [],
  verwaltung: '',
  mitarbeitende: '',
  gaeste: '',
  gruppen: '',
  berechtigungen: [],
  berechtigungenNotiz: '',
  standorte: '',
  standorteNotiz: '',
  vorhandeneTechnik: [],
  bekannteProdukte: '',
  integration: '',
  integrationNotiz: '',
  besondereTueren: [],
  tuerenNotiz: '',
  planungsstand: '',
  wunschzeitraum: '',
  wunschtermin: '',
  service: [],
  serviceNotiz: '',
  anrede: '',
  vorname: '',
  nachname: '',
  firma: '',
  email: '',
  telefon: '',
  strasse: '',
  plz: '',
  ort: '',
  objektAdresse: '',
  nachricht: '',
};

/** Auswahlmöglichkeiten, die jede andere Auswahl ausschließen. */
const EXCLUSIVE = new Set(['offen', 'keine', 'unbekannt']);

export type MehrfachFeld = 'medien' | 'loesung' | 'berechtigungen' | 'service' | 'vorhandeneTechnik' | 'besondereTueren';

export function toggleMulti(current: string[], value: string): string[] {
  if (EXCLUSIVE.has(value)) {
    return current.includes(value) ? [] : [value];
  }
  const withoutExclusive = current.filter((id) => !EXCLUSIVE.has(id));
  return withoutExclusive.includes(value) ? withoutExclusive.filter((id) => id !== value) : [...withoutExclusive, value];
}

export function labelOf(choices: Choice[], id: string): string {
  return choices.find((c) => c.id === id)?.title ?? 'Keine Angabe';
}

export function labelsOf(choices: Choice[], ids: string[]): string {
  if (ids.length === 0) return 'Keine Angabe';
  return ids.map((id) => labelOf(choices, id)).join(', ');
}

function optionalRow(label: string, value: string) {
  const trimmed = value.trim();
  return trimmed ? [{ label, value: trimmed }] : [];
}

/** Zahl als Text, wie sie das Feld annimmt: nur Ziffern. */
export const NUR_ZIFFERN = /^\d{0,6}$/;

/** Eingabe in ein Zahlfeld: Ziffern behalten, höchstens sechs. */
export function nurZiffern(eingabe: string): string {
  return eingabe.replace(/\D/g, '').slice(0, 6);
}

function zahlText(wert: string): string {
  return wert.trim() ? formatNumber(Number(wert)) : 'Keine Angabe';
}

function objektText(data: ZutrittData): string {
  if (data.objekt === 'anderes' && data.objektAnders.trim()) return `Anderes Gebäude: ${data.objektAnders.trim()}`;
  return labelOf(OBJEKT, data.objekt);
}

/**
 * Nutzlast des Vorgangs: abhängige Felder nur, wenn ihre Frage gestellt wurde (Zuwachs bei klarem Ja, das
 * andere Gebäude bei dieser Wahl, Standorte bei mehreren, Angaben zum Bestand ohne „rein elektronisch“).
 */
export function buildPayload(data: ZutrittData): ZutrittData {
  return {
    ...data,
    erweiterungUmfang: fragtZuwachs(data.erweiterung) ? data.erweiterungUmfang : '',
    objektAnders: data.objekt === 'anderes' ? data.objektAnders : '',
    standorteNotiz: data.standorte === 'mehrere' ? data.standorteNotiz : '',
    integrationNotiz: data.integration === 'nein' ? '' : data.integrationNotiz,
  };
}

/** Anzahl der gewählten Dateien je Upload-Feld (FA-27-10, B28-OBJEKT-01). */
export interface ZutrittDateien {
  grundriss: number;
  fotos: number;
  /** Weitere vorhandene Unterlagen wie Türlisten, Ausschreibung oder Pläne. */
  dokumente?: number;
}

const KEINE_DATEIEN: ZutrittDateien = { grundriss: 0, fotos: 0, dokumente: 0 };

function dateienText(anzahl: number, ohne: string): string {
  if (anzahl <= 0) return ohne;
  return anzahl === 1 ? '1 Datei' : `${anzahl} Dateien`;
}

/** Die neun Abfragen und die Unterlagen als strukturierte Zusammenfassung. */
export function buildAnswerSummary(data: ZutrittData, dateien: ZutrittDateien = KEINE_DATEIEN): SummarySection[] {
  return [
    {
      title: '1. Objekt',
      rows: [{ label: 'Art des Objekts', value: objektText(data) }],
    },
    {
      title: '2. Umfang',
      rows: [
        { label: 'Gebäude', value: formatNumber(data.gebaeude ?? 1) },
        { label: 'Etagen', value: formatNumber(data.etagen ?? 1) },
        { label: 'Anzahl Türen', value: labelOf(TUEREN, data.tueren) },
        { label: 'Anzahl Nutzer', value: labelOf(NUTZER, data.nutzer) },
        ...optionalRow('Ergänzung', data.umfangNotiz),
        { label: 'Spätere Erweiterung', value: labelOf(ERWEITERUNG, data.erweiterung) },
        ...(fragtZuwachs(data.erweiterung) ? optionalRow('Ungefährer Zuwachs', data.erweiterungUmfang) : []),
      ],
    },
    {
      title: '3. Gewünschte Lösung',
      rows: [
        { label: 'Gewünschte Medien', value: labelsOf(MEDIEN, data.medien) },
        { label: 'Gewünschte Bausteine', value: labelsOf(LOESUNG, data.loesung ?? []) },
      ],
    },
    {
      title: '4. Verwaltung',
      rows: [{ label: 'Verwaltungsart', value: labelOf(VERWALTUNG, data.verwaltung) }],
    },
    {
      title: '5. Nutzung und Berechtigungen',
      rows: [
        { label: 'Mitarbeitende', value: zahlText(data.mitarbeitende ?? '') },
        { label: 'Gäste oder Besucher', value: zahlText(data.gaeste ?? '') },
        { label: 'Gruppen', value: zahlText(data.gruppen ?? '') },
        { label: 'Gewünschte Steuerung', value: labelsOf(BERECHTIGUNGEN, data.berechtigungen) },
        ...optionalRow('Wer öffnet welche Tür und wann', data.berechtigungenNotiz ?? ''),
      ],
    },
    {
      title: '6. Standorte',
      rows: [{ label: 'Verteilung', value: labelOf(STANDORTE, data.standorte) }, ...optionalRow('Ergänzung', data.standorteNotiz)],
    },
    {
      title: '7. Vorhandene Technik',
      rows: [
        { label: 'Vorhanden', value: labelsOf(VORHANDEN, data.vorhandeneTechnik ?? []) },
        ...optionalRow('Bekannte Hersteller und Produkte', data.bekannteProdukte ?? ''),
        { label: 'Vorhandene Mechanik', value: labelOf(INTEGRATION, data.integration) },
        ...optionalRow('Angaben zum Bestand', data.integrationNotiz),
      ],
    },
    {
      title: '8. Besondere Türen',
      rows: [
        { label: 'Besondere Türen', value: labelsOf(BESONDERE_TUEREN, data.besondereTueren ?? []) },
        ...optionalRow('Hinweise zu den Türen', data.tuerenNotiz ?? ''),
      ],
    },
    {
      title: '9. Projektablauf',
      rows: [
        { label: 'Planungsstand', value: labelOf(PLANUNGSSTAND, data.planungsstand ?? '') },
        { label: 'Gewünschter Zeitraum', value: labelOf(WUNSCHZEITRAUM, data.wunschzeitraum ?? '') },
        ...optionalRow('Gewünschter Termin', data.wunschtermin ?? ''),
        { label: 'Gewünschte Leistungen', value: labelsOf(SERVICE, data.service) },
        ...optionalRow('Ergänzung', data.serviceNotiz),
      ],
    },
    {
      title: '10. Unterlagen',
      rows: [
        { label: 'Grundriss', value: dateienText(dateien.grundriss, 'Nicht hochgeladen') },
        { label: 'Fotos von Türen und Bestand', value: dateienText(dateien.fotos, 'Nicht hochgeladen') },
        { label: 'Weitere Unterlagen', value: dateienText(dateien.dokumente ?? 0, 'Nicht hochgeladen') },
      ],
    },
  ];
}

export function buildContactSummary(data: ZutrittData): SummarySection {
  const name = nameMitAnrede(data.anrede, data.vorname, data.nachname);
  const ort = [data.plz.trim(), data.ort.trim()].filter(Boolean).join(' ');
  return {
    title: 'Kontakt',
    rows: [
      { label: 'Name', value: name || 'Keine Angabe' },
      ...optionalRow('Firma', data.firma),
      { label: 'E-Mail', value: data.email.trim() },
      { label: 'Telefon', value: data.telefon.trim() },
      ...optionalRow('Anschrift', [(data.strasse ?? '').trim(), ort].filter(Boolean).join(', ')),
      ...optionalRow('Anschrift des Objekts', data.objektAdresse ?? ''),
      ...optionalRow('Nachricht', data.nachricht),
    ],
  };
}

export function isEmail(value: string): boolean {
  const trimmed = value.trim();
  return trimmed.length > 4 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validate(data: ZutrittData, stepId: string): boolean {
  switch (stepId) {
    case 'objekt':
      return data.objekt !== '' && (data.objekt !== 'anderes' || (data.objektAnders ?? '').trim().length > 1);
    case 'umfang':
      return data.tueren !== '' && data.nutzer !== '' && data.erweiterung !== '' && (data.gebaeude ?? 1) >= 1 && (data.etagen ?? 1) >= 1;
    case 'medien':
      return data.medien.length > 0;
    case 'verwaltung':
      return data.verwaltung !== '';
    case 'berechtigungen':
      return (
        data.berechtigungen.length > 0
        && [data.mitarbeitende, data.gaeste, data.gruppen].every((wert) => NUR_ZIFFERN.test(wert ?? ''))
      );
    case 'standorte':
      return data.standorte !== '';
    case 'integration':
      return data.integration !== '' && (data.vorhandeneTechnik ?? []).length > 0;
    case 'tueren':
      return (data.besondereTueren ?? []).length > 0;
    case 'service':
      return data.service.length > 0 && (data.planungsstand ?? '') !== '' && (data.wunschzeitraum ?? '') !== '';
    case 'zusammenfassung':
      return (
        data.vorname.trim().length > 1
        && data.nachname.trim().length > 1
        && isEmail(data.email)
        && data.telefon.trim().length > 4
        && (data.strasse ?? '').trim().length > 2
        && data.plz.trim().length >= 4
        && data.ort.trim().length > 1
      );
    default:
      return true;
  }
}

export const BLOCKED_HINTS: Record<string, string> = {
  objekt: 'Bitte wählen Sie eine Objektart aus. Bei „Anderes Gebäude“ beschreiben Sie es bitte kurz.',
  umfang: 'Bitte wählen Sie je einen Bereich für Türen und Nutzer und sagen Sie, ob später etwas hinzukommt.',
  medien: 'Bitte wählen Sie mindestens ein Medium aus.',
  verwaltung: 'Bitte wählen Sie eine Verwaltungsart aus.',
  berechtigungen: 'Bitte wählen Sie mindestens einen Punkt zur Steuerung aus.',
  standorte: 'Bitte geben Sie an, ob es um ein oder mehrere Objekte geht.',
  integration: 'Bitte sagen Sie, was schon vorhanden ist, und ob vorhandene Mechanik eingebunden werden soll.',
  tueren: 'Bitte wählen Sie die besonderen Türen aus oder „Keine besonderen Türen“.',
  service: 'Bitte wählen Sie Planungsstand, Zeitraum und mindestens eine Leistung aus.',
  zusammenfassung: 'Bitte ergänzen Sie Name, E-Mail-Adresse, Telefonnummer und Ihre Anschrift.',
};

/** Alle Schritte mit Prüfung, in der Reihenfolge des Konfigurators (der Server prüft sie alle). */
export const PRUEFSCHRITTE = [
  'objekt',
  'umfang',
  'medien',
  'verwaltung',
  'berechtigungen',
  'standorte',
  'integration',
  'tueren',
  'service',
  'unterlagen',
  'zusammenfassung',
] as const;

/* ==========================================================================
   Vorgang auf dem Server
   ========================================================================== */

const text = (max: number) => z.string().trim().max(max);
const einfach = (choices: Choice[]) => text(40).refine((wert) => wert === '' || choices.some((c) => c.id === wert));
const mehrfach = (choices: Choice[]) =>
  z
    .array(z.string())
    .max(choices.length)
    .refine((werte) => werte.every((wert) => choices.some((c) => c.id === wert)) && new Set(werte).size === werte.length);
const ziffern = z.string().trim().regex(NUR_ZIFFERN);

/** Form der Angaben aus dem Browser; Grenzen wie in den Feldern. Unbekannte Felder fallen weg. */
const zutrittSchema = z.object({
  objekt: einfach(OBJEKT),
  objektAnders: text(200),
  gebaeude: z.number().int().min(1).max(500),
  etagen: z.number().int().min(1).max(200),
  tueren: einfach(TUEREN),
  nutzer: einfach(NUTZER),
  umfangNotiz: text(2000),
  erweiterung: einfach(ERWEITERUNG),
  erweiterungUmfang: text(300),
  medien: mehrfach(MEDIEN),
  loesung: mehrfach(LOESUNG),
  verwaltung: einfach(VERWALTUNG),
  mitarbeitende: ziffern,
  gaeste: ziffern,
  gruppen: ziffern,
  berechtigungen: mehrfach(BERECHTIGUNGEN),
  berechtigungenNotiz: text(2000),
  standorte: einfach(STANDORTE),
  standorteNotiz: text(2000),
  vorhandeneTechnik: mehrfach(VORHANDEN),
  bekannteProdukte: text(500),
  integration: einfach(INTEGRATION),
  integrationNotiz: text(2000),
  besondereTueren: mehrfach(BESONDERE_TUEREN),
  tuerenNotiz: text(2000),
  planungsstand: einfach(PLANUNGSSTAND),
  wunschzeitraum: einfach(WUNSCHZEITRAUM),
  wunschtermin: text(200),
  service: mehrfach(SERVICE),
  serviceNotiz: text(2000),
  objektAdresse: text(300),
  nachricht: text(4000),
});

/** Arten der Dateien, die dieser Konfigurator schickt; andere lehnt der Server ab. */
const ERLAUBTE_ARTEN = new Set<UploadRef['category']>(['grundriss', 'objektfoto', 'dokument']);

export type ZutrittVorgang = { ok: true; payload: Record<string, unknown>; summary: SummarySection[] } | { ok: false };

/** Kontaktfelder des payloads aus dem geprüften Kontakt, damit Vorgang, Zusammenfassung und Mails übereinstimmen. */
function kontaktFelder(contact: ContactDetails): Pick<ZutrittData, 'anrede' | 'vorname' | 'nachname' | 'firma' | 'email' | 'telefon' | 'strasse' | 'plz' | 'ort'> {
  return {
    anrede: contact.salutation?.trim() ?? '',
    vorname: contact.firstName.trim(),
    nachname: contact.lastName.trim(),
    firma: contact.company?.trim() ?? '',
    email: contact.email.trim(),
    telefon: contact.phone.trim(),
    strasse: contact.street?.trim() ?? '',
    plz: contact.postalCode?.trim() ?? '',
    ort: contact.city?.trim() ?? '',
  };
}

/** Anzahl der Dateien je Upload-Feld aus der Liste der mitgeschickten Dateien. */
export function dateienAus(uploads: Array<Pick<UploadRef, 'category'>>): ZutrittDateien {
  const zahl = (art: UploadRef['category']) => uploads.filter((u) => u.category === art).length;
  return { grundriss: zahl('grundriss'), fotos: zahl('objektfoto'), dokumente: zahl('dokument') };
}

/**
 * Prüft das payload einer Anfrage aus dem Zutrittskonfigurator und baut es neu: Angaben nach Schema, nur Werte
 * aus den Auswahllisten, jede Schrittprüfung des Konfigurators, Kontakt aus der geprüften Eingabe. Die
 * Zusammenfassung baut der Server; die des Browsers fällt weg.
 */
export function zutrittVorgang(
  payload: Record<string, unknown>,
  { contact, uploads }: { contact: ContactDetails; uploads: Array<Pick<UploadRef, 'category'>> },
): ZutrittVorgang {
  const form = zutrittSchema.safeParse(payload);
  if (!form.success) return { ok: false };
  if (uploads.some((u) => !ERLAUBTE_ARTEN.has(u.category))) return { ok: false };
  const d = buildPayload({ ...form.data, ...kontaktFelder(contact) });
  if (!PRUEFSCHRITTE.every((schritt) => validate(d, schritt))) return { ok: false };
  return {
    ok: true,
    payload: { quelle: ZUTRITT_QUELLE, ...d },
    summary: [...buildAnswerSummary(d, dateienAus(uploads)), buildContactSummary(d)],
  };
}

/* ==========================================================================
   Zeilen für Kundenmail und Betriebsmail
   ========================================================================== */

const gespeichertSchema = zutrittSchema.extend({ quelle: z.literal(ZUTRITT_QUELLE) });

const UNTERLAGEN_ARTEN: Array<[UploadRef['category'], string]> = [
  ['grundriss', 'Grundriss'],
  ['objektfoto', 'Fotos von Türen und Bestand'],
  ['dokument', 'Weitere Unterlagen'],
];

/**
 * Alle Auswahlwerte, Zahlen und Anhänge der Anfrage als Zeilen für die Mails. Freitext und Dateinamen nennt die
 * Mail nur als „übermittelt“ (sie stehen im Vorgang, im Vorgangsblatt und auf der Vorgangsseite). `null`, wenn
 * das payload nicht aus diesem Konfigurator stammt.
 */
export function zutrittMailZeilen(
  payload: Record<string, unknown> | undefined,
  uploads: Array<Pick<UploadRef, 'category'>>,
): Array<[string, string]> | null {
  const gelesen = gespeichertSchema.safeParse(payload);
  if (!gelesen.success) return null;
  const d = gelesen.data;
  const unterlagen = UNTERLAGEN_ARTEN.flatMap(([art, name]) => {
    const n = uploads.filter((u) => u.category === art).length;
    return n ? [`${name} (${n})`] : [];
  });
  const frei = [
    d.objektAnders ? 'Beschreibung des Gebäudes' : '',
    d.umfangNotiz ? 'Ergänzung zum Umfang' : '',
    d.erweiterungUmfang ? 'Ungefährer Zuwachs' : '',
    d.berechtigungenNotiz ? 'Wer öffnet welche Tür und wann' : '',
    d.standorteNotiz ? 'Angaben zu den Standorten' : '',
    d.bekannteProdukte ? 'Bekannte Hersteller und Produkte' : '',
    d.integrationNotiz ? 'Angaben zum Bestand' : '',
    d.tuerenNotiz ? 'Hinweise zu den Türen' : '',
    d.wunschtermin ? 'Gewünschter Termin' : '',
    d.serviceNotiz ? 'Ergänzung zum Ablauf' : '',
    d.objektAdresse ? 'Anschrift des Objekts' : '',
    d.nachricht ? 'Nachricht' : '',
  ].filter(Boolean);
  const zeilen: Array<[string, string]> = [
    ['Art des Objekts', labelOf(OBJEKT, d.objekt)],
    ['Gebäude', formatNumber(d.gebaeude)],
    ['Etagen', formatNumber(d.etagen)],
    ['Anzahl Türen', labelOf(TUEREN, d.tueren)],
    ['Anzahl Nutzer', labelOf(NUTZER, d.nutzer)],
    ['Spätere Erweiterung', labelOf(ERWEITERUNG, d.erweiterung)],
    ['Gewünschte Medien', labelsOf(MEDIEN, d.medien)],
    ['Gewünschte Bausteine', labelsOf(LOESUNG, d.loesung)],
    ['Verwaltungsart', labelOf(VERWALTUNG, d.verwaltung)],
    ['Mitarbeitende', zahlText(d.mitarbeitende)],
    ['Gäste oder Besucher', zahlText(d.gaeste)],
    ['Gruppen', zahlText(d.gruppen)],
    ['Gewünschte Steuerung', labelsOf(BERECHTIGUNGEN, d.berechtigungen)],
    ['Standorte', labelOf(STANDORTE, d.standorte)],
    ['Vorhandene Technik', labelsOf(VORHANDEN, d.vorhandeneTechnik)],
    ['Vorhandene Mechanik', labelOf(INTEGRATION, d.integration)],
    ['Besondere Türen', labelsOf(BESONDERE_TUEREN, d.besondereTueren)],
    ['Planungsstand', labelOf(PLANUNGSSTAND, d.planungsstand)],
    ['Gewünschter Zeitraum', labelOf(WUNSCHZEITRAUM, d.wunschzeitraum)],
    ['Gewünschte Leistungen', labelsOf(SERVICE, d.service)],
    ['Unterlagen', unterlagen.length ? unterlagen.join(', ') : 'Keine Dateien'],
  ];
  if (frei.length) zeilen.push([FREIE_ANGABEN_HINWEIS, frei.join(', ')]);
  return zeilen;
}
