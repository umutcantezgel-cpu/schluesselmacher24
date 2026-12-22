/**
 * Mails zum Kundenkonto (E-14): Anmeldelink und Erinnerung vor der Löschung. Reine Funktionen, relative Importe.
 * Beide gehören zu keinem Vorgang. Der Anmeldelink kommt auch bei Menschen an, die nichts angefordert haben; das sagt
 * die Mail und nennt, dass nichts zu tun ist.
 */

import { formatDateShort } from '../../format';
import { KONTO_HREF, LINK_GUELTIG_MINUTEN, LOESCHFRIST_MONATE } from '../../konto/regeln';
import { baueMail, type MailInhalt } from '../html';
import type { VorlagenKontext } from './gemeinsam';

const BEREICH = 'Mein Konto';

export function kontoLinkMail({ kontext, link }: { kontext: VorlagenKontext; link: string }): MailInhalt {
  return baueMail({
    kopf: { bereich: BEREICH, art: 'Anmeldung' },
    anlass: 'Ihr Link zum Anmelden',
    vorschau: `Der Link gilt ${LINK_GUELTIG_MINUTEN} Minuten und nur einmal.`,
    anrede: 'Guten Tag,',
    bausteine: [
      {
        art: 'absatz',
        text: 'für diese E-Mail-Adresse wurde auf unserer Website ein Link zum Anmelden angefordert. Öffnen Sie den Link und wählen Sie dort „Jetzt anmelden“. Danach sehen Sie Ihre Vorgänge.',
      },
      { art: 'knopf', href: link, label: 'Anmeldeseite öffnen' },
      {
        art: 'absatz',
        text: `Der Link gilt ${LINK_GUELTIG_MINUTEN} Minuten und nur einmal. Haben Sie mehrere Links angefordert, gilt nur der neueste.`,
      },
      {
        art: 'hinweis',
        titel: 'Sie haben nichts angefordert?',
        text: 'Dann müssen Sie nichts tun und können diese E-Mail löschen. Ohne den Link meldet sich niemand an. Geben Sie den Link nicht weiter.',
      },
    ],
    firma: kontext.firma,
    site: kontext.site,
  });
}

export function kontoErinnerungMail({
  kontext,
  letzteAnmeldung,
  loeschungAb,
}: {
  kontext: VorlagenKontext;
  /** Tage als JJJJ-MM-TT. */
  letzteAnmeldung: string;
  loeschungAb: string;
}): MailInhalt {
  return baueMail({
    kopf: { bereich: BEREICH, art: 'Hinweis' },
    anlass: 'Wir löschen Ihr Konto bald',
    vorschau: `Ohne Anmeldung löschen wir es ab dem ${formatDateShort(loeschungAb)}.`,
    anrede: 'Guten Tag,',
    bausteine: [
      {
        art: 'absatz',
        text: `Sie haben sich zuletzt am ${formatDateShort(letzteAnmeldung)} in „Mein Konto“ angemeldet. Ein Konto ohne Anmeldung löschen wir nach ${LOESCHFRIST_MONATE} Monaten, Ihres also ab dem ${formatDateShort(loeschungAb)}.`,
      },
      { art: 'absatz', text: 'Möchten Sie das Konto behalten? Dann melden Sie sich bis dahin einmal an.' },
      { art: 'knopf', href: `${kontext.site}${KONTO_HREF}`, label: 'Zu Mein Konto' },
      {
        art: 'hinweis',
        titel: 'Sie brauchen das Konto nicht mehr?',
        text: 'Dann müssen Sie nichts tun. Den Stand eines Vorgangs sehen Sie auch ohne Konto mit Vorgangsnummer und E-Mail-Adresse. Sie können sich später jederzeit wieder anmelden.',
      },
    ],
    firma: kontext.firma,
    site: kontext.site,
  });
}
