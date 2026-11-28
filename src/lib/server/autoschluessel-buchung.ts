import 'server-only';

import { AUFTRAGSWEG_DATEN, faelligZeilen, standortText, type Auftragsweg } from '@/lib/auftragsweg';
import { orientierungAbschnitt, restZahlartenText } from '@/lib/autoschluessel-anfrage';
import { formatCents, formatDate, formatDuration } from '@/lib/format';
import { buchungsOrt, terminBeimKunden } from '@/lib/terminort';
import type { AppointmentInfo, BusinessRecord, KeyKind, PriceQuote, SummarySection, UploadRef } from '@/lib/types';

import type { CarKeyVerifyInput, GepruefteAngaben } from './create-record';
import { carKeyVerifySchema } from './record-schema';
import type { SteckplatzAngabe } from './unterlagen-pflicht';

/* ==========================================================================
   Kostenlose Autoschlüssel-Anfrage und verbindliche Terminbuchung (B28-AUTO-01)
   Bausteine für die öffentlichen Aktionen `submitRecord` (Anfrage) und `terminBuchen` (Buchung über den
   persönlichen Link). Leistung, Marke und Modell kommen immer aus den Stammdaten, Preis und Anzahlung der
   Buchung aus der Freigabe des Teams; aus dem Browser übernimmt der Server dafür nichts.
   ========================================================================== */

/** Zeilen der Zusammenfassung, die der Server aus den Stammdaten setzt. */
const GEPRUEFTE_ZEILEN = new Set(['Gewünschte Leistung', 'Marke', 'Modell', 'Terminstandort']);

/** Abschnitte, die nur der Server schreibt: Leistung und Fahrzeug, Preis, Termin, Terminstandort, Anfrage. */
const SERVER_ABSCHNITT = /^(Leistung und Fahrzeug|Preis|Termin|Anfrage)/i;

/**
 * Leistung und Fahrzeug aus den Stammdaten statt aus dem Browser. Der Abschnitt steht vorn:
 * Vertragsbestätigung und CSV-Export lesen den ersten Treffer. Ein Modell außerhalb der Liste kennt nur
 * der Kunde — es bleibt als seine Angabe stehen, aber nicht als „Modell“.
 */
export function mitGeprueftenAngaben(summary: SummarySection[], angaben: GepruefteAngaben): SummarySection[] {
  const browser = summary.map((abschnitt) => ({
    ...abschnitt,
    rows: abschnitt.rows.flatMap((zeile) => {
      if (!GEPRUEFTE_ZEILEN.has(zeile.label)) return [zeile];
      if (zeile.label === 'Modell' && !angaben.modell) return [{ label: 'Modell (Angabe des Kunden)', value: zeile.value }];
      return [];
    }),
  }));
  return [
    {
      title: 'Leistung und Fahrzeug',
      rows: [
        { label: 'Gewünschte Leistung', value: angaben.leistung },
        { label: 'Marke', value: angaben.marke },
        ...(angaben.modell ? [{ label: 'Modell', value: angaben.modell }] : []),
      ],
    },
    ...browser,
  ];
}

/** Angaben des Kunden ohne die Abschnitte, die nur der Server schreibt. */
function nurKundenAbschnitte(summary: SummarySection[]): SummarySection[] {
  return summary.filter((abschnitt) => !SERVER_ABSCHNITT.test(abschnitt.title.trim()));
}

/**
 * Zusammenfassung der kostenlosen Anfrage: Leistung und Fahrzeug aus den Stammdaten, die Angaben des Kunden
 * und am Ende der Preis aus den Preisregeln, nur als unverbindliche Orientierung.
 */
export function anfrageZusammenfassung(summary: SummarySection[], angaben: GepruefteAngaben, quote: PriceQuote): SummarySection[] {
  return [...mitGeprueftenAngaben(nurKundenAbschnitte(summary), angaben), orientierungAbschnitt(quote)];
}

/** Prüfangaben, die der Server beim Absenden in die Daten der Anfrage geschrieben hat; `null`, wenn sie fehlen. */
export function verifyAusAnfrage(payload: Record<string, unknown>): CarKeyVerifyInput | null {
  const geprueft = carKeyVerifySchema.safeParse({
    kind: 'autoschluessel',
    makeSlug: payload.makeSlug,
    modelSlug: payload.modelSlug ?? null,
    serviceId: payload.serviceId,
    keyKind: payload.keyKind,
    workingKeys: payload.workingKeys,
  });
  if (!geprueft.success) return null;
  const { makeSlug, modelSlug, serviceId, keyKind, workingKeys } = geprueft.data;
  return { makeSlug, modelSlug: modelSlug ?? null, serviceId, keyKind: keyKind as KeyKind, workingKeys };
}

