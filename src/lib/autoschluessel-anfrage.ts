/* ==========================================================================
   Autoschlüssel: erst kostenlos anfragen, später verbindlich buchen (B28-AUTO-01)

   Briefing der Inhaberin vom 28.11.2026, Abschnitt 3: Die kostenlose Erstanfrage und die
   kostenpflichtige, verbindliche Buchung sind räumlich und technisch getrennt; die Anzahlung von
   49,90 € gehört nur zur Terminbuchung.
   1. Kostenlose Anfrage (/autoschluessel/anfrage): Vorgang der Art „Anfrage“ ohne Termin, ohne Zahlung
      und ohne Zustimmung zu Zahlungsbedingungen. Der Kunde sieht keinen Betrag, sondern „Auf Anfrage“
      (REQ-10): Zu viele Werks- und Frequenzvarianten je Modell machen jeden Preis vor der Prüfung ungenau.
   2. Prüfung durch das Team (Admin, Reiter „Terminbuchung freigeben“): verbindlicher Gesamtpreis und
      Anzahlung eintragen, Status „Freigegeben“. Der Kunde erhält per Mail seinen persönlichen Link.
   3. Verbindliche Terminbuchung über den Link (/autoschluessel/termin-buchen/[id]): Termin, Zustimmungen,
      Zahlung. Erst hier entsteht die Zahlungspflicht; der Server legt den Termin wie im Bestand an.
   4. Bestätigung: Seite und Mail des Termins wie im Bestand.

   Reine Funktionen, nur relative Importe: Hooks, Mailvorlagen und Browser laden diese Datei.
   ========================================================================== */

import { heuteInBerlin } from './berliner-zeit';
import { formatCents, formatDate } from './format';
import type { BookingDefaults, BusinessRecord, PriceQuote, RestZahlart, SummarySection, TerminFreigabeInfo } from './types';

/** Quelle der kostenlosen Anfrage aus dem Autoschlüssel-Assistenten (Daten des Vorgangs: `quelle`). */
export const AUTOSCHLUESSEL_ANFRAGE_QUELLE = 'autoschluessel-anfrage';

/** Wert für „Baujahr: weiß ich nicht“ in den Daten des Vorgangs. */
export const BAUJAHR_UNBEKANNT = 'unbekannt';

/** Pfad der verbindlichen Terminbuchung; der persönliche Link hängt Kennung und Link-Schlüssel an. */
export const TERMIN_BUCHEN_PFAD = '/autoschluessel/termin-buchen';

type MitDaten = Pick<BusinessRecord, 'kind' | 'area'> & { payload?: Record<string, unknown> | null };

/** Ist der Vorgang eine kostenlose Autoschlüssel-Anfrage aus dem Assistenten? */
export function istAutoschluesselAnfrage(vorgang: MitDaten): boolean {
  return vorgang.kind === 'anfrage' && vorgang.area === 'autoschluessel' && vorgang.payload?.quelle === AUTOSCHLUESSEL_ANFRAGE_QUELLE;
}

/** Persönlicher Link zur Terminbuchung (ohne Adresse der Seite). */
export function terminBuchenPfad(id: string, token: string): string {
  return `${TERMIN_BUCHEN_PFAD}/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}`;
}

/** Baujahr oder Erstzulassung als Text: das Jahr oder „weiß ich nicht“. */
export function baujahrText(jahr: unknown): string {
  if (jahr === BAUJAHR_UNBEKANNT) return 'weiß ich nicht';
  return typeof jahr === 'string' && /^\d{4}$/.test(jahr) ? jahr : '–';
}

/* ---------- Texte -------------------------------------------------------- */

/** Der Satz, der die Erstanfrage von der Buchung trennt. */
export const ANFRAGE_KOSTENLOS = 'Ihre Anfrage ist kostenlos und unverbindlich.';

/** Was nach dem Absenden geschieht. */
export const ANFRAGE_WEITER =
  'Wir prüfen Ihre Angaben und Unterlagen und melden uns mit dem verbindlichen Preis und einem persönlichen Link, '
  + 'über den Sie Ihren Termin buchen.';

