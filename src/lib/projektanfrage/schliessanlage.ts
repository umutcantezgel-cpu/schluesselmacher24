/*
 * Projektanfrage mechanische Schließanlage (Paket B28-OBJEKT-01, Briefing der Inhaberin vom 28.11.2026, Seite 7:
 * „immer erst anfragen“, kein Pauschalpreis). Datenmodell, Prüfung je Schritt, Zusammenfassung und der Vorgang
 * auf dem Server. Der Konfigurator im Browser (`projekt-konfigurator.tsx`) und die Aktion `submitRecord` nutzen
 * dieselben Regeln: Was der Browser verlangt, prüft der Server noch einmal, und die Zusammenfassung baut der
 * Server selbst aus den geprüften Angaben und den mitgeschickten Dateien. Reine Funktionen, nur relative Importe.
 */

import { z } from 'zod';

import { formatNumber } from '../format';
import type { ContactDetails, InfoHint, SummarySection, UploadRef } from '../types';

/* ==========================================================================
   Datenmodell
   ========================================================================== */

/** Kennung im payload, an der der Server eine Anfrage aus dem Projektkonfigurator erkennt. */
export const SCHLIESSANLAGE_QUELLE = 'schliessanlagen-projekt';

/** Zylinderbauform aus der Datenschicht, ohne Preisangaben. */
export interface DoorTypeOption {
  id: string;
  label: string;
  description: string;
  measureLabels: { a: string; b?: string };
  info: InfoHint;
}

export interface DoorEntry {
  uid: string;
  label: string;
  type: string;
  measureA: string;
  measureB: string;
  qty: number;
  note: string;
}

export interface GroupEntry {
  uid: string;
  name: string;
  /** Freie Angabe für Türen oder Bereiche, die nicht in der Türliste stehen (früher Pflicht, jetzt Zusatz). */
  doors: string;
  people: number;
}

export interface KeyEntry {
  uid: string;
  holder: string;
  count: number;
}

export const OBJEKTARTEN = [
  { value: 'einfamilienhaus', title: 'Einfamilienhaus', body: 'Haus mit Nebentüren wie Keller, Garage oder Gartentor.' },
  { value: 'mehrfamilienhaus', title: 'Mehrfamilienhaus oder Wohnanlage', body: 'Haustür, Keller und die Wohnungstüren mehrerer Parteien.' },
  { value: 'buero', title: 'Büro oder Verwaltung', body: 'Büroräume, Besprechung, Archiv und Technik.' },
  { value: 'praxis', title: 'Praxis oder Kanzlei', body: 'Empfang, Behandlungs- oder Besprechungsräume und Archiv.' },
  { value: 'betrieb', title: 'Betrieb, Werkstatt oder Lager', body: 'Produktion, Werkstatt, Lager und Büro.' },
  { value: 'handel', title: 'Laden oder Handel', body: 'Verkaufsraum, Lager und Personalräume.' },
  { value: 'oeffentlich', title: 'Schule oder öffentliches Gebäude', body: 'Viele Bereiche mit getrennten Zuständigkeiten.' },
  { value: 'liegenschaft', title: 'Größere Liegenschaft', body: 'Mehrere Gebäude oder Standorte in einer Anlage.' },
  { value: 'anderes', title: 'Anderes Objekt', body: 'Bitte beschreiben Sie es kurz.' },
] as const;

export type Objektart = (typeof OBJEKTARTEN)[number]['value'];

export const SCHLIESSANLAGE_ANFRAGE = '/schliessanlagen/konfigurator';

/**
 * Objektart aus der Adresse (`?objekt=praxis`), wie beim Zutrittskonfigurator: Die Branchenseiten (M4) belegen damit
 * die Frage nach dem Objekt vor. Nur bekannte Kennungen gelten, „Anderes Objekt“ nicht, weil es eine Beschreibung
 * verlangt. Der Kunde kann die Wahl jederzeit ändern.
 */
export function objektartAusAdresse(wert: unknown): Objektart | '' {
  const roh = Array.isArray(wert) ? wert[0] : wert;
  if (typeof roh !== 'string') return '';
  const id = roh.trim().toLowerCase();
  return OBJEKTARTEN.find((o) => o.value === id && o.value !== 'anderes')?.value ?? '';
}

/** Link in den Projektkonfigurator, auf Wunsch mit vorbelegter Objektart. */
export function schliessanlageAnfrageHref(objektart?: string): string {
  const id = objektartAusAdresse(objektart);
  return id ? `${SCHLIESSANLAGE_ANFRAGE}?objekt=${id}` : SCHLIESSANLAGE_ANFRAGE;
}

export interface ProjectData {
  /* 1 Kundentyp */
  customerType: '' | 'privat' | 'unternehmen' | 'hausverwaltung' | 'oeffentlich' | 'mehrere-liegenschaften' | 'organisation';
  organisation: string;

  /* 2 Objekt */
  /** Art des Objekts (B28-OBJEKT-01). */
  objektart: '' | Objektart;
  /** Nur bei „Anderes Objekt“. */
  objektartAnders: string;
  /** Standort des Objekts, etwa Postleitzahl und Ort (B28-OBJEKT-01). */
  standort: string;
  buildings: number;
  properties: number;
  areas: number;
  /** Anzahl der Türen, geschätzt (B28-OBJEKT-01). */
  doorCount: number;
  /** Zylinder und weitere Schließstellen, geschätzt. */
  lockPoints: number;
  objectNote: string;
  /** Nur bei der Zielgruppe „Mehrere Liegenschaften“: Schlüssel über mehrere Liegenschaften hinweg. */
  crossPropertyKeys: '' | 'ja' | 'nein' | 'unklar';

  /* 3 Nutzer */
  userCount: number;
  keyHolders: number;
  rolesNote: string;
  differentRights: '' | 'ja' | 'nein';

