'use server';

import { redirect } from 'next/navigation';
import { after } from 'next/server';

import { SCHUTZ_ERNEUERT, type FormularSchutz, type SchutzAntwort } from '@/lib/formular-schutz';
import { emailFehler } from '@/lib/kontaktangaben';
import { KONTO_HREF, LINK_GUELTIG_MINUTEN, emailSchluessel, kontoZiel, type KontoMeldung } from '@/lib/konto/regeln';
import { fehlerArt } from '@/lib/server/fehler-art';
import { botVerdachtMelden, formularSchutzPruefen } from '@/lib/server/formular-schutz';
import { alleSitzungenBeenden, kontoEntfernen, linkEinloesen, sitzungBeenden } from '@/lib/server/konto';
import { kontoCookieLesen, kontoCookieLoeschen, kontoCookieSetzen, kontoSitzung } from '@/lib/server/konto-cookie';
import { anmeldelinkSenden } from '@/lib/server/konto-mail';
import { LIMITS, RATE_LIMIT_MESSAGE, allowRequest, allowRequestJe } from '@/lib/server/rate-limit';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';

/* ==========================================================================
   Kundenkonto: alles, was der Browser auslösen darf (E-14)
   Wer jemand ist, sagt allein das Cookie, geprüft gegen die Datenbank. Keine
   Aktion nimmt eine Kunden- oder Vorgangskennung entgegen. Next.js lässt
   Server-Aktionen nur per POST und nur vom eigenen Ursprung zu.
   ========================================================================== */

/** Immer dieselbe Antwort, gleich ob es zu der Adresse Vorgänge oder ein Konto gibt. */
const LINK_ANGEFORDERT = `Gibt es zu dieser Adresse Vorgänge, schicken wir Ihnen jetzt einen Link. Er gilt ${LINK_GUELTIG_MINUTEN} Minuten. Sehen Sie bitte auch im Spam-Ordner nach.`;
const LINK_UNGUELTIG = 'Dieser Link gilt nicht mehr. Bitte fordern Sie einen neuen Link an.';
const NICHT_ERREICHBAR = 'Das Konto ist gerade nicht erreichbar. Bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an.';

export type KontoAntwort = { ok: boolean; meldung: string } & SchutzAntwort;

const abgelehnt = (meldung: string): KontoAntwort => ({ ok: false, meldung });

const fehlerMelden = (aktion: string, error: unknown) => console.error(`[konto] ${aktion} fehlgeschlagen:`, fehlerArt(error));

const zurAnmeldung = (meldung: KontoMeldung): never => redirect(`${KONTO_HREF}?meldung=${meldung}`);

/** Link anfordern. Suche, Anlegen und Versand laufen erst nach der Antwort. */
export async function kontoLinkAnfordern(eingabe: {
  email: string;
  ziel?: string;
  schutz: FormularSchutz;
}): Promise<KontoAntwort> {
  if (!kundenkontoVerfuegbar()) return abgelehnt(NICHT_ERREICHBAR);
  const email = typeof eingabe?.email === 'string' ? eingabe.email.trim() : '';
  const fehler = email.length > 254 ? 'Bitte prüfen Sie die E-Mail-Adresse.' : emailFehler(email);
  if (!email || fehler) return abgelehnt(fehler ?? 'Bitte geben Sie Ihre E-Mail-Adresse ein.');

  const befund = formularSchutzPruefen(eingabe.schutz);
  if (befund !== 'ok') {
    botVerdachtMelden('kundenkonto', befund);
    return befund === 'honigtopf' ? { ok: true, meldung: LINK_ANGEFORDERT } : { ...abgelehnt(SCHUTZ_ERNEUERT), schutzNeu: true };
  }

  const schluessel = emailSchluessel(email);
  if (!(await allowRequest(LIMITS.kontoLink)) || !(await allowRequestJe(LIMITS.kontoLinkJeAdresse, schluessel))) {
    return abgelehnt(RATE_LIMIT_MESSAGE);
  }
  after(() => anmeldelinkSenden(schluessel, kontoZiel(eingabe.ziel)));
  return { ok: true, meldung: LINK_ANGEFORDERT };
}

/** „Jetzt anmelden“: Erst dieser Schritt verbraucht den Link. */
export async function kontoAnmelden(_vorher: KontoAntwort | null, formData: FormData): Promise<KontoAntwort> {
  if (!kundenkontoVerfuegbar()) return abgelehnt(NICHT_ERREICHBAR);
  if (!(await allowRequest(LIMITS.kontoEinloesen))) return abgelehnt(RATE_LIMIT_MESSAGE);

  let ziel: string;
  try {
    const anmeldung = await linkEinloesen(formData.get('t'));
    if (!anmeldung) return abgelehnt(LINK_UNGUELTIG);
    // Eine frühere Anmeldung dieses Browsers endet, sonst bliebe sie ohne Cookie offen stehen.
    await sitzungBeenden(await kontoCookieLesen());
    await kontoCookieSetzen(anmeldung.sitzung);
    ziel = anmeldung.ziel;
  } catch (error) {
    fehlerMelden('Anmeldung', error);
    return abgelehnt(NICHT_ERREICHBAR);
  }
  redirect(ziel);
}

/** Abmelden, auf diesem Gerät oder überall. */
export async function kontoAbmelden(_vorher: KontoAntwort | null, formData: FormData): Promise<KontoAntwort> {
  let ueberall = false;
  try {
    // Ohne gültige Anmeldung ist das Konto unbekannt: Dann endet nur das Cookie, und die Meldung sagt nichts anderes.
    const sitzung = formData.get('umfang') === 'ueberall' ? await kontoSitzung() : null;
    if (sitzung) {
      await alleSitzungenBeenden(sitzung.kundeId);
      ueberall = true;
    } else {
      await sitzungBeenden(await kontoCookieLesen());
    }
    await kontoCookieLoeschen();
  } catch (error) {
    fehlerMelden('Abmeldung', error);
    return abgelehnt(NICHT_ERREICHBAR);
  }
  return zurAnmeldung(ueberall ? 'ueberall' : 'abgemeldet');
}

/** Konto löschen, nur mit ausdrücklicher Bestätigung. Vorgänge bleiben unberührt. */
export async function kontoLoeschen(_vorher: KontoAntwort | null, formData: FormData): Promise<KontoAntwort> {
  if (formData.get('bestaetigt') !== 'ja') return abgelehnt('Bitte bestätigen Sie zuerst, dass wir das Konto löschen sollen.');
  let geloescht = false;
  try {
    const sitzung = await kontoSitzung();
    if (sitzung) {
      await kontoEntfernen(sitzung.kundeId);
      geloescht = true;
    }
    await kontoCookieLoeschen();
  } catch (error) {
    fehlerMelden('Löschung', error);
    return abgelehnt('Das Konto konnte gerade nicht gelöscht werden. Bitte versuchen Sie es in einigen Minuten erneut oder rufen Sie uns an.');
  }
  // Ohne gültige Anmeldung wurde nichts gelöscht: erst anmelden, dann zurück zur Löschung.
  return geloescht ? zurAnmeldung('geloescht') : redirect(`${KONTO_HREF}?ziel=loeschen`);
}