/** Wann es verbindlich wird. Gilt mit und ohne Online-Zahlung (E-08): Wie die Anzahlung läuft, sagt die Buchungsseite. */
export const ERST_MIT_BUCHUNG = 'Verbindlich wird es erst, wenn Sie über diesen Link einen Termin mit Anzahlung buchen.';

/** In der Anfrage gibt es weder Termin noch Zahlung. */
export const OHNE_TERMIN_OHNE_ZAHLUNG = 'In diesem Schritt wählen Sie keinen Termin und zahlen nichts.';

/* ---------- Anzahlung auf Marken- und Modellseiten (B28-AUTO-01B) -------- */

/**
 * Die Anzahlung gehört nur zur verbindlichen Buchung nach der Freigabe. Ihre Höhe setzt das Team dort
 * (Vorschlag: `booking.depositCents` aus den Einstellungen); eine Anzahlung aus den Preisregeln nimmt die
 * Buchung nicht. Marken- und Modellseiten nennen deshalb nur diesen Vorschlag, ausdrücklich als Anzahlung der
 * späteren Buchung, und keine Beträge aus den Preisregeln.
 */
export const ANZAHLUNG_BEI_BUCHUNG = 'Anzahlung bei Buchung';

/** Satz zur Anzahlung für Seiten vor der Anfrage: kostenlos anfragen, Anzahlung erst bei der Buchung laut Freigabe. */
export function anzahlungBeiBuchungText(depositCents: number): string {
  return (
    `${ANFRAGE_KOSTENLOS} Eine Anzahlung fällt erst an, wenn Sie nach unserer Prüfung Ihren Termin verbindlich `
    + `buchen. Ihre Höhe nennen wir in der Freigabe, in der Regel ${formatCents(depositCents)}. Sie wird vollständig `
    + 'auf den Gesamtpreis angerechnet.'
  );
}

/* ---------- Preis vor der Prüfung (REQ-10) ------------------------------- */

/** Preisangabe der kostenlosen Anfrage auf Bestätigung, Vorgangsseite und in der Kundenmail. */
export const PREIS_AUF_ANFRAGE = 'Auf Anfrage';

/** Satz dazu: was statt eines Betrags geschieht. */
export const PREIS_NACH_PRUEFUNG = 'Wir prüfen Ihre Anfrage einzeln und kontaktieren Sie mit dem Preis.';

/** Abschnitt der Zusammenfassung statt eines Betrags; der Titel gehört dem Server (autoschluessel-buchung.ts). */
export const ANFRAGE_PREIS_ABSCHNITT: SummarySection = {
  title: 'Preis',
  rows: [
    { label: 'Preis', value: PREIS_AUF_ANFRAGE },
    { label: 'Kosten der Anfrage', value: 'keine, die Anfrage ist kostenlos und unverbindlich' },
  ],
};

/** Steht statt eines leeren Anliegens in Zusammenfassung, Vorgangsblatt und Teammail (REQ-09: freiwillig). */
export const KEIN_ANLIEGEN = 'kein Anliegen angegeben';

/** Preis aus den Preisregeln als Text, nur für das Team; `null`, wenn es keinen gibt (Prüfung). */
export function orientierungText(quote: Pick<PriceQuote, 'mode' | 'priceCents' | 'priceFromCents' | 'priceToCents'>): string | null {
  if (quote.mode === 'fest' && typeof quote.priceCents === 'number' && quote.priceCents > 0) return formatCents(quote.priceCents);
  if (quote.mode === 'rahmen' && typeof quote.priceFromCents === 'number' && quote.priceFromCents > 0) {
    return typeof quote.priceToCents === 'number' && quote.priceToCents > 0
      ? `${formatCents(quote.priceFromCents)} bis ${formatCents(quote.priceToCents)}`
      : `ab ${formatCents(quote.priceFromCents)}`;
  }
  return null;
}

