import 'server-only';

import {
  TerminVergebenFehler,
  ZuVieleOffeneTermineFehler,
  getAppointments,
  getCollection,
  getSettings,
  vorgangAendern,
  vorgangAnlegen,
  vorgangDateienSetzen,
  type AusgangsBindung,
  type TerminSperre,
  type VorgangsAenderung,
  type KundenSperre,
} from '@/lib/data';
import { AnlageAbgelehntFehler } from '@/lib/data/anlage-abgelehnt';
import { nachweisBeimAnlegen } from '@/lib/nachweis/stand';
import { buchungsOrt } from '@/lib/terminort';
import { createPayment, paymentStatus, storageStatus } from '@/lib/integrations';
import { quoteCarKeyService } from '@/lib/pricing';
import { buildRecordId } from '@/lib/reference';
import { VERLAUF } from '@/lib/zahlung/uebergaenge';
import { heuteInBerlin, jahrInBerlin } from '@/lib/berliner-zeit';
import { availableSlots, minutenInBerlin } from '@/lib/scheduling';
import { kundenvorgaengeAnnehmen } from '@/lib/umgebung';
import type {
  AppointmentInfo,
  AreaKey,
  Auftragsweg,
  BlockedDay,
  BusinessRecord,
  ContactDetails,
  KeyKind,
  NachweisStand,
  OrderLine,
  OrderTotals,
  PriceQuote,
  ProcessKind,
  RecordConsents,
  RecordKind,
  RemainderInfo,
  Settings,
  SummarySection,
  TimeSlot,
  UploadRef,
} from '@/lib/types';

import { createAccessToken, hashToken } from './access-token';
import { benachrichtigeNeuerVorgang } from './benachrichtigungen';
import { OHNE_SPEICHER } from './ohne-speicher';

/**
 * Eingabe für einen Vorgang, die bereits geprüft ist.
 *
 * Nur serverseitiger Code darf diese Funktion aufrufen. Aus dem Browser
 * kommende Daten laufen vorher durch die öffentlichen Aktionen in
 * `src/lib/actions/*`, die Beträge und Termine selbst herleiten.
 */
export interface TrustedRecordInput {
  kind: RecordKind;
  area: AreaKey;
  process: ProcessKind;
  contact: ContactDetails;
  payload: Record<string, unknown>;
  summary: SummarySection[];
  uploads: Array<Omit<UploadRef, 'id' | 'uploadedAt'>>;
  quote?: PriceQuote;
  appointment?: AppointmentInfo;
  payment?: { scope: 'anzahlung' | 'gesamt'; amountCents: number; description: string };
  /** Nur bei Bestellungen: vom Server berechnete Positionen und Summen zum Festschreiben. */
  lines?: OrderLine[];
  totals?: OrderTotals;
  /** Zustimmungen beim Absenden, mit Zeitpunkt und Fassung der Rechtstexte. */
  consents?: RecordConsents;
  /** Auftragsweg, vom Server ermittelt (FA-KERN-03); wird gleich beim Anlegen gespeichert (FA-KERN-04). */
  auftragsweg?: Auftragsweg;
  /** Gesamtpreis und Rest, vom Server ermittelt (FA-KERN-03). */
  remainder?: RemainderInfo;
  /**
   * Schon gespeicherte Unterlagen eines anderen Vorgangs, die dieser Vorgang mit übernimmt (B28-AUTO-01:
   * der Termin aus der freigegebenen Anfrage). Die Kundendateien bleiben bei der Anfrage; der Termin verweist
   * zusätzlich auf sie. Nur Server-Code setzt diese Angabe, nie der Browser.
   */
  dateienUebernehmen?: UploadRef[];
  /** Schon geprüfter Nachweis der Anfrage, aus der dieser Termin entsteht (E-07); sonst ergibt er sich aus den Unterlagen. */
  nachweis?: NachweisStand;
  /**
   * Bindung an einen bestehenden Vorgang, geprüft und verknüpft in derselben Transaktion wie die Anlage
   * (B28-AUTO-01B: höchstens ein laufender Termin je Freigabe). Lehnt `pruefen` ab, meldet `createRecord` den
   * Text des `AnlageAbgelehntFehler`. Nur Server-Code setzt diese Angabe.
   */
  ausgang?: AusgangsBindung;
  /**
   * Vorgegebener Link-Schlüssel statt eines neuen (B28-AUTO-01B): Der Termin aus einer Freigabe übernimmt den
   * geprüften persönlichen Link der Anfrage. So führt „Neu buchen“ auf seiner Seite zurück auf die Buchungsseite
   * der Freigabe, solange dieser Link dort noch gilt. Gespeichert wird wie immer nur der Hash. Nur Server-Code,
   * nur mit einem Schlüssel, den der Server eben gegen den Ausgangsvorgang geprüft hat.
   */
  linkSchluessel?: string;
}

