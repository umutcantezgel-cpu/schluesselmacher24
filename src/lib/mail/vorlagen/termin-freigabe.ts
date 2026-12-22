/**
 * Ergebnis der Prüfung einer kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01): Freigabe mit verbindlichem
 * Preis und persönlichem Link zur Terminbuchung, oder Absage mit Begründung. Erst mit der Buchung über den
 * Link und der Anzahlung wird es verbindlich. Reine Funktion, relative Importe.
 */

import { ERST_MIT_BUCHUNG, anfrageKurz, baujahrGueltig, baujahrText, freigabeZeilen } from '../../autoschluessel-anfrage';
import type { BusinessRecord } from '../../types';
import { anrede, baueMail, type Baustein, type MailInhalt } from '../html';
import { ANTWORT_HINWEIS, statusLink, type VorlagenKontext } from './gemeinsam';
import { vorgangskopf } from './herkunft';

export interface TerminFreigabeDaten {
  vorgang: BusinessRecord;
  ergebnis: 'freigegeben' | 'nicht-moeglich';
  /** Zusatz des Teams zur Statusmail. */
  nachricht?: string;
  kontext: VorlagenKontext;
  /** Persönlicher Link zur Terminbuchung (absolute Adresse). */
  terminLink?: string;
}

export function terminFreigabeMail({ vorgang, ergebnis, nachricht, kontext, terminLink }: TerminFreigabeDaten): MailInhalt {
  const hinweis = vorgang.terminFreigabe?.note?.trim();
  const zusatz = nachricht?.trim();
  const kurz = anfrageKurz(vorgang.summary);
  const bausteine: Baustein[] = [];

  if (ergebnis === 'nicht-moeglich') {
    bausteine.push({
      art: 'absatz',
      text: 'wir haben Ihre Anfrage geprüft. Leider können wir diesen Auftrag nicht ausführen. Ihnen entstehen keine Kosten, Sie müssen nichts weiter tun.',
    });
    const begruendung = zusatz || hinweis;
    if (begruendung) bausteine.push({ art: 'nachricht', titel: 'Begründung', text: begruendung.slice(0, 4000) });
    bausteine.push({ art: 'knopf', href: statusLink(kontext.site), label: 'Stand ansehen' }, ANTWORT_HINWEIS);
    return baueMail({
      kopf: vorgangskopf(vorgang),
      anlass: 'Ergebnis Ihrer Anfrage',
      anrede: anrede(vorgang.contact),
      bausteine,
      firma: kontext.firma,
      site: kontext.site,
    });
  }

  bausteine.push({
    art: 'absatz',
    text:
      'wir haben Ihre Anfrage geprüft und können den Auftrag ausführen. Hier finden Sie den verbindlichen Preis '
      + 'und Ihren persönlichen Link zur Terminbuchung.',
  });
  const zeilen: Array<[string, string]> = [];
  if (kurz.leistung) zeilen.push(['Leistung', kurz.leistung]);
  if (kurz.fahrzeug) zeilen.push(['Fahrzeug', kurz.fahrzeug]);
  if (baujahrGueltig(vorgang.payload?.year)) zeilen.push(['Baujahr / Erstzulassung', baujahrText(vorgang.payload?.year)]);
  zeilen.push(...freigabeZeilen(vorgang.terminFreigabe));
  bausteine.push({ art: 'felder', zeilen });
  if (hinweis) bausteine.push({ art: 'nachricht', titel: 'Hinweis von uns', text: hinweis.slice(0, 4000) });
  if (zusatz) bausteine.push({ art: 'nachricht', titel: 'Nachricht von uns', text: zusatz.slice(0, 4000) });
  if (terminLink) {
    bausteine.push(
      { art: 'knopf', href: terminLink, label: 'Termin wählen und verbindlich buchen' },
      {
        art: 'absatz',
        text: `Über diesen persönlichen Link wählen Sie Ihren Termin. Dort steht auch, wie Sie die Anzahlung leisten. ${ERST_MIT_BUCHUNG} Bitte geben Sie den Link nicht weiter.`,
      },
    );
  } else {
    bausteine.push(
      { art: 'hinweis', titel: 'Terminbuchung', text: 'Den Link zur Terminbuchung erhalten Sie von uns gesondert.' },
      { art: 'knopf', href: statusLink(kontext.site), label: 'Stand ansehen' },
    );
  }
  bausteine.push(ANTWORT_HINWEIS);
  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass: 'Anfrage geprüft, Termin jetzt buchen',
    vorschau: 'Verbindlicher Preis und Ihr persönlicher Link zur Terminbuchung.',
    anrede: anrede(vorgang.contact),
    bausteine,
    firma: kontext.firma,
    site: kontext.site,
  });
}