/* ---------- Terminfreigabe ---------------------------------------------- */

/**
 * Anzahlung der Buchung: die Angabe des Teams, sonst der Vorschlag aus den Einstellungen
 * (`booking.depositCents`); nie mehr als der Gesamtpreis.
 */
export function anzahlungFuerBuchung(
  freigabe: Pick<TerminFreigabeInfo, 'totalCents' | 'depositCents'>,
  booking: Pick<BookingDefaults, 'depositCents'>,
): number {
  const gesamt = Math.max(0, freigabe.totalCents ?? 0);
  const anzahlung = typeof freigabe.depositCents === 'number' && freigabe.depositCents > 0 ? freigabe.depositCents : booking.depositCents;
  return Math.min(anzahlung, gesamt);
}

/** Prüft die Angaben des Teams beim Freigeben: Meldung in Klartext oder `null`. */
export function terminFreigabeFehler(
  freigabe: Pick<TerminFreigabeInfo, 'totalCents' | 'depositCents'> | undefined,
  booking: Pick<BookingDefaults, 'depositMinCents' | 'depositMaxCents'>,
): string | null {
  const gesamt = freigabe?.totalCents;
  if (typeof gesamt !== 'number' || !Number.isSafeInteger(gesamt) || gesamt <= 0) {
    return 'Bitte tragen Sie im Reiter „Terminbuchung freigeben“ zuerst den verbindlichen Gesamtpreis in Cent ein (249,00 € = 24900).';
  }
  const anzahlung = freigabe?.depositCents;
  if (anzahlung === undefined) return null;
  if (!Number.isSafeInteger(anzahlung) || anzahlung <= 0) return 'Die Anzahlung ist ein Betrag in Cent größer als 0 (49,90 € = 4990).';
  if (anzahlung > gesamt) return 'Die Anzahlung darf nicht höher sein als der Gesamtpreis.';
  if (anzahlung > booking.depositMaxCents) {
    return `Die Anzahlung darf höchstens ${formatCents(booking.depositMaxCents)} betragen (Einstellungen, Reiter Termine).`;
  }
  if (anzahlung < booking.depositMinCents && anzahlung !== gesamt) {
    return `Die Anzahlung muss mindestens ${formatCents(booking.depositMinCents)} betragen (Einstellungen, Reiter Termine), außer sie deckt den ganzen Gesamtpreis.`;
  }
  return null;
}

/**
 * Preisangabe der verbindlichen Buchung: Festpreis des Teams, Anzahlung und Rest. Terminlänge, Vorlauf
 * und „Fahrzeug vor Ort“ kommen aus den Preisregeln. `null` ohne Gesamtpreis.
 */
export function buchungsQuote(
  freigabe: Pick<TerminFreigabeInfo, 'totalCents' | 'depositCents'>,
  booking: Pick<BookingDefaults, 'depositCents'>,
  basis: Pick<PriceQuote, 'slotMinutes' | 'leadTimeDays' | 'requiresVehicleOnSite'>,
): PriceQuote | null {
  const gesamt = freigabe.totalCents;
  if (typeof gesamt !== 'number' || !Number.isSafeInteger(gesamt) || gesamt <= 0) return null;
  const anzahlung = anzahlungFuerBuchung(freigabe, booking);
  return {
    mode: 'fest',
    priceCents: gesamt,
    depositCents: anzahlung,
    remainderCents: Math.max(0, gesamt - anzahlung),
    slotMinutes: basis.slotMinutes,
    leadTimeDays: basis.leadTimeDays,
    requiresVehicleOnSite: basis.requiresVehicleOnSite,
  };
}

/** Freigegeben und mit Gesamtpreis: Der Kunde kann über seinen Link buchen. */
export function terminFreigabeOffen(
  vorgang: MitDaten & Pick<BusinessRecord, 'status'> & { terminFreigabe?: TerminFreigabeInfo },
): boolean {
  return istAutoschluesselAnfrage(vorgang) && vorgang.status === 'freigegeben' && (vorgang.terminFreigabe?.totalCents ?? 0) > 0;
}