export interface CreateRecordResult {
  ok: boolean;
  reference?: string;
  recordId?: string;
  /** Geheimer Link-Schlüssel — nur an die Bestellbestätigung weitergeben. */
  accessToken?: string;
  redirectUrl?: string;
  notices: string[];
  error?: string;
}

const GENERIC_ERROR =
  'Der Vorgang konnte gerade nicht gespeichert werden. Bitte versuchen Sie es in einigen Minuten erneut.';

export { OHNE_SPEICHER };

const SLOT_TAKEN =
  'Der gewählte Termin ist inzwischen nicht mehr frei. Bitte wählen Sie ein anderes '
  + 'Zeitfenster aus.';

/** Höchstens so viele offene, unbezahlte Termine je E-Mail-Adresse. */
export const OFFENE_TERMINE_JE_EMAIL = 2;

const ZU_VIELE_OFFENE_TERMINE =
  'Zu Ihrer E-Mail-Adresse sind bereits Termine offen, deren Anzahlung noch aussteht. Bitte schließen '
  + 'Sie zuerst deren Zahlung ab oder melden Sie sich bei uns — wir helfen gern weiter.';

/** Ohne Online-Zahlung kann der Kunde nichts abschließen; dann zählen nur Termine, die das Team noch nicht bearbeitet hat. */
const ZU_VIELE_UNBEARBEITETE_TERMINE =
  'Zu Ihrer E-Mail-Adresse sind bereits Termine offen, die wir noch bearbeiten. Bitte warten Sie unsere '
  + 'Rückmeldung ab oder melden Sie sich bei uns. Wir helfen gern weiter.';

function kundenSperre(email: string): KundenSperre {
  return {
    email,
    hoechstensOffen: OFFENE_TERMINE_JE_EMAIL,
    abDatum: heuteInBerlin(),
    ...(paymentStatus().configured ? {} : { nurUnbearbeitete: true }),
  };
}

const PAYMENT_NOT_STARTED =
  'Die Online-Zahlung konnte gerade nicht gestartet werden. Ihre Angaben sind gespeichert; '
  + 'wir melden uns mit den Zahlungsinformationen.';

type PaymentRequest = NonNullable<TrustedRecordInput['payment']>;

