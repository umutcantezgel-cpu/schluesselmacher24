import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { sql } from '@payloadcms/db-postgres';
import { APIError, ValidationError, getPayload, type Payload } from 'payload';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import config from '@payload-config';
import { STARTWERT_AUF_DEM_BILD } from '@/migrations/20261129_003304_medien_wortmarke';
import { MELDUNG_OHNE_DATEIABLAGE } from '@/payload/hooks/dateiablage';
import { lageDerWortmarke } from '@/payload/hooks/wortmarke';
import type { Medien } from '@/payload-types';

import { PayloadAdapter } from './payload-adapter';

/*
 * Medienablage gegen die Testdatenbank (Paket FA-INHALT-04B): Das Original bleibt Byte für Byte erhalten, beim
 * Hochladen entsteht die Fassung mit Wortmarke (anders nur unten rechts), die Seite nimmt sie nur mit Haken, ein Foto
 * mit Personen oder Kennzeichen erscheint erst mit Bestätigung, und der Bestand auf der Seite bleibt sichtbar.
 * Das Testbild ist ein erkennbar erfundener Farbverlauf mit Gitter, den der Test selbst erzeugt und wieder löscht (G13).
 */

let payload: Payload;
let original: Buffer;
let ablage: string;
const context = { disableRevalidate: true };
const angelegt: number[] = [];

async function meldungen(speichern: Promise<unknown>): Promise<string[]> {
  const fehler = await speichern.then(() => null, (e: unknown) => e);
  expect(fehler).toBeInstanceOf(ValidationError);
  return ((fehler as ValidationError).data.errors ?? []).map((e) => e.message);
}

const datei = (name: string) => ({ data: original, mimetype: 'image/png', name, size: original.byteLength });

async function hochladen(data: Partial<Medien>, name: string): Promise<Medien> {
  const doc = await payload.create({ collection: 'medien', data: data as Medien, file: datei(name), context });
  angelegt.push(doc.id);
  return doc;
}

const stelle = (bild: number) => payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [{ stelle: 'kontakt-eingang', bild }] }, context });
const aufDerSeite = async () => new PayloadAdapter().read('bildstellen');

beforeAll(async () => {
  payload = await getPayload({ config });
  ablage = (payload.collections.medien.config.upload as { staticDir: string }).staticDir;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900"><defs><linearGradient id="v" x2="1" y2="1"><stop offset="0" stop-color="#7a8a9a"/><stop offset="1" stop-color="#e6e1d4"/></linearGradient><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#5a6a7a" stroke-width="2"/></pattern></defs><rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  original = await sharp(Buffer.from(svg)).png().toBuffer();
});

afterAll(async () => {
  await payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [] }, context }).catch(() => undefined);
  for (const id of angelegt) await payload.delete({ collection: 'medien', id, context }).catch(() => undefined);
});

