import type { Rubrik, RubrikNachweis, UploadRef, UploadSteckplatz } from '@/lib/types';

// Relativ und ohne 'server-only': Die Regel nutzen auch das Backend (Vorgänge) und der Browser.
import { AUTOSCHLUESSEL_ANFRAGE_QUELLE } from '../autoschluessel-anfrage';
import { EINSENDE_QUELLE } from '../einsenden/vorgang';
import {
  ANFRAGE_KLASSEN_DATEN,
  FAHRZEUG_ANFRAGE_QUELLE,
  istAnfrageKlasse,
  verlangtZulassung,
  type AnfrageKlasse,
  type RollerNachweis,
} from '../fahrzeuge/anfrage-klassen';
import {
  BESCHREIBUNG_MAX,
  BESCHREIBUNG_MIN,
  FOTO_ANFRAGE_QUELLE,
  SCHLUESSEL_STECKPLAETZE,
  beschreibungGueltig,
  steckplatzPasst,
} from '../wege/nachweis';

/* ==========================================================================
   Pflichtunterlagen beim Autoschlüssel-Termin (Leitfaden Kap. 05, Schritt 9)
   Der Assistent prüft im Browser (unterlagen-pruefung.ts); der Server prüft
   hier noch einmal, damit kein Termin ohne Fahrzeugschein entsteht.
   - Zulassungsbescheinigung Teil I: immer Pflicht, auch bei Totalverlust.
   - Schlüsselfotos: hier nicht geprüft — bei Totalverlust gibt es nichts zu
     fotografieren, sie bleiben dann freiwillig.
   Mit eingerichteter Dateiablage zählt nur eine hochgeladene Datei (Kennung
   und Einmal-Schlüssel); ohne Ablage (Entwicklung, Notbetrieb) genügt die
   Angabe, welche Datei der Kunde ausgewählt hat.
   ========================================================================== */

export const FAHRZEUGSCHEIN_FEHLT =
  'Bitte laden Sie im Schritt „Zulassungsbescheinigung Teil I“ ein Foto oder eine Datei Ihres Fahrzeugscheins hoch.';

export const FAHRZEUGSCHEIN_NICHT_HOCHGELADEN =
  'Ihr Fahrzeugschein ist noch nicht vollständig hochgeladen. Bitte laden Sie die Datei im Schritt '
  + '„Zulassungsbescheinigung Teil I“ erneut hoch.';

type UploadAngabe = Pick<UploadRef, 'category' | 'storageKey' | 'uploadToken'>;

/** Fehlermeldung, wenn der Fahrzeugschein fehlt — sonst `null`. */
export function fahrzeugscheinPruefen(uploads: readonly UploadAngabe[], ablageEingerichtet: boolean): string | null {
  const scheine = uploads.filter((upload) => upload.category === 'fahrzeugschein');
  if (scheine.length === 0) return FAHRZEUGSCHEIN_FEHLT;
  if (!ablageEingerichtet) return null;
  return scheine.some((upload) => upload.storageKey && upload.uploadToken) ? null : FAHRZEUGSCHEIN_NICHT_HOCHGELADEN;
}

/* ==========================================================================
   Nachweise und Pflichtunterlagen je Rubrik (R13, E3-OPUS-09)
   Jede Rubrik nennt im Rubriken-Modell ihren Berechtigungsnachweis und ihre
   Pflicht-Uploads. Neue Wege (Motorrad, Gehäuse, Transponder-Kopie) prüfen
   hier serverseitig; der Autoschlüssel-Weg nutzt weiter fahrzeugscheinPruefen
   mit unverändertem Verhalten. Kein Weg schwächt einen Nachweis.
   ========================================================================== */

export const ERSATZNACHWEIS_FEHLT =
  'Bitte laden Sie Ihren Nachweis hoch, zum Beispiel Betriebserlaubnis, Versicherungsbescheinigung oder Kaufbeleg.';

export const SICHERUNGSKARTE_FEHLT =
  'Bitte laden Sie ein Foto Ihrer Sicherungskarte hoch. Ohne Karte fertigen wir Schlüssel mit geschütztem Profil nicht an.';

