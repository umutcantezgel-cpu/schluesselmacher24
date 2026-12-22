/*
 * Vorgangsblatt als PDF-Inhalt (G-37): dieselben Angaben wie das Druckblatt
 * (`src/lib/druckansichten.ts`), dazu Status mit nächstem Schritt, Zahlungsbeleg (E-08,
 * L-093, E-117) und Fotos als Vorschau (E-110). Datenminimierung (A-015): Fahrzeugscheine und
 * Dokumente stehen nur als Eintrag in der Liste, nie als Bild. Reine Funktion, nur relative Importe.
 */

import { nameMitAnrede } from '../anrede';
import { auftragswegZeilen } from '../auftragsweg';
import { freigabeZeilen } from '../autoschluessel-anfrage';
import { istEinsendung } from '../einsenden/vorgang';
import { KATEGORIE_LABEL, positionArt } from '../druckansichten';
import { fahrzeugklasseText } from '../fahrzeuge/anfrage-klassen';
import { formatCents, formatDate, formatDateTime, formatDuration } from '../format';
import { massePruefungZeile } from '../kasse';
import { ART_LABEL, BEREICH_LABEL, UMFANG_LABEL, ZAHLUNG_LABEL } from '../mail/vorlagen/gemeinsam';
import { DIENSTLEISTER } from '../mail/vorlagen/status';
import { NACHWEIS_STAND_LABEL } from '../nachweis/arten';
import { vermittlungZeilen } from '../partner/vermittlung';
import { vorgangOrtText } from '../terminort';
import type { BusinessRecord, CompanyProfile, PriceQuote, RecordConsents, RecordStatus, UploadRef } from '../types';
import { STATUS_LABEL } from '../vorgang-status';
import { dateiBezeichnung } from '../wege/nachweis';

import { schnappschussAusVorgang } from '../konfigurator/vorgang';
import { systemZurPosition } from '../zylindersystem/positionen';
import type { Blatt, BlattAbschnitt, BlattBild, BlattZeile } from './blatt';
import { schliessplanAbschnitte } from './schliessplan';

/** Arten, die als Vorschaubild ins Blatt dürfen (A-015); Fahrzeugschein und Dokument nie. */
export const VORSCHAU_ARTEN: ReadonlyArray<UploadRef['category']> = ['schluesselfoto', 'objektfoto', 'grundriss'];

/** Bildtypen, die als Vorschau gelesen werden können (wie `vorschauKandidaten` in vorschaubilder.ts). */
const VORSCHAU_BILDTYPEN = /^image\/(jpeg|png|webp|heic|heif)$/;

/** Nächster Schritt fürs Team je Status (Arbeitsablauf, keine Zusage an den Kunden). */
export const NAECHSTER_SCHRITT: Record<RecordStatus, string> = {
  neu: 'Angaben, Unterlagen und Berechtigungsnachweis prüfen, dann den Status setzen.',
  'in-pruefung': 'Prüfung abschließen: machbar oder nicht, Preis und Lieferzeit festlegen.',
  geprueft: 'Freigabe mit Preis an den Kunden senden.',
  freigegeben: 'Zahlung abwarten, danach Fertigung oder Termin einplanen.',
  'wartet-auf-kunde': 'Auf die Rückmeldung des Kunden warten.',
  'nicht-moeglich': 'Kunden informieren; eine bereits geleistete Zahlung erstatten.',
  'in-fertigung': 'Fertigen und prüfen, dann Versand oder Termin vorbereiten.',
  terminiert: 'Termin vorbereiten, Unterlagen und Material bereitlegen.',
  versendet: 'Zustellung verfolgen.',
  abgeschlossen: 'Keiner. Unterlagen werden nach Ablauf der Frist gelöscht.',
  storniert: 'Keiner. Eine offene Erstattung prüfen.',
};

export const FUSS = 'Interne Unterlage mit personenbezogenen Daten. Nur für die Bearbeitung des Auftrags, nicht weitergeben.';

function name(vorgang: BusinessRecord): string {
  const k = vorgang.contact;
  return nameMitAnrede(k.salutation, k.firstName, k.lastName);
}

function anschrift(vorgang: BusinessRecord): string {
  const k = vorgang.contact;
  return [k.street, [k.postalCode, k.city].filter(Boolean).join(' '), k.country].filter(Boolean).join(', ');
}

const uhr = (iso: string) => `${formatDateTime(iso)} Uhr`;

const PREISART: Record<PriceQuote['mode'], string> = {
  fest: 'Festpreis',
  rahmen: 'Preisrahmen',
  pruefung: 'Preis nach Prüfung',
};

