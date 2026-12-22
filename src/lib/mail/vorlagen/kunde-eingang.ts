/**
 * Eingangsbestätigung an den Kunden (§ 312i Abs. 1 Nr. 3 BGB) — für
 * Bestellung, Termin, Anfrage und Projekt.
 *
 * Bewusst nur die Bestätigung des Eingangs, keine Annahme des Vertrags. Die
 * Vertragsbestätigung mit AGB und Widerrufsbelehrung kommt als eigene Vorlage
 * (`vertragsbestaetigung`) nach Zahlung bzw. Vertragsschluss hinzu.
 * Kein Freitext aus dem Formular außer dem streng geprüften Namen. Projektanfragen nennen ihre Auswahlwerte, Zahlen
 * und Anhänge nach Art (B28-OBJEKT-01, `projektMailZeilen`), Freitext nur als „übermittelt“.
 */

import {
  ANFRAGE_KOSTENLOS,
  ANFRAGE_WEITER,
  ERST_MIT_BUCHUNG,
  PREIS_AUF_ANFRAGE,
  PREIS_NACH_PRUEFUNG,
  anfrageKurz,
  baujahrGueltig,
  baujahrText,
  istAutoschluesselAnfrage,
  restZahlartenText,
} from '../../autoschluessel-anfrage';
import { istEinsendung } from '../../einsenden/vorgang';
import { nachweisNachzureichen } from '../../server/unterlagen-pflicht';
import { PROJEKT_ANGABEN_TITEL, PROJEKT_FREITEXT_HINWEIS, projektMailZeilen } from '../../projektanfrage/mail';
import { VERPACKUNG_HINWEIS, versandBezeichnung } from '../../versand/varianten';
import { formatDateTime } from '../../format';
import type { BusinessRecord } from '../../types';
import { anrede, baueMail, type Baustein, type MailInhalt } from '../html';
import {
  ANTWORT_HINWEIS,
  ART_LABEL,
  nummerBaustein,
  positionsZeilen,
  terminZeilen,
  terminortAngaben,
  vorgangsLink,
  zahlungsZeilen,
  type VorlagenKontext,
} from './gemeinsam';

export interface KundeEingangDaten {
  vorgang: BusinessRecord;
  /** Geheimer Link-Schlüssel für die private Vorgangsseite. */
  token: string;
  /** Wird online bezahlt (Stripe angebunden)? */
  onlineZahlung: boolean;
  kontext: VorlagenKontext;
}

const BETREFF: Record<BusinessRecord['kind'], string> = {
  bestellung: 'Ihre Bestellung {nr} ist eingegangen',
  termin: 'Ihre Terminbuchung {nr} ist eingegangen',
  anfrage: 'Ihre Anfrage {nr} ist eingegangen',
  projekt: 'Ihre Projektanfrage {nr} ist eingegangen',
  partner: 'Ihre Bewerbung als Partnerbetrieb {nr} ist eingegangen',
};

const EINLEITUNG: Record<BusinessRecord['kind'], string> = {
  bestellung:
    'vielen Dank für Ihre Bestellung. Mit dieser E-Mail bestätigen wir, dass sie bei uns eingegangen ist. '
    + 'Wir prüfen Ihre Angaben und melden uns, falls etwas fehlt. Diese Eingangsbestätigung ist noch keine '
    + 'Annahme Ihrer Bestellung.',
  termin:
    'vielen Dank für Ihre Terminbuchung. Mit dieser E-Mail bestätigen wir, dass sie bei uns eingegangen ist.',
  anfrage: 'vielen Dank für Ihre Anfrage. Wir sehen uns Ihre Angaben an und melden uns mit dem nächsten Schritt.',
  projekt:
    'vielen Dank für Ihre Projektanfrage. Wir sehen uns Ihre Angaben und Unterlagen an und melden uns mit dem '
    + 'nächsten Schritt.',
  partner:
    'vielen Dank für Ihre Bewerbung als Partnerbetrieb. Wir prüfen Ihre Angaben und melden uns mit dem '
    + 'nächsten Schritt.',
};