const NAME: Record<UploadRef['category'], string> = {
  schluesselfoto: 'ein Foto Ihres Schlüssels',
  fahrzeugschein: 'Ihren Fahrzeugschein',
  grundriss: 'einen Grundriss',
  dokument: 'das Dokument',
  objektfoto: 'ein Foto des Objekts',
  sicherungskarte: 'ein Foto Ihrer Sicherungskarte',
  vollmacht: 'die Vollmacht',
};

function hochgeladen(uploads: readonly UploadAngabe[], kategorie: UploadRef['category'], ablageEingerichtet: boolean): boolean {
  const passend = uploads.filter((upload) => upload.category === kategorie);
  if (!passend.length) return false;
  return !ablageEingerichtet || passend.some((upload) => upload.storageKey && upload.uploadToken);
}

/**
 * Berechtigungsnachweis nach R13 — Fehlermeldung oder `null`. Bei Schlüsseln nach Code gilt die
 * Sicherungskarte nur für geschützte Profile: Der Weg ruft die Prüfung je Codelinie mit
 * Kennzeichen „geschützt“ auf (E6), nie für alle Codes, damit der Bestand gleich bleibt.
 */
export function nachweisPruefen(nachweis: RubrikNachweis, uploads: readonly UploadAngabe[], ablageEingerichtet: boolean): string | null {
  if (nachweis === 'fahrzeugschein') return fahrzeugscheinPruefen(uploads, ablageEingerichtet);
  if (nachweis === 'sicherungskarte') return hochgeladen(uploads, 'sicherungskarte', ablageEingerichtet) ? null : SICHERUNGSKARTE_FEHLT;
  // Ersatznachweis der Kleinstfahrzeuge: nie stillschweigend wie „kein Nachweis“ behandeln (R13).
  if (nachweis === 'ersatznachweis') return hochgeladen(uploads, 'dokument', ablageEingerichtet) ? null : ERSATZNACHWEIS_FEHLT;
  return null;
}

export const KARTENSEITEN_FEHLEN =
  'Bitte laden Sie Vorder- und Rückseite Ihrer Sicherungskarte hoch. Ohne Karte fertigen wir Schlüssel mit geschütztem Profil nicht an.';

/**
 * Schlüssel nach Code mit Sicherungskarte (REQ-18, R13): Beide Seiten sind Pflicht, also zwei verschiedene Dateien der
 * Karte. Welche Seite eine Datei zeigt, sieht erst die Werkstatt; das Formular führt je Seite einen eigenen Platz.
 */
export function kartenseitenPruefen(uploads: readonly UploadAngabe[], ablageEingerichtet: boolean): string | null {
  const karten = uploads.filter((upload) => upload.category === 'sicherungskarte');
  const seiten = ablageEingerichtet
    ? new Set(karten.filter((upload) => upload.uploadToken).flatMap((upload) => upload.storageKey ?? [])).size
    : karten.length;
  return seiten >= 2 ? null : KARTENSEITEN_FEHLEN;
}

/** Pflicht-Uploads einer Rubrik — erste fehlende Unterlage als Meldung, sonst `null`. */
export function pflichtUploadsPruefen(pflicht: readonly UploadRef['category'][], uploads: readonly UploadAngabe[], ablageEingerichtet: boolean): string | null {
  const fehlt = pflicht.find((kategorie) => !hochgeladen(uploads, kategorie, ablageEingerichtet));
  return fehlt ? `Bitte laden Sie ${NAME[fehlt]} hoch.` : null;
}

/** Alles, was eine Rubrik verlangt: erst der Nachweis, dann die Pflicht-Uploads. */
export function rubrikUnterlagenPruefen(
  rubrik: Pick<Rubrik, 'nachweis' | 'pflichtUploads'>,
  uploads: readonly UploadAngabe[],
  ablageEingerichtet: boolean,
): string | null {
  return (
    nachweisPruefen(rubrik.nachweis, uploads, ablageEingerichtet)
    ?? pflichtUploadsPruefen(rubrik.pflichtUploads as UploadRef['category'][], uploads, ablageEingerichtet)
  );
}