  /* 4 Bestehende Anlage */
  hasExisting: '' | 'ja' | 'nein' | 'unbekannt';
  existingManufacturer: string;
  existingSystem: string;
  securityCard: '' | 'ja' | 'nein' | 'unbekannt';
  /** Gewünschtes System für die neue Anlage (Erg. Leitfaden §1: ABUS und BKS), ohne Preis. */
  desiredSystem: '' | 'abus' | 'bks' | 'offen';

  /* 5 Erweiterung */
  expandDoors: boolean;
  expandUsers: boolean;
  expandProperties: boolean;
  expansionHorizon: '' | 'keine' | 'absehbar' | 'wahrscheinlich' | 'offen';
  expansionNote: string;

  /* 6 Türen */
  doors: DoorEntry[];

  /* 7 Berechtigungen */
  masterKeyWanted: '' | 'ja' | 'nein' | 'unklar';
  groups: GroupEntry[];
  /** Schließmatrix (B28-OBJEKT-01): je Gruppe die Kennungen der Türen aus der Türliste, die sie öffnen soll. */
  access: Record<string, string[]>;
  hierarchyNote: string;

  /* 8 Schlüssel */
  keys: KeyEntry[];
  keyNote: string;

  /* 10 Service */
  installation: '' | 'ja' | 'nein' | 'unklar';
  consultation: '' | 'werkstatt' | 'vor-ort' | 'telefon' | 'schriftlich';
  timeframe: '' | 'sofort' | 'naechste-monate' | 'laufendes-jahr' | 'offen';
  /** Geplanter Einbautermin, falls schon bekannt (B28-OBJEKT-01). */
  einbautermin: string;
  budget: string;
  serviceNote: string;

  /* Abschluss */
  contact: ContactDetails;
  consent: boolean;
}

export const INITIAL: ProjectData = {
  customerType: '',
  organisation: '',

  objektart: '',
  objektartAnders: '',
  standort: '',
  buildings: 1,
  properties: 1,
  areas: 1,
  doorCount: 1,
  lockPoints: 1,
  objectNote: '',
  crossPropertyKeys: '',

  userCount: 1,
  keyHolders: 1,
  rolesNote: '',
  differentRights: '',

  hasExisting: '',
  existingManufacturer: '',
  existingSystem: '',
  securityCard: '',
  desiredSystem: '',

  expandDoors: false,
  expandUsers: false,
  expandProperties: false,
  expansionHorizon: '',
  expansionNote: '',

  doors: [{ uid: 'tuer-1', label: '', type: '', measureA: '', measureB: '', qty: 1, note: '' }],

  masterKeyWanted: '',
  groups: [{ uid: 'gruppe-1', name: '', doors: '', people: 1 }],
  access: {},
  hierarchyNote: '',

  keys: [{ uid: 'schluessel-1', holder: '', count: 1 }],
  keyNote: '',

  installation: '',
  consultation: '',
  timeframe: '',
  einbautermin: '',
  budget: '',
  serviceNote: '',

  contact: {
    salutation: '',
    firstName: '',
    lastName: '',
    company: '',
    email: '',
    phone: '',
    street: '',
    postalCode: '',
    city: '',
    country: 'Deutschland',
  },
  consent: false,
};

/* ==========================================================================
   Beschriftungen
   ========================================================================== */

export const CUSTOMER_TYPES: { value: ProjectData['customerType']; title: string; body: string }[] = [
  { value: 'privat', title: 'Privat', body: 'Eigenes Haus oder eigene Wohnung, meist mit Keller, Garage oder Gartentor.' },
  // Gespeicherter Wert bleibt „unternehmen“, damit ältere Vorgänge gültig bleiben.
  { value: 'unternehmen', title: 'Gewerbe', body: 'Unternehmen, Betrieb, Büro, Praxis, Werkstatt, Handel oder Lager.' },
  { value: 'hausverwaltung', title: 'Hausverwaltung', body: 'Verwaltung von Wohn- oder Gewerbeobjekten mit mehreren Parteien.' },
  { value: 'oeffentlich', title: 'Öffentliche Einrichtung', body: 'Verwaltung, Schule, Einrichtung mit Publikumsverkehr.' },
  {
    value: 'mehrere-liegenschaften',
    title: 'Mehrere Liegenschaften',
    body: 'Mehrere Grundstücke oder Standorte, die eine gemeinsame Anlage bekommen sollen.',
  },
  { value: 'organisation', title: 'Sonstige Organisation', body: 'Verein, Genossenschaft, Stiftung oder etwas anderes.' },
];

export const CUSTOMER_LABELS: Record<string, string> = Object.fromEntries(CUSTOMER_TYPES.map((t) => [t.value, t.title]));
export const OBJEKTART_LABELS: Record<string, string> = Object.fromEntries(OBJEKTARTEN.map((o) => [o.value, o.title]));

export const CROSS_KEY_LABELS: Record<string, string> = {
  ja: 'Ja, einzelne Schlüssel sollen mehrere Liegenschaften öffnen',
  nein: 'Nein, jede Liegenschaft bleibt für sich',
  unklar: 'Noch nicht entschieden',
};

export const DIFFERENT_RIGHTS_LABELS: Record<string, string> = {
  ja: 'Ja, nicht jeder soll jede Tür öffnen',
  nein: 'Nein, alle Schlüssel öffnen alle Türen',
};

export const EXISTING_LABELS: Record<string, string> = {
  ja: 'Ja, eine Anlage ist vorhanden',
  nein: 'Nein, wir fangen neu an',
  unbekannt: 'Unbekannt',
};

export const CARD_LABELS: Record<string, string> = {
  ja: 'Sicherungskarte liegt vor',
  nein: 'Keine Sicherungskarte vorhanden',
  unbekannt: 'Nicht bekannt',
};

export const DESIRED_SYSTEM_LABELS: Record<string, string> = {
  abus: 'ABUS',
  bks: 'BKS',
  offen: 'Noch offen – Beratung gewünscht',
};

export const HORIZON_LABELS: Record<string, string> = {
  keine: 'Keine Erweiterung vorgesehen',
  absehbar: 'Erweiterung ist bereits absehbar',
  wahrscheinlich: 'Erweiterung ist wahrscheinlich',
  offen: 'Noch offen',
};