function zahlungsHinweis(vorgang: BusinessRecord, onlineZahlung: boolean): Baustein | null {
  const zahlung = vorgang.payment;
  if (!zahlung || zahlung.status !== 'offen') return null;
  if (!onlineZahlung) {
    return {
      art: 'hinweis',
      titel: 'Zahlung noch offen',
      text: 'Die Zahlungsinformationen erhalten Sie von uns zu Ihrer Vorgangsnummer.',
    };
  }
  if (vorgang.kind === 'termin') {
    const bis = zahlung.expiresAt ? ` bis ${formatDateTime(zahlung.expiresAt)} Uhr` : '';
    // Partnerweg (FA-KERN-03): Gesamtbetrag statt Anzahlung, kein reserviertes Zeitfenster der Werkstatt.
    if (zahlung.scope === 'gesamt') {
      return {
        art: 'hinweis',
        titel: 'Zahlung noch offen',
        text:
          `Bitte bezahlen Sie den Gesamtbetrag${bis}. Verbindlich wird Ihr Auftrag erst mit Ihrer Zahlung. `
          + 'Geht sie nicht ein, kommt der Auftrag nicht zustande.',
      };
    }
    return {
      art: 'hinweis',
      titel: 'Anzahlung noch offen',
      text:
        `Ihr Termin ist${bis} für Sie reserviert. Geht die Anzahlung bis dahin nicht ein, geben wir das `
        + 'Zeitfenster wieder frei.',
    };
  }
  return {
    art: 'hinweis',
    titel: 'Zahlung noch offen',
    text:
      'Bitte schließen Sie die Zahlung ab. Über den Link unten können Sie jederzeit weiter bezahlen. '
      + 'Wir fertigen erst, wenn Ihre Zahlung da ist.',
  };
}

/**
 * Kostenlose Autoschlüssel-Anfrage (B28-AUTO-01): eingegangen, kostenlos und unverbindlich, ohne Termin und
 * ohne Zahlung. Verbindlich wird es erst mit der Buchung über den Link nach der Prüfung.
 */
const AUTO_ANFRAGE_DANK = 'vielen Dank für Ihre Anfrage. Sie ist bei uns eingegangen.';

/** Steht unter der Vorgangsnummer, damit die Nummer im Kopf der Mail bleibt (REQ-11). */
const AUTO_ANFRAGE_ABLAUF =
  `${ANFRAGE_KOSTENLOS} Sie haben noch keinen Termin gebucht und nichts bezahlt. `
  + `${ANFRAGE_WEITER} ${ERST_MIT_BUCHUNG}`;

/** Nachzureichender Fahrzeugschein (REQ-08): was fehlt, wie er zu uns kommt und dass ohne ihn nichts gefertigt wird (R13). */
const NACHREICHEN_HINWEIS: Baustein = {
  art: 'hinweis',
  titel: 'Bitte reichen Sie noch nach',
  text:
    'Zulassungsbescheinigung Teil I (Fahrzeugschein): als Foto oder PDF, vollständig und lesbar. Antworten Sie dafür auf '
    + 'diese E-Mail und hängen Sie die Datei an. Ohne diesen Nachweis fertigen wir keinen Schlüssel.',
};

/** Leistung und Fahrzeug der Autoschlüssel-Anfrage; statt eines Betrags „Auf Anfrage“ (REQ-10). */
function autoAnfrageZeilen(vorgang: BusinessRecord): Array<[string, string]> {
  const kurz = anfrageKurz(vorgang.summary);
  return [
    ...(kurz.leistung ? [['Leistung', kurz.leistung] as [string, string]] : []),
    ...(kurz.fahrzeug ? [['Fahrzeug', kurz.fahrzeug] as [string, string]] : []),
    // Vom Server beim Absenden geprüft (vier Ziffern oder „weiß ich nicht“), nie freier Text.
    ...(baujahrGueltig(vorgang.payload?.year) ? [['Baujahr / Erstzulassung', baujahrText(vorgang.payload?.year)] as [string, string]] : []),
    ['Preis', `${PREIS_AUF_ANFRAGE}. ${PREIS_NACH_PRUEFUNG}`],
  ];
}

/** Einsendung (E6-OPUS-02): angemeldet, der Schlüssel kommt erst noch; der Begleitschein liegt auf der Vorgangsseite. */
const EINSENDUNG_EINLEITUNG =
  'vielen Dank für Ihre Anmeldung. Bitte schicken Sie Ihren Schlüssel mit dem Begleitschein an unsere Werkstatt. '
  + 'Die Anschrift steht darauf. Den Begleitschein finden Sie über den Knopf unten.';

