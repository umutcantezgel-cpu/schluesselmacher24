/*
 * FA-QA-01 (nur lokal, nur über sicher.sh --pg): Mail-Attrappe für die Freigabe einer kostenlosen
 * Autoschlüssel-Anfrage. In der Testumgebung ist kein Mailversand angebunden (die Datenweiche leert alle
 * Mail-Variablen, und der Mailweg ruft fest api.resend.com auf). Ohne Mail entsteht beim Freigeben im Admin
 * kein persönlicher Link. Dieses Skript tut genau das, was der Freigabe-Hook beim Versand der Mail tut
 * (`freigabeAngaben` in src/payload/hooks/vorgang-benachrichtigen.ts): neuen Link-Schlüssel bilden, nur
 * seinen Hash am Vorgang speichern, den Link ausgeben. Es ändert sonst nichts, insbesondere nicht Status,
 * Preis oder Anzahlung (die setzt der Lauf im Admin-Browser).
 *
 *   sicher.sh --pg -- env DATABASE_URL=… PFLICHT_VORGANG=<id> npx payload run _werkstatt/ausbau/werkzeuge/pflicht-link.ts
 *
 * Nur für Vorgänge mit Status „freigegeben“ und Kontaktadresse unter example.org/example.test (erfundene Daten).
 */
import config from '@payload-config';
import { getPayload } from 'payload';

import { terminBuchenPfad } from '../../../src/lib/autoschluessel-anfrage';
import { createAccessToken } from '../../../src/lib/server/access-token';

const id = Number(process.env.PFLICHT_VORGANG);
if (!Number.isInteger(id) || id <= 0) {
  console.error('PFLICHT: PFLICHT_VORGANG fehlt');
  process.exit(1);
}
const payload = await getPayload({ config });
const vorgang = (await payload.findByID({ collection: 'vorgaenge', id, depth: 0, overrideAccess: true })) as unknown as {
  status?: string;
  kontakt?: { email?: string };
};
if (!/@example\.(org|test)$/.test(vorgang?.kontakt?.email ?? '')) {
  console.error('PFLICHT: kein erfundener Prüfvorgang (Adresse nicht unter example.org/example.test)');
  process.exit(1);
}
if (vorgang.status !== 'freigegeben') {
  console.error(`PFLICHT: Vorgang ${id} ist nicht freigegeben (Status ${vorgang.status})`);
  process.exit(1);
}
const neu = createAccessToken();
await payload.update({
  collection: 'vorgaenge',
  id,
  data: { zugriffsHash: neu.hash } as never,
  overrideAccess: true,
  depth: 0,
  context: { disableRevalidate: true },
});
console.log(`PFLICHT-LINK ${terminBuchenPfad(String(id), neu.token)}`);
process.exit(0);