export const MASTER_LABELS: Record<string, string> = {
  ja: 'Ja, ein übergeordneter Schlüssel ist gewünscht',
  nein: 'Nein, keinen Schlüssel über alle Türen',
  unklar: 'Noch nicht entschieden',
};

export const INSTALLATION_LABELS: Record<string, string> = {
  ja: 'Montage durch uns gewünscht',
  nein: 'Montage übernehmen wir selbst',
  unklar: 'Noch offen',
};

export const CONSULTATION_LABELS: Record<string, string> = {
  werkstatt: 'Beratungstermin im Betrieb',
  'vor-ort': 'Beratungstermin im Objekt',
  telefon: 'Telefonische Beratung',
  schriftlich: 'Zunächst nur schriftlich',
};

export const TIMEFRAME_LABELS: Record<string, string> = {
  sofort: 'So bald wie möglich',
  'naechste-monate': 'In den nächsten Monaten',
  'laufendes-jahr': 'Im laufenden Jahr',
  offen: 'Zeitraum noch offen',
};

export const SYSTEM_NAMES = {
  gleichschliessung: 'Gleichschließung',
  z: 'Zentralschlossanlage (Z)',
  hs: 'Hauptschlüsselanlage (HS)',
  ghs: 'Generalhauptschlüsselanlage (GHS)',
} as const;

/** Dateien der Zusammenfassung: Name und, bei den Unterlagen, die Art (Skizze oder Foto). */
export interface DateiName {
  name: string;
  category?: UploadRef['category'];
}

/** Arten der Unterlagen dieses Konfigurators und ihre Bezeichnung (Kundenmail, Betriebsmail). */
export const UNTERLAGEN_ARTEN: Partial<Record<UploadRef['category'], string>> = {
  dokument: 'Fotos, Sicherungskarte oder Schließplan der bestehenden Anlage',
  grundriss: 'Skizzen, Grundrisse und Türlisten',
  objektfoto: 'Fotos von Türen und Zylindern',
};

/* ==========================================================================
   Empfehlung
   ========================================================================== */

export interface Recommendation {
  system: string;
  reasons: string[];
}

/** Einordnung aus den Angaben, ausdrücklich ein Vorschlag. Jede Regel nennt den Grund. */
export function recommend(d: ProjectData): Recommendation {
  const reasons: string[] = [];
  let system: string;

  if (d.differentRights === 'nein') {
    system = SYSTEM_NAMES.gleichschliessung;
    reasons.push('Alle Schlüssel sollen alle Türen öffnen — es sind keine Ebenen nötig.');
  } else if (d.masterKeyWanted === 'nein') {
    system = SYSTEM_NAMES.z;
    reasons.push('Unterschiedliche Personen sollen unterschiedliche Türen öffnen.');
    reasons.push('Ein Schlüssel über alle Türen ist ausdrücklich nicht gewünscht.');
  } else if (d.buildings > 1 || d.properties > 1 || d.groups.length >= 4) {
    system = SYSTEM_NAMES.ghs;
    if (d.buildings > 1) reasons.push(`Sie haben ${formatNumber(d.buildings)} Gebäude angegeben.`);
    if (d.properties > 1) reasons.push(`Sie haben ${formatNumber(d.properties)} Liegenschaften angegeben.`);
    if (d.groups.length >= 4) reasons.push(`Sie haben ${formatNumber(d.groups.length)} Berechtigungsgruppen angelegt.`);
    reasons.push('Für mehrere Ebenen über mehrere Einheiten ist eine übergeordnete Stufe sinnvoll.');
  } else {
    system = SYSTEM_NAMES.hs;
    reasons.push('Die Nutzer sollen nur ihre eigenen Türen öffnen.');
    reasons.push('Zusätzlich soll ein Schlüssel alle Türen der Anlage öffnen.');
  }

  if (d.customerType === 'mehrere-liegenschaften' && d.crossPropertyKeys === 'ja') {
    reasons.push('Einzelne Schlüssel sollen über mehrere Liegenschaften hinweg schließen.');
  }
  if (d.masterKeyWanted === 'unklar') {
    reasons.push('Ob es einen übergeordneten Schlüssel geben soll, ist noch offen — das klären wir im Gespräch.');
  }
  if (d.expandDoors || d.expandUsers || d.expandProperties) {
    reasons.push('Sie rechnen mit Ergänzungen — wir halten dafür Reserven im Schließplan frei.');
  }
  if (d.hasExisting === 'ja') {
    reasons.push('Eine bestehende Anlage ist vorhanden. Wir prüfen zuerst, ob sie erweitert werden kann.');
  }
  return { system, reasons };
}

/* ==========================================================================
   Prüfung und Relevanz der Schritte
   ========================================================================== */

function isFilled(value: string | undefined): boolean {
  return (value ?? '').trim().length > 0;
}

/** Kennungen der Türen aus der Türliste, die eine Gruppe öffnen soll (nur vorhandene, in der Reihenfolge der Liste). */
export function gruppenTueren(d: Pick<ProjectData, 'doors' | 'access'>, groupUid: string): DoorEntry[] {
  const gewaehlt = new Set(d.access?.[groupUid] ?? []);
  return d.doors.filter((door) => gewaehlt.has(door.uid));
}

/** Bezeichnung einer Tür in Matrix und Zusammenfassung: eigener Name, sonst die Position. */
export function tuerName(door: DoorEntry, index: number): string {
  return door.label.trim() || `Position ${index + 1}`;
}

