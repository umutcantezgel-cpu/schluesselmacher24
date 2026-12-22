/* Gemeinsame Bausteine der Mailvorlagen. Reine Funktionen, relative Importe. */

import { auftragswegVon, faelligZeilen, istPartnerAnfrage, terminortZeile } from '../../auftragsweg';
import { formatCents, formatDate, formatDateTime, formatDuration } from '../../format';
import { vorgangOrtText, werkstattAnschrift } from '../../terminort';
import type { AreaKey, BusinessRecord, CompanyProfile, EinsendeEinstellungen, PaymentInfo, RecordKind } from '../../types';
import type { Baustein } from '../html';

/** Was jede Vorlage über die Umgebung wissen muss. */
export interface VorlagenKontext {
  /** Absolute Adresse der Seite, ohne Schrägstrich am Ende. */
  site: string;
  /** Für den Fuß — nur echte Firmendaten erscheinen. */
  firma?: CompanyProfile;
  /**
   * Einsende-Varianten aus den Einstellungen (FA-SHOP-03). Fehlen sie, nennen die Mails keine Haftungsbeträge
   * und die Varianten mit ihrem Standardnamen.
   */
  sendIn?: Pick<EinsendeEinstellungen, 'varianten'>;
}

export const ART_LABEL: Record<RecordKind, string> = {
  bestellung: 'Bestellung',
  termin: 'Termin',
  anfrage: 'Anfrage',
  projekt: 'Projektanfrage',
  partner: 'Partner-Bewerbung',
};

export const BEREICH_LABEL: Record<AreaKey, string> = {
  autoschluessel: 'Autoschlüssel',
  'schluessel-nach-vorlage': 'Schlüssel nach Vorlage',
  'schluessel-nach-code': 'Schlüssel nach Code',
  'gleichschliessende-zylinder': 'Gleichschließende Zylinder',
  schliessanlagen: 'Schließanlagen',
  'elektronische-zutrittsloesungen': 'Elektronische Zutrittslösungen',
  'tuer-und-schliesstechnik': 'Tür- und Schließtechnik',
  sicherheitstechnik: 'Sicherheitstechnik',
  'service-und-termin': 'Service und Termin',
};

export const ZAHLUNG_LABEL: Record<PaymentInfo['status'], string> = {
  offen: 'offen',
  bezahlt: 'bezahlt',
  fehlgeschlagen: 'nicht abgeschlossen',
  erstattet: 'erstattet',
  'teilweise-erstattet': 'teilweise erstattet',
};

export const UMFANG_LABEL: Record<PaymentInfo['scope'], string> = {
  anzahlung: 'Anzahlung',
  gesamt: 'Gesamtbetrag',
};

/** Absolute Adresse ohne Schrägstrich am Ende. */
export function ohneSchraegstrich(url: string): string {
  return url.replace(/\/+$/, '');
}

/** Persönlicher Link zum Vorgang — nur mit dem Link-Schlüssel abrufbar. */
export function vorgangsLink(site: string, id: string, token: string): string {
  return `${ohneSchraegstrich(site)}/bestellung/${encodeURIComponent(id)}?t=${encodeURIComponent(token)}`;
}

/** Statusabfrage mit Vorgangsnummer und E-Mail-Adresse. */
export function statusLink(site: string): string {
  return `${ohneSchraegstrich(site)}/service-und-termin/terminstatus`;
}

/**
 * Termin, Dauer und Ort. Mit den Firmendaten (`kontext.firma`) nennt der Ort
 * die Anschrift der Werkstatt (Erg. Leitfaden §1).
 */
export function terminZeilen(vorgang: BusinessRecord, firma?: CompanyProfile): Array<[string, string]> {
  const termin = vorgang.appointment;
  if (!termin) return [];
  return [
    ['Termin', `${formatDate(termin.date)}, ${termin.time} Uhr`],
    ['Dauer', formatDuration(termin.durationMinutes)],
    ['Ort', vorgangOrtText(vorgang, firma) ?? ''],
  ];
}

/**
 * Terminort vor der Zahlung (FA-KERN-03): „Ihr Termin: in unserer Werkstatt in Wetzlar“ oder der
 * vermittelte Partnertermin, dazu Gesamtpreis oder Preisrahmen und im Direktweg der Rest beim Termin.
 * Nur bei Autoschlüssel-Terminen und Partner-Anfragen, sonst `null`.
 */
export function terminortAngaben(
  vorgang: BusinessRecord,
  firma?: CompanyProfile,
): { zeile: string; felder: Array<[string, string]> } | null {
  if (vorgang.kind !== 'termin' && !istPartnerAnfrage(vorgang)) return null;
  const weg = auftragswegVon(vorgang) ?? 'partner';
  const zeile = `${terminortZeile(weg, werkstattAnschrift(firma)?.city, vorgang.appointment?.location)}.`;
  if (!vorgang.quote) return { zeile, felder: [] };
  // „Jetzt fällig“ steht schon in den Zahlungszeilen (Anzahlung oder Gesamtbetrag).
  const felder = faelligZeilen(weg, vorgang.quote)
    .filter((z) => !z.label.startsWith('Jetzt fällig'))
    .map((z): [string, string] => [z.label, z.value]);
  return { zeile, felder };
}

export function zahlungsZeilen(vorgang: BusinessRecord): Array<[string, string]> {
  const zahlung = vorgang.payment;
  if (!zahlung) return [];
  const zeilen: Array<[string, string]> = [
    [UMFANG_LABEL[zahlung.scope], formatCents(zahlung.amountCents)],
    ['Zahlungsstand', ZAHLUNG_LABEL[zahlung.status]],
  ];
  if (zahlung.paidAt) zeilen.push(['Bezahlt am', formatDateTime(zahlung.paidAt)]);
  return zeilen;
}

/** Positionen nur mit Bezeichnung — nie mit Code oder Maßen (`details`). */
export function positionsZeilen(vorgang: BusinessRecord): Array<[string, string]> {
  const zeilen: Array<[string, string]> = (vorgang.lines ?? []).map((line) => [
    `${line.qty} × ${line.label}`,
    formatCents(line.totalCents),
  ]);
  if (vorgang.totals) {
    zeilen.push(
      [`Versand${vorgang.totals.shippingLabel ? ` (${vorgang.totals.shippingLabel})` : ''}`, formatCents(vorgang.totals.shippingCents)],
      ['Gesamtbetrag', formatCents(vorgang.totals.totalCents)],
      ['Enthaltene Umsatzsteuer', formatCents(vorgang.totals.vatCents)],
    );
  }
  return zeilen;
}

/** Fehlender Nachweis (E-07): Hinweis und Knopf mit dem neuen persönlichen Link zur Vorgangsseite. */
export function nachweisHochladen(link: string): Baustein[] {
  return [
    { art: 'absatz', text: 'Fehlt uns noch ein Nachweis, laden Sie ihn bitte über diesen persönlichen Link hoch:' },
    { art: 'knopf', href: link, label: 'Nachweis hochladen' },
    { art: 'absatz', text: 'Der Link ersetzt frühere Links zu Ihrem Vorgang. Bitte geben Sie ihn nicht weiter.' },
  ];
}

export const ANTWORT_HINWEIS: Baustein = {
  art: 'absatz',
  text: 'Fragen? Antworten Sie einfach auf diese E-Mail und nennen Sie Ihre Vorgangsnummer.',
};
