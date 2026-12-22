'use server';

import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest, allowRequestJe } from '@/lib/server/rate-limit';

import { getAppointments, getCollection, getRecordByReference, getSettings } from '@/lib/data';
import { heuteInBerlin } from '@/lib/berliner-zeit';
import { addDays, availableSlots, bookableDays, earliestBookableDate, minutenInBerlin } from '@/lib/scheduling';
import { vorgangFuerKunden } from '@/lib/server/kunden-ansicht';
import type { Auftragsweg, Terminstandort } from '@/lib/auftragsweg';
import { standorteErmitteln } from '@/lib/partner/partnerweg-daten';
import type { TimeSlot } from '@/lib/types';

export interface StandorteResponse {
  /** Standorte, die der Kunde wählen kann; die Werkstatt steht immer zuerst. */
  standorte: Array<{ standort: Terminstandort; weg: Auftragsweg }>;
  /** Partnerweg eingeschaltet, aber in dieser Region noch kein Partnerbetrieb. */
  ohnePartner: boolean;
  error?: string;
}

/**
 * Terminstandorte für eine Postleitzahl (FA-KERN-03): die Werkstatt immer, ein vermittelter
 * Partnerbetrieb nur mit Schalter und passendem, freigeschaltetem Partner. Ohne Partnernamen.
 */
export async function fetchTerminstandorte(eingabe: { postleitzahl: string; land?: string; leistung?: string }): Promise<StandorteResponse> {
  const werkstatt: StandorteResponse = { standorte: [{ standort: 'werkstatt', weg: 'hauptzentrale' }], ohnePartner: false };
  if (!(await allowRequest(LIMITS.preis))) return { ...werkstatt, error: RATE_LIMIT_MESSAGE };
  const plz = typeof eingabe?.postleitzahl === 'string' ? eingabe.postleitzahl.trim().slice(0, 10) : '';
  const land = typeof eingabe?.land === 'string' ? eingabe.land.slice(0, 60) : undefined;
  const leistung = typeof eingabe?.leistung === 'string' ? eingabe.leistung.slice(0, 80) : undefined;
  const ermittlung = await standorteErmitteln({ postleitzahl: plz, land, leistung });
  return { standorte: ermittlung.standorte, ohnePartner: ermittlung.ohnePartner };
}

export interface SlotsResponse {
  days: Array<{ date: string; slots: TimeSlot[] }>;
  /** Frühester angebotener Tag. */
  earliest?: string;
  leadTimeDays: number;
  /** Gesetzt, wenn keine Zeitfenster geliefert werden (z. B. zu viele Abfragen). */
  error?: string;
}

/** Liefert die buchbaren Zeitfenster für eine Terminlänge. */
export async function fetchSlots(
  durationMinutes: number,
  leadTimeDays?: number,
  daysToScan = 28,
): Promise<SlotsResponse> {
  if (!(await allowRequest(LIMITS.termine))) {
    return { days: [], leadTimeDays: leadTimeDays ?? 0, error: RATE_LIMIT_MESSAGE };
  }

  const [settings, blocked] = await Promise.all([getSettings(), getCollection('blockedDays')]);

  // Nur die Termine des angezeigten Zeitraums lesen — derselbe Zeitraum, den
  // `availableSlots` durchläuft.
  // „Heute“ und die Uhrzeit in deutscher Zeit — der Server läuft in UTC.
  const jetzt = new Date();
  const today = heuteInBerlin(jetzt);
  const from = earliestBookableDate(today, leadTimeDays ?? settings.booking.leadTimeDays);
  const scanned = Math.min(daysToScan, settings.booking.bookingHorizonDays);
  const existing = await getAppointments(from, addDays(from, Math.max(scanned - 1, 0)));

  const slots = availableSlots({
    today,
    jetztMinuten: minutenInBerlin(jetzt),
    durationMinutes,
    leadTimeDays,
    booking: settings.booking,
    openingHours: settings.openingHours,
    blockedDays: blocked,
    existing,
    daysToScan,
  });

  const days = bookableDays(slots);

  return {
    days,
    earliest: days[0]?.date,
    leadTimeDays: leadTimeDays ?? settings.booking.leadTimeDays,
  };
}

const STATUS_ADRESSE_GRENZE =
  'Zu dieser E-Mail-Adresse gab es zu viele Abfragen. Bitte versuchen Sie es in einer Stunde erneut.';

/** Stand eines Vorgangs für die Terminstatus-Seite; `grenze` heißt: zu viele Abfragen, es wurde nicht gesucht. */
export async function fetchRecordStatus(reference: string, email: string) {
  // Nummer + E-Mail sind die einzige Hürde vor persönlichen Daten — daher
  // gegen massenhaftes Durchprobieren begrenzt.
  if (!(await allowRequest(LIMITS.status))) {
    return { ok: false as const, grenze: true, error: RATE_LIMIT_MESSAGE };
  }
  if (typeof reference !== 'string' || typeof email !== 'string' || reference.length > 40 || email.length > 254) {
    return { ok: false as const, error: 'Bitte prüfen Sie Ihre Eingabe.' };
  }
  // Vertraulichkeit vor Bequemlichkeit (A-169): Wer die Adresse kennt, kann diese Abfrage für eine Stunde sperren; die
  // Nummern sind fortlaufend, ohne die Grenze ließen sie sich über viele Anschlüsse durchprobieren.
  if (!(await allowRequestJe(LIMITS.statusJeAdresse, email.trim().toLowerCase()))) {
    return { ok: false as const, grenze: true, error: STATUS_ADRESSE_GRENZE };
  }

  const found = await getRecordByReference(reference);
  const record =
    found && found.contact.email.toLowerCase() === email.trim().toLowerCase() ? found : null;

  if (!record) {
    return {
      ok: false as const,
      error:
        'Zu dieser Kombination aus Vorgangsnummer und E-Mail-Adresse wurde nichts gefunden. '
        + 'Bitte prüfen Sie Ihre Eingabe.',
    };
  }

  // Feste Feldliste, dieselbe wie im Kundenkonto (src/lib/server/kunden-ansicht.ts); dazu der Verlauf.
  const settings = await getSettings().catch(() => null);
  return { ok: true as const, record: { ...vorgangFuerKunden(record, settings), timeline: record.timeline } };
}