export function validateStep(d: ProjectData, stepId: string): boolean {
  switch (stepId) {
    case 'kundentyp':
      return d.customerType !== '';
    case 'objekt':
      return (
        d.objektart !== ''
        && (d.objektart !== 'anderes' || isFilled(d.objektartAnders))
        && isFilled(d.standort)
        && d.buildings >= 1
        && d.areas >= 1
        && d.doorCount >= 1
        && d.lockPoints >= 1
        && d.properties >= 1
        && (d.customerType !== 'mehrere-liegenschaften' || (d.properties >= 2 && d.crossPropertyKeys !== ''))
      );
    case 'nutzer':
      return d.userCount >= 1 && d.keyHolders >= 1 && d.differentRights !== '';
    case 'bestand':
      return d.hasExisting !== '' && (d.hasExisting !== 'ja' || d.securityCard !== '') && d.desiredSystem !== '';
    case 'erweiterung':
      return d.expansionHorizon !== '';
    case 'tueren':
      return d.doors.length > 0 && d.doors.every((door) => isFilled(door.label) && door.qty >= 1);
    case 'berechtigungen':
      return (
        d.masterKeyWanted !== ''
        && d.groups.length > 0
        && d.groups.every((group) => isFilled(group.name) && (gruppenTueren(d, group.uid).length > 0 || isFilled(group.doors)))
      );
    case 'schluessel':
      return d.keys.length > 0 && d.keys.every((entry) => isFilled(entry.holder) && entry.count >= 1);
    case 'dokumente':
      return true;
    case 'service':
      return d.installation !== '' && d.consultation !== '' && d.timeframe !== '';
    case 'abschluss':
      return (
        isFilled(d.contact.firstName)
        && isFilled(d.contact.lastName)
        && d.contact.email.includes('@')
        && isFilled(d.contact.phone)
        && d.consent
      );
    default:
      return true;
  }
}

/**
 * Was im Schritt noch fehlt, in einem Satz (FA-QA-02): Der gesperrte Knopf „Weiter“ nennt die Angaben,
 * die `validateStep` verlangt, statt nur auf die Sterne zu verweisen.
 */
export function gesperrtHinweis(d: ProjectData, stepId: string): string {
  switch (stepId) {
    case 'kundentyp':
      return 'Bitte wählen Sie, für wen wir die Anlage planen.';
    case 'objekt':
      return d.customerType === 'mehrere-liegenschaften'
        ? 'Bitte wählen Sie die Objektart, nennen Sie den Standort, geben Sie mindestens zwei Liegenschaften an und beantworten Sie, ob Schlüssel mehrere Liegenschaften öffnen sollen.'
        : 'Bitte wählen Sie die Objektart, nennen Sie den Standort und geben Sie Gebäude, Türen, Zylinder und Bereiche an, jeweils mindestens 1.';
    case 'nutzer':
      return 'Bitte geben Sie Nutzer und Schlüsselinhaber an (mindestens 1) und beantworten Sie, ob unterschiedliche Personen unterschiedliche Türen öffnen sollen.';
    case 'bestand':
      return d.hasExisting === 'ja'
        ? 'Bitte beantworten Sie die Frage nach der Sicherungskarte und wählen Sie ein System für die neue Anlage.'
        : 'Bitte beantworten Sie, ob es schon eine Schließanlage gibt, und wählen Sie ein System für die neue Anlage.';
    case 'erweiterung':
      return 'Bitte wählen Sie, wie sicher die Erweiterung ist.';
    case 'tueren':
      return 'Bitte geben Sie jeder Tür eine Bezeichnung und eine Anzahl. Zylindertyp und Maß dürfen offen bleiben.';
    case 'berechtigungen':
      return 'Bitte beantworten Sie die Frage nach dem Hauptschlüssel, geben Sie jeder Gruppe einen Namen und haken Sie mindestens eine Tür an (oder nennen Sie sie im Feld darunter).';
    case 'schluessel':
      return 'Bitte tragen Sie bei jedem Eintrag Person, Rolle oder Gruppe und die Anzahl Schlüssel ein.';
    case 'service':
      return 'Bitte beantworten Sie die Fragen nach Montage, Beratung und Zeitraum.';
    case 'abschluss':
      return 'Bitte füllen Sie Vorname, Nachname, E-Mail und Telefon aus und stimmen Sie der Datenschutzerklärung zu.';
    default:
      return '';
  }
}

/**
 * Blendet den Berechtigungsblock aus, wenn ohnehin jeder Schlüssel jede Tür öffnen soll. Pflichtangaben werden
 * dadurch nicht versteckt: Die Frage nach unterschiedlichen Rechten steht einen Schritt vorher.
 */
export function isStepRelevant(d: ProjectData, stepId: string): boolean {
  if (stepId === 'berechtigungen') return d.differentRights !== 'nein';
  return true;
}

/** Alle Schritte mit Prüfung, in der Reihenfolge des Konfigurators (der Server prüft sie alle). */
export const PRUEFSCHRITTE = [
  'kundentyp',
  'objekt',
  'nutzer',
  'bestand',
  'erweiterung',
  'tueren',
  'berechtigungen',
  'schluessel',
  'dokumente',
  'service',
  'abschluss',
] as const;

/**
 * Nutzlast des Vorgangs: Angaben zu Fragen, die nicht (mehr) gestellt werden, fallen weg. Übergreifende Schlüssel
 * nur bei mehreren Liegenschaften, Hersteller, System und Sicherungskarte nur bei vorhandener Anlage, die
 * Beschreibung „anderes Objekt“ nur bei dieser Wahl, die Matrix nur mit Türen und Gruppen, die es gibt.
 */
export function buildPayloadBase(d: ProjectData): ProjectData {
  const tuerIds = new Set(d.doors.map((door) => door.uid));
  const access: Record<string, string[]> = {};
  for (const group of d.groups) {
    const ids = [...new Set((d.access?.[group.uid] ?? []).filter((id) => tuerIds.has(id)))];
    if (ids.length) access[group.uid] = ids;
  }
  return {
    ...d,
    access,
    crossPropertyKeys: d.customerType === 'mehrere-liegenschaften' ? d.crossPropertyKeys : '',
    objektartAnders: d.objektart === 'anderes' ? d.objektartAnders : '',
    ...(d.hasExisting === 'ja' ? {} : { existingManufacturer: '', existingSystem: '', securityCard: '' as const }),
  };
}