export async function createRecord(input: TrustedRecordInput): Promise<CreateRecordResult> {
  const notices: string[] = [];
  // Ohne Datenbank auf schreibgeschütztem Dateisystem lehnt die Datenschicht jedes
  // Speichern ab (src/lib/data/json-adapter.ts); in der Vorschau mit Verwaltung
  // nimmt die Seite bewusst nichts an. Das gleich und ehrlich sagen, statt „in
  // einigen Minuten erneut“ zu versprechen — vor jedem Zugriff auf Termine,
  // Nummern oder Zahlung.
  if (!kundenvorgaengeAnnehmen()) return { ok: false, notices, error: OHNE_SPEICHER };
  const now = new Date();
  const timestamp = now.toISOString();
  const { token, hash } = input.linkSchluessel
    ? { token: input.linkSchluessel, hash: hashToken(input.linkSchluessel) }
    : createAccessToken();

  let settings: Settings;
  let saved: BusinessRecord;

  try {
    settings = await getSettings();
    const termin = input.appointment
      ? await slotLock(input.appointment, input.quote, settings, input.payment ? input.contact.email : undefined)
      : undefined;

    // Nummer, Terminprüfung und Vorgang in einem Zug: Scheitert etwas, bleibt
    // keine Nummer verbraucht und kein Termin doppelt vergeben.
    saved = await vorgangAnlegen({
      art: input.kind,
      // Jahr der Werkstatt: Silvester nach 23 Uhr UTC zählt schon das neue Jahr.
      jahr: jahrInBerlin(now),
      termin,
      ...(input.ausgang ? { ausgang: input.ausgang } : {}),
      // Partnertermin ohne Zeitfenster mit Zahlung (FA-KERN-05): dieselbe Begrenzung je E-Mail-Adresse.
      ...(input.kind === 'termin' && !input.appointment && input.payment
        ? { kunde: kundenSperre(input.contact.email) }
        : {}),
      aufbauen: (reference) => ({
        area: input.area,
        process: input.process,
        status: 'neu',
        createdAt: timestamp,
        updatedAt: timestamp,
        contact: input.contact,
        payload: input.payload,
        summary: input.summary,
        // Kennung und Einmal-Schlüssel erst nach der Zuordnung übernehmen —
        // der Schlüssel wird nie gespeichert. Übernommene Unterlagen behalten ihre Kennung.
        uploads: input.dateienUebernehmen
          ? input.dateienUebernehmen.map((upload, index) => ({
              fileName: upload.fileName,
              sizeBytes: upload.sizeBytes,
              mimeType: upload.mimeType,
              category: upload.category,
              ...(upload.steckplatz ? { steckplatz: upload.steckplatz } : {}),
              ...(upload.storageKey ? { storageKey: upload.storageKey } : {}),
              id: `${buildRecordId(reference)}-datei-${index + 1}`,
              uploadedAt: upload.uploadedAt,
            }))
          : input.uploads.map((upload, index) => ({
          fileName: upload.fileName,
          sizeBytes: upload.sizeBytes,
          mimeType: upload.mimeType,
          category: upload.category,
          // Steckplatz (FA-KERN-02): bei eingerichteter Ablage vom Server aus der Kundendatei gesetzt.
          ...(upload.steckplatz ? { steckplatz: upload.steckplatz } : {}),
          id: `${buildRecordId(reference)}-datei-${index + 1}`,
          uploadedAt: timestamp,
        })),
        quote: input.quote,
        appointment: input.appointment,
        // Offen, bis der Zahlungsdienstleister etwas anderes meldet.
        payment: input.payment
          ? { scope: input.payment.scope, amountCents: input.payment.amountCents, status: 'offen' }
          : undefined,
        internalNotes: [],
        timeline: [{ at: timestamp, actor: 'kunde', message: 'Vorgang über die Website angelegt.' }],
        accessTokenHash: hash,
        lines: input.lines,
        totals: input.totals,
        consents: input.consents,
        // Vor der Zuordnung zählt keine neue Datei; dateienZuordnen setzt den Stand danach noch einmal.
        nachweis:
          input.nachweis
          ?? nachweisBeimAnlegen({
            kind: input.kind,
            area: input.area,
            payload: input.payload,
            uploads: input.dateienUebernehmen ?? [],
            createdAt: timestamp,
          }),
        ...(input.auftragsweg ? { auftragsweg: input.auftragsweg } : {}),
        ...(input.remainder ? { remainder: input.remainder } : {}),
      }),
    });
  } catch (error) {
    if (error instanceof TerminVergebenFehler) {
      return { ok: false, notices, error: SLOT_TAKEN };
    }
    if (error instanceof ZuVieleOffeneTermineFehler) {
      return { ok: false, notices, error: paymentStatus().configured ? ZU_VIELE_OFFENE_TERMINE : ZU_VIELE_UNBEARBEITETE_TERMINE };
    }
    if (error instanceof AnlageAbgelehntFehler) {
      return { ok: false, notices, error: error.message };
    }
    console.error('[vorgang] Speichern fehlgeschlagen', error);
    return { ok: false, notices, error: GENERIC_ERROR };
  }

  // Ab hier ist der Vorgang gespeichert. Was jetzt scheitert, wird als Hinweis
  // gemeldet, nicht als Fehler — sonst bestellt der Kunde ein zweites Mal.

  if (input.dateienUebernehmen) {
    saved = await dateienVerweisen(saved);
  } else if (input.uploads.length > 0) {
    saved = await dateienZuordnen(saved, input.uploads, notices);
  }

  let redirectUrl: string | undefined;
  if (input.payment) {
    const zahlung = await startPayment(saved, input, token, notices);
    redirectUrl = zahlung.redirectUrl;
    saved = zahlung.vorgang;
  }

  // Eingangsbestätigung mit dem Stand nach dem Zahlungsstart (Ablauf der Reservierung).
  try {
    notices.push(...(await benachrichtigeNeuerVorgang({ saved, token, settings })));
  } catch (error) {
    console.error('[vorgang] Bestätigung nicht versendet', error);
  }

  return {
    ok: true,
    reference: saved.reference,
    recordId: saved.id,
    accessToken: token,
    redirectUrl,
    notices,
  };
}

