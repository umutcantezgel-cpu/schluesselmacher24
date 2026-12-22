/**
 * Eingangsbestätigung an den Kunden (§ 312i Abs. 1 Nr. 3 BGB) — für
 * Bestellung, Termin, Anfrage und Projekt.
 *
 * Bewusst nur die Bestätigung des Eingangs, keine Annahme des Vertrags. Die
 * Vertragsbestätigung mit AGB und Widerrufsbelehrung kommt als eigene Vorlage
 * (`vertragsbestaetigung`) nach Zahlung bzw. Vertragsschluss hinzu.
 * Kein Freitext aus dem Formular außer dem streng geprüften Namen. Projektanfragen nennen ihre Auswahlwerte, Zahlen
 * und Anhänge nach Art (B28-OBJEKT-01, `projektMailZeilen`), Freitext nur als „übermittelt“. Bei Schließanlagen hängt
 * der eingetragene Schließplan als PDF an (REQ-37, `pdf/schliessplan-kopie.ts`).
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
import { schluesselFuerZeilen } from '../../fahrzeuge/anfrage-klassen';
import type { NachweisArt } from '../../nachweis/arten';
import { karteUnklar, nachweisAnsicht } from '../../nachweis/stand';
import {
  PROJEKT_ANGABEN_TITEL,
  PROJEKT_FREITEXT_HINWEIS,
  PROJEKT_FREITEXT_HINWEIS_MIT_PLAN,
  SCHLIESSPLAN_ANHANG_HINWEIS,
  projektMailZeilen,
} from '../../projektanfrage/mail';
import { VERPACKUNG_HINWEIS, versandBezeichnung } from '../../versand/varianten';
import { formatDateTime } from '../../format';
import type { BusinessRecord } from '../../types';
import { anrede, baueMail, type Baustein, type MailInhalt } from '../html';
import {
  ANTWORT_HINWEIS,
  positionsZeilen,
  terminZeilen,
  terminortAngaben,
  vorgangsLink,
  zahlungsZeilen,
  type VorlagenKontext,
} from './gemeinsam';
import { vorgangskopf } from './herkunft';

export interface KundeEingangDaten {
  vorgang: BusinessRecord;
  /** Geheimer Link-Schlüssel für die private Vorgangsseite. */
  token: string;
  /** Wird online bezahlt (Stripe angebunden)? */
  onlineZahlung: boolean;
  kontext: VorlagenKontext;
  /** Hängt der Schließplan als PDF an dieser Mail (REQ-37)? Nur dann nennt sie ihn. */
  schliessplanAngehaengt?: boolean;
}

