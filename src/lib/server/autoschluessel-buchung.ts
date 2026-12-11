import 'server-only';

import { AUFTRAGSWEG_DATEN, faelligZeilen, standortText, type Auftragsweg } from '@/lib/auftragsweg';
import {
  istAutoschluesselAnfrage,
  orientierungAbschnitt,
  restZahlartenText,
  terminBuchenPfad,
  terminFreigabeOffen,
} from '@/lib/autoschluessel-anfrage';
import { getRecordByReference } from '@/lib/data';
import { formatCents, formatDate, formatDuration } from '@/lib/format';
import { buchungsOrt, terminBeimKunden } from '@/lib/terminort';
import type { AppointmentInfo, BusinessRecord, KeyKind, PriceQuote, SummarySection, UploadRef } from '@/lib/types';
import { anfrageNummerVon, neuBuchenHref } from '@/lib/zahlung/neu-buchen';

import { verifyAccessToken } from './access-token';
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
  'typschluessel',
  'fahrzeugreihe',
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

/* ---------- Neu buchen (B28-AUTO-01B) ------------------------------------ */

/** Kontaktseite, wenn eine neue Buchung über den Link nicht mehr geht. */
export const KONTAKT_PFAD = '/service-und-termin/kontakt';

/**
 * Wohin „Termin neu buchen“ nach einem stornierten oder verfallenen Termin führt:
 * - `link`: zur Buchung. Termine aus dem früheren Assistenten in den Assistenten (wie bisher, `neuBuchenHref`);
 *   Termine aus einer Freigabe zurück auf deren Buchungsseite, über den persönlichen Link der Anfrage.
 * - `kontakt`: Termin aus einer Freigabe, deren Link nicht mehr gilt (Freigabe neu gesendet, Anfrage nicht mehr
 *   freigegeben, abgesagt oder nicht auffindbar). Dann ein Hinweis mit dem Weg zum Kontakt, nie der Assistent.
 */
export type NeuBuchenWeg = { art: 'link'; href: string } | { art: 'kontakt'; text: string; href: string };

/** Hinweis, wenn der persönliche Link der Anfrage nicht mehr gilt. */
export function linkGiltNichtMehr(anfrageNummer: string): string {
  return (
    `Der persönliche Link zur Terminbuchung Ihrer Anfrage ${anfrageNummer} gilt nicht mehr. Haben Sie von uns eine `
    + 'neuere E-Mail mit Link zur Terminbuchung erhalten, nutzen Sie bitte diesen. Sonst melden Sie sich bei uns, '
    + 'wir helfen Ihnen gern weiter.'
  );
}

/**
 * Weg zur neuen Buchung für einen Termin, dessen Seite mit `token` geöffnet ist (der Aufrufer hat ihn gegen den
 * Termin geprüft). Ein Termin aus der Freigabe trägt denselben Link-Schlüssel wie die Anfrage
 * (`createRecord`, `linkSchluessel`); gilt er bei der Anfrage noch und ist sie weiter freigegeben, entsteht daraus
 * wieder ihr persönlicher Link. Ob dort gerade gebucht werden kann (etwa: der Termin ist noch nicht storniert),
 * entscheidet die Buchungsseite selbst.
 */
export async function neuBuchenWeg(termin: BusinessRecord, token: string): Promise<NeuBuchenWeg> {
  const anfrageNummer = anfrageNummerVon(termin);
  if (!anfrageNummer) return { art: 'link', href: neuBuchenHref(termin) };
  let anfrage: BusinessRecord | null = null;
  try {
    anfrage = await getRecordByReference(anfrageNummer);
  } catch (fehler) {
    console.error('[termin-buchung] Anfrage zum Termin nicht gelesen', fehler);
  }
  if (
    anfrage
    && istAutoschluesselAnfrage(anfrage)
    && terminFreigabeOffen(anfrage)
    && verifyAccessToken(token, anfrage.accessTokenHash)
  ) {
    return { art: 'link', href: terminBuchenPfad(anfrage.id, token) };
  }
  return { art: 'kontakt', text: linkGiltNichtMehr(anfrageNummer), href: KONTAKT_PFAD };
}
