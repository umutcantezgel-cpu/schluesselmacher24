import { sql } from '@payloadcms/db-postgres';
import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import { ratgeberZuSeite, seiteZuSeite } from '@/lib/data/payload-mapping';
import { CANONICAL_MELDUNG } from '@/lib/seo/kanonisch';
import type { Ratgeber, Seiten } from '@/payload-types';

/* Gegen die Testdatenbank (frisch migriert und geseedet, src/test/db-global-setup.ts): Feld „Canonical (nur bei
 * Bedarf)“ in den SEO-Angaben (FA-SEO-01D). Beim Speichern wird eine volle eigene Adresse auf den Pfad gekürzt,
 * fremde und gesperrte Adressen lehnt Payload mit der Meldung aus kanonisch.ts ab. Erfundene Adressen (G4). */

let payload: Payload;
const context = { disableRevalidate: true };
let ratgeber: Ratgeber;

beforeAll(async () => {
  payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: 'ratgeber', limit: 1, depth: 0, sort: 'id' });
  ratgeber = docs[0] as Ratgeber;
});

afterAll(async () => {
  if (ratgeber) {
    await payload.update({ collection: 'ratgeber', id: ratgeber.id, data: { seo: { ...ratgeber.seo, canonical: null } }, depth: 0, context });
  }
});

/** Speichert einen Eintrag im Ratgeber und liefert ihn zurück. */
async function speichern(canonical: string | null) {
  return (await payload.update({
    collection: 'ratgeber',
    id: ratgeber.id,
    data: { seo: { ...ratgeber.seo, canonical } },
    depth: 0,
    context,
  })) as Ratgeber;
}

/** Meldungen eines abgelehnten Speicherns. */
async function meldungen(canonical: string): Promise<string[]> {
  try {
    await speichern(canonical);
  } catch (fehler) {
    const daten = (fehler as { data?: { errors?: Array<{ message?: string; path?: string }> } }).data;
    return (daten?.errors ?? []).map((e) => `${e.path}: ${e.message}`);
  }
  return [];
}

describe('Canonical in den SEO-Angaben (Datenbank)', () => {
  it('die Migration legt die Spalte in allen acht Sammlungen und ihren Versionstabellen an', async () => {
    const { rows } = await payload.db.drizzle.execute(sql`
      select table_name from information_schema.columns
      where column_name in ('seo_canonical', 'version_seo_canonical') order by table_name`);
    expect((rows as Array<{ table_name: string }>).map((r) => r.table_name)).toEqual([
      '_einsatzgebiete_v', '_fahrzeugmarken_v', '_kategorien_v', '_leistungsseiten_v', '_produkte_v', '_ratgeber_v', '_seiten_v', '_tutorials_v',
      'einsatzgebiete', 'fahrzeugmarken', 'kategorien', 'leistungsseiten', 'produkte', 'ratgeber', 'seiten', 'tutorials',
    ]);
  });

  it('der Seed lässt das Feld überall leer', async () => {
    const { rows } = await payload.db.drizzle.execute(sql`
      select (select count(seo_canonical) from seiten) + (select count(seo_canonical) from ratgeber)
        + (select count(seo_canonical) from leistungsseiten) + (select count(seo_canonical) from tutorials) as anzahl`);
    expect(Number((rows[0] as { anzahl: number | string }).anzahl)).toBe(0);
  });

  it('kürzt eine volle eigene Adresse beim Speichern auf den Pfad und liest sie zurück', async () => {
    const doc = await speichern('https://www.schluesselmacher24.de/ratgeber/');
    expect(doc.seo?.canonical).toBe('/ratgeber');
    expect(ratgeberZuSeite(doc).seo.canonical).toBe('/ratgeber');
    expect((await speichern('  /schluessel-nach-code  ')).seo?.canonical).toBe('/schluessel-nach-code');
    // Leer wird wieder leer.
    const leer = await speichern('   ');
    expect(leer.seo?.canonical ?? null).toBeNull();
    expect('canonical' in ratgeberZuSeite(leer).seo).toBe(false);
  });

  it('lehnt fremde Domains, andere Protokolle, gesperrte Bereiche und Suchteile mit verständlicher Meldung ab', async () => {
    expect(await meldungen('https://beispiel-fremd.test/ratgeber')).toEqual([`seo.canonical: ${CANONICAL_MELDUNG.fremd}`]);
    expect(await meldungen('http://schluesselmacher24.de/ratgeber')).toEqual([`seo.canonical: ${CANONICAL_MELDUNG.protokoll}`]);
    expect(await meldungen('/kasse')).toEqual([`seo.canonical: ${CANONICAL_MELDUNG.gesperrt}`]);
    expect(await meldungen('/admin/collections/ratgeber')).toEqual([`seo.canonical: ${CANONICAL_MELDUNG.gesperrt}`]);
    expect(await meldungen('/ratgeber?seite=2')).toEqual([`seo.canonical: ${CANONICAL_MELDUNG.suchteil}`]);
    // Nichts davon ist gespeichert.
    const gelesen = (await payload.findByID({ collection: 'ratgeber', id: ratgeber.id, depth: 0 })) as Ratgeber;
    expect(gelesen.seo?.canonical ?? null).toBeNull();
  });

  it('gilt auch in den Seitentexten (gemeinsame Feldgruppe)', async () => {
    const { docs } = await payload.find({ collection: 'seiten', where: { route: { equals: 'autoschluessel/kopieren' } }, depth: 0, limit: 1 });
    const seite = docs[0] as Seiten;
    try {
      const doc = (await payload.update({
        collection: 'seiten',
        id: seite.id,
        data: { seo: { ...seite.seo, canonical: 'https://schluesselmacher24.de/autoschluessel/nachmachen' } },
        depth: 0,
        context,
      })) as Seiten;
      expect(seiteZuSeite(doc).seo.canonical).toBe('/autoschluessel/nachmachen');
    } finally {
      await payload.update({ collection: 'seiten', id: seite.id, data: { seo: { ...seite.seo, canonical: null } }, depth: 0, context });
    }
  });
});
