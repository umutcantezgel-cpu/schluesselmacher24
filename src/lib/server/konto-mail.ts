import 'server-only';

import { getSettings } from '@/lib/data';
import { KONTO_ANMELDEN_HREF, type KontoZiel } from '@/lib/konto/regeln';
import type { MailInhalt } from '@/lib/mail/html';
import { mailUmgebung, sendeUeberResend, type Versandstatus } from '@/lib/mail/transport-resend';
import { antwortAdresse, vorlagenKontext } from '@/lib/mail/versand';
import type { VorlagenKontext } from '@/lib/mail/vorlagen/gemeinsam';
import { kontoLinkMail } from '@/lib/mail/vorlagen/konto';

import { fehlerArt } from './fehler-art';
import { linkAnlegen, linkEmpfaenger, linkVersandVermerken } from './konto';

/*
 * Mails zum Kundenkonto. Sie laufen nicht über das Mail-Protokoll am Vorgang (`sendeVorlage`): Sie gehören zu keinem
 * Vorgang, und der Text enthält einen Schlüssel. Protokolliert wird nur, ob gesendet wurde, nie Adresse oder Link.
 */

export async function kontoMailSenden(
  an: string,
  idempotenzSchluessel: string,
  inhalt: (kontext: VorlagenKontext) => MailInhalt,
): Promise<Versandstatus> {
  const settings = await getSettings();
  const { betreff, html, text } = inhalt(vorlagenKontext(settings));
  const { status } = await sendeUeberResend({
    an,
    betreff,
    html,
    text,
    antwortAn: antwortAdresse(settings.company),
    tags: { art: 'konto', umgebung: mailUmgebung() },
    idempotenzSchluessel,
  });
  return status;
}

/**
 * Sucht den Empfänger, legt den Link an und sendet ihn. Läuft nach der Antwort an den Browser (`after`), damit weder
 * die Antwort noch ihre Dauer verrät, ob es zu der Adresse Vorgänge gibt. Wirft nie.
 */
export async function anmeldelinkSenden(emailSchluessel: string, ziel: KontoZiel): Promise<void> {
  try {
    const empfaenger = await linkEmpfaenger(emailSchluessel);
    if (!empfaenger) return;
    const { id, token } = await linkAnlegen(emailSchluessel, ziel);
    const status = await kontoMailSenden(empfaenger, `${mailUmgebung()}-konto-link-${id}`, (kontext) =>
      kontoLinkMail({ kontext, link: `${kontext.site}${KONTO_ANMELDEN_HREF}?t=${token}` }),
    );
    await linkVersandVermerken(id, status);
    if (status !== 'gesendet' && status !== 'moeglicherweise-gesendet') console.warn(`[konto] Anmeldelink ${id}: ${status}`);
  } catch (error) {
    console.error('[konto] Anmeldelink nicht gesendet:', fehlerArt(error));
  }
}
