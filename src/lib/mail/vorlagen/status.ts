/**
 * Statusmails aus dem Backend: Das Team setzt einen neuen Status, der Kunde
 * erfährt es per Mail — auf Wunsch mit einer kurzen Nachricht des Teams.
 * Bei Fotoanfragen („Schlüssel nach Vorlage“) kommen Freigabe, Rückfrage und
 * Absage aus der eigenen Vorlage `./freigabe`.
 */

import { istPartnerAnfrage } from '../../auftragsweg';
import { istAutoschluesselAnfrage } from '../../autoschluessel-anfrage';
import { istEinsendung } from '../../einsenden/vorgang';
import { istFotoanfrage } from '../../foto-freigabe';
import { zahlungEingegangen } from '../../partner/vermittlung';
import type { BusinessRecord, ShipmentCarrier } from '../../types';
import { anrede, baueMail, type Baustein, type MailInhalt } from '../html';
import { freigabeMail } from './freigabe';
import { partnerFreigabeMail } from './partner-freigabe';
import { terminFreigabeMail } from './termin-freigabe';
import { ANTWORT_HINWEIS, nachweisHochladen, statusLink, terminZeilen, type VorlagenKontext } from './gemeinsam';
import { vorgangskopf } from './herkunft';

/** Status, zu denen der Kunde eine Mail erhält. */
export const STATUS_MIT_MAIL = ['freigegeben', 'nicht-moeglich', 'wartet-auf-kunde', 'terminiert', 'versendet', 'storniert'] as const;
export type StatusMitMail = (typeof STATUS_MIT_MAIL)[number];

/** Ergebnis der Foto-Prüfung — im Mailprotokoll als Art „freigabe“ vermerkt. */
export const FREIGABE_STATUS = ['freigegeben', 'nicht-moeglich'] as const;

export function mailArtZumStatus(status: StatusMitMail): 'freigabe' | 'status' {
  return (FREIGABE_STATUS as readonly string[]).includes(status) ? 'freigabe' : 'status';
}

export function istStatusMitMail(status: string): status is StatusMitMail {
  return (STATUS_MIT_MAIL as readonly string[]).includes(status);
}

/** Name des Versanddienstleisters für Kundentexte, Mails und Vorgangsblatt. */
export const DIENSTLEISTER: Record<ShipmentCarrier, string> = {
  dhl: 'DHL',
  dpd: 'DPD',
  'deutsche-post': 'Deutsche Post',
  hermes: 'Hermes',
  gls: 'GLS',
  ups: 'UPS',
  sonstige: 'Versanddienstleister',
};

/** Öffentliche Sendungsverfolgung des Dienstleisters — soweit es eine feste Adresse gibt. */
export function verfolgungsLink(carrier: ShipmentCarrier | undefined, nummer: string | undefined): string | null {
  if (!carrier || !nummer) return null;
  const nr = encodeURIComponent(nummer.trim());
  switch (carrier) {
    case 'dhl':
    case 'deutsche-post':
      return `https://www.dhl.de/de/privatkunden/pakete-empfangen/verfolgen.html?piececode=${nr}`;
    case 'dpd':
      return `https://tracking.dpd.de/status/de_DE/parcel/${nr}`;
    case 'hermes':
      return `https://www.myhermes.de/empfangen/sendungsverfolgung/sendungsinformation#${nr}`;
    case 'gls':
      return `https://gls-group.com/DE/de/paketverfolgung?match=${nr}`;
    case 'ups':
      return `https://www.ups.com/track?loc=de_DE&tracknum=${nr}`;
    default:
      return null;
  }
}

export interface StatusMailDaten {
  vorgang: BusinessRecord;
  status: StatusMitMail;
  /** Optionale Nachricht des Teams aus dem Backend. */
  nachricht?: string;
  kontext: VorlagenKontext;
  /** Freigabe einer Fotoanfrage: persönlicher Link zur Zahlung — nur mit Online-Zahlung. */
  zahlungsLink?: string;
  /** Freigabe mit Einsendung: Anschrift der Werkstatt (`einsendeAnschrift`). */
  einsendeAnschrift?: string[];
  /** Freigabe einer kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01): persönlicher Link zur Terminbuchung. */
  terminLink?: string;
  /** Rückfrage bei fehlendem Nachweis (E-07): persönlicher Link zur Vorgangsseite mit dem Hochladen. */
  nachweisLink?: string;
}

