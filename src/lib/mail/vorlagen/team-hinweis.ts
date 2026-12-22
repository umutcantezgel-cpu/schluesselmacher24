/**
 * Hinweise an das Team (Mail-Art `team-hinweis`).
 *
 * „Rückruf empfohlen“ (K-02): Die Anzahlung eines Termins ist nicht
 * eingegangen und das Zeitfenster wurde freigegeben. Der Kunde wollte buchen
 * — ein Anruf rettet oft den Auftrag. Deshalb steht die Telefonnummer hier,
 * anders als in der Mail zum neuen Vorgang. Keine Fahrgestellnummer, keine
 * Unterlagen. Reine Funktion, relative Importe.
 */

import { NACHWEIS_STAND_LABEL } from '../../nachweis/arten';
import type { BusinessRecord } from '../../types';
import { baueMail, type MailInhalt } from '../html';
import { BEREICH_LABEL, terminZeilen, type VorlagenKontext } from './gemeinsam';
import { vorgangskopf } from './herkunft';

/** Erster Wert zu einer Angabe in der Zusammenfassung. */
function angabe(vorgang: BusinessRecord, ...labels: string[]): string | undefined {
  for (const label of labels) {
    for (const abschnitt of vorgang.summary) {
      const wert = abschnitt.rows.find((zeile) => zeile.label === label)?.value?.trim();
      if (wert && wert !== '—') return wert;
    }
  }
  return undefined;
}

function text(wert: unknown): string | undefined {
  return typeof wert === 'string' && wert.trim() ? wert.trim() : undefined;
}

/** Marke, Modell und Baujahr — aus der Zusammenfassung, sonst aus den Formulardaten. */
export function fahrzeugText(vorgang: BusinessRecord): string | undefined {
  const daten = vorgang.payload ?? {};
  const marke = angabe(vorgang, 'Marke') ?? text(daten.makeName);
  const modell = angabe(vorgang, 'Modell', 'Modell (Angabe des Kunden)') ?? text(daten.modelName);
  const baujahr = angabe(vorgang, 'Baujahr / Erstzulassung') ?? (daten.year ? String(daten.year) : undefined);
  const fahrzeug = [marke, modell].filter(Boolean).join(' ');
  if (!fahrzeug) return undefined;
  return baujahr ? `${fahrzeug} (${baujahr})` : fahrzeug;
}

/** Gewünschte Leistung — geprüft aus den Stammdaten, sonst die Angabe im Formular. */
export function leistungText(vorgang: BusinessRecord): string {
  return angabe(vorgang, 'Gewünschte Leistung') ?? text(vorgang.payload?.serviceLabel) ?? BEREICH_LABEL[vorgang.area];
}

export interface RueckrufDaten {
  vorgang: BusinessRecord;
  /** Link auf den Vorgang im Backend. */
  adminUrl: string;
  kontext: VorlagenKontext;
}

/** Partnerweg (FA-KERN-04): Der Kunde zahlt den Gesamtbetrag, es gibt weder Anzahlung noch Zeitfenster. */
const gesamtbetrag = (vorgang: BusinessRecord) => vorgang.payment?.scope === 'gesamt';

export function betriebRueckrufEmpfohlen({ vorgang, adminUrl, kontext }: RueckrufDaten): MailInhalt {
  const name = [vorgang.contact.firstName, vorgang.contact.lastName].filter(Boolean).join(' ');
  const fahrzeug = fahrzeugText(vorgang);
  const gesamt = gesamtbetrag(vorgang);
  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass: `Rückruf empfohlen, ${gesamt ? 'Zahlung' : 'Anzahlung'} nicht eingegangen`,
    vorschau: `${name} hat die ${gesamt ? 'Zahlung' : 'Anzahlung'} nicht abgeschlossen.`,
    anrede: 'Hallo Team,',
    bausteine: [
      {
        art: 'absatz',
        text: gesamt
          ? 'die Zahlung des Gesamtbetrags zu diesem Partnerauftrag ist nicht eingegangen (abgebrochen, abgelehnt oder '
            + 'abgelaufen). Der Auftrag ist nicht zustande gekommen. An den Kunden ging eine Mail mit dem Link zur neuen '
            + 'Buchung; ob sie zugestellt wurde, steht im Backend unter „E-Mails“. Ein kurzer Rückruf wird empfohlen.'
          : 'die Anzahlung zu diesem Termin ist nicht eingegangen (abgebrochen, abgelehnt oder abgelaufen). Das '
            + 'Zeitfenster ist wieder frei. An den Kunden ging eine Mail mit dem Link zur neuen Buchung; ob sie '
            + 'zugestellt wurde, steht im Backend unter „E-Mails“. Ein kurzer Rückruf wird empfohlen.',
      },
      {
        art: 'felder',
        zeilen: [
          ['Name', name],
          ['Telefon', vorgang.contact.phone],
          ...(fahrzeug ? [['Fahrzeug', fahrzeug] as [string, string]] : []),
          ['Leistung', leistungText(vorgang)],
          ...terminZeilen(vorgang, kontext.firma).map(([label, wert]): [string, string] =>
            label === 'Termin' ? ['Freigegebener Termin', wert] : [label, wert],
          ),
        ],
      },
      { art: 'knopf', href: adminUrl, label: 'Im Backend öffnen' },
    ],
    site: kontext.site,
  });
}