export function kundeEingang({ vorgang, token, onlineZahlung, kontext }: KundeEingangDaten): MailInhalt {
  const art = vorgang.kind;
  const einsendung = istEinsendung(vorgang);
  const autoAnfrage = istAutoschluesselAnfrage(vorgang);
  const betreff = einsendung
    ? `Ihre Einsendung ${vorgang.reference} ist angemeldet`
    : autoAnfrage
      ? `Ihre kostenlose Anfrage ${vorgang.reference} ist eingegangen`
      : BETREFF[art].replace('{nr}', vorgang.reference);
  const einleitung = einsendung ? EINSENDUNG_EINLEITUNG : autoAnfrage ? AUTO_ANFRAGE_DANK : EINLEITUNG[art];
  const bausteine: Baustein[] = [{ art: 'absatz', text: einleitung }, nummerBaustein(vorgang)];
  if (autoAnfrage) bausteine.push({ art: 'absatz', text: AUTO_ANFRAGE_ABLAUF });
  if (nachweisNachzureichen(vorgang)) bausteine.push(NACHREICHEN_HINWEIS);
  // Einsendung (A-050, Punkt 5): gewählter Versand und der Verpackungshinweis des Inhabers.
  if (einsendung) {
    bausteine.push({ art: 'absatz', text: `Ihr Versand: ${versandBezeichnung(vorgang.payload?.versand, kontext.sendIn)}. ${VERPACKUNG_HINWEIS}` });
  }

  // Termin (B28-AUTO-01): Leistung aus den Stammdaten, Zahlart des Rests, wie das Team sie genannt hat.
  const leistung = art === 'termin' ? anfrageKurz(vorgang.summary).leistung : undefined;
  const restZahlart = art === 'termin' ? restZahlartenText(vorgang.payload?.restZahlarten as unknown[] | undefined) : null;
  const felder: Array<[string, string]> = [
    ['Art', ART_LABEL[art]],
    ...(leistung ? [['Leistung', leistung] as [string, string]] : []),
    ...terminZeilen(vorgang, kontext.firma),
    ...(autoAnfrage ? autoAnfrageZeilen(vorgang) : []),
  ];
  if (art === 'bestellung' && vorgang.lines?.length) {
    bausteine.push({ art: 'felder', zeilen: felder });
    bausteine.push({ art: 'ueberschrift', text: 'Ihre Bestellung' }, { art: 'felder', zeilen: positionsZeilen(vorgang) });
  } else {
    // Terminort und Beträge vor der Zahlung (FA-KERN-03).
    const ort = terminortAngaben(vorgang, kontext.firma);
    if (ort) bausteine.push({ art: 'absatz', text: ort.zeile });
    bausteine.push({
      art: 'felder',
      zeilen: [...felder, ...zahlungsZeilen(vorgang), ...(ort?.felder ?? []), ...(restZahlart ? [['Zahlart des Rests', restZahlart] as [string, string]] : [])],
    });
  }
  // Projektanfrage (B28-OBJEKT-01): alle technischen Wünsche und Anhänge, ohne Freitext.
  const projekt = projektMailZeilen(vorgang);
  if (projekt) {
    bausteine.push(
      { art: 'ueberschrift', text: PROJEKT_ANGABEN_TITEL },
      { art: 'felder', zeilen: projekt },
      { art: 'absatz', text: PROJEKT_FREITEXT_HINWEIS },
    );
  }
  if (art === 'termin' && vorgang.quote?.mode === 'pruefung') {
    bausteine.push({
      art: 'absatz',
      text: 'Verbindlich wird der Termin, sobald wir Ihre Unterlagen geprüft und Ihnen den Preis genannt haben.',
    });
  }

  const hinweis = zahlungsHinweis(vorgang, onlineZahlung);
  if (hinweis) bausteine.push(hinweis);

  bausteine.push(
    { art: 'knopf', href: vorgangsLink(kontext.site, vorgang.id, token), label: einsendung ? 'Stand und Begleitschein ansehen' : 'Stand ansehen' },
    {
      art: 'absatz',
      text: 'Über diesen persönlichen Link sehen Sie jederzeit Ihre Angaben und den Stand. Bitte geben Sie ihn nicht weiter.',
    },
    ANTWORT_HINWEIS,
  );

  return baueMail({
    betreff,
    vorschau: einsendung ? `Einsendung ${vorgang.reference}: Bitte mit dem Begleitschein einschicken.` : `${ART_LABEL[art]} ${vorgang.reference} ist bei uns eingegangen.`,
    anrede: anrede(vorgang.contact),
    bausteine,
    firma: kontext.firma,
    site: kontext.site,
  });
}
