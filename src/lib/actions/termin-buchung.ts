'use server';

import { z } from 'zod';

import { PARTNER_ZAHLUNG, restbetragCents, wegFuerStandort, zahlungsPlan, type Auftragsweg, type Terminstandort } from '@/lib/auftragsweg';
import { buchungsQuote, terminFreigabeOffen, istAutoschluesselAnfrage } from '@/lib/autoschluessel-anfrage';
import { getRecord, getRecordByReference, getSettings, vorgangAendern, type AusgangsBindung } from '@/lib/data';
import { AnlageAbgelehntFehler } from '@/lib/data/anlage-abgelehnt';
import { formatDate } from '@/lib/format';
import { SCHUTZ_ERNEUERT, type FormularSchutz, type SchutzAntwort } from '@/lib/formular-schutz';
import { storageStatus } from '@/lib/integrations';
import { standorteErmitteln } from '@/lib/partner/partnerweg-daten';
import { RECHTSTEXTE_FASSUNG } from '@/lib/rechtliches/texte';
import { verifyAccessToken } from '@/lib/server/access-token';
import { gespeicherteUnterlagen, termindaten, terminZusammenfassung, verifyAusAnfrage } from '@/lib/server/autoschluessel-buchung';
import { createRecord, verifyCarKeyBooking } from '@/lib/server/create-record';
import { botVerdachtMelden, formularSchutzPruefen, scheinNummer } from '@/lib/server/formular-schutz';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest } from '@/lib/server/rate-limit';
import { requestedAppointmentSchema, terminZustimmungenSchema } from '@/lib/server/record-schema';
import { fehlendePflichtunterlagen } from '@/lib/server/unterlagen-pflicht';
import type { AppointmentInfo, BusinessRecord, PriceQuote, RecordConsents, SummarySection, TerminFreigabeInfo } from '@/lib/types';

/* ==========================================================================
   Verbindliche Terminbuchung nach der Freigabe (B28-AUTO-01, Schritt 3)

   Nur über den persönlichen Link aus der Freigabe-Mail: Kennung der Anfrage und Link-Schlüssel (nur sein
   Hash ist gespeichert). Der Server übernimmt aus dem Browser nur den Terminwunsch, den gewünschten
   Terminstandort und die drei Zustimmungen. Preis und Anzahlung kommen aus der Freigabe des Teams,
   Terminlänge und Vorlauf aus den Preisregeln, der Auftragsweg aus Postleitzahl und Partnern; das
   Zeitfenster prüft der Server wie bisher zweimal (Vorabprüfung und unter Sperre beim Anlegen).
   Die Buchung legt einen Termin-Vorgang an wie bisher der Assistent: mit Anzahlung (Direktweg) oder
   Gesamtbetrag vorab (Partnerweg), reserviertem Zeitfenster und Eingangsbestätigung.

   Höchstens ein laufender Termin je Freigabe (B28-AUTO-01B): Die Vorabprüfung unten antwortet nur schnell.
   Entscheidend ist die Bindung an die Anfrage (`ausgang`): In derselben Transaktion wie die Anlage sperrt die
   Datenschicht die Anfrage, prüft Link, Freigabe, Beträge und den zuletzt gebuchten Termin frisch und schreibt
   den Verweis auf den neuen Termin. Zwei fast gleichzeitige Buchungen über denselben Link laufen so
   nacheinander; die zweite sieht den Termin der ersten und wird abgelehnt (im Dateimodus über dessen
   Warteschlange). Nur ein stornierter Termin (etwa: Anzahlung nicht eingegangen) gibt die Buchung wieder frei.
   Der Termin übernimmt den persönlichen Link der Anfrage: „Neu buchen“ führt von seiner Seite dorthin zurück.
   ========================================================================== */

export interface TerminBuchungEingabe {
  /** Kennung der freigegebenen Anfrage. */
  recordId: string;
  /** Link-Schlüssel aus der Freigabe-Mail. */
  token: string;
  /** Wunsch: Werkstatt oder vermittelter Partnerbetrieb. Ohne Angebot des Servers gilt die Werkstatt. */
  terminstandort?: Terminstandort;
  /** Wunschtermin (nur Werkstatt); der Server prüft ihn erneut. */
  appointment?: { date: string; time: string };
  /** Zustimmungen der Buchung, Wortlaut wie bisher im Schritt „Anzahlung“. */
  consents?: { terms?: boolean; deposit?: boolean; earlyStart?: boolean };
  schutz?: FormularSchutz;
}