/**
 * Startet die Zahlung erst nach dem Speichern: Rücksprungadresse und Verweis
 * brauchen die endgültige Kennung aus der Datenbank, und kein Zahlungsdienst
 * hält eine Datenbanksperre offen. Liefert die Zahlungsadresse (falls
 * online bezahlt wird) und den Vorgang nach dem Speichern des Zahlungsstands.
 */
async function startPayment(
  saved: BusinessRecord,
  input: TrustedRecordInput,
  token: string,
  notices: string[],
): Promise<{ redirectUrl?: string; vorgang: BusinessRecord }> {
  const payment = input.payment as PaymentRequest;
  const at = new Date().toISOString();
  let redirectUrl: string | undefined;
  // Wird erst unter der Sperre auf den frisch gelesenen Vorgang angewendet —
  // so geht nichts verloren, was inzwischen dazugekommen ist.
  let aendern: (aktuell: BusinessRecord) => VorgangsAenderung;

  try {
    const result = await createPayment({
      recordId: saved.id,
      reference: saved.reference,
      recordKind: saved.kind,
      amountCents: payment.amountCents,
      scope: payment.scope,
      description: payment.description,
      accessToken: token,
      customerEmail: saved.contact.email,
      lines: input.lines,
      shipping: input.totals ? { label: input.totals.shippingLabel, cents: input.totals.shippingCents } : undefined,
      appointment: input.appointment,
    });
    redirectUrl = result.redirectUrl;
    // Ohne Zahlungsseite bleibt die Zahlung offen — der Kunde erfährt, wie es weitergeht.
    if (result.status === 'offen' && !redirectUrl) notices.push(result.message);
    aendern = (aktuell) => {
      const aenderung: VorgangsAenderung = {
        payment: {
          ...aktuell.payment,
          scope: payment.scope,
          amountCents: payment.amountCents,
          status: result.status,
          providerRef: result.providerRef,
          checkoutSessionId: result.checkoutSessionId,
          expiresAt: result.expiresAt,
        },
      };
      let verlauf: string | undefined;
      if (redirectUrl) verlauf = VERLAUF.gestartet;
      else if (result.status === 'offen') {
        verlauf = result.internalNote
          ? 'Zahlung offen – die Zahlungsinformationen erhalten Sie von uns.'
          : VERLAUF.ohneAnbindung;
      }
      if (verlauf) aenderung.timeline = [...aktuell.timeline, { at, actor: 'system', message: verlauf }];
      if (result.internalNote) {
        aenderung.internalNotes = [...aktuell.internalNotes, { at, actor: 'system', message: result.internalNote }];
      }
      return aenderung;
    };
  } catch (error) {
    console.error('[vorgang] Zahlung nicht gestartet', error);
    notices.push(PAYMENT_NOT_STARTED);
    aendern = (aktuell) => ({
      timeline: [...aktuell.timeline, { at, actor: 'system', message: VERLAUF.nichtGestartet }],
      internalNotes: [
        ...aktuell.internalNotes,
        {
          at,
          actor: 'system',
          message:
            `Online-Zahlung konnte nicht gestartet werden (${error instanceof Error ? error.message.slice(0, 200) : 'unbekannter Fehler'}). `
            + 'Der Kunde kann sie über seinen Link erneut starten.',
        },
      ],
    });
  }

  try {
    const vorgang = await vorgangAendern(saved.id, aendern);
    return { redirectUrl, vorgang: vorgang ?? saved };
  } catch (error) {
    console.error('[vorgang] Zahlungsstand nicht gespeichert', error);
    return { redirectUrl, vorgang: saved };
  }
}