/** Preis vom Server (`vorgang.quote`): nur anzeigen, was gespeichert ist (G9). */
function preisAbschnitt(quote: PriceQuote): BlattAbschnitt {
  let preis = '';
  if (quote.mode === 'fest' && quote.priceCents !== undefined) preis = formatCents(quote.priceCents);
  if (quote.mode === 'rahmen' && quote.priceFromCents !== undefined && quote.priceToCents !== undefined) {
    preis = `${formatCents(quote.priceFromCents)} bis ${formatCents(quote.priceToCents)}`;
  }
  return {
    titel: 'Preis (vom Server ermittelt)',
    zeilen: [
      { name: 'Preisart', wert: PREISART[quote.mode] },
      { name: 'Preis', wert: preis },
      // Gespeicherte Angebote älterer Stände können Felder auslassen: dann leer statt „NaN“.
      { name: 'Anzahlung', wert: typeof quote.depositCents === 'number' ? formatCents(quote.depositCents) : '' },
      { name: 'Rest nach Anzahlung', wert: typeof quote.remainderCents === 'number' ? formatCents(quote.remainderCents) : '' },
      { name: 'Dauer', wert: typeof quote.slotMinutes === 'number' ? formatDuration(quote.slotMinutes) : '' },
      { name: 'Vorlauf', wert: typeof quote.leadTimeDays !== 'number' ? '' : quote.leadTimeDays === 1 ? '1 Tag' : `${quote.leadTimeDays} Tage` },
      { name: 'Fahrzeug vor Ort nötig', wert: typeof quote.requiresVehicleOnSite === 'boolean' ? (quote.requiresVehicleOnSite ? 'ja' : 'nein') : '' },
      { name: 'Hinweis', wert: quote.note ?? '' },
    ],
  };
}

/** Zustimmungen aus `vorgang.consents`, Bezeichnungen wie in der Gruppe `zustimmungen` (Payload). */
const ZUSTIMMUNG_NAMEN: ReadonlyArray<[keyof RecordConsents, string]> = [
  ['terms', 'AGB'],
  ['withdrawalNotice', 'Widerrufsbelehrung'],
  ['earlyStart', 'Beginn vor Ende der Widerrufsfrist'],
  ['customMade', 'Sonderanfertigung (kein Widerruf)'],
  ['deposit', 'Anzahlung'],
  ['authorization', 'Berechtigung'],
];

/** Bestätigungen aus `vorgang.payload`, nur bei `true`. */
const PAYLOAD_BESTAETIGUNGEN: ReadonlyArray<[string, string]> = [
  ['berechtigt', 'Berechtigung (vor Ort nachzuweisen)'],
  ['datenschutz', 'Datenschutzhinweis bestätigt'],
  ['consent', 'Einwilligung erteilt'],
  ['legalNoticeShown', 'Rechtlicher Hinweis angezeigt'],
];

function bestaetigungenAbschnitt(vorgang: BusinessRecord): BlattAbschnitt | undefined {
  const consents = vorgang.consents ?? {};
  const zustimmungen: BlattZeile[] = ZUSTIMMUNG_NAMEN.filter(([schluessel]) => consents[schluessel] === true).map(([, name]) => ({ name, wert: 'ja' }));
  const angaben: BlattZeile[] = PAYLOAD_BESTAETIGUNGEN.filter(([schluessel]) => vorgang.payload[schluessel] === true).map(([, name]) => ({
    name,
    wert: 'ja',
  }));
  // Prüfung der Maße aus der Kasse (REQ-34); nur bei Zylindern nach Maß gespeichert.
  const masse = massePruefungZeile(vorgang.payload);
  if (masse) angaben.push(masse);
  if (!zustimmungen.length && !angaben.length) return undefined;
  const zeilen: BlattZeile[] = [...zustimmungen];
  if (consents.at) zeilen.push({ name: 'Zeitpunkt', wert: uhr(consents.at) });
  if (consents.version) zeilen.push({ name: 'Fassung der Rechtstexte', wert: consents.version });
  zeilen.push(...angaben);
  return { titel: 'Bestätigungen des Kunden', zeilen };
}