/* ==========================================================================
   Zusammenfassung
   ========================================================================== */

function doorLine(door: DoorEntry, types: Pick<DoorTypeOption, 'id' | 'label'>[]): string {
  const type = types.find((t) => t.id === door.type);
  const parts = [door.label.trim()];
  parts.push(type ? type.label : 'Zylindertyp offen');
  if (isFilled(door.measureA) || isFilled(door.measureB)) {
    parts.push(`${door.measureA.trim() || '?'} / ${door.measureB.trim() || '?'} mm`);
  } else {
    parts.push('Maß noch nicht gemessen');
  }
  parts.push(`${formatNumber(door.qty)} Stück`);
  if (isFilled(door.note)) parts.push(door.note.trim());
  return parts.join(' · ');
}

function objektartText(d: ProjectData): string {
  if (d.objektart === 'anderes') return isFilled(d.objektartAnders) ? `Anderes Objekt: ${d.objektartAnders.trim()}` : 'Anderes Objekt';
  return OBJEKTART_LABELS[d.objektart] ?? 'Keine Angabe';
}

function namen(dateien: DateiName[]): string {
  return dateien.length > 0 ? dateien.map((f) => f.name).join(', ') : 'Keine Dateien';
}

/** Gruppe in einer Zeile: Name, Türen aus der Matrix, weitere freie Angaben, Personen. */
function gruppenZeile(d: ProjectData, group: GroupEntry): string {
  const tueren = gruppenTueren(d, group.uid).map((door) => tuerName(door, d.doors.indexOf(door)));
  const teile = [
    group.name.trim(),
    `öffnet: ${tueren.length ? tueren.join(', ') : 'keine Tür aus der Liste'}`,
    ...(isFilled(group.doors) ? [`weitere: ${group.doors.trim()}`] : []),
    `${formatNumber(group.people)} Personen`,
  ];
  return teile.join(' · ');
}

export function buildSummary(
  d: ProjectData,
  types: Pick<DoorTypeOption, 'id' | 'label'>[],
  planFiles: DateiName[],
  docFiles: DateiName[],
  rec: Recommendation,
): SummarySection[] {
  const expansion = [
    d.expandDoors ? 'weitere Türen' : null,
    d.expandUsers ? 'weitere Nutzer' : null,
    d.expandProperties ? 'weitere Immobilien' : null,
  ].filter(Boolean) as string[];

  const sections: SummarySection[] = [
    {
      title: '1. Kundentyp',
      rows: [
        { label: 'Art des Auftraggebers', value: CUSTOMER_LABELS[d.customerType] ?? 'Keine Angabe' },
        { label: 'Organisation', value: isFilled(d.organisation) ? d.organisation.trim() : 'Keine Angabe' },
        ...(d.customerType === 'mehrere-liegenschaften'
          ? [{ label: 'Übergreifende Schlüssel', value: CROSS_KEY_LABELS[d.crossPropertyKeys] ?? 'Keine Angabe' }]
          : []),
      ],
    },
    {
      title: '2. Objekt',
      rows: [
        { label: 'Objektart', value: objektartText(d) },
        { label: 'Standort', value: isFilled(d.standort) ? d.standort.trim() : 'Keine Angabe' },
        { label: 'Gebäude', value: formatNumber(d.buildings) },
        { label: 'Liegenschaften', value: formatNumber(d.properties) },
        { label: 'Bereiche', value: formatNumber(d.areas) },
        { label: 'Türen (geschätzt)', value: formatNumber(d.doorCount) },
        { label: 'Zylinder und Schließstellen (geschätzt)', value: formatNumber(d.lockPoints) },
        { label: 'Hinweise zum Objekt', value: isFilled(d.objectNote) ? d.objectNote.trim() : 'Keine' },
      ],
    },
    {
      title: '3. Nutzer',
      rows: [
        { label: 'Nutzer insgesamt', value: formatNumber(d.userCount) },
        { label: 'Schlüsselinhaber', value: formatNumber(d.keyHolders) },
        { label: 'Rollen und Abteilungen', value: isFilled(d.rolesNote) ? d.rolesNote.trim() : 'Keine Angabe' },
        { label: 'Unterschiedliche Rechte', value: DIFFERENT_RIGHTS_LABELS[d.differentRights] ?? DIFFERENT_RIGHTS_LABELS.nein },
      ],
    },
    {
      title: '4. Bestehende Anlage',
      rows: [
        { label: 'Anlage vorhanden', value: EXISTING_LABELS[d.hasExisting] ?? 'Keine Angabe' },
        { label: 'Hersteller', value: isFilled(d.existingManufacturer) ? d.existingManufacturer.trim() : 'Keine Angabe' },
        { label: 'System oder Anlagennummer', value: isFilled(d.existingSystem) ? d.existingSystem.trim() : 'Keine Angabe' },
        { label: 'Sicherungskarte', value: CARD_LABELS[d.securityCard] ?? 'Keine Angabe' },
        { label: 'Gewünschtes System (neue Anlage)', value: DESIRED_SYSTEM_LABELS[d.desiredSystem] ?? 'Keine Angabe' },
        { label: 'Fotos und Schließplan', value: namen(planFiles) },
      ],
    },
    {
      title: '5. Erweiterung',
      rows: [
        { label: 'Geplante Ergänzungen', value: expansion.length > 0 ? expansion.join(', ') : 'Keine' },
        { label: 'Zeitliche Einschätzung', value: HORIZON_LABELS[d.expansionHorizon] ?? 'Keine Angabe' },
        { label: 'Hinweise zur Erweiterung', value: isFilled(d.expansionNote) ? d.expansionNote.trim() : 'Keine' },
      ],
    },
    {
      title: '6. Türen',
      rows: d.doors.map((door, index) => ({ label: `Position ${index + 1}`, value: doorLine(door, types) })),
    },
  ];

  if (d.differentRights !== 'nein') {
    sections.push(
      {
        title: '7. Berechtigungen',
        rows: [
          { label: 'Übergeordneter Schlüssel', value: MASTER_LABELS[d.masterKeyWanted] ?? 'Keine Angabe' },
          ...d.groups.map((group, index) => ({ label: `Gruppe ${index + 1}`, value: gruppenZeile(d, group) })),
          { label: 'Rangfolge und Hierarchie', value: isFilled(d.hierarchyNote) ? d.hierarchyNote.trim() : 'Keine Angabe' },
        ],
      },
      {
        // Die Tabelle Türen × Gruppen, Zeile für Zeile: Welche Gruppen öffnen diese Tür?
        title: 'Schließmatrix: Türen und Gruppen',
        rows: d.doors.map((door, index) => {
          const gruppen = d.groups.filter((group) => (d.access?.[group.uid] ?? []).includes(door.uid)).map((group) => group.name.trim());
          return { label: tuerName(door, index), value: gruppen.length ? gruppen.join(', ') : 'keine Gruppe' };
        }),
      },
    );
  } else {
    sections.push({
      title: '7. Berechtigungen',
      rows: [{ label: 'Berechtigungsstufen', value: 'Nicht erforderlich — alle Schlüssel sollen alle Türen öffnen.' }],
    });
  }

  sections.push(
    {
      title: '8. Schlüssel',
      rows: [
        ...d.keys.map((entry, index) => ({ label: `Schlüssel ${index + 1}`, value: `${entry.holder.trim()} · ${formatNumber(entry.count)} Stück` })),
        { label: 'Schlüssel gesamt (geplant)', value: formatNumber(d.keys.reduce((sum, entry) => sum + entry.count, 0)) },
        { label: 'Hinweise zu den Schlüsseln', value: isFilled(d.keyNote) ? d.keyNote.trim() : 'Keine' },
      ],
    },
    {
      title: '9. Unterlagen',
      rows: [
        { label: 'Skizzen, Grundrisse und Türlisten', value: namen(docFiles.filter((f) => f.category !== 'objektfoto')) },
        { label: 'Fotos von Türen und Zylindern', value: namen(docFiles.filter((f) => f.category === 'objektfoto')) },
      ],
    },
    {
      title: '10. Service',
      rows: [
        { label: 'Montage', value: INSTALLATION_LABELS[d.installation] ?? 'Keine Angabe' },
        { label: 'Beratung', value: CONSULTATION_LABELS[d.consultation] ?? 'Keine Angabe' },
        { label: 'Gewünschter Zeitraum', value: TIMEFRAME_LABELS[d.timeframe] ?? 'Keine Angabe' },
        { label: 'Geplanter Einbautermin', value: isFilled(d.einbautermin) ? d.einbautermin.trim() : 'Keine Angabe' },
        { label: 'Budgetrahmen', value: isFilled(d.budget) ? d.budget.trim() : 'Keine Angabe' },
        { label: 'Hinweise zum Service', value: isFilled(d.serviceNote) ? d.serviceNote.trim() : 'Keine' },
      ],
    },
    {
      title: 'Einordnung (Vorschlag)',
      rows: [
        { label: 'Vorgeschlagenes System', value: rec.system },
        { label: 'Begründung', value: rec.reasons.join(' ') },
        { label: 'Verbindlichkeit', value: 'Vorschlag aus den Angaben. Wird im Beratungsgespräch geprüft.' },
        { label: 'Preis', value: 'Kein Pauschalpreis: Das Angebot folgt nach Prüfung Ihrer Angaben.' },
      ],
    },
  );

  return sections;
}

