/* ==========================================================================
   Zahlungszustand für die Kundenseite (/bestellung/[id])
   Reine Funktion: Welcher Hinweis erscheint, und darf der Kunde (erneut)
   bezahlen? Gilt für Bestellungen, Termine und freigegebene Fotoanfragen
   („Schlüssel nach Vorlage“: Mit der Zahlung erteilt der Kunde den Auftrag).
   ========================================================================== */

import { formatDateTime, formatTime } from '@/lib/format';
import { PARTNER_NICHT_ZUSTANDE, istPartnerAnfrage } from '@/lib/auftragsweg';
import { istFotoanfrage } from '@/lib/foto-freigabe';
import type { BusinessRecord } from '@/lib/types';

import { VERLAUF } from './uebergaenge';

export interface ZahlungsAnsicht {
  ton: 'info' | 'success' | 'warning' | 'danger';
  titel: string;
  text: string;
  /** Knopf „Jetzt bezahlen“ bzw. „Erneut bezahlen“ anzeigen. */
  knopf?: 'jetzt' | 'erneut';
  /** Termin verfallen: Link zur neuen Buchung anzeigen. */
  neuBuchen?: boolean;
}

export interface AnsichtsUmfeld {
  /** Ist die Online-Zahlung eingerichtet? */
  online: boolean;
  /** Der Kunde hat auf der Zahlungsseite abgebrochen (`abbruch=1`). */
  abbruch: boolean;
  /** Der Kunde kommt gerade von der Zahlungsseite zurück (`rueckkehr=1`). */
  rueckkehr: boolean;
  jetzt: Date;
}

/** Wie lange ein Termin ohne Checkout-Sitzung noch bezahlt werden kann. */
export const TERMIN_OHNE_SITZUNG_MINUTEN = 45;

/**
 * Termin aus der Zeit ohne Online-Zahlung: Er wartet auf die Angaben des Betriebs zur Anzahlung und verfällt nicht, auch
 * wenn die Online-Zahlung inzwischen eingerichtet ist (E-08).
 */
export function terminOhneAnbindung(vorgang: BusinessRecord): boolean {
  return vorgang.kind === 'termin'
    && !vorgang.payment?.checkoutSessionId
    && vorgang.timeline.some((eintrag) => eintrag.message === VERLAUF.ohneAnbindung);
}

/** Darf für diesen Termin noch eine Zahlungsseite geöffnet werden? */
export function terminNochBezahlbar(vorgang: BusinessRecord, jetzt: Date): boolean {
  if (vorgang.kind !== 'termin' || vorgang.status !== 'neu') return false;
  const ablauf = vorgang.payment?.expiresAt;
  if (vorgang.payment?.checkoutSessionId) return Boolean(ablauf && Date.parse(ablauf) > jetzt.getTime());
  return jetzt.getTime() - Date.parse(vorgang.createdAt) < TERMIN_OHNE_SITZUNG_MINUTEN * 60 * 1000;
}

