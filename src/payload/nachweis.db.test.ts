import { sql } from '@payloadcms/db-postgres';
import { getPayload, type Payload } from 'payload';
import sharp from 'sharp';
import { beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import { getRecord, vorgangAnlegen, vorgangDateienNachreichen, type NeuerVorgang } from '@/lib/data';
import { DateienNichtZugeordnetFehler } from '@/lib/data/dateien-nicht-zugeordnet';
import { NACHWEIS_NOTIZ } from '@/lib/nachweis/arten';
import { createAccessToken } from '@/lib/server/access-token';
import { erkenneDateityp } from '@/lib/server/datei-pruefung';
import { speichereKundendatei } from '@/lib/server/kundendateien';
import type { BusinessRecord } from '@/lib/types';
import type { Vorgaenge } from '@/payload-types';

/* Nachweis am Vorgang (E-07) gegen die Testdatenbank: Migration, Nachreichen in einer Transaktion, veraltetes
 * Backend-Formular. Erfundene Testdaten (G4). */

let payload: Payload;
const STAND = '2026-12-22T08:00:00.000Z';
const db = () => payload.db.drizzle as unknown as { execute: (q: ReturnType<typeof sql>) => Promise<{ rows: Array<Record<string, unknown>> }> };
const roh = (id: string): Promise<Vorgaenge> => payload.findByID({ collection: 'vorgaenge', id: Number(id), depth: 0, overrideAccess: true });

beforeAll(async () => {
  payload = await getPayload({ config });
});

const neueAnfrage = (): Promise<BusinessRecord> =>
  vorgangAnlegen({
    art: 'anfrage',
    jahr: 2082,
    aufbauen: (): NeuerVorgang => ({
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      status: 'neu',
      createdAt: STAND,
      updatedAt: STAND,
      contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
      payload: { quelle: 'autoschluessel-anfrage', unterlagenNachreichen: true },
      summary: [],
      uploads: [],
      internalNotes: [],
      timeline: [],
      nachweis: 'fehlt',
      accessTokenHash: 'a'.repeat(64),
    }),
  });

async function kundendatei(): Promise<{ id: string; uploadToken: string }> {
  const png = new Uint8Array(await sharp({ create: { width: 8, height: 8, channels: 3, background: { r: 40, g: 40, b: 40 } } }).png().toBuffer());
  const { token, hash } = createAccessToken();
  const datei = await speichereKundendatei({
    payload,
    daten: png,
    typ: erkenneDateityp(png)!,
    dateiname: 'schein.png',
    kategorie: 'fahrzeugschein',
    steckplatz: 'fahrzeugschein',
    aufbewahrenBis: new Date(Date.now() + 86_400_000),
    uploadSchluesselHash: hash,
  });
  return { id: String(datei.id), uploadToken: token };
}

/** Kunde reicht nach, wie in lib/nachweis/aktion.ts. */
const nachreichen = (id: string, dateien: Array<{ id: string; uploadToken: string }>) =>
  vorgangDateienNachreichen(id, dateien, (v) => ({
    nachweis: 'liegt-vor',
    uploads: [
      ...v.uploads,
      ...dateien.map((d) => ({
        id: `n-${d.id}`,
        fileName: 'schein.png',
        sizeBytes: 100,
        mimeType: 'image/png',
        category: 'fahrzeugschein' as const,
        steckplatz: 'fahrzeugschein' as const,
        storageKey: d.id,
        uploadedAt: STAND,
      })),
    ],
    internalNotes: [...v.internalNotes, { at: new Date().toISOString(), actor: 'system', message: `${NACHWEIS_NOTIZ}Der Kunde hat hochgeladen: Fahrzeugschein (1 Datei). Bitte prüfen.` }],
  }));

describe('Nachweis nachreichen', () => {
  it('ordnet die Datei dem Vorgang zu, ergänzt frühere und setzt den Stand', async () => {
    const angelegt = await neueAnfrage();
    expect(angelegt.nachweis).toBe('fehlt');
    const eins = await kundendatei();
    const zwei = await kundendatei();
    expect((await nachreichen(angelegt.id, [eins]))?.nachweis).toBe('liegt-vor');
    await nachreichen(angelegt.id, [zwei]);

    const doc = await roh(angelegt.id);
    expect(doc.nachweis).toBe('liegt-vor');
    expect(doc.dateien).toEqual([Number(eins.id), Number(zwei.id)]);
    expect((await getRecord(angelegt.id))?.uploads.map((u) => u.storageKey)).toEqual([eins.id, zwei.id]);
    // Die Löschfrist beginnt mit dem Vorgang neu (kundendateien.ts); die Datei ist dem Vorgang zugeordnet.
    const datei = await payload.findByID({ collection: 'kundendateien', id: Number(eins.id), depth: 0, overrideAccess: true });
    expect(datei.vorgang).toBe(Number(angelegt.id));
  });

  it('ändert nichts, wenn eine Datei schon zu einem anderen Vorgang gehört oder der Einmal-Schlüssel falsch ist', async () => {
    const [fremd, eigen] = [await neueAnfrage(), await neueAnfrage()];
    const vergeben = await kundendatei();
    const frei = await kundendatei();
    await nachreichen(fremd.id, [vergeben]);

    await expect(nachreichen(eigen.id, [frei, vergeben])).rejects.toThrow(DateienNichtZugeordnetFehler);
    await expect(nachreichen(eigen.id, [{ ...frei, uploadToken: createAccessToken().token }])).rejects.toThrow(DateienNichtZugeordnetFehler);
    const doc = await roh(eigen.id);
    expect(doc.nachweis).toBe('fehlt');
    expect(doc.dateien ?? []).toEqual([]);
    expect(doc.notizen ?? []).toEqual([]);
    // Zurückgerollt: Die freie Datei lässt sich danach noch zuordnen.
    expect((await nachreichen(eigen.id, [frei]))?.nachweis).toBe('liegt-vor');
  });

  it('unbekannter Vorgang und „nichts zu tun“ ändern nichts', async () => {
    const angelegt = await neueAnfrage();
    expect(await vorgangDateienNachreichen('999999999', [], () => ({ nachweis: 'liegt-vor' }))).toBeNull();
    expect(await vorgangDateienNachreichen(angelegt.id, [], () => null)).toBeNull();
    expect((await roh(angelegt.id)).nachweis).toBe('fehlt');
  });

  it('das Team ändert den Stand im Backend; ein vor dem Hochladen geöffnetes Formular dreht ihn nicht zurück', async () => {
    const team = await payload.create({
      collection: 'benutzer',
      data: { email: `nachweis-${process.pid}-${Date.now()}@example.org`, password: 'nur-fuer-tests-123456', rollen: ['mitarbeiter'] },
      overrideAccess: true,
    });
    const user = { ...team, collection: 'benutzer' as const };
    const { id } = await neueAnfrage();
    const lesen = () => payload.findByID({ collection: 'vorgaenge', id: Number(id), depth: 0, overrideAccess: false, user });
    const speichern = (formular: Vorgaenge, aenderung: Partial<Vorgaenge>) => {
      const daten: Record<string, unknown> = { ...formular, ...aenderung };
      for (const feld of ['id', 'createdAt', 'updatedAt']) delete daten[feld];
      return payload.update({ collection: 'vorgaenge', id: Number(id), data: daten as never, depth: 0, overrideAccess: false, user });
    };

    const vorher = await lesen();
    await nachreichen(id, [await kundendatei()]);
    await speichern(vorher, { status: 'in-pruefung' });
    expect(await roh(id)).toMatchObject({ status: 'in-pruefung', nachweis: 'liegt-vor' });
    await expect(speichern(vorher, { nachweis: 'geprueft' })).rejects.toMatchObject({ status: 409 });

    await speichern(await lesen(), { nachweis: 'geprueft' });
    const doc = await roh(id);
    expect(doc.nachweis).toBe('geprueft');
    expect(doc.notizen?.at(-1)?.text).toMatch(/^Nachweis von „liegt vor, bitte prüfen“ auf „geprüft“ gesetzt \(.+\)\.$/);
  });
});

describe('Migration vorgang_nachweis', () => {
  it('läuft zurück und wieder vor, auch doppelt, und fasst nur ihre Spalte, ihren Typ und ihren Index an', async () => {
    const migration = await import('../migrations/20261222_055942_vorgang_nachweis');
    const args = { db: payload.db.drizzle, payload, req: {} } as never;
    const liste = async (abfrage: ReturnType<typeof sql>) => (await db().execute(abfrage)).rows.map((zeile) => String(zeile.name)).sort();
    const stand = async () => ({
      spalten: await liste(sql`SELECT column_name AS name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'vorgaenge'`),
      indizes: await liste(sql`SELECT indexname AS name FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'vorgaenge'`),
      typen: await liste(sql`SELECT typname AS name FROM pg_type WHERE typname LIKE 'enum_vorgaenge_%'`),
    });
    const vorher = await stand();

    await migration.down(args);
    await migration.down(args);
    const ohne = await stand();
    expect(ohne.spalten).toEqual(vorher.spalten.filter((name) => name !== 'nachweis'));
    expect(ohne.indizes).toEqual(vorher.indizes.filter((name) => name !== 'vorgaenge_nachweis_idx'));
    expect(ohne.typen).toEqual(vorher.typen.filter((name) => name !== 'enum_vorgaenge_nachweis'));
    await migration.up(args);
    await migration.up(args);
    expect(await stand()).toEqual(vorher);
    // Ohne Vorgabe: Bestehende Vorgänge bleiben leer, bis ein Nachweis gebraucht wird.
    expect((await db().execute(sql`SELECT count(*)::int AS zahl FROM vorgaenge WHERE nachweis IS NOT NULL`)).rows[0]?.zahl).toBe(0);
  });
});