/* ==========================================================================
   Vorgang auf dem Server
   ========================================================================== */

const text = (max: number) => z.string().trim().max(max);
const zahl = (min: number, max: number) => z.number().int().min(min).max(max);
const kennung = z.string().trim().min(1).max(80);

const OBJEKTART_WERTE = OBJEKTARTEN.map((o) => o.value) as [Objektart, ...Objektart[]];

/** Form der Angaben aus dem Browser; Grenzen wie in den Feldern des Konfigurators. Unbekannte Felder fallen weg. */
const projektSchema = z.object({
  customerType: z.enum(['', 'privat', 'unternehmen', 'hausverwaltung', 'oeffentlich', 'mehrere-liegenschaften', 'organisation']),
  organisation: text(200),
  objektart: z.enum(['', ...OBJEKTART_WERTE]),
  objektartAnders: text(200),
  standort: text(200),
  buildings: zahl(1, 200),
  properties: zahl(1, 200),
  areas: zahl(1, 500),
  doorCount: zahl(1, 2000),
  lockPoints: zahl(1, 2000),
  objectNote: text(2000),
  crossPropertyKeys: z.enum(['', 'ja', 'nein', 'unklar']),
  userCount: zahl(1, 5000),
  keyHolders: zahl(1, 5000),
  rolesNote: text(2000),
  differentRights: z.enum(['', 'ja', 'nein']),
  hasExisting: z.enum(['', 'ja', 'nein', 'unbekannt']),
  existingManufacturer: text(200),
  existingSystem: text(200),
  securityCard: z.enum(['', 'ja', 'nein', 'unbekannt']),
  desiredSystem: z.enum(['', 'abus', 'bks', 'offen']),
  expandDoors: z.boolean(),
  expandUsers: z.boolean(),
  expandProperties: z.boolean(),
  expansionHorizon: z.enum(['', 'keine', 'absehbar', 'wahrscheinlich', 'offen']),
  expansionNote: text(2000),
  doors: z
    .array(
      z.object({
        uid: kennung,
        label: text(120),
        type: text(80),
        measureA: text(12),
        measureB: text(12),
        qty: zahl(1, 500),
        note: text(300),
      }),
    )
    .min(1)
    .max(100),
  masterKeyWanted: z.enum(['', 'ja', 'nein', 'unklar']),
  groups: z.array(z.object({ uid: kennung, name: text(120), doors: text(1000), people: zahl(1, 2000) })).min(1).max(50),
  access: z.record(z.string().max(80), z.array(z.string().max(80)).max(100)).default({}),
  hierarchyNote: text(2000),
  keys: z.array(z.object({ uid: kennung, holder: text(120), count: zahl(1, 2000) })).min(1).max(100),
  keyNote: text(2000),
  installation: z.enum(['', 'ja', 'nein', 'unklar']),
  consultation: z.enum(['', 'werkstatt', 'vor-ort', 'telefon', 'schriftlich']),
  timeframe: z.enum(['', 'sofort', 'naechste-monate', 'laufendes-jahr', 'offen']),
  einbautermin: text(200),
  budget: text(200),
  serviceNote: text(2000),
  consent: z.literal(true),
});