/* ==========================================================================
   Eine Pflichtregel für jeden Weg, an dessen Ende ein Fahrzeugschlüssel entsteht (FA-KERN-02, A-048)
   - Fahrzeug mit Zulassung (Auto, Motorrad, zugelassener Roller, „Fahrzeug nicht gefunden“):
     Steckplatz `fahrzeugschein` ist Pflicht.
   - Kleinstfahrzeuge ohne Zulassungsbescheinigung (E-Scooter, Seniorenmobil, Roller mit
     Versicherungskennzeichen, Fahrrad): statt des Fahrzeugscheins ein `ersatznachweis` der
     anerkannten Art; dazu Typenschild oder Fahrzeug-Identifizierungsnummer, beim Fahrrad Hersteller und
     Schlüsselnummer des Schlosses. Nie für Auto oder Motorrad (R13).
   - Schlüssel vorhanden (auch defekt): alle drei Schlüsselfotos. Nur wer ausdrücklich bestätigt,
     keinen Schlüssel mehr zu haben, braucht keine Fotos.
   - Kurze Beschreibung des Anliegens: Pflicht, mindestens BESCHREIBUNG_MIN Zeichen. In der kostenlosen
     Autoschlüssel-Anfrage und dem Termin daraus freiwillig (REQ-09), höchstens BESCHREIBUNG_MAX Zeichen.
   - Die kostenlose Autoschlüssel-Anfrage geht auch ohne Fahrzeugschein ein, wenn der Kunde ihn nachreicht
     (REQ-08). Der Vorgang trägt dann `NACHWEIS_FEHLT`; Termin, Fertigung und Kauf verlangen ihn weiter (R13).
   Mit eingerichteter Dateiablage zählt nur eine hochgeladene Datei (Kennung und Einmal-Schlüssel);
   Steckplatz und Kategorie setzt der Server dann aus der gespeicherten Kundendatei.
   ========================================================================== */

// Die Grenzen der Beschreibung liegen in wege/nachweis.ts (ohne Server-Bezug), damit die Formulare im
// Browser sie laden, ohne dieses Modul unter lib/server zu bündeln. Hier nur weitergereicht.
export { BESCHREIBUNG_MAX, BESCHREIBUNG_MIN, beschreibungGueltig };

export type SteckplatzAngabe = Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey' | 'uploadToken'>;

export type FehlendeUnterlage =
  | 'fahrzeugschein'
  | 'ersatznachweis'
  | 'ersatznachweis-art'
  | 'typenschild'
  | 'schloss-angaben'
  | 'schluessel-vorderseite'
  | 'schluessel-rueckseite'
  | 'schluessel-spitze'
  | 'beschreibung';

export const FEHLT_TEXT: Record<FehlendeUnterlage, string> = {
  fahrzeugschein: 'den Fahrzeugschein (Zulassungsbescheinigung Teil I)',
  ersatznachweis: 'ein Foto oder PDF Ihres Nachweises',
  'ersatznachweis-art': 'die Angabe, welchen Nachweis Sie hochladen',
  typenschild: 'ein Foto des Typenschilds oder die Fahrzeug-Identifizierungsnummer',
  'schloss-angaben': 'Hersteller und Schlüsselnummer des Schlosses',
  'schluessel-vorderseite': 'das Foto der Vorderseite Ihres Schlüssels',
  'schluessel-rueckseite': 'das Foto der Rückseite Ihres Schlüssels',
  'schluessel-spitze': 'das Foto der Spitze beziehungsweise des Profils von vorne',
  beschreibung: `eine kurze Beschreibung Ihres Anliegens (mindestens ${BESCHREIBUNG_MIN} Zeichen)`,
};

/** Ruhiger Satz zur Meldung: Unterlagen schützen den Kunden. */
export const UNTERLAGEN_SCHUTZ = 'Die Unterlagen schützen Sie vor Missbrauch: Wir fertigen Schlüssel nur für Berechtigte.';

/** Eine Meldung, die sagt, was fehlt — oder `null`, wenn nichts fehlt. */
export function unterlagenMeldung(fehlt: readonly FehlendeUnterlage[]): string | null {
  if (fehlt.length === 0) return null;
  const teile = fehlt.map((art) => FEHLT_TEXT[art]);
  const liste = teile.length === 1 ? teile[0] : `${teile.slice(0, -1).join(', ')} und ${teile.at(-1)}`;
  return `Bitte ergänzen Sie noch ${liste}. ${UNTERLAGEN_SCHUTZ}`;
}