/**
 * Anzahlung zu einem Termin, den das Team schon bearbeitet, ist nicht eingegangen (E-60, E-119): Der Termin
 * bleibt bestehen, der Kunde bekommt keine automatische Mail. Das Team klärt den Fall selbst.
 */
export function betriebAnzahlungOffen({ vorgang, adminUrl, kontext }: RueckrufDaten): MailInhalt {
  const name = [vorgang.contact.firstName, vorgang.contact.lastName].filter(Boolean).join(' ');
  const fahrzeug = fahrzeugText(vorgang);
  const gesamt = gesamtbetrag(vorgang);
  const was = gesamt ? 'Zahlung des Gesamtbetrags' : 'Anzahlung';
  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass: `${gesamt ? 'Zahlung' : 'Anzahlung'} nicht eingegangen, ${gesamt ? 'Auftrag' : 'Termin'} bleibt`,
    vorschau: `${name}: Die ${was} ist nicht eingegangen. ${gesamt ? 'Der Auftrag' : 'Der Termin'} wurde nicht storniert.`,
    anrede: 'Hallo Team,',
    bausteine: [
      {
        art: 'absatz',
        text:
          `die ${was} zu diesem ${gesamt ? 'Partnerauftrag' : 'Termin'} ist nicht eingegangen (abgebrochen, abgelehnt oder abgelaufen). `
          + `${gesamt ? 'Der Auftrag' : 'Der Termin'} wurde nicht automatisch storniert, weil er schon bearbeitet wird. `
          + 'Der Kunde hat dazu keine automatische Mail bekommen. Bitte klären Sie mit ihm, wie es weitergeht.'
          + (gesamt ? ' An den Partner vermitteln geht erst nach der Zahlung.' : ''),
      },
      {
        art: 'felder',
        zeilen: [
          ['Name', name],
          ['Telefon', vorgang.contact.phone],
          ...(fahrzeug ? [['Fahrzeug', fahrzeug] as [string, string]] : []),
          ['Leistung', leistungText(vorgang)],
          ...terminZeilen(vorgang, kontext.firma),
        ],
      },
      { art: 'knopf', href: adminUrl, label: 'Im Backend öffnen' },
    ],
    site: kontext.site,
  });
}

/** Der Kunde hat auf seiner Vorgangsseite einen Nachweis hochgeladen (E-07). Keine Dateinamen, keine Inhalte. */
export function betriebNachweisHochgeladen({ vorgang, adminUrl, kontext, art }: RueckrufDaten & { art: string }): MailInhalt {
  const name = [vorgang.contact.firstName, vorgang.contact.lastName].filter(Boolean).join(' ');
  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass: 'Nachweis hochgeladen, bitte prüfen',
    vorschau: `${name} hat einen Nachweis hochgeladen.`,
    anrede: 'Hallo Team,',
    bausteine: [
      {
        art: 'absatz',
        text:
          'der Kunde hat über seinen persönlichen Link einen Nachweis hochgeladen. Der Vorgang steht jetzt auf '
          + `„Nachweis: ${NACHWEIS_STAND_LABEL['liegt-vor']}“. Bitte prüfen Sie die Unterlagen im Backend und setzen Sie den Nachweis danach `
          + `auf „${NACHWEIS_STAND_LABEL.geprueft}“.`,
      },
      { art: 'felder', zeilen: [['Name', name], ['Nachweis', art], ['Leistung', leistungText(vorgang)]] },
      { art: 'knopf', href: adminUrl, label: 'Im Backend öffnen' },
    ],
    site: kontext.site,
  });
}