/** Arten der Dateien, die dieser Konfigurator schickt; andere lehnt der Server ab. */
const ERLAUBTE_ARTEN = new Set<UploadRef['category']>(['dokument', 'grundriss', 'objektfoto']);

export type ProjektVorgang =
  | { ok: true; payload: Record<string, unknown>; summary: SummarySection[] }
  | { ok: false };

/**
 * Prüft das payload einer Projektanfrage und baut es neu: Angaben nach Schema, jede Schrittprüfung des
 * Konfigurators, Zylindertypen nur aus dem Katalog, Matrix nur mit vorhandenen Türen und Gruppen. Kontakt aus
 * der geprüften Eingabe, Empfehlung und Zusammenfassung vom Server; die Zusammenfassung des Browsers fällt weg.
 */
export function schliessanlageVorgang(
  payload: Record<string, unknown>,
  {
    contact,
    doorTypes,
    uploads,
  }: { contact: ContactDetails; doorTypes: Pick<DoorTypeOption, 'id' | 'label'>[]; uploads: Array<Pick<UploadRef, 'fileName' | 'category'>> },
): ProjektVorgang {
  const form = projektSchema.safeParse(payload);
  if (!form.success) return { ok: false };
  if (uploads.some((u) => !ERLAUBTE_ARTEN.has(u.category))) return { ok: false };
  const bekannt = new Set(doorTypes.map((t) => t.id));
  if (form.data.doors.some((door) => door.type !== '' && !bekannt.has(door.type))) return { ok: false };
  // Kennungen müssen eindeutig sein, sonst ist die Matrix nicht eindeutig.
  if (new Set(form.data.doors.map((x) => x.uid)).size !== form.data.doors.length) return { ok: false };
  if (new Set(form.data.groups.map((x) => x.uid)).size !== form.data.groups.length) return { ok: false };

  const d = buildPayloadBase({ ...form.data, contact });
  if (!PRUEFSCHRITTE.every((schritt) => !isStepRelevant(d, schritt) || validateStep(d, schritt))) return { ok: false };

  const rec = recommend(d);
  const verwendet = new Set(d.doors.map((door) => door.type));
  const summary = buildSummary(
    d,
    doorTypes,
    uploads.filter((u) => u.category === 'dokument').map((u) => ({ name: u.fileName })),
    uploads.filter((u) => u.category !== 'dokument').map((u) => ({ name: u.fileName, category: u.category })),
    rec,
  );
  return {
    ok: true,
    payload: {
      quelle: SCHLIESSANLAGE_QUELLE,
      ...d,
      // Bezeichnungen der gewählten Bauformen aus dem Katalog zum Zeitpunkt der Anfrage (wie der Planer-Schnappschuss).
      bauformen: Object.fromEntries(doorTypes.filter((t) => verwendet.has(t.id)).map((t) => [t.id, t.label])),
      gewuenschtesSystem: DESIRED_SYSTEM_LABELS[d.desiredSystem] ?? null,
      empfehlung: rec.system,
      empfehlungBegruendung: rec.reasons,
    },
    summary,
  };
}

/* ==========================================================================
   Zeilen für Kundenmail und Betriebsmail
   ========================================================================== */

/** Maß, das die Mail wiederholen darf: nur Ziffern (mit einer Nachkommastelle), sonst „angegeben“. */
const MASS = /^\d{1,3}(?:[.,]\d)?$/;

function massText(a: string, b: string): string {
  if (!isFilled(a) && !isFilled(b)) return 'Maß offen';
  const teil = (wert: string) => (MASS.test(wert.trim()) ? wert.trim() : isFilled(wert) ? 'angegeben' : '?');
  return `${teil(a)} / ${teil(b)} mm`;
}

/** Freie Angaben, die die Mail nur als „übermittelt“ nennt (Schutz vor Missbrauch der Mail, kunde-eingang.ts). */
function freieAngaben(d: ProjectData): string[] {
  return [
    isFilled(d.organisation) ? 'Organisation' : '',
    isFilled(d.objektartAnders) ? 'Beschreibung des Objekts' : '',
    isFilled(d.standort) ? 'Standort' : '',
    isFilled(d.objectNote) ? 'Hinweise zum Objekt' : '',
    isFilled(d.rolesNote) ? 'Rollen und Abteilungen' : '',
    isFilled(d.existingManufacturer) ? 'Hersteller der bestehenden Anlage' : '',
    isFilled(d.existingSystem) ? 'System oder Anlagennummer' : '',
    isFilled(d.expansionNote) ? 'Hinweise zur Erweiterung' : '',
    d.doors.some((door) => isFilled(door.label)) ? 'Bezeichnungen der Türen' : '',
    d.doors.some((door) => isFilled(door.note)) ? 'Bemerkungen zu Türen' : '',
    d.differentRights !== 'nein' && d.groups.some((g) => isFilled(g.name)) ? 'Namen der Gruppen' : '',
    d.differentRights !== 'nein' && d.groups.some((g) => isFilled(g.doors)) ? 'Weitere Türen der Gruppen' : '',
    d.differentRights !== 'nein' && isFilled(d.hierarchyNote) ? 'Rangfolge der Gruppen' : '',
    d.keys.some((k) => isFilled(k.holder)) ? 'Empfänger der Schlüssel' : '',
    isFilled(d.keyNote) ? 'Hinweise zu den Schlüsseln' : '',
    isFilled(d.einbautermin) ? 'Geplanter Einbautermin' : '',
    isFilled(d.budget) ? 'Budgetrahmen' : '',
    isFilled(d.serviceNote) ? 'Hinweise zum Service' : '',
  ].filter(Boolean);
}

