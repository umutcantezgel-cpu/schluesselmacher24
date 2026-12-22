import { sql } from '@payloadcms/db-postgres';
import { getPayload, type Payload } from 'payload';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import { PayloadAdapter } from '@/lib/data/payload-adapter';
import { WERKSPROFIL, lieferprofilAus } from '@/lib/projektanfrage/schliessanlage-daten';
import { inhalteUebernehmen } from './seed';

/* Schlüsselprofil der Schließanlagen (REQ-42, Stufe 2) gegen die Testdatenbank: Vorgabe Werksprofil aus Migration
 * und Seed, Umstellen im Admin, ohne Text kein Eigenprofil. Der Text ist erfunden (G4). */

let payload: Payload;
const adapter = new PayloadAdapter();
const context = { disableRevalidate: true };
const TEXT = 'Ihre Anlage liefern wir in einem erfundenen Testprofil.';

const db = () => payload.db.drizzle as unknown as { execute: (q: ReturnType<typeof sql>) => Promise<{ rows: Array<Record<string, unknown>> }> };
const speichern = (schliessanlagen: { profil?: 'werksprofil' | 'eigenprofil'; eigenprofilText?: string | null }) =>
  payload.updateGlobal({ slug: 'einstellungen', data: { schliessanlagen }, context });
const gueltig = async () => lieferprofilAus((await adapter.read('settings')).keyProfile);

beforeAll(async () => {
  payload = await getPayload({ config });
});

afterEach(async () => {
  await speichern({ profil: 'werksprofil', eigenprofilText: null });
});

describe('Schlüsselprofil in den Einstellungen', () => {
  it('steht nach Migration und Seed auf Werksprofil, ohne Text', async () => {
    expect((await adapter.read('settings')).keyProfile).toEqual({ profil: 'werksprofil', eigenprofilText: '' });
    expect(await gueltig()).toEqual(WERKSPROFIL);
  });

  it('gilt als Eigenprofil erst mit gepflegtem Text; der Text allein schaltet nichts um', async () => {
    await speichern({ profil: 'eigenprofil' });
    expect(await gueltig()).toEqual(WERKSPROFIL);
    await speichern({ profil: 'eigenprofil', eigenprofilText: TEXT });
    expect(await gueltig()).toEqual({ profil: 'eigenprofil', text: TEXT });
    await speichern({ profil: 'werksprofil', eigenprofilText: TEXT });
    expect(await gueltig()).toEqual(WERKSPROFIL);
  });

  it('lehnt einen Text über 300 Zeichen ab', async () => {
    await expect(speichern({ profil: 'eigenprofil', eigenprofilText: 'x'.repeat(301) })).rejects.toThrow();
  });

  it('der Seed ergänzt nur ein leeres Profil und lässt die Wahl des Inhabers stehen', async () => {
    await db().execute(sql`UPDATE einstellungen SET schliessanlagen_profil = NULL`);
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect((await payload.findGlobal({ slug: 'einstellungen', depth: 0 })).schliessanlagen?.profil).toBe('werksprofil');

    await speichern({ profil: 'eigenprofil', eigenprofilText: TEXT });
    await inhalteUebernehmen(payload, { startwerte: [] });
    expect(await gueltig()).toEqual({ profil: 'eigenprofil', text: TEXT });
  });

  it('die Migration läuft zurück und wieder vor, auch doppelt, und fasst nur ihre zwei Spalten an', async () => {
    const migration = await import('../migrations/20261222_005511_schluesselprofil');
    const args = { db: payload.db.drizzle, payload, req: {} } as never;
    const spalten = async () =>
      (await db().execute(sql`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'einstellungen'`)).rows
        .map((zeile) => String(zeile.column_name))
        .sort();
    const vorher = await spalten();

    await migration.down(args);
    await migration.down(args);
    expect(vorher.filter((name) => !name.startsWith('schliessanlagen_'))).toEqual(await spalten());
    await migration.up(args);
    await migration.up(args);
    expect(await spalten()).toEqual(vorher);
    expect(await gueltig()).toEqual(WERKSPROFIL);
  });
});