export function statusMail({ vorgang, status, nachricht, kontext, zahlungsLink, einsendeAnschrift, terminLink, nachweisLink }: StatusMailDaten): MailInhalt {
  // Kostenlose Autoschlüssel-Anfrage (B28-AUTO-01): verbindlicher Preis und Link zur Terminbuchung bzw. Absage.
  if (istAutoschluesselAnfrage(vorgang) && (status === 'freigegeben' || status === 'nicht-moeglich')) {
    return terminFreigabeMail({ vorgang, ergebnis: status, nachricht, kontext, terminLink });
  }
  if (istFotoanfrage(vorgang) && (status === 'freigegeben' || status === 'nicht-moeglich' || status === 'wartet-auf-kunde')) {
    return freigabeMail({ vorgang, ergebnis: status, nachricht, kontext, zahlungsLink, einsendeAnschrift, nachweisLink });
  }
  // Partner-Anfrage ohne Festpreis (FA-KERN-03): Gesamtpreis und persönlicher Zahlungslink.
  if (istPartnerAnfrage(vorgang) && status === 'freigegeben') {
    return partnerFreigabeMail({ vorgang, nachricht, kontext, zahlungsLink });
  }

  const bausteine: Baustein[] = [];
  let anlass: string;

  switch (status) {
    // Freigabe und Absage gibt es nur bei Fotoanfragen (oben); dies ist der Rückfall für andere Vorgänge.
    case 'freigegeben':
      anlass = 'Anfrage freigegeben';
      bausteine.push({
        art: 'absatz',
        text: 'wir haben Ihre Anfrage geprüft. Die Anfertigung ist möglich. Sie müssen jetzt nichts tun, wir melden uns mit dem nächsten Schritt.',
      });
      break;
    case 'nicht-moeglich':
      anlass = 'Ergebnis Ihrer Anfrage';
      bausteine.push({
        art: 'absatz',
        text: 'wir haben Ihre Anfrage geprüft. Leider können wir diesen Schlüssel nicht anfertigen. Sie müssen nichts weiter tun.',
      });
      break;
    case 'wartet-auf-kunde':
      anlass = 'Wir brauchen noch etwas von Ihnen';
      bausteine.push({
        art: 'absatz',
        text: nachweisLink
          ? 'wir brauchen noch etwas von Ihnen. Haben wir Ihnen eine Frage gestellt, antworten Sie einfach auf diese E-Mail.'
          : 'wir brauchen noch eine Angabe von Ihnen. Bitte antworten Sie einfach auf diese E-Mail.',
      });
      break;
    case 'terminiert':
      anlass = 'Ihr Termin steht';
      bausteine.push({ art: 'absatz', text: 'Ihr Termin ist bei uns verbindlich eingeplant.' });
      break;
    case 'versendet': {
      anlass = 'Sendung unterwegs';
      // Foto-Anfrage und Einsendung (E6-OPUS-04, G-25): Es kommen Schlüssel zurück, keine Bestellung.
      const versandText = istFotoanfrage(vorgang)
        ? istEinsendung(vorgang)
          ? 'Ihr Original und die Kopien haben unsere Werkstatt verlassen und sind auf dem Weg zu Ihnen.'
          : 'Ihr Schlüssel hat unsere Werkstatt verlassen und ist auf dem Weg zu Ihnen.'
        : 'Ihre Bestellung hat unsere Werkstatt verlassen und ist auf dem Weg zu Ihnen.';
      bausteine.push({ art: 'absatz', text: versandText });
      break;
    }
    case 'storniert':
      anlass = 'Auftrag storniert';
      bausteine.push({
        art: 'absatz',
        text:
          'Ihr Auftrag ist storniert. Sie müssen nichts mehr tun.'
          + (zahlungEingegangen(vorgang.payment?.status) ? ' Zu einer bereits geleisteten Zahlung melden wir uns gesondert.' : ''),
      });
      break;
  }

  const zeilen: Array<[string, string]> = status === 'terminiert' ? terminZeilen(vorgang, kontext.firma) : [];
  if (status === 'versendet' && vorgang.shipment) {
    const { carrier, trackingNumber } = vorgang.shipment;
    if (carrier) zeilen.push(['Versand mit', DIENSTLEISTER[carrier]]);
    if (trackingNumber) zeilen.push(['Sendungsnummer', trackingNumber]);
  }
  // Sendung des Kunden zu uns (FA-SHOP-03B), getrennt von der Rücksendung genannt.
  const zuUns = vorgang.einsendeSendung?.trackingNumber?.trim();
  if (zuUns && istFotoanfrage(vorgang)) zeilen.push(['Ihre Sendung an uns', zuUns]);
  if (zeilen.length) bausteine.push({ art: 'felder', zeilen });

  const verfolgung = status === 'versendet' ? verfolgungsLink(vorgang.shipment?.carrier, vorgang.shipment?.trackingNumber) : null;
  if (verfolgung) bausteine.push({ art: 'knopf', href: verfolgung, label: 'Sendung verfolgen' });

  const text = nachricht?.trim();
  if (text) bausteine.push({ art: 'nachricht', titel: 'Nachricht von uns', text: text.slice(0, 4000) });

  if (nachweisLink) bausteine.push(...nachweisHochladen(nachweisLink));
  else if (!verfolgung) bausteine.push({ art: 'knopf', href: statusLink(kontext.site), label: 'Stand ansehen' });
  bausteine.push(ANTWORT_HINWEIS);

  return baueMail({ kopf: vorgangskopf(vorgang), anlass, anrede: anrede(vorgang.contact), bausteine, firma: kontext.firma, site: kontext.site });
}
