// pixel-werkstatt.test.mjs – Werkzeugtest zum Generator der Werkstatt-Figuren (A-190). Aufruf: node --test <datei>.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { ATLAS_FARBEN, FIGUREN, ROLLEN, alsTs, erzeugen, rasterAus } from './pixel-werkstatt.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const sharp = createRequire(path.join(WURZEL, 'package.json'))('sharp');

test('Jede Atlasfarbe hat eine Rolle der A-187-Palette', () => {
  for (const rolle of Object.values(ATLAS_FARBEN)) assert.ok(ROLLEN.includes(rolle), rolle);
  assert.equal(ROLLEN.length, 10);
});

test('Raster: leer bleibt leer, fremde Farbe bricht ab', () => {
  const data = Uint8ClampedArray.from([0, 0, 0, 0, 11, 15, 19, 255]);
  assert.deepEqual(rasterAus(data, 2, { x: 0, y: 0, w: 2, h: 1 }, 'probe'), [[-1, 0]]);
  assert.throws(() => rasterAus(Uint8ClampedArray.from([1, 2, 3, 255]), 1, { x: 0, y: 0, w: 1, h: 1 }, 'probe'), /Fremde Farbe/);
});

test('Nur die Figuren des Spiels, jede mit Pfaden und ohne Uhr (R9)', async () => {
  const figuren = await erzeugen(sharp);
  assert.deepEqual(Object.keys(figuren), Object.values(FIGUREN).map(([name]) => name));
  for (const [name, { figur }] of Object.entries(figuren)) {
    assert.ok(figur.b > 0 && figur.h > 0, name);
    assert.ok(figur.ebenen.length > 0 && figur.ebenen.every(([rolle, d]) => ROLLEN.includes(rolle) && d.startsWith('M')), name);
  }
  assert.ok(!('clock' in FIGUREN));
  // Fundstücke passen in ein Fach von 30 × 30 Zellen (Werkstattregal, DESIGN.md).
  for (const name of ['WERKZEUGKASTEN', 'LUPE', 'SCHILD', 'HAUSTUER', 'ELEKTRONIKSCHLOSS', 'BRIEFKASTEN']) {
    assert.ok(figuren[name].figur.b <= 30 && figuren[name].figur.h <= 30, name);
  }
});

test('werkstatt-figuren.ts ist genau die Ausgabe des Generators (nicht von Hand geändert)', async () => {
  const erwartet = alsTs(await erzeugen(sharp));
  assert.equal(fs.readFileSync(path.join(WURZEL, 'src/components/pixel/werkstatt-figuren.ts'), 'utf8'), erwartet);
});