const ANLASS: Record<BusinessRecord['kind'], string> = {
  bestellung: 'Bestellung eingegangen',
  termin: 'Terminbuchung eingegangen',
  anfrage: 'Anfrage eingegangen',
  projekt: 'Projektanfrage eingegangen',
  partner: 'Bewerbung eingegangen',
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

const AUTO_ANFRAGE_ABLAUF =
  `${ANFRAGE_KOSTENLOS} Sie haben noch keinen Termin gebucht und nichts bezahlt. `
  + `${ANFRAGE_WEITER} ${ERST_MIT_BUCHUNG}`;

const HOCHLADEN = 'über Ihren persönlichen Link unten in dieser E-Mail hoch';

const FEHLENDER_NACHWEIS: Record<NachweisArt, string> = {
  fahrzeugschein: 'Zulassungsbescheinigung Teil I (Fahrzeugschein): als Foto oder PDF, vollständig und lesbar.',
  berechtigung: 'Berechtigungsnachweis: als Foto oder PDF, vollständig und lesbar.',
  sicherungskarte: 'Sicherungskarte: Vorder- und Rückseite als Foto oder PDF, vollständig und lesbar.',
};

/**
 * Nachzureichende Nachweise (REQ-08, E-07): was fehlt, dass der Kunde es auf seiner Vorgangsseite hochlädt und dass ohne
 * Nachweis nichts gefertigt wird (R13). Wer nicht weiß, ob es eine Sicherungskarte gibt (E-06), muss nichts tun.
 */
function nachweisHinweise(vorgang: BusinessRecord): Baustein[] {
  const unklar = karteUnklar(vorgang);
  const fehlt = (nachweisAnsicht(vorgang)?.fehlt ?? []).filter((art) => !(unklar && art === 'sicherungskarte'));
  return [
    ...(fehlt.length
      ? [{
          art: 'hinweis' as const,
          titel: 'Bitte reichen Sie noch nach',
          text:
            `${fehlt.map((art) => FEHLENDER_NACHWEIS[art]).join(' ')} Laden Sie die Datei ${HOCHLADEN}. `
            + 'Ohne diesen Nachweis fertigen wir keinen Schlüssel.',
        }]
      : []),
    ...(unklar
      ? [{
          art: 'hinweis' as const,
          titel: 'Sicherungskarte',
          text:
            'Sie wissen nicht, ob es zu Ihrem Schlüssel eine Sicherungskarte gibt. Wir prüfen das vor der Fertigung. '
            + `Finden Sie eine Karte, laden Sie bitte Vorder- und Rückseite ${HOCHLADEN}.`,
        }]
      : []),
  ];
}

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

export function kundeEingang({ vorgang, token, onlineZahlung, kontext, schliessplanAngehaengt = false }: KundeEingangDaten): MailInhalt {
  const art = vorgang.kind;
  const einsendung = istEinsendung(vorgang);
  const autoAnfrage = istAutoschluesselAnfrage(vorgang);
  const anlass = einsendung ? 'Einsendung angemeldet' : autoAnfrage ? 'Kostenlose Anfrage eingegangen' : ANLASS[art];
  const einleitung = einsendung ? EINSENDUNG_EINLEITUNG : autoAnfrage ? AUTO_ANFRAGE_DANK : EINLEITUNG[art];
  const bausteine: Baustein[] = [{ art: 'absatz', text: einleitung }];
  if (autoAnfrage) bausteine.push({ art: 'absatz', text: AUTO_ANFRAGE_ABLAUF });
  if (schliessplanAngehaengt) bausteine.push({ art: 'absatz', text: SCHLIESSPLAN_ANHANG_HINWEIS });
  const nachweise = nachweisHinweise(vorgang);
  bausteine.push(...nachweise);
  // Einsendung (A-050, Punkt 5): gewählter Versand und der Verpackungshinweis des Inhabers.
  if (einsendung) {
    bausteine.push({ art: 'absatz', text: `Ihr Versand: ${versandBezeichnung(vorgang.payload?.versand, kontext.sendIn)}. ${VERPACKUNG_HINWEIS}` });
  }

  // Termin (B28-AUTO-01): Leistung aus den Stammdaten, Zahlart des Rests, wie das Team sie genannt hat.
  const leistung = art === 'termin' ? anfrageKurz(vorgang.summary).leistung : undefined;
  const restZahlart = art === 'termin' ? restZahlartenText(vorgang.payload?.restZahlarten as unknown[] | undefined) : null;
  const felder: Array<[string, string]> = [
    ...(leistung ? [['Leistung', leistung] as [string, string]] : []),
    ...terminZeilen(vorgang, kontext.firma),
    ...(autoAnfrage ? autoAnfrageZeilen(vorgang) : []),
    ...schluesselFuerZeilen(vorgang.payload),
  ];
  if (art === 'bestellung' && vorgang.lines?.length) {
    bausteine.push({ art: 'ueberschrift', text: 'Ihre Bestellung' }, { art: 'felder', zeilen: positionsZeilen(vorgang) });
  } else {
    // Terminort und Beträge vor der Zahlung (FA-KERN-03).
    const ort = terminortAngaben(vorgang, kontext.firma);
    if (ort) bausteine.push({ art: 'absatz', text: ort.zeile });
    const zeilen = [...felder, ...zahlungsZeilen(vorgang), ...(ort?.felder ?? []), ...(restZahlart ? [['Zahlart des Rests', restZahlart] as [string, string]] : [])];
    if (zeilen.length) bausteine.push({ art: 'felder', zeilen });
  }
  // Projektanfrage (B28-OBJEKT-01): alle technischen Wünsche und Anhänge, ohne Freitext.
  const projekt = projektMailZeilen(vorgang);
  if (projekt) {
    bausteine.push(
      { art: 'ueberschrift', text: PROJEKT_ANGABEN_TITEL },
      { art: 'felder', zeilen: projekt },
      { art: 'absatz', text: schliessplanAngehaengt ? PROJEKT_FREITEXT_HINWEIS_MIT_PLAN : PROJEKT_FREITEXT_HINWEIS },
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
    { art: 'knopf', href: vorgangsLink(kontext.site, vorgang.id, token), label: einsendung ? 'Stand und Begleitschein ansehen' : nachweise.length ? 'Stand ansehen und Nachweis hochladen' : 'Stand ansehen' },
    {
      art: 'absatz',
      text: 'Über diesen persönlichen Link sehen Sie jederzeit Ihre Angaben und den Stand. Bitte geben Sie ihn nicht weiter.',
    },
    ANTWORT_HINWEIS,
  );

  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass,
    anrede: anrede(vorgang.contact),
    bausteine,
    firma: kontext.firma,
    site: kontext.site,
  });
}