/**
 * Gespeicherte Unterlagen eines Vorgangs für die Pflichtregel (R13): Mit Dateiablage zählt nur eine Datei mit
 * Kennung (wie im Hinweis des Backends, `unterlagenHinweis`), ohne Ablage die Angabe der Datei.
 */
export function gespeicherteUnterlagen(uploads: readonly UploadRef[]): SteckplatzAngabe[] {
  return uploads.map((upload) => ({
    category: upload.category,
    steckplatz: upload.steckplatz,
    storageKey: upload.storageKey,
    uploadToken: upload.storageKey ? 'gespeichert' : undefined,
  }));
}

/**
 * Angaben des Assistenten, die der Termin aus der Anfrage übernimmt. Nur diese: Kennzeichen, die das Backend
 * auswertet (etwa `telefonisch` für den Telefontermin), setzt nie der Browser über die Anfrage.
 */
const TERMIN_ANGABEN = [
  'makeSlug',
  'makeName',
  'modelSlug',
  'modelName',
  'modelNotListed',
  'year',
  'registrationMonth',
  'generation',
  'engine',
  'vin',
  'keyKind',
  'workingKeys',
  'keinSchluesselMehr',
  'serviceId',
  'serviceLabel',
  'note',
] as const;

/** Daten des Termins: die bekannten Angaben der Anfrage, dazu Verweis, Weg und Zahlart des Rests. */
export function termindaten(anfrage: BusinessRecord, weg: Auftragsweg): Record<string, unknown> {
  const angaben: Record<string, unknown> = {};
  for (const name of TERMIN_ANGABEN) {
    if (name in anfrage.payload) angaben[name] = anfrage.payload[name];
  }
  return {
    ...angaben,
    anfrageNummer: anfrage.reference,
    entitlementConfirmed: true,
    depositAccepted: true,
    ...(anfrage.terminFreigabe?.restMethods?.length ? { restZahlarten: anfrage.terminFreigabe.restMethods } : {}),
    [AUFTRAGSWEG_DATEN]: weg,
  };
}

/**
 * Zusammenfassung des Termins: Leistung und Fahrzeug (Stammdaten), Terminstandort, verbindlicher Preis mit
 * Anzahlung und Rest, Termin, Verweis auf die Anfrage, danach die Angaben aus der Anfrage.
 */
export function terminZusammenfassung(eingabe: {
  anfrage: BusinessRecord;
  angaben: GepruefteAngaben;
  quote: PriceQuote;
  weg: Auftragsweg;
  appointment?: AppointmentInfo;
  serviceId: string;
}): SummarySection[] {
  const { anfrage, angaben, quote, weg, appointment, serviceId } = eingabe;
  const [leistung, ...kunde] = mitGeprueftenAngaben(nurKundenAbschnitte(anfrage.summary), angaben);
  const partner = weg === 'partner';
  const zahlart = restZahlartenText(anfrage.terminFreigabe?.restMethods);
  const preis: SummarySection = partner
    ? { title: 'Preis und Zahlung', rows: faelligZeilen('partner', quote) }
    : {
        title: 'Preis und Anzahlung',
        rows: [
          { label: 'Gesamtpreis', value: formatCents(quote.priceCents ?? 0) },
          { label: 'Anzahlung', value: formatCents(quote.depositCents) },
          { label: 'Restbetrag beim Termin', value: formatCents(quote.remainderCents ?? 0) },
          ...(zahlart ? [{ label: 'Zahlart des Rests', value: zahlart }] : []),
        ],
      };
  const termin: SummarySection = partner || !appointment
    ? { title: 'Termin', rows: [{ label: 'Termin', value: 'stimmt der Partnerbetrieb nach Ihrer Zahlung mit Ihnen ab' }] }
    : {
        title: 'Termin',
        rows: [
          { label: 'Datum', value: formatDate(appointment.date) },
          { label: 'Uhrzeit', value: `${appointment.time} Uhr` },
          { label: 'Eingeplante Dauer', value: formatDuration(appointment.durationMinutes) },
          {
            label: 'Art des Termins',
            value: terminBeimKunden(serviceId)
              ? 'Bei Ihrem Fahrzeug (Ort nach telefonischer Absprache)'
              : quote.requiresVehicleOnSite
                ? 'In der Werkstatt, mit Fahrzeug'
                : 'In der Werkstatt',
          },
        ],
      };
  return [
    leistung,
    { title: 'Terminstandort', rows: [{ label: 'Terminstandort', value: standortText(partner ? 'partner' : 'werkstatt', undefined, buchungsOrt(serviceId)) }] },
    preis,
    termin,
    { title: 'Anfrage', rows: [{ label: 'Kostenlose Anfrage', value: anfrage.reference }] },
    ...kunde,
  ];
}
