/*
 * FA-QA-01 (nur lokal, nur über sicher.sh --pg): legt die zwei erfundenen Prüfzugänge der Pflichttests an
 * bzw. setzt ihr Passwort – einen Inhaber- und einen Mitarbeiterzugang. Adressen und Passwörter kommen nur aus
 * Umgebungsvariablen, nie aus dem Repository. Nie gegen eine echte Datenbank (die Datenweiche bricht sonst ab).
 *
 *   sicher.sh --pg -- env DATABASE_URL=… PFLICHT_INHABER_EMAIL=… PFLICHT_INHABER_PASSWORT=… \
 *     PFLICHT_TEAM_EMAIL=… PFLICHT_TEAM_PASSWORT=… npx payload run _werkstatt/ausbau/werkzeuge/pflicht-zugaenge.ts
 *
 * Erwartet erfundene Adressen unter example.test oder example.org.
 */
import config from '@payload-config';
import { getPayload } from 'payload';

const zugaenge = [
  { email: process.env.PFLICHT_INHABER_EMAIL?.trim(), passwort: process.env.PFLICHT_INHABER_PASSWORT?.trim(), rolle: 'inhaber', name: 'Prüfzugang Inhaber (erfunden)' },
  { email: process.env.PFLICHT_TEAM_EMAIL?.trim(), passwort: process.env.PFLICHT_TEAM_PASSWORT?.trim(), rolle: 'mitarbeiter', name: 'Prüfzugang Mitarbeiter (erfunden)' },
];
for (const z of zugaenge) {
  if (!z.email || !/@example\.(test|org)$/.test(z.email)) {
    console.error(`PFLICHT: Adresse für ${z.rolle} fehlt oder ist nicht erfunden (example.test/example.org)`);
    process.exit(1);
  }
  if (!z.passwort || z.passwort.length < 12) {
    console.error(`PFLICHT: Passwort für ${z.rolle} fehlt oder ist kürzer als 12 Zeichen`);
    process.exit(1);
  }
}

const payload = await getPayload({ config });
for (const z of zugaenge) {
  const gefunden = await payload.find({ collection: 'benutzer', where: { email: { equals: z.email } }, limit: 1, overrideAccess: true });
  if (gefunden.docs[0]) {
    await payload.update({ collection: 'benutzer', id: gefunden.docs[0].id, data: { password: z.passwort, rollen: [z.rolle] } as never, overrideAccess: true });
    console.log(`PFLICHT: Zugang ${z.rolle} aktualisiert`);
  } else {
    await payload.create({ collection: 'benutzer', data: { email: z.email, password: z.passwort, name: z.name, rollen: [z.rolle] } as never, overrideAccess: true });
    console.log(`PFLICHT: Zugang ${z.rolle} angelegt`);
  }
}
process.exit(0);