/** Ist der Steckplatz belegt? Ohne Steckplatz zählt nur ein Fahrzeugschein (eindeutig über die Kategorie). */
export function steckplatzBelegt(uploads: readonly SteckplatzAngabe[], steckplatz: UploadSteckplatz, ablageEingerichtet: boolean): boolean {
  return uploads.some((upload) => {
    const passt = upload.steckplatz
      ? upload.steckplatz === steckplatz && steckplatzPasst(upload.category, upload.steckplatz)
      : steckplatz === 'fahrzeugschein' && upload.category === 'fahrzeugschein';
    return passt && (!ablageEingerichtet || Boolean(upload.storageKey && upload.uploadToken));
  });
}

/** Fehlende Schlüsselfotos (Vorderseite, Rückseite, Spitze beziehungsweise Profil von vorne). */
export function fehlendeSchluesselfotos(uploads: readonly SteckplatzAngabe[], ablageEingerichtet: boolean): FehlendeUnterlage[] {
  return SCHLUESSEL_STECKPLAETZE.filter((platz) => !steckplatzBelegt(uploads, platz, ablageEingerichtet));
}

/** Angaben des Falls für die Pflichtregel. Unbekanntes aus dem Browser zählt als nicht angegeben. */
export interface FahrzeugFall {
  klasse: AnfrageKlasse;
  /** Nur Roller: zugelassen oder mit Versicherungskennzeichen. */
  roller?: RollerNachweis | null;
  /** Ausdrücklich bestätigt: „Ich habe keinen Schlüssel mehr“. Ein defekter Schlüssel zählt als vorhanden. */
  keinSchluesselMehr: boolean;
  beschreibung: unknown;
  /** Anliegen freiwillig (REQ-09): Leer und kurz sind gültig, die Obergrenze bleibt. */
  beschreibungFreiwillig?: boolean;
  /** Der Kunde reicht die Zulassungsbescheinigung nach (REQ-08); nur in der kostenlosen Autoschlüssel-Anfrage. */
  zulassungNachreichen?: boolean;
  /** Art des Ersatznachweises (ERSATZNACHWEIS_ARTEN). */
  ersatznachweis?: unknown;
  /** Fahrzeug-Identifizierungsnummer als Angabe statt des Typenschild-Fotos. */
  fin?: unknown;
  /** Bestätigt: Das Fahrzeug hat kein Typenschild. */
  keinTypenschild?: unknown;
  schlossHersteller?: unknown;
  schluesselnummer?: unknown;
}

/**
 * Fahrzeug-Identifizierungsnummer nach ISO 3779: 17 Zeichen, Buchstaben ohne I, O und Q. Kürzere
 * Rahmennummern älterer Fahrzeuge gelten nicht als Angabe; dann bleibt das Foto des Typenschilds.
 */
const FIN_MUSTER = /^[A-HJ-NPR-Z0-9]{17}$/i;

function text(wert: unknown, max: number): string | null {
  if (typeof wert !== 'string') return null;
  const t = wert.trim();
  return t.length >= 1 && t.length <= max ? t : null;
}