export interface TerminBuchungErgebnis extends SchutzAntwort {
  ok: boolean;
  reference?: string;
  /** Zahlungsseite des Anbieters. */
  redirectUrl?: string;
  notices: string[];
  error?: string;
  /** Für die Bestätigung im Browser. */
  appointment?: AppointmentInfo;
  quote?: PriceQuote;
  weg?: Auftragsweg;
  summary?: SummarySection[];
}

const UNGUELTIG = 'Dieser Link ist ungültig oder nicht mehr aktuell. Bitte nutzen Sie den Link aus unserer letzten E-Mail zu Ihrer Anfrage.';

const NICHT_FREIGEGEBEN =
  'Für diese Anfrage ist gerade keine Terminbuchung möglich. Bitte rufen Sie uns an, wenn Sie etwas anderes erwartet haben.';

const ZUSTIMMUNG_FEHLT =
  'Bitte bestätigen Sie die Anzahlung, die AGB und den Beginn vor Ablauf der Widerrufsfrist, um den Termin verbindlich zu buchen.';

const BERECHTIGUNG_FEHLT =
  'Zu Ihrer Anfrage fehlt noch die Bestätigung, dass Sie über das Fahrzeug verfügen dürfen. Bitte melden Sie sich bei uns, wir helfen Ihnen weiter.';

const TERMIN_FEHLT = 'Bitte wählen Sie ein freies Zeitfenster aus.';

const UNTERLAGEN_FEHLEN =
  'Zu Ihrer Anfrage fehlen noch Unterlagen, die wir vor einem Termin brauchen. Einen fehlenden Nachweis laden Sie auf Ihrer Vorgangsseite '
  + 'hoch. Sie öffnen sie über Ihren persönlichen Link. Fehlt etwas anderes, melden Sie sich bitte bei uns, wir helfen Ihnen weiter.';

const FREIGABE_GEAENDERT =
  'Die Angaben zu Ihrer Terminbuchung haben sich eben geändert. Bitte laden Sie die Seite neu und prüfen Sie Preis und Anzahlung.';

/** Über diesen Link ist schon ein Termin gebucht, der noch läuft. */
const bereitsGebucht = (nummer: string) =>
  `Zu dieser Anfrage ist bereits der Termin ${nummer} gebucht. Den Stand sehen Sie über den Link in Ihrer Bestätigung.`;

/** Gilt unter der Sperre noch dieselbe Freigabe wie bei der Vorabprüfung (Preis, Anzahlung, frühester Tag)? */
function gleicheFreigabe(a: TerminFreigabeInfo, b: TerminFreigabeInfo): boolean {
  return a.totalCents === b.totalCents && a.depositCents === b.depositCents && (a.earliestDate ?? '') === (b.earliestDate ?? '');
}

const eingabeSchema = z.object({
  recordId: z.string().min(1).max(40),
  token: z.string().min(1).max(128),
  terminstandort: z.enum(['werkstatt', 'partner']).optional(),
  appointment: requestedAppointmentSchema.optional(),
  consents: z.object({ terms: z.boolean().optional(), deposit: z.boolean().optional(), earlyStart: z.boolean().optional() }).optional(),
});

/**
 * Bucht den Termin zu einer freigegebenen kostenlosen Autoschlüssel-Anfrage. Erst hier entsteht die
 * Zahlungspflicht. Liefert bei Erfolg die Vorgangsnummer des Termins und die Zahlungsseite.
 */