describe('Medienablage: Original, Fassung mit Wortmarke, Angaben zu Kennzeichen und Personen (FA-INHALT-04B)', () => {
  it('das Original bleibt bytegleich; die Fassung mit Wortmarke entsteht beim Hochladen und ist nur unten rechts anders', async () => {
    const doc = await hochladen({ alt: 'Erfundenes Testbild, Farbverlauf mit Gitter', aufDemBild: ['nichts'] }, 'testbild-wortmarke.png');
    expect(doc.mitWortmarke).toBe(false);
    expect(await readFile(path.join(ablage, doc.filename!))).toEqual(original);

    const marke = doc.sizes?.wortmarke;
    const mittel = doc.sizes?.mittel;
    expect(marke).toMatchObject({ width: 960, height: 720, mimeType: 'image/png' });
    expect(marke?.filename).toMatch(/^testbild-wortmarke.*-wortmarke-960x720\.png$/);
    expect(marke?.filename).not.toBe(mittel?.filename);
    expect(marke?.url?.endsWith(`/api/medien/file/${marke?.filename}`)).toBe(true);

    const mitMarke = await readFile(path.join(ablage, marke!.filename!));
    expect((await payload.findByID({ collection: 'medien', id: doc.id })).sizes?.wortmarke?.filesize).toBe(mitMarke.byteLength);

    // Pixel für Pixel gegen die mittlere Größe (gleiche Verkleinerung, ohne Wortmarke)
    const ohne = await sharp(await readFile(path.join(ablage, mittel!.filename!))).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    const mit = await sharp(mitMarke).removeAlpha().raw().toBuffer();
    const lage = lageDerWortmarke(960, 720)!;
    let aussen = 0;
    let innen = 0;
    for (let i = 0; i < mit.length; i += 3) {
      const x = (i / 3) % ohne.info.width;
      const y = Math.floor(i / 3 / ohne.info.width);
      if (ohne.data[i] === mit[i] && ohne.data[i + 1] === mit[i + 1] && ohne.data[i + 2] === mit[i + 2]) continue;
      if (x >= lage.links && y >= lage.oben && x < lage.links + lage.breite && y < lage.oben + lage.hoehe) innen++;
      else aussen++;
    }
    expect(aussen).toBe(0);
    expect(innen).toBeGreaterThan(lage.breite * lage.hoehe * 0.9);
    expect(lage.links).toBeGreaterThan(960 * 0.75);
    expect(lage.oben).toBeGreaterThan(720 * 0.9);
  });

  it('die Seite nimmt die Fassung mit Wortmarke nur mit Haken; das Original bleibt dabei unverändert', async () => {
    const doc = await hochladen({ alt: 'Erfundenes Testbild für den Haken', aufDemBild: ['nichts'] }, 'testbild-haken.png');
    await stelle(doc.id);
    expect((await aufDerSeite())['kontakt-eingang']?.url).toBe(`/api/medien/file/${doc.sizes?.mittel?.filename}`);

    await payload.update({ collection: 'medien', id: doc.id, data: { mitWortmarke: true }, context });
    expect((await aufDerSeite())['kontakt-eingang']).toMatchObject({
      url: `/api/medien/file/${doc.sizes?.wortmarke?.filename}`,
      alt: 'Erfundenes Testbild für den Haken',
      width: 960,
      height: 720,
    });
    expect(await readFile(path.join(ablage, doc.filename!))).toEqual(original);

    await payload.update({ collection: 'medien', id: doc.id, data: { mitWortmarke: false }, context });
    expect((await aufDerSeite())['kontakt-eingang']?.url).toBe(`/api/medien/file/${doc.sizes?.mittel?.filename}`);
  });

  it('ein Foto mit Personen ohne Einwilligung erscheint nicht auf der Seite, mit Kennzeichen nur unkenntlich', async () => {
    const personen = await hochladen({ alt: 'Erfundenes Testbild mit Personen', aufDemBild: ['personen'] }, 'testbild-personen.png');
    await stelle(personen.id);
    expect(await aufDerSeite()).toEqual({});
    await payload.update({ collection: 'medien', id: personen.id, data: { einwilligungLiegtVor: true }, context });
    expect(Object.keys(await aufDerSeite())).toEqual(['kontakt-eingang']);

    const auto = await hochladen({ alt: 'Erfundenes Testbild mit Fahrzeug', aufDemBild: ['kennzeichen', 'personen'], einwilligungLiegtVor: true }, 'testbild-auto.png');
    await stelle(auto.id);
    expect(await aufDerSeite()).toEqual({});
    await payload.update({ collection: 'medien', id: auto.id, data: { kennzeichenUnkenntlich: true }, context });
    expect(Object.keys(await aufDerSeite())).toEqual(['kontakt-eingang']);
  });

  it('ohne Angabe „Auf dem Bild sind“ nimmt die Medienablage kein neues Foto an; „Nichts davon“ steht allein', async () => {
    const vorher = (await payload.count({ collection: 'medien' })).totalDocs;
    expect(await meldungen(payload.create({ collection: 'medien', data: { alt: 'Erfundenes Testbild' } as Medien, file: datei('testbild-ohne-angabe.png'), context }))).not.toEqual([]);
    const beides = await meldungen(
      payload.create({ collection: 'medien', data: { alt: 'Erfundenes Testbild', aufDemBild: ['nichts', 'personen'] }, file: datei('testbild-beides.png'), context }),
    );
    expect(beides.join(' ')).toMatch(/„Nichts davon“ passt nicht/);
    expect((await payload.count({ collection: 'medien' })).totalDocs).toBe(vorher);
  });

  it('Bestand: „Nichts davon“ nur für Fotos, die schon auf der Seite stehen; sonst Pflicht beim nächsten Speichern', async () => {
    const sichtbar = await hochladen({ alt: 'Erfundenes Bestandsbild an einer Bildstelle', aufDemBild: ['nichts'] }, 'testbild-bestand-a.png');
    const ohneStelle = await hochladen({ alt: 'Erfundenes Bestandsbild ohne Stelle', aufDemBild: ['nichts'] }, 'testbild-bestand-b.png');
    await stelle(sichtbar.id);
    // Stand vor der Migration: Fotos ohne Angabe
    await payload.db.drizzle.execute(sql`DELETE FROM "medien_auf_dem_bild" WHERE "parent_id" IN (${sichtbar.id}, ${ohneStelle.id})`);
    expect(await aufDerSeite()).toEqual({});

    await payload.db.drizzle.execute(STARTWERT_AUF_DEM_BILD);
    await payload.db.drizzle.execute(STARTWERT_AUF_DEM_BILD); // wiederholbar
    expect((await payload.findByID({ collection: 'medien', id: sichtbar.id })).aufDemBild).toEqual(['nichts']);
    expect((await payload.findByID({ collection: 'medien', id: ohneStelle.id })).aufDemBild ?? []).toEqual([]);
    expect(await aufDerSeite()).toMatchObject({ 'kontakt-eingang': { alt: 'Erfundenes Bestandsbild an einer Bildstelle' } });

    expect(await meldungen(payload.update({ collection: 'medien', id: ohneStelle.id, data: { alt: 'Erfundenes Bestandsbild, neu beschrieben' }, context }))).not.toEqual([]);
    const gespeichert = await payload.update({ collection: 'medien', id: ohneStelle.id, data: { aufDemBild: ['nichts'] }, context });
    expect(gespeichert.aufDemBild).toEqual(['nichts']);
  });

  it('auf Vercel ohne Dateiablage: klare Meldung statt eines allgemeinen Fehlers, kein Foto angelegt (FA-VORSCHAU-ADMIN)', async () => {
    const vorher = (await payload.count({ collection: 'medien' })).totalDocs;
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('STORAGE_BUCKET', undefined);
    try {
      const fehler = await payload
        .create({ collection: 'medien', data: { alt: 'Erfundenes Testbild', aufDemBild: ['nichts'] }, file: datei('testbild-ohne-ablage.png'), context })
        .then(() => null, (e: unknown) => e);
      expect(fehler).toBeInstanceOf(APIError);
      expect((fehler as APIError).message).toBe(MELDUNG_OHNE_DATEIABLAGE);
      expect((fehler as APIError).status).toBe(503);
    } finally {
      vi.unstubAllEnvs();
    }
    expect((await payload.count({ collection: 'medien' })).totalDocs).toBe(vorher);
  });
});