/** Was im Fall fehlt — erst der Nachweis, dann die Schlüsselfotos, dann die Beschreibung. */
export function fehlendeFahrzeugUnterlagen(fall: FahrzeugFall, uploads: readonly SteckplatzAngabe[], ablageEingerichtet: boolean): FehlendeUnterlage[] {
  const fehlt: FehlendeUnterlage[] = [];
  const klasse = ANFRAGE_KLASSEN_DATEN[fall.klasse];
  if (verlangtZulassung(fall.klasse, fall.roller)) {
    // Ein Ersatznachweis ersetzt den Fahrzeugschein hier nie (R13).
    if (!fall.zulassungNachreichen && !steckplatzBelegt(uploads, 'fahrzeugschein', ablageEingerichtet)) fehlt.push('fahrzeugschein');
  } else {
    if (!steckplatzBelegt(uploads, 'ersatznachweis', ablageEingerichtet)) fehlt.push('ersatznachweis');
    const art = klasse.ersatznachweise.find((erlaubt) => erlaubt === fall.ersatznachweis);
    if (!art) fehlt.push('ersatznachweis-art');
    if (klasse.typenschild) {
      const fin = typeof fall.fin === 'string' && FIN_MUSTER.test(fall.fin.trim());
      if (!fin && fall.keinTypenschild !== true && !steckplatzBelegt(uploads, 'typenschild', ablageEingerichtet)) fehlt.push('typenschild');
    }
    if (klasse.schloss && (!text(fall.schlossHersteller, 60) || !text(fall.schluesselnummer, 40))) fehlt.push('schloss-angaben');
  }
  if (!fall.keinSchluesselMehr) fehlt.push(...fehlendeSchluesselfotos(uploads, ablageEingerichtet));
  const anliegenPasst = fall.beschreibungFreiwillig ? anliegenLaenge(fall.beschreibung) <= BESCHREIBUNG_MAX : beschreibungGueltig(fall.beschreibung);
  if (!anliegenPasst) fehlt.push('beschreibung');
  return fehlt;
}

function anliegenLaenge(wert: unknown): number {
  return typeof wert === 'string' ? wert.trim().length : 0;
}

/** Pflichtregel für einen Fahrzeugschlüssel-Weg: Meldung, die sagt, was fehlt, oder `null`. */
export function fahrzeugUnterlagenPruefen(fall: FahrzeugFall, uploads: readonly SteckplatzAngabe[], ablageEingerichtet: boolean): string | null {
  return unterlagenMeldung(fehlendeFahrzeugUnterlagen(fall, uploads, ablageEingerichtet));
}

/** Schlüssel nach Vorlage (Anfrage mit Fotos): drei Schlüsselfotos und eine kurze Beschreibung. */
export function fehlendeVorlageUnterlagen(beschreibung: unknown, uploads: readonly SteckplatzAngabe[], ablageEingerichtet: boolean): FehlendeUnterlage[] {
  return [...fehlendeSchluesselfotos(uploads, ablageEingerichtet), ...(beschreibungGueltig(beschreibung) ? [] : (['beschreibung'] as const))];
}

/* ---------- Welcher Weg, welcher Fall ------------------------------------ */

/**
 * Wege mit Pflichtunterlagen. `fahrzeug-anfrage` ist die gemeinsame Anfrage aus FA-KERN-02B,
 * `autoschluessel-anfrage` die kostenlose Anfrage des Autoschlüssel-Assistenten (B28-AUTO-01): Sie
 * verlangt dieselben Unterlagen wie der Termin, außer der Kunde reicht den Fahrzeugschein ausdrücklich nach
 * (REQ-08). Die spätere Buchung prüft ohne diese Ausnahme und lockert nichts (R13).
 */
export type UnterlagenWeg = 'termin' | 'autoschluessel-anfrage' | 'motorrad' | 'gehaeuse' | 'vorlage' | 'fahrzeug-anfrage';

/**
 * Bekannte Quellen der Anfrage-Wege je Bereich. Eine Anfrage in einem dieser Bereiche mit einer anderen
 * Quelle lehnt der Server ab (nie dem Browser glauben). `undefined` ist die allgemeine Anfrage mit Thema
 * (Bereich gleich Thema) und, bei „Schlüssel nach Vorlage“, ältere Foto-Anfragen ohne Quelle.
 */
export const ANFRAGE_QUELLEN: Readonly<Partial<Record<string, readonly (string | undefined)[]>>> = {
  autoschluessel: ['motorrad', 'gehaeuse', FAHRZEUG_ANFRAGE_QUELLE, AUTOSCHLUESSEL_ANFRAGE_QUELLE, undefined],
  'schluessel-nach-vorlage': [FOTO_ANFRAGE_QUELLE, EINSENDE_QUELLE, undefined],
};