/** Lieferhinweis aus dem Formular und Versand aus `vorgang.shipment`, nur was vorhanden ist. */
function lieferungAbschnitt(vorgang: BusinessRecord): BlattAbschnitt | undefined {
  const zeilen: BlattZeile[] = [];
  const hinweis = vorgang.payload.deliveryNote;
  if (typeof hinweis === 'string' && hinweis !== '') zeilen.push({ name: 'Lieferhinweis', wert: hinweis });
  const carrier = vorgang.shipment?.carrier;
  if (carrier) zeilen.push({ name: 'Versanddienst', wert: DIENSTLEISTER[carrier] });
  const sendungsnummer = vorgang.shipment?.trackingNumber;
  // Sendung des Kunden zur Werkstatt (FA-SHOP-03B): getrennt von der Rücksendung.
  const zuUns = vorgang.einsendeSendung;
  if (sendungsnummer) zeilen.push({ name: zuUns?.trackingNumber ? 'Sendungsnummer Rücksendung' : 'Sendungsnummer', wert: sendungsnummer, mono: true });
  if (zuUns?.trackingNumber) {
    const dienst = zuUns.carrier ? ` (${DIENSTLEISTER[zuUns.carrier]})` : '';
    zeilen.push({ name: `Sendung zur Werkstatt${dienst}`, wert: zuUns.trackingNumber, mono: true });
  }
  return zeilen.length ? { titel: 'Lieferung und Versand', zeilen } : undefined;
}

export interface VorgangsblattEingabe {
  vorgang: BusinessRecord;
  firma?: CompanyProfile;
  /** Vorschaubilder (nur Arten aus VORSCHAU_ARTEN), bereits verkleinert. */
  bilder?: BlattBild[];
  jetzt?: Date;
}

