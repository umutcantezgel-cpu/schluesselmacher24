import { ValidationError, getPayload, type Payload } from 'payload';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import config from '@payload-config';
import type { Fahrzeugmarken } from '@/payload-types';

import { PayloadAdapter } from './payload-adapter';

/*
 * Bildstellen gegen die Testdatenbank (Paket FA-INHALT-04, Teil A): Die Medienablage verlangt den Alternativtext,
 * das Global „Bildstellen“ nimmt je Stelle ein Foto und lehnt doppelte und unbekannte Stellen ab, die Datenschicht
 * gibt nur Fotos mit Alternativtext an die Seite, und das Foto am Modell erreicht die Modellseite.
 * Das Testbild ist ein erkennbar erfundenes, einfarbig graues PNG, das der Test selbst erzeugt (G13).
 */

let payload: Payload;
let png: Buffer;
const context = { disableRevalidate: true };
const medien: number[] = [];

/** Meldungen einer abgelehnten Speicherung. */
async function meldungen(speichern: Promise<unknown>): Promise<string[]> {
  const fehler = await speichern.then(() => null, (e: unknown) => e);
  expect(fehler).toBeInstanceOf(ValidationError);
  return ((fehler as ValidationError).data.errors ?? []).map((e) => e.message);
}

async function testbild(alt: string, name: string) {
  const doc = await payload.create({
    collection: 'medien',
    data: { alt, aufDemBild: ['nichts'] },
    file: { data: png, mimetype: 'image/png', name, size: png.byteLength },
    context,
  });
  medien.push(doc.id);
  return doc;
}

beforeAll(async () => {
  payload = await getPayload({ config });
  png = await sharp({ create: { width: 64, height: 48, channels: 3, background: { r: 128, g: 128, b: 128 } } })
    .png()
    .toBuffer();
});

afterAll(async () => {
  await payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [] }, context }).catch(() => undefined);
  for (const id of medien) await payload.delete({ collection: 'medien', id, context }).catch(() => undefined);
});

describe('Medienablage und Global „Bildstellen“ (FA-INHALT-04)', () => {
  it('ohne Alternativtext nimmt die Medienablage kein Bild an', async () => {
    const vorher = (await payload.count({ collection: 'medien' })).totalDocs;
    expect(
      await meldungen(
        payload.create({ collection: 'medien', data: { alt: '', aufDemBild: ['nichts'] }, file: { data: png, mimetype: 'image/png', name: 'testbild-ohne-alt.png', size: png.byteLength }, context }),
      ),
    ).not.toEqual([]);
    expect((await payload.count({ collection: 'medien' })).totalDocs).toBe(vorher);
  });

  it('ein Foto mit Alternativtext erscheint an seiner Stelle; eines nur mit Leerzeichen nicht', async () => {
    const gut = await testbild('Erfundenes Testbild, einfarbig grau', 'testbild-bildstelle.png');
    const leer = await testbild('   ', 'testbild-leerzeichen.png');
    await payload.updateGlobal({
      slug: 'bildstellen',
      data: { fotos: [{ stelle: 'kontakt-eingang', bild: gut.id }, { stelle: 'vor-ort-montage', bild: leer.id }] },
      context,
    });
    const fotos = await new PayloadAdapter().read('bildstellen');
    expect(Object.keys(fotos)).toEqual(['kontakt-eingang']);
    expect(fotos['kontakt-eingang']).toMatchObject({ alt: 'Erfundenes Testbild, einfarbig grau' });
    expect(fotos['kontakt-eingang']?.url).toMatch(/^\/api\/medien\/file\/testbild-bildstelle.*\.png$/);
  });

  it('lehnt doppelte und unbekannte Stellen ab; ohne Zeilen ist die Zuordnung leer', async () => {
    const id = medien[0];
    const doppelt = await meldungen(
      payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [{ stelle: 'kontakt-eingang', bild: id }, { stelle: 'kontakt-eingang', bild: id }] }, context }),
    );
    expect(doppelt.join(' ')).toMatch(/Jede Bildstelle darf es nur einmal geben\. Doppelt: Kontakt › /);
    expect(await meldungen(payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [{ stelle: 'gibt-es-nicht' as never, bild: id }] }, context }))).not.toEqual([]);
    expect(await meldungen(payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [{ stelle: 'kontakt-eingang' } as never] }, context }))).not.toEqual([]);
    await payload.updateGlobal({ slug: 'bildstellen', data: { fotos: [] }, context });
    expect(await new PayloadAdapter().read('bildstellen')).toEqual({});
  });

  it('das Foto am Modell erreicht die Modellseite, nur veröffentlicht', async () => {
    const { docs } = await payload.find({ collection: 'fahrzeugmarken', limit: 1, depth: 0, where: { _status: { equals: 'published' } } });
    const marke = docs[0] as Fahrzeugmarken;
    expect(marke?.modelle?.length).toBeGreaterThan(0);
    const foto = await testbild('Erfundenes Testbild für die Modellseite', 'testbild-modell.png');
    const modelle = marke.modelle!;
    try {
      await payload.update({
        collection: 'fahrzeugmarken',
        id: marke.id,
        data: { modelle: modelle.map((m, i) => (i === 0 ? { ...m, bild: foto.id } : m)), _status: 'published' },
        context,
      });
      const seite = (await new PayloadAdapter().read('vehicleMakes')).find((m) => m.slug === marke.slug);
      expect(seite?.models[0].bild).toMatchObject({ alt: 'Erfundenes Testbild für die Modellseite' });
      expect(seite?.models.slice(1).every((m) => m.bild === undefined)).toBe(true);
    } finally {
      await payload.update({ collection: 'fahrzeugmarken', id: marke.id, data: { modelle, _status: 'published' }, context });
    }
  });
});