/** Nennt die Anfrage eine Quelle, die der Bereich nicht kennt? Dann lehnt der Server ab. */
export function anfrageQuelleUnbekannt(vorgang: { kind: string; area: string; payload: Record<string, unknown> }): boolean {
  if (vorgang.kind !== 'anfrage') return false;
  const bekannt = ANFRAGE_QUELLEN[vorgang.area];
  if (!bekannt) return false;
  const quelle = vorgang.payload?.quelle;
  return !(quelle === undefined || (typeof quelle === 'string' && bekannt.includes(quelle)));
}

/**
 * Allgemeine Anfrage (service-und-termin/anfrage) mit dem Thema „Schlüssel nach Vorlage“: keine Quelle, aber
 * ein Thema. Sie trägt keine Steckplätze und ist keine Foto-Anfrage; der Server legt sie im Bereich
 * „Service und Termin“ ab, damit sie im Backend nie zur Freigabe mit Zahlung führt (records.ts).
 */
export function allgemeineVorlageAnfrage(vorgang: { kind: string; area: string; payload: Record<string, unknown> }): boolean {
  return (
    vorgang.kind === 'anfrage'
    && vorgang.area === 'schluessel-nach-vorlage'
    && vorgang.payload?.quelle === undefined
    && 'thema' in (vorgang.payload ?? {})
  );
}

/**
 * Ordnet einen Vorgang seinem Weg zu; `null`, wenn der Weg keine Pflichtunterlagen dieser Regel hat.
 * Jeder Termin ist ein Autoschlüssel-Termin (andere Bereiche lehnt records.ts ab). Jede Anfrage im Bereich
 * „Schlüssel nach Vorlage“ außer der reinen Einsendung ist eine Foto-Anfrage, gleich welche Quelle oder
 * welches Thema der Browser nennt: Im Backend wird sie als Foto-Anfrage mit Freigabe geführt.
 */
export function unterlagenWeg(vorgang: { kind: string; area: string; payload: Record<string, unknown> }): UnterlagenWeg | null {
  const quelle = vorgang.payload?.quelle;
  if (vorgang.kind === 'termin') return 'termin';
  if (vorgang.kind !== 'anfrage') return null;
  if (quelle === FAHRZEUG_ANFRAGE_QUELLE) return 'fahrzeug-anfrage';
  if (vorgang.area === 'autoschluessel' && quelle === AUTOSCHLUESSEL_ANFRAGE_QUELLE) return 'autoschluessel-anfrage';
  if (vorgang.area === 'autoschluessel' && quelle === 'motorrad') return 'motorrad';
  if (vorgang.area === 'autoschluessel' && quelle === 'gehaeuse') return 'gehaeuse';
  if (vorgang.area === 'schluessel-nach-vorlage' && quelle !== EINSENDE_QUELLE) return 'vorlage';
  return null;
}

/**
 * Stammt der Termin aus der kostenlosen Autoschlüssel-Anfrage? Beim Buchen prüft der Server noch die Daten der
 * Anfrage (mit ihrer Quelle), am gespeicherten Termin steht der Verweis (`anfrageNummer`, termindaten()). Dort
 * kann der Kunde kein Anliegen nachtragen; ohne diese Ausnahme endete eine Anfrage ohne Text an der Buchung.
 */
function terminAusAnfrage(payload: Record<string, unknown>): boolean {
  return payload.quelle === AUTOSCHLUESSEL_ANFRAGE_QUELLE || typeof payload.anfrageNummer === 'string';
}

/**
 * Der Fall eines Fahrzeugweges aus den Angaben des Vorgangs. Beim Termin und bei der kostenlosen
 * Autoschlüssel-Anfrage gilt der Totalverlust nur mit „keine funktionierenden Schlüssel“ und der
 * ausdrücklichen Bestätigung. Das Gehäuse braucht immer den Schlüssel. `null` bei unbekannter Klasse (die
 * gemeinsame Anfrage muss eine nennen).
 */
