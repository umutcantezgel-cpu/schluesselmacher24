'use server';

import { getRecord, vorgangAendern } from '@/lib/data';
import { createPayment, paymentStatus } from '@/lib/integrations';
import { checkoutAbrufen } from '@/lib/integrations/stripe';
import { PARTNER_ZAHLUNG, istPartnerAnfrage } from '@/lib/auftragsweg';
import { FOTOANFRAGE_ZAHLUNG, istFotoanfrage } from '@/lib/foto-freigabe';
import { verifyAccessToken } from '@/lib/server/access-token';
import { neuBuchenWeg } from '@/lib/server/autoschluessel-buchung';
import { OHNE_SPEICHER } from '@/lib/server/ohne-speicher';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest } from '@/lib/server/rate-limit';
import { terminNochBezahlbar, terminOhneAnbindung } from '@/lib/zahlung/ansicht';
import { sitzungVerbuchen } from '@/lib/zahlung/verbuchen';
import type { BusinessRecord } from '@/lib/types';
import { istVorschauMitVerwaltung } from '@/lib/umgebung';

export interface ZahlungFortsetzenErgebnis {
  ok: boolean;
  /** Zahlungsseite, auf die der Browser weitergeleitet wird. */
  url?: string;
  meldung?: string;
  /**
   * Termin verfallen: Adresse für eine neue Buchung — beim Termin aus einer Freigabe deren Buchungsseite
   * (persönlicher Link der Anfrage), sonst der Assistent (B28-AUTO-01B).
   */
  neuBuchen?: string;
  /** Termin aus einer Freigabe, deren Link nicht mehr gilt: Weg zum Kontakt statt einer neuen Buchung. */
  kontakt?: string;
}

const UNGUELTIG = 'Dieser Link ist ungültig. Bitte nutzen Sie den Link aus Ihrer Bestätigung.';
const FEHLER = 'Die Zahlung konnte gerade nicht gestartet werden. Bitte versuchen Sie es in einigen Minuten erneut.';
const ABGELAUFEN = 'Die Reservierung ist abgelaufen – bitte buchen Sie den Termin neu.';

/**
 * Antwort, wenn ein Termin neu gebucht werden muss: mit Weg zur Buchung, beim Termin aus einer Freigabe, deren
 * Link nicht mehr gilt, mit Hinweis und Weg zum Kontakt (B28-AUTO-01B).
 */
async function neuBuchenAntwort(
  vorgang: BusinessRecord,
  token: string,
  meldung: string,
  ohneLink: string,
): Promise<ZahlungFortsetzenErgebnis> {
  const weg = await neuBuchenWeg(vorgang, token);
  return weg.art === 'link'
    ? { ok: false, meldung, neuBuchen: weg.href }
    : { ok: false, meldung: `${ohneLink} ${weg.text}`, kontakt: weg.href };
}

/**
 * „Jetzt bezahlen“ / „Erneut bezahlen“ auf der Bestellseite.
 *
 * Eine offene Zahlungsseite wird wiederverwendet — so entsteht keine zweite.
 * Ist sie abgelaufen, startet bei Bestellungen eine neue; ein Termin muss neu
 * gebucht werden, weil sein Zeitfenster dann wieder frei ist. Eine
 * Fotoanfrage lässt sich nur bezahlen, solange sie freigegeben ist — mit der
 * Zahlung erteilt der Kunde den Auftrag.
 */