/** Frühester Termin aus dem Wert des Backends (Zeitpunkt oder Datum) als Tag in deutscher Zeit. */
export function fruehestensTag(wert: string | null | undefined): string | undefined {
  if (!wert) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(wert)) return wert;
  const zeit = Date.parse(wert);
  return Number.isNaN(zeit) ? undefined : heuteInBerlin(new Date(zeit));
}

/** Zahlarten des Rests für Kunden, klein und im Satz. */
export const REST_ZAHLART_TEXT: Record<RestZahlart, string> = {
  bar: 'bar',
  karte: 'mit Karte',
  ueberweisung: 'per Überweisung',
};

export function istRestZahlart(wert: unknown): wert is RestZahlart {
  return typeof wert === 'string' && wert in REST_ZAHLART_TEXT;
}

/** „bar oder mit Karte“; `null`, wenn das Team nichts angegeben hat. */
export function restZahlartenText(arten: readonly unknown[] | null | undefined): string | null {
  const liste = [...new Set((arten ?? []).filter(istRestZahlart))].map((art) => REST_ZAHLART_TEXT[art]);
  if (liste.length === 0) return null;
  return liste.length === 1 ? liste[0] : `${liste.slice(0, -1).join(', ')} oder ${liste.at(-1)}`;
}

/* ---------- Anzeige für Mail und Seiten ---------------------------------- */

/**
 * Leistung und Fahrzeug aus der Zusammenfassung. `leistung` und `fahrzeug` (Marke und Modell aus der Liste)
 * setzt der Server aus den Stammdaten, sie dürfen in Mails stehen; `modellKunde` ist Freitext des Kunden und
 * gehört nur auf Seiten.
 */
export function anfrageKurz(summary: readonly SummarySection[]): { leistung?: string; fahrzeug?: string; modellKunde?: string } {
  const zeilen = summary.flatMap((abschnitt) => abschnitt.rows);
  const wert = (label: string) => zeilen.find((zeile) => zeile.label === label)?.value?.trim() || undefined;
  const fahrzeug = [wert('Marke'), wert('Modell')].filter(Boolean).join(' ');
  return { leistung: wert('Gewünschte Leistung'), fahrzeug: fahrzeug || undefined, modellKunde: wert('Modell (Angabe des Kunden)') };
}

/** Gültige Angabe zum Baujahr: vier Ziffern oder „weiß ich nicht“. Der Server prüft sie beim Absenden. */
export function baujahrGueltig(jahr: unknown): boolean {
  return jahr === BAUJAHR_UNBEKANNT || (typeof jahr === 'string' && /^\d{4}$/.test(jahr));
}

/**
 * Beträge und Angaben der Freigabe als Zeilen für Mail und Buchungsseite: Gesamtpreis, Anzahlung bei der
 * Buchung, Rest beim Termin, Zahlart des Rests und „frühestens ab“. Nur, was feststeht.
 */
export function freigabeZeilen(freigabe: TerminFreigabeInfo | undefined): Array<[string, string]> {
  const zeilen: Array<[string, string]> = [];
  const gesamt = freigabe?.totalCents;
  if (typeof gesamt !== 'number' || gesamt <= 0) return zeilen;
  zeilen.push(['Verbindlicher Gesamtpreis', formatCents(gesamt)]);
  if (typeof freigabe?.depositCents === 'number' && freigabe.depositCents > 0) {
    const anzahlung = Math.min(freigabe.depositCents, gesamt);
    zeilen.push(['Anzahlung bei der Terminbuchung', formatCents(anzahlung)], ['Rest beim Termin', formatCents(gesamt - anzahlung)]);
  }
  const zahlart = restZahlartenText(freigabe?.restMethods);
  if (zahlart) zeilen.push(['Zahlart des Rests', zahlart]);
  if (freigabe?.earliestDate) zeilen.push(['Termin frühestens ab', formatDate(freigabe.earliestDate)]);
  return zeilen;
}