export async function terminBuchen(input: TerminBuchungEingabe): Promise<TerminBuchungErgebnis> {
  if (!(await allowRequest(LIMITS.vorgang))) return { ok: false, notices: [], error: RATE_LIMIT_MESSAGE };

  // Bot-Schutz wie bei jedem öffentlichen Formular; der persönliche Link kommt noch dazu.
  const befund = formularSchutzPruefen(input?.schutz);
  if (befund === 'honigtopf') {
    botVerdachtMelden('terminBuchen', befund);
    return { ok: true, reference: scheinNummer('termin'), notices: [] };
  }
  if (befund !== 'ok') {
    botVerdachtMelden('terminBuchen', befund);
    return { ok: false, notices: [], error: SCHUTZ_ERNEUERT, schutzNeu: true };
  }

  const geprueft = eingabeSchema.safeParse(input);
  if (!geprueft.success) return { ok: false, notices: [], error: UNGUELTIG };
  const eingabe = geprueft.data;

  // Unbekannte Anfrage und falscher Schlüssel sehen gleich aus.
  const anfrage = await getRecord(eingabe.recordId);
  if (!anfrage || !verifyAccessToken(eingabe.token, anfrage.accessTokenHash) || !istAutoschluesselAnfrage(anfrage)) {
    return { ok: false, notices: [], error: UNGUELTIG };
  }
  if (!terminFreigabeOffen(anfrage) || !anfrage.terminFreigabe) return { ok: false, notices: [], error: NICHT_FREIGEGEBEN };
  const freigabe = anfrage.terminFreigabe;

  // Schon gebucht? Vorabprüfung für eine schnelle Antwort; verbindlich prüft die Bindung unten unter Sperre.
  // Ein stornierter Termin (etwa: Anzahlung nicht eingegangen) gibt die Buchung wieder frei.
  if (freigabe.bookedReference) {
    const gebucht = await getRecordByReference(freigabe.bookedReference);
    if (gebucht && gebucht.status !== 'storniert') return { ok: false, notices: [], error: bereitsGebucht(gebucht.reference) };
  }

  // Die Berechtigung hat der Kunde mit der Anfrage bestätigt (R13). Fehlt sie (nur bei unvollständigen Altdaten),
  // eigene Meldung: Der Kunde kann sie auf dieser Seite nicht nachholen.
  const berechtigt = anfrage.payload.entitlementConfirmed === true && anfrage.consents?.authorization === true;
  if (!berechtigt) return { ok: false, notices: [], error: BERECHTIGUNG_FEHLT };

  // Zustimmungen der Buchung: alle Pflicht.
  const zustimmungen = terminZustimmungenSchema.safeParse({ ...eingabe.consents, authorization: berechtigt });
  if (!zustimmungen.success) return { ok: false, notices: [], error: ZUSTIMMUNG_FEHLT };

  const verify = verifyAusAnfrage(anfrage.payload);
  if (!verify) {
    console.error('[termin-buchung] Prüfangaben der Anfrage fehlen', anfrage.reference);
    return { ok: false, notices: [], error: NICHT_FREIGEGEBEN };
  }

  // Berechtigungsnachweis und Pflichtunterlagen (R13, FA-KERN-02): dieselbe Regel wie bisher beim Termin, an den
  // gespeicherten Unterlagen der Anfrage.
  const fehlt = fehlendePflichtunterlagen(
    { kind: 'termin', area: 'autoschluessel', payload: anfrage.payload, workingKeys: verify.workingKeys },
    gespeicherteUnterlagen(anfrage.uploads),
    storageStatus().configured,
  );
  if (fehlt === 'ungueltig' || (fehlt && fehlt.length > 0)) return { ok: false, notices: [], error: UNTERLAGEN_FEHLEN };

  // Auftragsweg aus Postleitzahl, gewähltem Standort, Leistung, Eigenbereich und Partnern (FA-KERN-03).
  const ermittlung = await standorteErmitteln({
    postleitzahl: anfrage.contact.postalCode ?? '',
    land: anfrage.contact.country,
    leistung: verify.serviceId,
  });
  const weg = wegFuerStandort(ermittlung, eingabe.terminstandort);
  const partner = weg === 'partner';

  // Werkstatttermin: Zeitfenster Pflicht und nicht vor „frühestens ab“. Im Partnerweg stimmt der Partner ihn ab.
  const wunsch = partner ? undefined : eingabe.appointment;
  if (!partner && !wunsch) return { ok: false, notices: [], error: TERMIN_FEHLT };
  if (wunsch && freigabe.earliestDate && wunsch.date < freigabe.earliestDate) {
    return { ok: false, notices: [], error: `Bitte wählen Sie einen Termin ab ${formatDate(freigabe.earliestDate)}.` };
  }

  const verified = await verifyCarKeyBooking(verify, wunsch);
  if (!verified.ok) return { ok: false, notices: [], error: verified.error };
  const settings = await getSettings();
  const quote = buchungsQuote(freigabe, settings.booking, verified.quote);
  if (!quote || typeof quote.priceCents !== 'number') return { ok: false, notices: [], error: NICHT_FREIGEGEBEN };

  // Direktweg: Anzahlung, Rest beim Termin. Partnerweg: Gesamtbetrag vorab, nie nur die Anzahlung.
  const plan = zahlungsPlan(weg, quote);
  const payment =
    plan.art === 'gesamt'
      ? { scope: 'gesamt' as const, amountCents: plan.jetztCents, description: PARTNER_ZAHLUNG }
      : { scope: 'anzahlung' as const, amountCents: quote.depositCents, description: 'Anzahlung Autoschlüssel-Termin' };
  const appointment = partner ? undefined : verified.appointment;
  const consents: RecordConsents = {
    terms: true,
    withdrawalNotice: true,
    deposit: true,
    authorization: true,
    earlyStart: true,
    at: new Date().toISOString(),
    version: RECHTSTEXTE_FASSUNG,
  };
  const summary = terminZusammenfassung({ anfrage, angaben: verified.angaben, quote, weg, appointment, serviceId: verify.serviceId });

  // Bindung an die Anfrage (B28-AUTO-01B): unter ihrer Sperre frisch prüfen, dann in derselben Transaktion verweisen.
  const jetzt = new Date().toISOString();
  const unterSperre: { vorher: BusinessRecord | null } = { vorher: null };
  const ausgang: AusgangsBindung = {
    vorgangId: anfrage.id,
    pruefen: async (aktuell, nachNummer) => {
      // Neuer Link (Freigabe erneut gesendet) oder keine Anfrage mehr: wie ein falscher Link.
      if (!aktuell || !istAutoschluesselAnfrage(aktuell) || !verifyAccessToken(eingabe.token, aktuell.accessTokenHash)) {
        throw new AnlageAbgelehntFehler(UNGUELTIG);
      }
      if (!terminFreigabeOffen(aktuell) || !aktuell.terminFreigabe) throw new AnlageAbgelehntFehler(NICHT_FREIGEGEBEN);
      if (!gleicheFreigabe(aktuell.terminFreigabe, freigabe)) throw new AnlageAbgelehntFehler(FREIGABE_GEAENDERT);
      const nummer = aktuell.terminFreigabe.bookedReference;
      const gebucht = nummer ? await nachNummer(nummer) : null;
      if (gebucht && gebucht.status !== 'storniert') throw new AnlageAbgelehntFehler(bereitsGebucht(gebucht.reference));
      unterSperre.vorher = gebucht;
    },
    verknuepfen: (aktuell, termin) => ({
      terminFreigabe: { ...aktuell.terminFreigabe, bookedReference: termin.reference, bookedAt: jetzt },
      timeline: [...aktuell.timeline, { at: jetzt, actor: 'kunde', message: `Termin gebucht: ${termin.reference}.` }],
      internalNotes: [
        ...aktuell.internalNotes,
        { at: jetzt, actor: 'system', message: `Termin ${termin.reference} über den Link zur Terminbuchung gebucht.` },
      ],
    }),
  };

  const result = await createRecord({
    kind: 'termin',
    area: 'autoschluessel',
    process: 'termin-mit-anzahlung',
    contact: anfrage.contact,
    payload: termindaten(anfrage, weg),
    summary,
    uploads: [],
    // Die Unterlagen liegen bei der Anfrage; der Termin verweist auf dieselben Kundendateien.
    dateienUebernehmen: anfrage.uploads,
    ...(anfrage.nachweis === 'geprueft' ? { nachweis: 'geprueft' as const } : {}),
    quote,
    appointment,
    payment,
    consents,
    auftragsweg: weg,
    remainder: {
      totalCents: quote.priceCents,
      remainderCents: restbetragCents(quote.priceCents, { amountCents: payment.amountCents, status: 'offen' }),
    },
    ausgang,
    // Derselbe persönliche Link wie die Anfrage: „Neu buchen“ auf der Terminseite führt dorthin zurück.
    linkSchluessel: eingabe.token,
  });
  if (!result.ok || !result.reference || !result.recordId) {
    return { ok: false, notices: result.notices, error: result.error };
  }

  // Der Verweis der Anfrage auf den Termin steht schon (Bindung oben). Hier nur noch die Notizen am Termin und
  // am stornierten Vorgänger; ein Fehler kostet nur diese Notizen, nie die Buchung.
  const nummer = result.reference;
  const vorher = unterSperre.vorher;
  try {
    const terminId = result.recordId;
    await vorgangAendern(terminId, (v) => ({
      internalNotes: [
        ...v.internalNotes,
        { at: jetzt, actor: 'system', message: `Gebucht über die Freigabe der kostenlosen Anfrage ${anfrage.reference}.` },
        // Neuer Termin nach nicht eingegangener Anzahlung (E-120): wie bisher der Folgetermin.
        ...(vorher ? [{ at: jetzt, actor: 'system' as const, message: `Folgetermin zu ${vorher.reference}: Die Anzahlung dort ist nicht eingegangen.` }] : []),
      ],
    }));
    if (vorher) {
      const alt = vorher;
      await vorgangAendern(alt.id, (v) => ({
        timeline: [...v.timeline, { at: jetzt, actor: 'system', message: `Neuer Termin gebucht: ${nummer}.` }],
        internalNotes: [...v.internalNotes, { at: jetzt, actor: 'system', message: `Folgetermin ${nummer} gebucht.` }],
      }));
    }
  } catch (fehler) {
    console.error('[termin-buchung] Notizen zum Termin nicht gespeichert', fehler);
  }

  return {
    ok: true,
    reference: nummer,
    redirectUrl: result.redirectUrl,
    notices: result.notices,
    appointment,
    quote,
    weg,
    summary,
  };
}
