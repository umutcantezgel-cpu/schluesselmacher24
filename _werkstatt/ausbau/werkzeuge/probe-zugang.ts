/*
 * Probe (nur lokal, nur über sicher.sh --pg): setzt das Passwort des erfundenen Prüfzugangs
 * pruefer@example.test auf PROBE_PASSWORT bzw. legt ihn an. Nie gegen eine echte Datenbank.
 *
 *   sicher.sh --pg -- env PROBE_PASSWORT=… npx payload run _werkstatt/ausbau/werkzeuge/probe-zugang.ts
 */
import config from '@payload-config';
import { getPayload } from 'payload';

const EMAIL = 'pruefer@example.test';
const passwort = process.env.PROBE_PASSWORT?.trim();
if (!passwort || passwort.length < 12) {
  console.error('PROBE: PROBE_PASSWORT fehlt oder ist kürzer als 12 Zeichen');
  process.exit(1);
}
const payload = await getPayload({ config });
const gefunden = await payload.find({ collection: 'benutzer', where: { email: { equals: EMAIL } }, limit: 1, overrideAccess: true });
if (gefunden.docs[0]) {
  await payload.update({ collection: 'benutzer', id: gefunden.docs[0].id, data: { password: passwort } as never, overrideAccess: true });
  console.log('PROBE: Passwort des Prüfzugangs gesetzt');
} else {
  await payload.create({ collection: 'benutzer', data: { email: EMAIL, password: passwort, name: 'Prüfzugang', rollen: ['inhaber'] } as never, overrideAccess: true });
  console.log('PROBE: Prüfzugang angelegt');
}
process.exit(0);
