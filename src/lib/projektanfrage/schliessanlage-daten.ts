/*
 * Projektanfrage Schließanlage: Datenmodell, Listen und Beschriftungen (B28-OBJEKT-01, M4-A REQ-42 bis REQ-45).
 * Ohne zod und ohne Serverteile, damit der Konfigurator im Browser nur lädt, was er braucht. Nur relative Importe.
 */

import type { AbusModellId } from '../abus/systeme';
import { BERATUNGSWEGE, type Beratungsweg } from '../beratung/wege';
import { enthaeltPlatzhalter, istPlatzhalter } from '../platzhalter';
import type { ContactDetails, InfoHint, SchluesselprofilEinstellung, UploadRef } from '../types';

/* ==========================================================================
   Lieferung: eine Quelle für Konfigurator, Zusammenfassung, Mail und Seiten
   ========================================================================== */

/** Lieferzeit nach Vorgabe des Inhabers (Meeting 21.12.2026, REQ-43n); immer als Regelfall, verbindlich im Angebot. */
export const LIEFERZEIT_KURZ = 'Lieferzeit i. d. R. 2–4 Wochen';
export const LIEFERZEIT_LANG =
  'Die Lieferzeit liegt in der Regel bei 2 bis 4 Wochen. Sie hängt von System, Größe der Anlage, Saison und '
  + 'Auslastung ab. Verbindlich nennen wir sie Ihnen mit dem Angebot.';

/** Profil, in dem der Betrieb liefert (REQ-42). Ein Eigenprofil gibt es nur mit dem Text, den der Inhaber dazu pflegt. */
export type Lieferprofil = { profil: 'werksprofil' } | { profil: 'eigenprofil'; text: string };

/** Vorgabe, auch für ältere Vorgänge ohne gespeichertes Profil. */
export const WERKSPROFIL: Lieferprofil = { profil: 'werksprofil' };

/**
 * Gültiges Profil aus den Einstellungen (Admin: Einstellungen › Schließanlagen), gelesen nur auf dem Server. Ohne
 * gepflegten Text oder mit Redaktions-Platzhalter bleibt es beim Werksprofil: Die Seite verspricht nie etwas Leeres.
 */
export function lieferprofilAus(einstellung: SchluesselprofilEinstellung | undefined): Lieferprofil {
  const text = einstellung?.eigenprofilText.replace(/\s+/g, ' ').trim() ?? '';
  if (einstellung?.profil !== 'eigenprofil' || istPlatzhalter(text) || enthaeltPlatzhalter(text)) return WERKSPROFIL;
  return { profil: 'eigenprofil', text: /[.!?]$/.test(text) ? text : `${text}.` };
}

/** Hinweis zur Lieferung im gültigen Profil, dazu der Wert der Zeile „Schlüsselprofil“ (REQ-42). */
export function profilHinweis(lieferprofil: Lieferprofil): { titel: string; text: string; zeile: string } {
  const ersatz = 'Bei Schlüsselverlust ist ein Ersatz der Schließung auf Anfrage möglich.';
  if (lieferprofil.profil === 'eigenprofil') {
    return {
      titel: 'Lieferung im Eigenprofil',
      text: `${lieferprofil.text} ${ersatz}`,
      zeile: `Eigenprofil. ${lieferprofil.text}`,
    };
  }
  return {
    titel: 'Lieferung im Werksprofil',
    text: `Ihre Anlage liefern wir zurzeit im Werksprofil des Herstellers. Ein Eigenprofil bieten wir derzeit nicht an. ${ersatz}`,
    zeile: 'Werksprofil des Herstellers',
  };
}

/** Karte zur neuen Anlage (REQ-44): immer ohne Aufpreis. */
export const SICHERUNGSKARTE_HINWEIS =
  'Die Sicherungskarte ist bei Ihrer Schließanlage inklusive. Beschriftete Schlüsselanhänger können Sie im Angebot dazunehmen.';

export const KEIN_PAUSCHALPREIS = 'Kein Pauschalpreis: Das Angebot folgt nach Prüfung Ihrer Angaben.';

/* ==========================================================================
   Datenmodell
   ========================================================================== */

/** Kennung im payload, an der der Server eine Anfrage aus dem Projektkonfigurator erkennt. */
export const SCHLIESSANLAGE_QUELLE = 'schliessanlagen-projekt';