/* ---------- Termine ------------------------------------------------------ */

/**
 * Das gewünschte Zeitfenster, falls es nach Öffnungszeiten, Sperrtagen,
 * Vorlauf und bestehenden Terminen buchbar ist.
 */
function freeSlot(args: {
  settings: Settings;
  blocked: BlockedDay[];
  existing: BusinessRecord[];
  durationMinutes: number;
  leadTimeDays?: number;
  date: string;
  time: string;
}): TimeSlot | undefined {
  const jetzt = new Date();
  return availableSlots({
    today: heuteInBerlin(jetzt),
    jetztMinuten: minutenInBerlin(jetzt),
    durationMinutes: args.durationMinutes,
    leadTimeDays: args.leadTimeDays,
    booking: args.settings.booking,
    openingHours: args.settings.openingHours,
    blockedDays: args.blocked,
    existing: args.existing,
  }).find((slot) => slot.date === args.date && slot.time === args.time && slot.available);
}

/**
 * Prüfung, die beim Anlegen unter der Tagessperre mit frisch gelesenen
 * Terminen läuft. Mit `email` (Termine mit Online-Anzahlung) zusätzlich die
 * Höchstzahl offener, unbezahlter Termine dieser Adresse.
 */
async function slotLock(
  appointment: AppointmentInfo,
  quote: PriceQuote | undefined,
  settings: Settings,
  email?: string,
): Promise<TerminSperre> {
  const blocked = await getCollection('blockedDays');
  return {
    datum: appointment.date,
    ...(email ? { kunde: kundenSperre(email) } : {}),
    istFrei: (existing) =>
      freeSlot({
        settings,
        blocked,
        existing,
        durationMinutes: appointment.durationMinutes,
        leadTimeDays: quote?.leadTimeDays,
        date: appointment.date,
        time: appointment.time,
      }) !== undefined,
  };
}

/* ---------- Serverseitige Prüfung für Autoschlüssel-Termine -------------- */

export interface CarKeyVerifyInput {
  makeSlug: string;
  modelSlug?: string | null;
  serviceId: string;
  keyKind: KeyKind;
  workingKeys: number;
}

/** Bezeichnungen aus den Stammdaten — für Zusammenfassung und Vertragsbestätigung. */
export interface GepruefteAngaben {
  leistung: string;
  marke: string;
  /** Nur bei einem Modell aus der Liste. */
  modell?: string;
}

export type VerifyResult =
  | { ok: true; quote: PriceQuote; appointment?: AppointmentInfo; angaben: GepruefteAngaben }
  | { ok: false; error: string };

/**
 * Leitet Preis, Anzahlung und Terminlänge aus den Stammdaten her und prüft,
 * ob das gewählte Zeitfenster noch frei ist. So kann ein manipulierter
 * Browser weder den Preis noch einen belegten Termin setzen.
 *
 * Diese Prüfung ist eine Vorabprüfung für eine schnelle Rückmeldung.
 * Verbindlich prüft `createRecord` beim Anlegen noch einmal unter Sperre.
 */
export async function verifyCarKeyBooking(
  input: CarKeyVerifyInput,
  requested: { date: string; time: string } | undefined,
): Promise<VerifyResult> {
  const [settings, makes, services, rules, blocked, existing] = await Promise.all([
    getSettings(),
    getCollection('vehicleMakes'),
    getCollection('carKeyServices'),
    getCollection('pricingRules'),
    getCollection('blockedDays'),
    requested ? getAppointments(requested.date, requested.date) : Promise.resolve([]),
  ]);

  const make = makes.find((m) => m.slug === input.makeSlug);
  if (!make) {
    return { ok: false, error: 'Die gewählte Fahrzeugmarke ist nicht mehr hinterlegt.' };
  }

  const model = input.modelSlug
    ? make.models.find((m) => m.slug === input.modelSlug) ?? null
    : null;

  const service = services.find((s) => s.id === input.serviceId && s.active);
  if (!service) {
    return { ok: false, error: 'Die gewählte Leistung wird derzeit nicht angeboten.' };
  }

  const quote = quoteCarKeyService(
    {
      make,
      model,
      service,
      keyKind: input.keyKind,
      workingKeys: Math.max(0, Math.trunc(input.workingKeys)),
    },
    rules,
    settings.booking,
  );

  const angaben: GepruefteAngaben = {
    leistung: service.label,
    marke: make.name,
    ...(model ? { modell: model.name } : {}),
  };

  if (!requested) {
    return { ok: true, quote, angaben };
  }

  const match = freeSlot({
    settings,
    blocked,
    existing,
    durationMinutes: quote.slotMinutes,
    leadTimeDays: quote.leadTimeDays,
    date: requested.date,
    time: requested.time,
  });

  if (!match) {
    return { ok: false, error: SLOT_TAKEN };
  }

  return {
    ok: true,
    quote,
    angaben,
    appointment: {
      date: match.date,
      time: match.time,
      durationMinutes: quote.slotMinutes,
      // Online gebuchte Termine finden in der Werkstatt statt (Erg. Leitfaden §1) —
      // bei Leistungen am Fahrzeug mit Fahrzeug (`quote.requiresVehicleOnSite`).
      // Ausnahme: Leistungen beim Fahrzeug des Kunden (Fahrzeugöffnung), Ort nach Absprache.
      location: buchungsOrt(input.serviceId),
    },
  };
}

