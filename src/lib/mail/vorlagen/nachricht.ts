/**
 * Nachricht des Teams an den Kunden, direkt aus dem Vorgang (FA-KERN-05). Die Vorlagen stehen als Daten in
 * `../nachricht-vorlagen.ts`. Kopf mit Bereich und Vorgangsnummer, Anrede und Firmenfuß kommen aus dem Mailgerüst;
 * im Betreff steht der Bereich vor dem Text des Teams.
 * Reine Funktion, relative Importe.
 */

import type { BusinessRecord } from '../../types';
import { anrede, baueMail, type MailInhalt } from '../html';
import { ANTWORT_HINWEIS, type VorlagenKontext } from './gemeinsam';
import { vorgangskopf } from './herkunft';

export { NACHRICHT_GRENZEN, NACHRICHT_MELDUNG, NACHRICHT_VORLAGEN, nachrichtPruefen, vorlageFuer } from '../nachricht-vorlagen';

export interface KundenNachrichtDaten {
  vorgang: BusinessRecord;
  kontext: VorlagenKontext;
  betreff: string;
  text: string;
}

/** Freie Nachricht an den Kunden: Anrede, Text in Absätzen, Hinweis zur Antwort. */
export function kundenNachricht({ vorgang, kontext, betreff, text }: KundenNachrichtDaten): MailInhalt {
  const absaetze = text
    .trim()
    .split(/\n{2,}/)
    .map((absatz) => absatz.trim())
    .filter(Boolean);
  return baueMail({
    kopf: vorgangskopf(vorgang),
    anlass: betreff,
    anrede: anrede(vorgang.contact),
    bausteine: [...absaetze.map((absatz) => ({ art: 'absatz' as const, text: absatz })), ANTWORT_HINWEIS],
    firma: kontext.firma,
    site: kontext.site,
  });
}