export function fahrzeugFall(weg: Exclude<UnterlagenWeg, 'vorlage'>, payload: Record<string, unknown>, workingKeys?: number | null): FahrzeugFall | null {
  const bestaetigt = payload.keinSchluesselMehr === true;
  switch (weg) {
    case 'termin':
      return {
        klasse: 'auto',
        keinSchluesselMehr: bestaetigt && workingKeys === 0,
        beschreibung: payload.note,
        beschreibungFreiwillig: terminAusAnfrage(payload),
      };
    case 'autoschluessel-anfrage':
      return {
        klasse: 'auto',
        keinSchluesselMehr: bestaetigt && workingKeys === 0,
        beschreibung: payload.note,
        beschreibungFreiwillig: true,
        zulassungNachreichen: payload[UNTERLAGEN_NACHREICHEN] === true,
      };
    case 'motorrad':
      return { klasse: 'motorrad', keinSchluesselMehr: bestaetigt, beschreibung: payload.beschreibung };
    case 'gehaeuse':
      return { klasse: 'auto', keinSchluesselMehr: false, beschreibung: payload.beschreibung };
    case 'fahrzeug-anfrage': {
      if (!istAnfrageKlasse(payload.klasse)) return null;
      const roller = payload.roller === 'zulassung' || payload.roller === 'versicherungskennzeichen' ? payload.roller : null;
      return {
        klasse: payload.klasse,
        roller,
        keinSchluesselMehr: bestaetigt,
        beschreibung: payload.beschreibung,
        ersatznachweis: payload.ersatznachweis,
        fin: payload.fin,
        keinTypenschild: payload.keinTypenschild,
        schlossHersteller: payload.schlossHersteller,
        schluesselnummer: payload.schluesselnummer,
      };
    }
  }
}

/**
 * Was einem Vorgang nach der Regel fehlt. Für die Prüfung beim Absenden und den Hinweis im Backend.
 * `null`, wenn der Weg keine Pflichtunterlagen dieser Regel hat; `'ungueltig'` bei unbekannter Klasse.
 */
export function fehlendePflichtunterlagen(
  vorgang: { kind: string; area: string; payload: Record<string, unknown>; workingKeys?: number | null },
  uploads: readonly SteckplatzAngabe[],
  ablageEingerichtet: boolean,
): FehlendeUnterlage[] | 'ungueltig' | null {
  const weg = unterlagenWeg(vorgang);
  if (!weg) return null;
  if (weg === 'vorlage') return fehlendeVorlageUnterlagen(vorgang.payload.beschreibung, uploads, ablageEingerichtet);
  const fall = fahrzeugFall(weg, vorgang.payload, vorgang.workingKeys);
  return fall ? fehlendeFahrzeugUnterlagen(fall, uploads, ablageEingerichtet) : 'ungueltig';
}

/* ---------- Nachweis wird nachgereicht (REQ-08) --------------------------- */

/** Feld in den Daten der kostenlosen Autoschlüssel-Anfrage: „Ich reiche die Zulassungsbescheinigung nach“. */
export const UNTERLAGEN_NACHREICHEN = 'unterlagenNachreichen';

/** Vermerk für das Team im Backend und in der Teammail. */
export const NACHWEIS_FEHLT = 'Nachweis fehlt, vor der Fertigung anfordern';

/**
 * Reicht der Kunde die Zulassungsbescheinigung noch nach? Nur in der kostenlosen Autoschlüssel-Anfrage mit
 * ausdrücklicher Angabe, und nur, solange kein gespeicherter Fahrzeugschein (mit Kennung) am Vorgang hängt.
 */
export function nachweisNachzureichen(vorgang: {
  kind: string;
  area: string;
  payload: Record<string, unknown> | null | undefined;
  uploads: readonly Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey'>[] | null | undefined;
}): boolean {
  const payload = vorgang.payload ?? {};
  if (payload[UNTERLAGEN_NACHREICHEN] !== true || unterlagenWeg({ ...vorgang, payload }) !== 'autoschluessel-anfrage') return false;
  return !steckplatzBelegt((vorgang.uploads ?? []).filter((upload) => Boolean(upload.storageKey)), 'fahrzeugschein', false);
}

/** Kurzbezeichnung für den Hinweis im Backend und in der Mail an das Team. */
export const FEHLT_KURZ: Record<FehlendeUnterlage, string> = {
  fahrzeugschein: 'Fahrzeugschein',
  ersatznachweis: 'Ersatznachweis',
  'ersatznachweis-art': 'Art des Ersatznachweises',
  typenschild: 'Typenschild oder FIN',
  'schloss-angaben': 'Hersteller und Schlüsselnummer des Schlosses',
  'schluessel-vorderseite': 'Schlüssel Vorderseite',
  'schluessel-rueckseite': 'Schlüssel Rückseite',
  'schluessel-spitze': 'Schlüssel Spitze und Profil von vorne',
  beschreibung: 'Beschreibung des Anliegens',
};

