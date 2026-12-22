import 'server-only';

import { cookies } from 'next/headers';

import { SITZUNG_MS } from '@/lib/konto/regeln';
import { istProduktion } from '@/lib/umgebung';

import { sitzungLesen, type KontoSitzung } from './konto';

/*
 * Cookie des Kundenkontos (E-14). `__Host-` verlangt vom Browser: nur über HTTPS, Pfad „/“, keine Domain. Eine
 * Unterdomain kann es damit nicht unterschieben. Skripte lesen es nicht (HttpOnly). Die Anmeldung des Teams liegt in
 * einem anderen Cookie (`payload-token`) und bleibt unberührt.
 *
 * Lokal ohne HTTPS nähme der Browser ein `__Host-`-Cookie nicht an. Darum gibt es dort, und nur dort, einen anderen
 * Namen ohne `Secure`. Entschieden wird nach der Umgebung, nie nach der Anfrage: In der Produktion und in jeder
 * Vorschau auf Vercel gilt immer die strenge Fassung, und der lokale Name wird dort nicht gelesen.
 */
export const KONTO_COOKIE = '__Host-sm24-kunde';
export const KONTO_COOKIE_LOKAL = 'sm24-kunde-lokal';

const streng = () => istProduktion() || Boolean(process.env.VERCEL);

export function kontoCookieName(): string {
  return streng() ? KONTO_COOKIE : KONTO_COOKIE_LOKAL;
}

function angaben() {
  return { httpOnly: true, secure: streng(), sameSite: 'lax', path: '/' } as const;
}

/** Cookie-Wert der laufenden Anfrage. */
export async function kontoCookieLesen(): Promise<string | undefined> {
  return (await cookies()).get(kontoCookieName())?.value;
}

/** Nur in Server-Aktionen: Anmeldung setzen, gültig so lange wie die Sitzung in der Datenbank. */
export async function kontoCookieSetzen(sitzung: string): Promise<void> {
  (await cookies()).set(kontoCookieName(), sitzung, { ...angaben(), maxAge: SITZUNG_MS / 1000 });
}

/** Nur in Server-Aktionen. Mit denselben Angaben, sonst weist der Browser das Löschen eines `__Host-`-Cookies ab. */
export async function kontoCookieLoeschen(): Promise<void> {
  (await cookies()).set(kontoCookieName(), '', { ...angaben(), maxAge: 0 });
}

/** Anmeldung der laufenden Anfrage, jedes Mal neu gegen die Datenbank geprüft. */
export async function kontoSitzung(): Promise<KontoSitzung | null> {
  return sitzungLesen(await kontoCookieLesen());
}