export function vorgangsblattInhalt({ vorgang, firma, bilder = [], jetzt = new Date() }: VorgangsblattEingabe): Blatt {
  const abschnitte: BlattAbschnitt[] = [];

  const kopf: BlattZeile[] = [
    { name: 'Status', wert: STATUS_LABEL[vorgang.status] ?? vorgang.status, betont: true },
    { name: 'Nächster Schritt', wert: NAECHSTER_SCHRITT[vorgang.status] ?? '' },
    { name: 'Art', wert: ART_LABEL[vorgang.kind] ?? vorgang.kind },
    { name: 'Bereich', wert: BEREICH_LABEL[vorgang.area] ?? vorgang.area },
    // Fahrzeugklasse der gemeinsamen Anfrage (FA-KERN-02B), nur wenn der Vorgang eine trägt.
    ...(fahrzeugklasseText(vorgang.payload) ? [{ name: 'Fahrzeugklasse', wert: fahrzeugklasseText(vorgang.payload)! }] : []),
    ...(vorgang.nachweis ? [{ name: 'Nachweis', wert: NACHWEIS_STAND_LABEL[vorgang.nachweis] }] : []),
    { name: 'Eingegangen', wert: uhr(vorgang.createdAt) },
  ];

  abschnitte.push({
    titel: 'Kunde',
    zeilen: [
      { name: 'Name', wert: [name(vorgang), vorgang.contact.company].filter(Boolean).join(' · ') },
      { name: 'E-Mail', wert: vorgang.contact.email ?? '' },
      { name: 'Telefon', wert: vorgang.contact.phone ?? '' },
      { name: 'Anschrift', wert: anschrift(vorgang) },
    ],
  });

  if (vorgang.appointment) {
    const termin = vorgang.appointment;
    abschnitte.push({
      titel: 'Termin',
      zeilen: [
        { name: 'Datum', wert: `${formatDate(termin.date)}, ${termin.time} Uhr`, betont: true },
        { name: 'Dauer', wert: formatDuration(termin.durationMinutes) },
        { name: 'Ort', wert: vorgangOrtText(vorgang, firma) ?? '' },
      ],
    });
  }

  if (vorgang.lines?.length) {
    // BKS PZ 88 (B28-PZ88-01) und ABUS Magtec (B28-MAGTEC-01): Die Angaben je Gruppe und Zylinder sind zu lang
    // für die schmale Spalte. Sie stehen vollständig in einem eigenen Abschnitt unter der Tabelle, Zeile für
    // Zeile über Seiten hinweg.
    const eigenerAbschnitt = (line: { productId: string }) => systemZurPosition(line.productId) !== undefined;
    abschnitte.push({
      titel: 'Positionen',
      tabelle: {
        kopf: ['Menge', 'Artikel', 'Angaben', 'Einzelpreis', 'Summe'],
        breiten: [0.1, 0.34, 0.26, 0.15, 0.15],
        rechts: [0, 3, 4],
        zeilen: vorgang.lines.map((line, index) => [
          String(line.qty),
          `${line.label}\n${positionArt(line)}`.trim(),
          eigenerAbschnitt(line) ? `Vollständig unter „Angaben zu Position ${index + 1}“` : (line.details ?? ''),
          formatCents(line.unitPriceCents),
          formatCents(line.totalCents),
        ]),
        summen: vorgang.totals
          ? [
              { name: `Versand${vorgang.totals.shippingLabel ? ` (${vorgang.totals.shippingLabel})` : ''}`, wert: formatCents(vorgang.totals.shippingCents) },
              { name: `Gesamt (enthaltene USt. ${formatCents(vorgang.totals.vatCents)})`, wert: formatCents(vorgang.totals.totalCents), betont: true },
            ]
          : undefined,
      },
    });
    vorgang.lines.forEach((line, index) => {
      if (!eigenerAbschnitt(line) || !line.details) return;
      abschnitte.push({
        titel: `Angaben zu Position ${index + 1}: ${line.label}`,
        zeilen: line.details.split('\n').map((text) => {
          const trenner = text.indexOf(': ');
          return trenner > 0 ? { name: text.slice(0, trenner), wert: text.slice(trenner + 2) } : { name: '', wert: text };
        }),
      });
    });
  }

  // Wie im Druckblatt: Bei Bestellungen ersetzen die Positionen die Zusammenfassung.
  const zusammenfassung = vorgang.kind === 'bestellung' && vorgang.lines?.length ? [] : vorgang.summary;
  zusammenfassung.forEach((teil, i) => {
    abschnitte.push({
      titel: teil.title ? `Angaben des Kunden: ${teil.title}` : i === 0 ? 'Angaben des Kunden' : 'Weitere Angaben',
      zeilen: teil.rows.map((zeile) => ({ name: zeile.label, wert: zeile.value })),
    });
  });

  // Schließplan aus dem Planer (E5-OPUS-03): der Schnappschuss, den der Server beim Eingang gebildet hat.
  const schliessplan = schnappschussAusVorgang(vorgang);
  if (schliessplan) abschnitte.push(...schliessplanAbschnitte(schliessplan));

  if (vorgang.quote) abschnitte.push(preisAbschnitt(vorgang.quote));

  if (vorgang.payment) {
    const zahlung = vorgang.payment;
    const zeilen: BlattZeile[] = [
      { name: UMFANG_LABEL[zahlung.scope], wert: formatCents(zahlung.amountCents), betont: true },
      { name: 'Zahlungsstand', wert: ZAHLUNG_LABEL[zahlung.status] },
      { name: 'Bezahlt am', wert: zahlung.paidAt ? uhr(zahlung.paidAt) : '' },
      { name: 'Erstattet', wert: zahlung.refundedCents ? formatCents(zahlung.refundedCents) : '' },
      { name: 'Zahlungsbeleg', wert: zahlung.providerRef ? `Stripe ${zahlung.providerRef}` : '', mono: true },
      { name: 'Endbetrag', wert: vorgang.totals ? formatCents(vorgang.totals.totalCents) : '' },
    ];
    abschnitte.push({ titel: 'Zahlung', zeilen });
  }

  // Auftragsweg, Gesamtpreis und Rest (FA-KERN-03).
  const weg = auftragswegZeilen(vorgang);
  if (weg.length) abschnitte.push({ titel: 'Auftragsweg und Rest', zeilen: weg.map(([name, wert]) => ({ name, wert })) });

  // Vermittlung, Partnerauszahlung und Erstattung (FA-KERN-04).
  const vermittlung = vermittlungZeilen(vorgang);
  if (vermittlung.length) abschnitte.push({ titel: 'Vermittlung und Auszahlung', zeilen: vermittlung.map(([name, wert]) => ({ name, wert })) });

  if (vorgang.approval && Object.keys(vorgang.approval).length) {
    const freigabe = vorgang.approval;
    abschnitte.push({
      titel: 'Freigabe',
      zeilen: [
        { name: 'Preis', wert: freigabe.priceCents !== undefined ? formatCents(freigabe.priceCents) : '' },
        {
          name: 'Originalschlüssel einsenden',
          wert: istEinsendung(vorgang) ? 'liegt vor (Einsendung)' : freigabe.sendInRequired === undefined ? '' : freigabe.sendInRequired ? 'ja' : 'nein',
        },
        { name: 'Hinweis an den Kunden', wert: freigabe.note ?? '' },
        { name: 'Freigegeben am', wert: freigabe.approvedAt ? uhr(freigabe.approvedAt) : '' },
      ],
    });
  }

  // Terminfreigabe der kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01).
  const terminFreigabe = vorgang.terminFreigabe;
  if (terminFreigabe && Object.keys(terminFreigabe).length) {
    abschnitte.push({
      titel: 'Terminbuchung freigegeben',
      zeilen: [
        ...freigabeZeilen(terminFreigabe).map(([name, wert]) => ({ name, wert })),
        { name: 'Hinweis an den Kunden', wert: terminFreigabe.note ?? '' },
        { name: 'Freigegeben am', wert: terminFreigabe.approvedAt ? uhr(terminFreigabe.approvedAt) : '' },
        { name: 'Gebuchter Termin', wert: terminFreigabe.bookedReference ?? '', mono: true },
      ],
    });
  }

  const bestaetigungen = bestaetigungenAbschnitt(vorgang);
  if (bestaetigungen) abschnitte.push(bestaetigungen);

  const lieferung = lieferungAbschnitt(vorgang);
  if (lieferung) abschnitte.push(lieferung);

  if (vorgang.uploads.length) {
    // Ehrlich (A-015): „Vorschau unten“ nur für Dateien, deren Bild wirklich gezeichnet wird.
    // Bilder sind nur über den Dateinamen zugeordnet; bei gleichen Namen bleibt die Zuordnung offen, dann ohne Hinweis.
    const bildNamen = new Set(bilder.map((bild) => bild.name));
    const namenAnzahl = new Map<string, number>();
    for (const datei of vorgang.uploads) namenAnzahl.set(datei.fileName, (namenAnzahl.get(datei.fileName) ?? 0) + 1);
    // Vorschaufähige Fotos: Art, Ablage und Bildtyp (wie vorschaubilder.ts, dort ohne Import hierher), von denen höchstens sechs als Bild erscheinen.
    const vorschaufaehig = vorgang.uploads.filter(
      (datei) => Boolean(datei.storageKey) && VORSCHAU_ARTEN.includes(datei.category) && VORSCHAU_BILDTYPEN.test(datei.mimeType),
    );
    const vorschauText =
      bilder.length >= vorschaufaehig.length
        ? undefined
        : bilder.length === 0
          ? 'Keine Vorschau im Blatt. Alle Fotos stehen im Backend.'
          : bilder.length === 1
            ? `Vorschau des ersten von ${vorschaufaehig.length} Fotos. Alle Fotos stehen im Backend.`
            : `Vorschau der ersten ${bilder.length} von ${vorschaufaehig.length} Fotos. Alle Fotos stehen im Backend.`;
    abschnitte.push({
      titel: 'Unterlagen',
      tabelle: {
        kopf: ['Art', 'Datei', 'Ablage'],
        breiten: [0.26, 0.5, 0.24],
        zeilen: vorgang.uploads.map((datei) => [
          // Steckplatz statt nur der Art (FA-KERN-02); ältere Dateien zeigen ihre Art.
          dateiBezeichnung(datei, KATEGORIE_LABEL),
          datei.fileName,
          datei.storageKey
            ? bildNamen.has(datei.fileName) && namenAnzahl.get(datei.fileName) === 1 && VORSCHAU_ARTEN.includes(datei.category)
              ? 'im Backend, Vorschau unten'
              : 'im Backend'
            : 'nicht gespeichert',
        ]),
      },
      text: vorschauText,
      bilder: bilder.length ? bilder : undefined,
    });
  }

  if (vorgang.timeline?.length) {
    const WER = { kunde: 'Kunde', team: 'Team', system: 'System' } as const;
    abschnitte.push({
      titel: 'Verlauf',
      zeilen: vorgang.timeline.map((eintrag) => ({ name: `${uhr(eintrag.at)} · ${WER[eintrag.actor] ?? eintrag.actor}`, wert: eintrag.message })),
    });
  }

  abschnitte.push(
    vorgang.internalNotes.length
      ? { titel: 'Interne Notizen', zeilen: vorgang.internalNotes.map((notiz) => ({ name: uhr(notiz.at), wert: notiz.message })) }
      : { titel: 'Interne Notizen', text: 'Keine Notizen.' },
  );

  return {
    titel: `Vorgangsblatt ${vorgang.reference}`,
    nummer: vorgang.reference,
    stand: jetzt,
    kopf,
    abschnitte,
    fuss: FUSS,
  };
}

/** Dateiname für Anhang und Abruf, nur sichere Zeichen. */
export function vorgangsblattDateiname(referenz: string): string {
  return `Vorgangsblatt-${referenz.replace(/[^A-Za-z0-9-]/g, '')}.pdf`;
}