/** Bauform mit ihren wählbaren Maßen, ohne Preisangaben. Eine leere Liste heißt: Dieses Maß gibt es hier nicht. */
export interface DoorTypeOption {
  id: string;
  label: string;
  info: InfoHint;
  /** Maße außen und innen in Millimetern (REQ-43e). */
  masseA: number[];
  masseB: number[];
}

/** Bauform mit Not- und Gefahrenfunktion (REQ-43f); ihre Maße gelten auch, solange die Bauform offen ist. */
export const DOPPELZYLINDER = 'doppelzylinder';

/**
 * Bauform nur für Schließanlagen (REQ-43e). Sie steht bewusst nicht im Zylinderkatalog: Der speist den
 * Kaufkonfigurator, dort erschiene sie mit Preis.
 */
export const VORHANGSCHLOSS: DoorTypeOption = {
  id: 'vorhangschloss',
  label: 'Vorhangschloss',
  info: {
    title: 'Vorhangschloss',
    body: 'Ein Schloss mit Bügel, zum Beispiel am Gartentor oder am Kellerabteil. Größe und Bügel klären wir im Angebot.',
  },
  masseA: [],
  masseB: [],
};

export interface DoorEntry {
  uid: string;
  label: string;
  type: string;
  /**
   * Maße in Millimetern als Text, erst außen (A), dann innen (B); leer heißt „noch nicht gemessen“. Aus der Liste der
   * Bauform, bei ABUS auch jedes andere Maß auf Anfrage (`schliessanlage-abus.ts`), dann so, wie der Kunde es misst.
   */
  measureA: string;
  measureB: string;
  /** Not- und Gefahrenfunktion, nur beim Doppelzylinder (REQ-43f). */
  gefahrenfunktion: boolean;
  /** Anzahl gleicher Türen; 0 heißt vorgemerkt. */
  qty: number;
  note: string;
  /** Angaben, die nur ein Vorhängeschloss oder eine Sonderform von ABUS braucht (A-202), nach Kennung des Felds. */
  details?: Record<string, string>;
}

/** Ein Schlüssel der Anlage: Alle Exemplare öffnen dieselben Türen. */
export interface GroupEntry {
  uid: string;
  name: string;
  /** Anzahl der Schlüssel; 0 heißt vorgemerkt. */
  schluessel: number;
}

/** Feste Kennung des übergeordneten Schlüssels (REQ-43h): vorbelegt, bekommt neue Türen automatisch dazu. */
export const HAUPTSCHLUESSEL = 'hauptschluessel';

/** Höchstwerte des Schemas; größere Objekte schicken eine Türliste. */
export const TUEREN_HOECHSTENS = 100;
export const SCHLUESSEL_HOECHSTENS = 50;
/** Je Wohnung ein Schlüssel, dazu der Hauptschlüssel: So bleiben Türen und Schlüssel unter den Höchstwerten. */
export const WOHNUNGEN_HOECHSTENS = 48;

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
  /** Gewünschte Marke der neuen Anlage (REQ-42), ohne Preis. */
  desiredSystem: '' | 'bks' | 'abus' | 'offen';
  /** Nur bei ABUS: eines der sieben Modelle (A-202). */
  abusModell: '' | AbusModellId;
  /** Nur bei ABUS Vitess: kompakte oder modulare Zylinder; Bravus planen wir immer modular. */
  bauart: '' | 'kompakt' | 'modular';

  /* 2 Objekt */
  /** Art des Objekts (B28-OBJEKT-01). */
  objektart: '' | Objektart;
  /** Nur bei „Anderes Objekt“. */
  objektartAnders: string;
  /** Standort des Objekts, etwa Postleitzahl und Ort (B28-OBJEKT-01). */
  standort: string;
  /** Nur beim Mehrfamilienhaus: Anzahl der Wohnungen, füllt auf Wunsch die Türliste (REQ-43a). */
  wohnungen: number;
  buildings: number;
  properties: number;
  areas: number;
  /** Anzahl der Türen, geschätzt (B28-OBJEKT-01). */
  doorCount: number;
  /** Zylinder und weitere Schließstellen, geschätzt. */
  lockPoints: number;
  /** Personen, die einen Schlüssel bekommen, geschätzt. */
  userCount: number;
  objectNote: string;
  /** Nur bei der Zielgruppe „Mehrere Liegenschaften“: Schlüssel über mehrere Liegenschaften hinweg. */
  crossPropertyKeys: '' | 'ja' | 'nein' | 'unklar';

  /* 3 Bestehende Anlage */
  hasExisting: '' | 'ja' | 'nein' | 'unbekannt';
  existingManufacturer: string;
  existingSystem: string;
  securityCard: '' | 'ja' | 'nein' | 'unbekannt';

  /* 4 Erweiterung */
  expandDoors: boolean;
  expandUsers: boolean;
  expansionHorizon: '' | 'keine' | 'absehbar' | 'wahrscheinlich' | 'offen';
  expansionNote: string;

  /* 5 Türen */
  doors: DoorEntry[];
  /** Nur bei ABUS: Teile, die der Kunde zusätzlich anfragt, und seine Angaben dazu (A-202). */
  teile: string[];
  teileHinweis: string;

  /* 6 Schlüssel */
  groups: GroupEntry[];
  /** Schließmatrix (B28-OBJEKT-01): je Schlüssel die Kennungen der Türen aus der Türliste, die er öffnet. */
  access: Record<string, string[]>;

  /* 8 Service */
  installation: '' | 'ja' | 'nein' | 'unklar';
  consultation: '' | Beratungsweg;
  timeframe: '' | 'sofort' | 'naechste-monate';
  serviceNote: string;

  /* Abschluss */
  contact: ContactDetails;
  consent: boolean;
}