export async function zahlungFortsetzen(eingabe: { recordId: string; token: string }): Promise<ZahlungFortsetzenErgebnis> {
  // Vorschau mit Verwaltung: keine Zahlung starten, nichts am Vorgang ändern (wie createRecord). Im Schaufenster
  // gibt es ohnehin keinen Vorgang zum Link.
  if (istVorschauMitVerwaltung()) return { ok: false, meldung: OHNE_SPEICHER };
  if (!(await allowRequest(LIMITS.zahlung))) return { ok: false, meldung: RATE_LIMIT_MESSAGE };
  const { recordId, token } = eingabe ?? {};
  if (typeof recordId !== 'string' || typeof token !== 'string' || recordId.length > 40) {
    return { ok: false, meldung: UNGUELTIG };
  }

  const vorgang = await getRecord(recordId);
  if (!vorgang || !verifyAccessToken(token, vorgang.accessTokenHash)) return { ok: false, meldung: UNGUELTIG };

  const zahlung = vorgang.payment;
  if (!zahlung) return { ok: false, meldung: 'Hierfür ist keine Online-Zahlung vorgesehen.' };
  // „Teilweise erstattet“ (FA-KERN-04) ist ebenfalls schon bezahlt.
  if (zahlung.status === 'bezahlt' || zahlung.status === 'erstattet' || zahlung.status === 'teilweise-erstattet') {
    return { ok: false, meldung: 'Das ist bereits bezahlt. Sie müssen nichts mehr tun.' };
  }
  const termin = vorgang.kind === 'termin';
  if (vorgang.status === 'storniert') {
    return termin
      ? neuBuchenAntwort(vorgang, token, 'Dieser Termin ist storniert.', 'Dieser Termin ist storniert.')
      : { ok: false, meldung: 'Das ist storniert. Eine Zahlung ist nicht mehr möglich.' };
  }
  if (vorgang.status === 'nicht-moeglich') {
    return { ok: false, meldung: 'Hierfür ist gerade keine Zahlung möglich. Bitte rufen Sie uns an, wenn Sie etwas anderes erwartet haben.' };
  }
  const foto = istFotoanfrage(vorgang);
  // Partner-Anfrage ohne Festpreis (FA-KERN-03): bezahlt wird erst nach der Freigabe mit Gesamtpreis.
  const partnerAnfrage = istPartnerAnfrage(vorgang);
  if ((foto || partnerAnfrage) && vorgang.status !== 'freigegeben') {
    return { ok: false, meldung: 'Für diese Anfrage ist derzeit keine Zahlung möglich. Wir melden uns bei Ihnen.' };
  }
  if (!paymentStatus().configured) {
    return { ok: false, meldung: 'Die Online-Zahlung ist derzeit nicht verfügbar. Wir melden uns mit den Zahlungsinformationen.' };
  }

  try {
    if (zahlung.checkoutSessionId) {
      const session = await checkoutAbrufen(zahlung.checkoutSessionId);
      if (session.status === 'open' && session.url) return { ok: true, url: session.url };
      // Nach einer gescheiterten Lastschrift bleibt die Sitzung „complete“ —
      // dann braucht es eine neue (beim Termin: neu buchen, siehe unten).
      if (session.status === 'complete' && zahlung.status !== 'fehlgeschlagen') {
        // Schon bezahlt (oder bei der Bank unterwegs) — den Stand gleich verbuchen.
        await sitzungVerbuchen(`rueckkehr:${session.id}`, 'checkout.session.completed', session).catch((error) => {
          console.error('[zahlung] Abgeschlossene Sitzung nicht verbucht', error);
        });
        return {
          ok: false,
          meldung:
            session.payment_status === 'unpaid'
              ? 'Ihre Zahlung ist eingeleitet; die Bestätigung der Bank steht noch aus.'
              : 'Ihre Zahlung ist bereits eingegangen.',
        };
      }
    }

    // Ein Termin, den das Team schon bearbeitet, wird nicht neu gebucht (E6-OPUS-04, wie auf der Vorgangsseite), ebenso
    // ein Termin aus der Zeit ohne Online-Zahlung.
    if (termin && (vorgang.status !== 'neu' || terminOhneAnbindung(vorgang))) {
      return { ok: false, meldung: 'Ihr Termin wird bereits bearbeitet. Zur Anzahlung melden wir uns bei Ihnen.' };
    }
    // Neue Zahlungsseite — beim Termin nur, solange er reserviert ist.
    if (termin && (zahlung.status !== 'offen' || !terminNochBezahlbar(vorgang, new Date()) || zahlung.checkoutSessionId)) {
      return await neuBuchenAntwort(vorgang, token, ABGELAUFEN, 'Die Reservierung ist abgelaufen.');
    }

    const ergebnis = await createPayment({
      recordId: vorgang.id,
      reference: vorgang.reference,
      recordKind: vorgang.kind,
      amountCents: zahlung.amountCents,
      scope: zahlung.scope,
      // Partnerweg (FA-KERN-03): Gesamtbetrag, nie nur die Anzahlung.
      description:
        zahlung.scope === 'gesamt' && (termin || partnerAnfrage)
          ? PARTNER_ZAHLUNG
          : termin
            ? 'Anzahlung Autoschlüssel-Termin'
            : foto
              ? FOTOANFRAGE_ZAHLUNG
              : 'Bestellung',
      accessToken: token,
      customerEmail: vorgang.contact.email,
      lines: vorgang.lines,
      shipping: vorgang.totals ? { label: vorgang.totals.shippingLabel, cents: vorgang.totals.shippingCents } : undefined,
      appointment: vorgang.appointment,
    });
    if (!ergebnis.redirectUrl || !ergebnis.checkoutSessionId) return { ok: false, meldung: ergebnis.message };

    const at = new Date().toISOString();
    await vorgangAendern(vorgang.id, (v) => {
      if (!v.payment || v.payment.status === 'bezahlt' || v.payment.status === 'erstattet' || v.payment.status === 'teilweise-erstattet') return null;
      return {
        payment: {
          ...v.payment,
          status: 'offen',
          checkoutSessionId: ergebnis.checkoutSessionId,
          expiresAt: ergebnis.expiresAt,
          ...(ergebnis.providerRef ? { providerRef: ergebnis.providerRef } : {}),
        },
        timeline: [...v.timeline, { at, actor: 'system', message: 'Online-Zahlung erneut gestartet.' }],
      };
    });
    return { ok: true, url: ergebnis.redirectUrl };
  } catch (error) {
    console.error('[zahlung] Zahlung nicht fortgesetzt', error);
    return { ok: false, meldung: FEHLER };
  }
}
