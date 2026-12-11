/*
 * Probe B28-AUTO-01 (nur lokal, nur über sicher.sh --pg): legt eine erfundene kostenlose Autoschlüssel-Anfrage
 * an, gibt sie wie das Team im Backend frei und setzt einen persönlichen Link-Schlüssel (nur sein Hash wird
 * gespeichert, wie beim Versand der Freigabe-Mail). Gibt Kennung und Link-Pfad aus. Nie gegen eine echte
 * Datenbank; alle Personen- und Fahrzeugdaten sind erfunden (G4).
 *
 *   sicher.sh --pg -- npx payload run _werkstatt/ausbau/werkzeuge/probe-autoschluessel.ts
 */
import config from '@payload-config';
import { getPayload } from 'payload';

import { getRecord } from '../../../src/lib/data';
import { RECHTSTEXTE_FASSUNG } from '../../../src/lib/rechtliches/texte';
import { createAccessToken } from '../../../src/lib/server/access-token';
import { createRecord } from '../../../src/lib/server/create-record';
import { terminBuchenPfad } from '../../../src/lib/autoschluessel-anfrage';
import { storageStatus } from '../../../src/lib/integrations';
import { gespeicherteUnterlagen } from '../../../src/lib/server/autoschluessel-buchung';
import { fehlendePflichtunterlagen } from '../../../src/lib/server/unterlagen-pflicht';

const payload = await getPayload({ config });
const teamMail = 'probe-team@example.test';
let team = (await payload.find({ collection: 'benutzer', where: { email: { equals: teamMail } }, limit: 1, overrideAccess: true })).docs[0];
if (!team) {
  team = await payload.create({ collection: 'benutzer', data: { email: teamMail, password: `probe-${Date.now()}-nur-lokal`, rollen: ['mitarbeiter'] } as never, overrideAccess: true });
}
const user = { ...team, collection: 'benutzer' as const };

const angelegt = await createRecord({
  kind: 'anfrage',
  area: 'autoschluessel',
  process: 'gefuehrte-anfrage',
  contact: { firstName: 'Probe', lastName: 'Erfunden', email: 'probe-kunde@example.test', phone: '0301234567', postalCode: '35576', city: 'Wetzlar', country: 'Deutschland' },
  payload: { quelle: 'autoschluessel-anfrage', year: '2018', makeSlug: 'volkswagen', modelSlug: 'golf', serviceId: 'zweitschluessel', keyKind: 'funk', workingKeys: 1, entitlementConfirmed: true, beschreibung: 'Erfundene Probe: Zweitschlüssel für den Golf, ein Funkschlüssel vorhanden.' },
  summary: [],
  uploads: (
    [
      ['probe-schein', 'fahrzeugschein', 'fahrzeugschein'],
      ['probe-vorne', 'schluesselfoto', 'schluessel-vorderseite'],
      ['probe-hinten', 'schluesselfoto', 'schluessel-rueckseite'],
      ['probe-spitze', 'schluesselfoto', 'schluessel-spitze'],
    ] as const
  ).map(([id, category, steckplatz]) => ({ id, fileName: `${id}-erfunden.jpg`, sizeBytes: 1000, mimeType: 'image/jpeg', category, steckplatz, storageKey: `kd-${id}`, uploadedAt: new Date().toISOString() })),
  consents: { authorization: true, at: new Date().toISOString(), version: RECHTSTEXTE_FASSUNG },
} as never);
if (!angelegt.ok || !angelegt.recordId) {
  console.error('PROBE: Anfrage nicht angelegt', JSON.stringify(angelegt).slice(0, 300));
  process.exit(1);
}
const id = Number(angelegt.recordId);

async function speichern(aenderung: Record<string, unknown>) {
  const formular = await payload.findByID({ collection: 'vorgaenge', id, depth: 0, overrideAccess: false, user });
  const daten: Record<string, unknown> = { ...formular, ...aenderung };
  for (const feld of ['id', 'createdAt', 'updatedAt']) delete daten[feld];
  await payload.update({ collection: 'vorgaenge', id, data: daten as never, depth: 0, overrideAccess: false, user });
}

await speichern({ status: 'in-pruefung' });
await speichern({ status: 'freigegeben', terminfreigabe: { gesamtpreisCent: 34_900, restZahlarten: ['bar', 'karte'], hinweis: 'Erfundene Probe.' } });
const neu = createAccessToken();
await payload.update({ collection: 'vorgaenge', id, data: { zugriffsHash: neu.hash } as never, overrideAccess: true, depth: 0 });
const vorgang = await getRecord(String(id));
console.log(`PROBE: Anfrage ${vorgang?.reference} id ${id} Status ${vorgang?.status} Anzahlung ${vorgang?.terminFreigabe?.depositCents} Gesamt ${vorgang?.terminFreigabe?.totalCents}`);
const fehlt = vorgang ? fehlendePflichtunterlagen({ kind: 'termin', area: 'autoschluessel', payload: vorgang.payload, workingKeys: 1 }, gespeicherteUnterlagen(vorgang.uploads), storageStatus().configured) : 'kein Vorgang';
console.log(`PROBE: Ablage ${storageStatus().configured} Uploads ${JSON.stringify((vorgang?.uploads ?? []).map((u) => [u.category, u.steckplatz, Boolean(u.storageKey)]))} fehlt ${JSON.stringify(fehlt)}`);
console.log(`PROBE-LINK ${terminBuchenPfad(String(id), neu.token)}`);
process.exit(0);