/* ---------- Hochgeladene Dateien ----------------------------------------- */

/**
 * Übernommene Unterlagen (B28-AUTO-01): Der neue Vorgang verweist im Backend auf dieselben Kundendateien,
 * damit das Team sie am Termin sieht. Ein Fehler kostet nur den Verweis, nie den Vorgang.
 */
async function dateienVerweisen(saved: BusinessRecord): Promise<BusinessRecord> {
  const ids = saved.uploads.flatMap((upload) => (upload.storageKey && /^\d{1,15}$/.test(upload.storageKey) ? [Number(upload.storageKey)] : []));
  if (ids.length === 0 || !storageStatus().configured) return saved;
  try {
    return (await vorgangDateienSetzen(saved.id, ids, saved.uploads)) ?? saved;
  } catch (error) {
    console.error('[vorgang] Unterlagen der Anfrage nicht verknüpft', error);
    return saved;
  }
}

const DATEIEN_NICHT_ZUGEORDNET =
  'Einige Ihrer Dateien konnten nicht übernommen werden. Wir melden uns, falls wir sie benötigen.';

/**
 * Ordnet die hochgeladenen Kundendateien dem neuen Vorgang zu. Nur Dateien
 * mit passendem Einmal-Schlüssel werden übernommen; der Vorgang vermerkt
 * danach je Datei ihre Kennung.
 */
async function dateienZuordnen(
  saved: BusinessRecord,
  uploads: TrustedRecordInput['uploads'],
  notices: string[],
): Promise<BusinessRecord> {
  const verweise = uploads.flatMap((upload, index) =>
    upload.storageKey && upload.uploadToken
      ? [{ index, id: upload.storageKey, uploadToken: upload.uploadToken }]
      : [],
  );
  if (verweise.length === 0 || !storageStatus().configured) {
    notices.push(DATEIEN_NICHT_ZUGEORDNET);
    return saved;
  }
  try {
    // Erst hier laden: nur mit Datenbank vorhanden.
    const { verknuepfeKundendateien } = await import('@/lib/server/kundendateien');
    const zugeordnet = await verknuepfeKundendateien({
      vorgangId: saved.id,
      uploads: verweise.map(({ id, uploadToken }) => ({ id, uploadToken })),
    });
    const ids = new Set(zugeordnet.map(String));
    const vermerkt = saved.uploads.map((upload, index) => {
      const verweis = verweise.find((v) => v.index === index);
      return verweis && ids.has(verweis.id) ? { ...upload, storageKey: verweis.id } : upload;
    });
    if (zugeordnet.length < uploads.length) notices.push(DATEIEN_NICHT_ZUGEORDNET);
    const nachweis = nachweisBeimAnlegen({ ...saved, uploads: vermerkt });
    return (await vorgangDateienSetzen(saved.id, zugeordnet, vermerkt, nachweis)) ?? saved;
  } catch (error) {
    console.error('[vorgang] Dateien nicht zugeordnet', error);
    notices.push(DATEIEN_NICHT_ZUGEORDNET);
    return saved;
  }
}