/** Gespeicherte Unterlagen eines Vorgangs für die Pflichtregel: Im Backend zählen nur Dateien mit Kennung. */
function mitKennung(uploads: readonly Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey'>[] | null | undefined): SteckplatzAngabe[] {
  return (uploads ?? []).filter((upload) => Boolean(upload.storageKey)).map((upload) => ({ ...upload, uploadToken: 'gespeichert' }));
}

const funktionierendeSchluessel = (payload: Record<string, unknown>) => (typeof payload.workingKeys === 'number' ? payload.workingKeys : null);

/**
 * Warnung im Backend vor der Terminfreigabe einer kostenlosen Autoschlüssel-Anfrage (REQ-08): Die Buchung über den
 * persönlichen Link kennt kein Nachreichen und lehnt ab, solange am Vorgang Unterlagen fehlen (termin-buchung.ts, R13).
 * `null`, wenn nichts fehlt oder der Vorgang keine solche Anfrage ist.
 */
export function terminfreigabeWarnung(vorgang: {
  kind: string;
  area: string;
  payload: Record<string, unknown>;
  uploads: readonly Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey'>[];
}): string | null {
  const { area, payload } = vorgang;
  if (unterlagenWeg(vorgang) !== 'autoschluessel-anfrage') return null;
  const fehlt = fehlendePflichtunterlagen({ kind: 'termin', area, payload, workingKeys: funktionierendeSchluessel(payload) }, mitKennung(vorgang.uploads), true);
  if (!Array.isArray(fehlt) || fehlt.length === 0) return null;
  return (
    `Am Vorgang fehlt: ${fehlt.map((art) => FEHLT_KURZ[art]).join(', ')}. Solange das so ist, lehnt die Online-Buchung über den `
    + 'persönlichen Link ab. Ist der Nachweis per E-Mail gekommen, vereinbaren Sie den Termin bitte telefonisch und tragen Sie '
    + 'ihn als Telefontermin ein.'
  );
}

/**
 * Hinweis für das Team an einem gespeicherten Vorgang: welche Pflicht-Steckplätze fehlen und ob der Kunde
 * den Fahrzeugschein nachreicht. Ältere Vorgänge (vor den Steckplätzen) kennen keine Ansicht der
 * Schlüsselfotos; das steht dann dabei.
 * Gezählt werden nur gespeicherte Dateien (mit Kennung).
 */
export function unterlagenHinweis(vorgang: {
  kind: string;
  area: string;
  payload: Record<string, unknown> | null | undefined;
  uploads: readonly Pick<UploadRef, 'category' | 'steckplatz' | 'storageKey'>[] | null | undefined;
}): string | null {
  const payload = vorgang.payload ?? {};
  const uploads = mitKennung(vorgang.uploads);
  const fehlt = fehlendePflichtunterlagen({ kind: vorgang.kind, area: vorgang.area, payload, workingKeys: funktionierendeSchluessel(payload) }, uploads, true);
  if (fehlt === null) return null;
  if (fehlt === 'ungueltig') return 'Unbekannte Fahrzeugklasse: Unterlagen bitte von Hand prüfen.';
  const nachweis = nachweisNachzureichen(vorgang) ? `${NACHWEIS_FEHLT} (Fahrzeugschein).` : null;
  if (fehlt.length === 0) return nachweis;
  const ohneSteckplatz = uploads.some((upload) => upload.category === 'schluesselfoto' && !upload.steckplatz);
  return (
    (nachweis ? `${nachweis} ` : '')
    + `Pflicht-Steckplatz fehlt: ${fehlt.map((art) => FEHLT_KURZ[art]).join(', ')}.`
    + (ohneSteckplatz ? ' Schlüsselfotos aus der Zeit vor den Steckplätzen sind keiner Ansicht zugeordnet.' : '')
  );
}