/** Leere Zeile der Türliste. */
export function neueTuer(uid: string, label = ''): DoorEntry {
  return { uid, label, type: '', measureA: '', measureB: '', gefahrenfunktion: false, qty: 1, note: '' };
}

export const INITIAL: ProjectData = {
  customerType: '',
  organisation: '',
  desiredSystem: '',
  abusModell: '',
  bauart: '',

  objektart: '',
  objektartAnders: '',
  standort: '',
  wohnungen: 0,
  buildings: 1,
  properties: 1,
  areas: 1,
  doorCount: 1,
  lockPoints: 1,
  userCount: 1,
  objectNote: '',
  crossPropertyKeys: '',

  hasExisting: '',
  existingManufacturer: '',
  existingSystem: '',
  securityCard: '',

  expandDoors: false,
  expandUsers: false,
  expansionHorizon: '',
  expansionNote: '',

  doors: [neueTuer('tuer-1')],
  teile: [],
  teileHinweis: '',

  groups: [{ uid: HAUPTSCHLUESSEL, name: 'Hauptschlüssel', schluessel: 1 }],
  access: { [HAUPTSCHLUESSEL]: ['tuer-1'] },

  installation: '',
  consultation: '',
  timeframe: '',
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

/** Marken in der Reihenfolge der Auswahl (REQ-42). */
export const DESIRED_SYSTEM_LABELS = {
  bks: 'BKS',
  abus: 'ABUS',
  offen: 'Noch offen, bitte beraten Sie mich',
} as const;

export const HORIZON_LABELS: Record<string, string> = {
  keine: 'Keine Erweiterung vorgesehen',
  absehbar: 'Erweiterung ist bereits absehbar',
  wahrscheinlich: 'Erweiterung ist wahrscheinlich',
  offen: 'Noch offen',
};

export const INSTALLATION_LABELS: Record<string, string> = {
  ja: 'Montage durch uns gewünscht',
  nein: 'Montage übernehmen wir selbst',
  unklar: 'Noch offen',
};

/** Beratungswege im Wortlaut der Seite /beratung (REQ-45). */
export const CONSULTATION_LABELS: Record<string, string> = Object.fromEntries(BERATUNGSWEGE.map((w) => [w.wert, w.titel]));

export const TIMEFRAME_LABELS = {
  sofort: 'Sobald wie möglich, zeitnah',
  'naechste-monate': 'In den nächsten Monaten',
} as const;

export const SYSTEM_NAMES = {
  hs: 'Hauptschlüsselanlage (HS)',
  ghs: 'Generalhauptschlüsselanlage (GHS)',
} as const;

/** Arten der Unterlagen dieses Konfigurators und ihre Bezeichnung (Upload, Zusammenfassung, Mails). */
export const UNTERLAGEN_ARTEN: Partial<Record<UploadRef['category'], string>> = {
  dokument: 'Schließplan oder Sicherungskarte',
  grundriss: 'Skizze, Grundriss oder Türliste',
  objektfoto: 'Fotos zu Schlössern und Sonderformen',
};