export function zahlungsAnsicht(vorgang: BusinessRecord, umfeld: AnsichtsUmfeld): ZahlungsAnsicht | null {
  const zahlung = vorgang.payment;
  if (!zahlung) return null;
  const termin = vorgang.kind === 'termin';
  const foto = istFotoanfrage(vorgang);
  // Partnerweg (FA-KERN-03): Termin mit Gesamtbetrag oder freigegebene Partner-Anfrage.
  const partnerAnfrage = istPartnerAnfrage(vorgang);
  const gesamtTermin = termin && zahlung.scope === 'gesamt';
  // „Nicht möglich“ beendet den Vorgang wie eine Stornierung: keine offene Zahlung mehr anzeigen.
  if (vorgang.status === 'nicht-moeglich' && zahlung.status !== 'bezahlt' && zahlung.status !== 'erstattet' && zahlung.status !== 'teilweise-erstattet') return null;
  const storniert = vorgang.status === 'storniert';

  if (zahlung.status === 'bezahlt') {
    if (!umfeld.rueckkehr) return null;
    const text = gesamtTermin || partnerAnfrage
      ? 'Ihre Zahlung ist eingegangen. Damit ist Ihr Auftrag verbindlich.'
      : termin
        ? 'Ihre Anzahlung ist eingegangen.'
        : foto
        ? 'Ihre Zahlung ist eingegangen. Damit ist Ihr Auftrag erteilt.'
        : 'Ihre Zahlung ist eingegangen.';
    return { ton: 'success', titel: 'Vielen Dank', text };
  }
  // Erstattet, ganz oder teilweise (FA-KERN-04): Den Stand nennt die Vorgangsseite in einem eigenen Satz.
  if (zahlung.status === 'erstattet' || zahlung.status === 'teilweise-erstattet') return null;

  // Storniert gilt vor allem anderen, auch ohne Online-Zahlung (M-2112b).
  if (storniert) {
    // Partnerweg (FA-KERN-03): Gesamtbetrag statt Anzahlung, kein reserviertes Zeitfenster.
    if (gesamtTermin) {
      return { ton: 'danger', titel: 'Auftrag storniert', text: 'Dieser Auftrag ist storniert. Gern können Sie ihn neu buchen.', neuBuchen: true };
    }
    return termin
      ? { ton: 'danger', titel: 'Termin nicht mehr reserviert', text: 'Dieser Termin ist storniert. Gern können Sie einen neuen Termin buchen.', neuBuchen: true }
      : { ton: 'danger', titel: 'Storniert', text: 'Eine Zahlung ist nicht mehr nötig. Sie müssen nichts mehr tun.' };
  }

  if (!umfeld.online || (vorgang.status === 'neu' && terminOhneAnbindung(vorgang))) {
    if (zahlung.status !== 'offen') return null;
    return {
      ton: 'info',
      titel: 'Zahlung noch offen',
      text: 'Ihre Angaben sind gespeichert. Sie müssen jetzt nichts tun. Wir melden uns bei Ihnen mit den Angaben zur Zahlung.',
    };
  }

  // Fotoanfrage: Bezahlt wird nur, solange sie freigegeben ist (nicht bei Rückfrage oder Absage).
  if ((foto || partnerAnfrage) && vorgang.status !== 'freigegeben') {
    return zahlung.status === 'offen'
      ? { ton: 'info', titel: 'Zahlung derzeit nicht möglich', text: 'Wir prüfen Ihre Anfrage noch einmal und melden uns bei Ihnen.' }
      : null;
  }

  if (zahlung.status === 'fehlgeschlagen') {
    // Ein Termin, den das Team schon bearbeitet, bleibt bestehen (Übergang ohne Storno): kein Aufruf zum
    // Neubuchen, sondern derselbe Satz wie in der Mail (E6-OPUS-04).
    if (gesamtTermin) {
      return vorgang.status !== 'neu'
        ? { ton: 'warning', titel: 'Zahlung nicht eingegangen', text: 'Ihre Zahlung ist nicht eingegangen. Wir melden uns bei Ihnen zum weiteren Vorgehen.' }
        : { ton: 'danger', titel: 'Zahlung nicht eingegangen', text: PARTNER_NICHT_ZUSTANDE, neuBuchen: true };
    }
    if (termin && vorgang.status !== 'neu') {
      return { ton: 'warning', titel: 'Anzahlung nicht eingegangen', text: 'Die Anzahlung ist nicht eingegangen. Wir melden uns bei Ihnen zum weiteren Vorgehen.' };
    }
    return termin
      ? { ton: 'danger', titel: 'Anzahlung nicht abgeschlossen', text: 'Die Anzahlung ist nicht eingegangen. Bitte buchen Sie den Termin neu.', neuBuchen: true }
      : { ton: 'danger', titel: 'Zahlung nicht abgeschlossen', text: 'Die Zahlung ist nicht abgeschlossen. Sie können es mit dem Knopf unten noch einmal versuchen.', knopf: 'erneut' };
  }

  // Zahlung offen.
  if (umfeld.rueckkehr) {
    return {
      ton: 'info',
      titel: 'Zahlung wird bestätigt',
      text:
        'Sie kommen von der Zahlungsseite zurück. Die Bestätigung kann einige Augenblicke dauern, bei Lastschrift '
        + 'auch einige Tage. Laden Sie die Seite später neu. Wir schreiben Ihnen außerdem eine E-Mail.',
    };
  }

  if (termin) {
    // Ein Termin, den das Team schon bearbeitet, wird nicht neu gebucht (E6-OPUS-04, wie bei „fehlgeschlagen“).
    if (vorgang.status !== 'neu') {
      if (gesamtTermin) {
        return { ton: 'info', titel: 'Zahlung offen', text: 'Ihr Auftrag wird bereits bearbeitet. Zur Zahlung melden wir uns bei Ihnen.' };
      }
      return { ton: 'info', titel: 'Anzahlung offen', text: 'Ihr Termin wird bereits bearbeitet. Zur Anzahlung melden wir uns bei Ihnen.' };
    }
    if (!terminNochBezahlbar(vorgang, umfeld.jetzt)) {
      if (gesamtTermin) return { ton: 'danger', titel: 'Zahlung nicht eingegangen', text: PARTNER_NICHT_ZUSTANDE, neuBuchen: true };
      return {
        ton: 'danger',
        titel: 'Reservierung abgelaufen',
        text: 'Die Anzahlung ist nicht rechtzeitig eingegangen. Das Zeitfenster wird wieder freigegeben. Bitte buchen Sie den Termin neu.',
        neuBuchen: true,
      };
    }
    const bis = zahlung.expiresAt ? ` bis ${formatTime(zahlung.expiresAt)} Uhr` : '';
    if (gesamtTermin) {
      return {
        ton: umfeld.abbruch ? 'warning' : 'info',
        titel: umfeld.abbruch ? 'Zahlung abgebrochen' : 'Gesamtbetrag noch offen',
        text: `Ihr Auftrag ist${bis} vorgemerkt. Verbindlich wird er erst mit Ihrer Zahlung des Gesamtbetrags.`,
        knopf: 'jetzt',
      };
    }
    return {
      ton: umfeld.abbruch ? 'warning' : 'info',
      titel: umfeld.abbruch ? 'Zahlung abgebrochen' : 'Anzahlung noch offen',
      text: `Ihr Termin ist${bis} reserviert. Ohne Anzahlung geben wir das Zeitfenster danach wieder frei.`,
      knopf: 'jetzt',
    };
  }

  const abgelaufen = Boolean(zahlung.expiresAt && Date.parse(zahlung.expiresAt) <= umfeld.jetzt.getTime());
  // Fotoanfrage: Gespeichert ist die Freigabe; erst die Zahlung löst den Auftrag aus (Erg. Leitfaden §2).
  const gespeichert = foto ? 'Ihre Freigabe bleibt bestehen.' : 'Ihre Bestellung ist gespeichert.';
  if (umfeld.abbruch) {
    return { ton: 'warning', titel: 'Zahlung abgebrochen', text: `${gespeichert} Sie können die Zahlung jederzeit fortsetzen.`, knopf: 'jetzt' };
  }
  if (abgelaufen) {
    return { ton: 'warning', titel: 'Zahlungslink abgelaufen', text: `${gespeichert} Bitte starten Sie die Zahlung noch einmal.`, knopf: 'erneut' };
  }
  if (!zahlung.checkoutSessionId && partnerAnfrage) {
    return {
      ton: 'info',
      titel: 'Freigegeben, Zahlung offen',
      text: 'Wir können Ihren Auftrag über einen Partnerbetrieb ausführen. Verbindlich wird er mit Ihrer Zahlung des Gesamtbetrags.',
      knopf: 'jetzt',
    };
  }
  if (!zahlung.checkoutSessionId) {
    return foto
      ? {
          ton: 'info',
          titel: 'Freigegeben, Zahlung offen',
          text:
            'Wir können Ihren Schlüssel anfertigen. Mit der Zahlung erteilen Sie den Auftrag. Erst danach fertigen wir.',
          knopf: 'jetzt',
        }
      : { ton: 'warning', titel: 'Zahlung noch offen', text: 'Sie haben noch nicht bezahlt. Bitte starten Sie die Zahlung mit dem Knopf unten.', knopf: 'jetzt' };
  }
  const bis = zahlung.expiresAt ? ` Der Zahlungslink gilt bis ${formatDateTime(zahlung.expiresAt)} Uhr.` : '';
  return {
    ton: 'info',
    titel: 'Zahlung noch offen',
    text: foto
      ? `Mit der Zahlung erteilen Sie den Auftrag. Wir fertigen erst, wenn Ihre Zahlung da ist.${bis}`
      : `Wir fertigen erst, wenn Ihre Zahlung da ist.${bis}`,
    knopf: 'jetzt',
  };
}
