import { sql } from '@payloadcms/db-postgres';
import { ValidationError, getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import { PayloadAdapter } from '@/lib/data/payload-adapter';

/* Varianten für Standardartikel (Paket B28-SHOP-01) gegen die Testdatenbank: Migration angelegt, Speichern mit
 * Prüfregeln, Lesen über die Datenschicht, feste Kennungen beim Ändern und neue beim Duplizieren. Alle Artikel,
 * Werte und Preise sind erfunden (G4). */

let payload: Payload;
const adapter = new PayloadAdapter();
const context = { disableRevalidate: true };
const INHABER = { id: 1, collection: 'benutzer', rollen: ['inhaber'], email: 'inhaber@example.org', name: 'Test Inhaber' };
const aufraeumen: number[] = [];

beforeAll(async () => {
  payload = await getPayload({ config });
});

afterAll(async () => {
  for (const id of aufraeumen.reverse()) {
    await payload.delete({ collection: 'produkte', id, trash: true, context }).catch(() => undefined);
  }
});

const MERKMALE = [
  { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
  { name: 'Dornmaß', werte: ['55 mm', '65 mm'] },
];

const artikel = (slug: string) => ({
  typ: 'standard' as const,
  slug,
  name: 'Testgarnitur Datenbank',
  beschreibung: 'Erfundener Testartikel mit Varianten.',
  preis: 10,
  maxMenge: 10,
  versandklasse: 'zubehoer' as const,
  staffeln: [{ abMenge: 5, rabattProzent: 10 }],
  variantenMerkmale: MERKMALE,
  varianten: [
    { wert1: 'DIN links', wert2: '55 mm', preis: 49.9, verfuegbarkeit: 'lieferbar' as const, artikelnummer: 'TG-DB-1' },
    { wert1: 'DIN rechts', wert2: '55 mm', preis: 54.9, verfuegbarkeit: 'lieferbar' as const, maxMenge: 3 },
    { wert1: 'DIN links', wert2: '65 mm', preis: null, verfuegbarkeit: 'auf-anfrage' as const },
  ],
});

/** Meldungen der Prüfung an den Feldern (so zeigt sie das Backend); ohne Fehler schlägt der Test fehl. */
async function meldungen(vorgang: Promise<unknown>): Promise<string[]> {
  try {
    await vorgang;
  } catch (fehler) {
    expect(fehler).toBeInstanceOf(ValidationError);
    return ((fehler as ValidationError).data.errors ?? []).map((e) => e.message);
  }
  throw new Error('Die Prüfung hat nicht angeschlagen.');
}

describe('Varianten in der Datenbank (B28-SHOP-01)', () => {
  it('die Migration legt die Tabellen für Varianten und ihren Verlauf an (nur additiv)', async () => {
    const { rows } = await payload.db.drizzle.execute(sql`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name IN ('produkte_varianten', 'produkte_varianten_merkmale', '_produkte_v_version_varianten', '_produkte_v_version_varianten_merkmale')
      ORDER BY table_name;`);
    expect((rows as Array<{ table_name: string }>).map((r) => r.table_name)).toEqual([
      '_produkte_v_version_varianten',
      '_produkte_v_version_varianten_merkmale',
      'produkte_varianten',
      'produkte_varianten_merkmale',
    ]);
    const { rows: migration } = await payload.db.drizzle.execute(sql`SELECT name FROM payload_migrations WHERE name = '20261128_172432_b28_shop_varianten';`);
    expect(migration).toHaveLength(1);
  });

  it('speichert, veröffentlicht und liest Varianten über die Datenschicht; Rabatte gelten je Variante', async () => {
    const slug = `test-varianten-${process.pid}`;
    const doc = await payload.create({ collection: 'produkte', data: { ...artikel(slug), _status: 'published' }, context });
    aufraeumen.push(doc.id);
    expect(doc.varianten?.every((z) => typeof z.id === 'string' && z.id.length > 0)).toBe(true);
    // Angabe für die Liste „Artikel“ (virtuell, ohne Spalte).
    expect(doc.variantenAngabe).toBe('3 Varianten, ab 49,90 €');

    const gelesen = (await adapter.read('standardArticles')).find((a) => a.slug === slug)!;
    expect(gelesen.merkmale).toEqual(MERKMALE);
    expect(gelesen.varianten).toEqual([
      { id: doc.varianten![0].id, werte: ['DIN links', '55 mm'], priceCents: 4990, artikelnummer: 'TG-DB-1', bulkPrices: [{ minQty: 5, priceCents: 4491 }] },
      { id: doc.varianten![1].id, werte: ['DIN rechts', '55 mm'], priceCents: 5490, maxQty: 3, bulkPrices: [{ minQty: 5, priceCents: 4941 }] },
      { id: doc.varianten![2].id, werte: ['DIN links', '65 mm'], priceCents: 0, availability: 'auf-anfrage' },
    ]);

    // Ändern und erneut veröffentlichen: Die Kennungen bleiben (Warenkörbe verweisen darauf).
    const geaendert = await payload.update({
      collection: 'produkte',
      id: doc.id,
      data: { varianten: doc.varianten!.map((z, i) => (i === 0 ? { ...z, preis: 47.9 } : z)), _status: 'published' },
      context,
    });
    expect(geaendert.varianten?.map((z) => z.id)).toEqual(doc.varianten?.map((z) => z.id));
    const neu = (await adapter.read('standardArticles')).find((a) => a.slug === slug)!;
    expect(neu.varianten?.[0]).toMatchObject({ id: doc.varianten![0].id, priceCents: 4790 });
  });

  it('Duplizieren übernimmt Merkmale und Varianten mit neuen Kennungen, als Entwurf', async () => {
    const original = await payload.create({ collection: 'produkte', data: { ...artikel(`test-varianten-kopie-${process.pid}`), _status: 'published' }, context });
    aufraeumen.push(original.id);
    const kopie = await payload.duplicate({ collection: 'produkte', id: original.id, user: INHABER as never, overrideAccess: false, context });
    aufraeumen.push(kopie.id);
    expect(kopie._status).toBe('draft');
    expect(kopie.variantenMerkmale?.map((m) => ({ name: m.name, werte: m.werte }))).toEqual(MERKMALE);
    expect(kopie.varianten?.map((z) => [z.wert1, z.wert2, z.preis, z.verfuegbarkeit])).toEqual(
      original.varianten?.map((z) => [z.wert1, z.wert2, z.preis, z.verfuegbarkeit]),
    );
    const alt = new Set(original.varianten?.map((z) => z.id));
    expect(kopie.varianten?.every((z) => z.id && !alt.has(z.id))).toBe(true);
  });

  it('prüft beim Speichern verständlich: doppelte Kombination, fremder Wert, Preis beim Veröffentlichen', async () => {
    const basis = artikel(`test-varianten-pruefung-${process.pid}`);
    const doppelt = { ...basis, varianten: [basis.varianten[0], { ...basis.varianten[0], artikelnummer: null }] };
    expect(await meldungen(payload.create({ collection: 'produkte', data: { ...doppelt, _status: 'draft' }, draft: true, context }))).toEqual([
      'Zeile 2: Die Kombination „DIN links, 55 mm“ gibt es schon in Zeile 1.',
    ]);
    const fremd = { ...basis, varianten: [{ ...basis.varianten[0], wert2: '75 mm' }] };
    expect(await meldungen(payload.create({ collection: 'produkte', data: { ...fremd, _status: 'published' }, context }))).toEqual([
      'Zeile 1: „75 mm“ gehört nicht zu „Dornmaß“. Möglich: 55 mm, 65 mm.',
    ]);
    // Lieferbar ohne Preis: als Entwurf erlaubt, veröffentlichen erst mit Preis.
    const ohnePreis = { ...basis, varianten: [{ ...basis.varianten[0], preis: null }] };
    const entwurf = await payload.create({ collection: 'produkte', data: { ...ohnePreis, _status: 'draft' }, draft: true, context });
    aufraeumen.push(entwurf.id);
    const veroeffentlichen = await meldungen(payload.update({ collection: 'produkte', id: entwurf.id, data: { _status: 'published' }, context }));
    expect(veroeffentlichen).toEqual(['Zeile 1: Lieferbare Varianten brauchen einen Preis über 0 €. Ohne Preis bitte „Auf Anfrage“ wählen.']);
    expect((await adapter.read('standardArticles')).some((a) => a.slug === basis.slug)).toBe(false);
  });

  it('ein Artikel ohne Varianten verhält sich wie bisher', async () => {
    const slug = `test-ohne-varianten-${process.pid}`;
    const doc = await payload.create({
      collection: 'produkte',
      data: { ...artikel(slug), variantenMerkmale: [], varianten: [], _status: 'published' },
      context,
    });
    aufraeumen.push(doc.id);
    expect(doc.variantenAngabe).toBe('');
    const gelesen = (await adapter.read('standardArticles')).find((a) => a.slug === slug)!;
    expect(gelesen.priceCents).toBe(1000);
    expect('varianten' in gelesen).toBe(false);
    expect('merkmale' in gelesen).toBe(false);
  });
});