/** Zeile der Mails, die die ausgefüllten Freitextfelder nennt (ohne ihren Inhalt). */
export const FREIE_ANGABEN_HINWEIS = 'Außerdem übermittelt';

const gespeichertSchema = projektSchema.extend({
  quelle: z.literal(SCHLIESSANLAGE_QUELLE),
  bauformen: z.record(z.string(), z.string()).default({}),
});

/**
 * Alle Auswahlwerte, Zahlen und Anhänge der Anfrage als Zeilen für die Mails: Bezeichnungen aus festen Listen
 * und dem Katalog, Zahlen, die Matrix als Positionsnummern, Unterlagen nach Art und Anzahl. Freitext und
 * Dateinamen nennt die Mail nur als „übermittelt“ (sie stehen im Vorgang, im Vorgangsblatt und auf der
 * Vorgangsseite). `null`, wenn das payload nicht aus diesem Konfigurator stammt.
 */
export function schliessanlageMailZeilen(
  payload: Record<string, unknown> | undefined,
  uploads: Array<Pick<UploadRef, 'category'>>,
): Array<[string, string]> | null {
  const gelesen = gespeichertSchema.safeParse(payload);
  if (!gelesen.success) return null;
  const d = { ...gelesen.data, contact: INITIAL.contact } as ProjectData;
  const bauformen = gelesen.data.bauformen;
  const zeilen: Array<[string, string]> = [
    ['Art des Auftraggebers', CUSTOMER_LABELS[d.customerType] ?? 'Keine Angabe'],
    ['Objektart', OBJEKTART_LABELS[d.objektart] ?? 'Keine Angabe'],
    ['Gebäude', formatNumber(d.buildings)],
    ['Liegenschaften', formatNumber(d.properties)],
    ['Bereiche', formatNumber(d.areas)],
    ['Türen (geschätzt)', formatNumber(d.doorCount)],
    ['Zylinder und Schließstellen (geschätzt)', formatNumber(d.lockPoints)],
  ];
  if (d.customerType === 'mehrere-liegenschaften') zeilen.push(['Übergreifende Schlüssel', CROSS_KEY_LABELS[d.crossPropertyKeys] ?? 'Keine Angabe']);
  zeilen.push(
    ['Nutzer insgesamt', formatNumber(d.userCount)],
    ['Schlüsselinhaber', formatNumber(d.keyHolders)],
    ['Unterschiedliche Rechte', DIFFERENT_RIGHTS_LABELS[d.differentRights] ?? 'Keine Angabe'],
    ['Bestehende Anlage', EXISTING_LABELS[d.hasExisting] ?? 'Keine Angabe'],
  );
  if (d.hasExisting === 'ja') zeilen.push(['Sicherungskarte', CARD_LABELS[d.securityCard] ?? 'Keine Angabe']);
  const ergaenzungen = [d.expandDoors && 'weitere Türen', d.expandUsers && 'weitere Nutzer', d.expandProperties && 'weitere Immobilien'].filter(Boolean);
  zeilen.push(
    ['Gewünschtes System', DESIRED_SYSTEM_LABELS[d.desiredSystem] ?? 'Keine Angabe'],
    ['Geplante Ergänzungen', ergaenzungen.length ? ergaenzungen.join(', ') : 'Keine'],
    ['Zeitliche Einschätzung', HORIZON_LABELS[d.expansionHorizon] ?? 'Keine Angabe'],
    ...d.doors.map((door, index): [string, string] => [
      `Tür, Position ${index + 1}`,
      [bauformen[door.type] ?? 'Zylindertyp offen', massText(door.measureA, door.measureB), `${formatNumber(door.qty)} Stück`].join(' · '),
    ]),
  );
  if (d.differentRights !== 'nein') {
    zeilen.push(
      ['Übergeordneter Schlüssel', MASTER_LABELS[d.masterKeyWanted] ?? 'Keine Angabe'],
      ...d.groups.map((group, index): [string, string] => {
        const positionen = gruppenTueren(d, group.uid).map((door) => d.doors.indexOf(door) + 1);
        return [
          `Gruppe ${index + 1}`,
          `öffnet ${positionen.length ? `Position ${positionen.join(', ')}` : 'keine Tür aus der Liste'} · ${formatNumber(group.people)} Personen`,
        ];
      }),
    );
  }
  zeilen.push(
    ...d.keys.map((entry, index): [string, string] => [`Schlüssel ${index + 1}`, `${formatNumber(entry.count)} Stück`]),
    ['Schlüssel gesamt (geplant)', formatNumber(d.keys.reduce((sum, entry) => sum + entry.count, 0))],
    ['Montage', INSTALLATION_LABELS[d.installation] ?? 'Keine Angabe'],
    ['Beratung', CONSULTATION_LABELS[d.consultation] ?? 'Keine Angabe'],
    ['Gewünschter Zeitraum', TIMEFRAME_LABELS[d.timeframe] ?? 'Keine Angabe'],
    ['Unterlagen', unterlagenText(uploads)],
  );
  const frei = freieAngaben(d);
  if (frei.length) zeilen.push([FREIE_ANGABEN_HINWEIS, frei.join(', ')]);
  return zeilen;
}

/** Anhänge nach Art und Anzahl, ohne Dateinamen. */
function unterlagenText(uploads: Array<Pick<UploadRef, 'category'>>): string {
  const teile = (['grundriss', 'objektfoto', 'dokument'] as const).flatMap((art) => {
    const n = uploads.filter((u) => u.category === art).length;
    return n ? [`${UNTERLAGEN_ARTEN[art]} (${n})`] : [];
  });
  return teile.length ? teile.join(', ') : 'Keine Dateien';
}
