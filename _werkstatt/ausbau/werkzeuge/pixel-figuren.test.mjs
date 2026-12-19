// pixel-figuren.test.mjs – Werkzeugtest zum Generator der Pixelfiguren (A-187). Aufruf: node --test <datei>.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { PALETTE, alsTs, ausschneiden, einrasten, erzeugen, istLeer, pfade, rahmen, spaltenTeile, zeilenTeile } from './pixel-figuren.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const index = (rolle) => PALETTE.findIndex((p) => p.rolle === rolle);

test('Magenta ist leer, Palettenfarben rasten auf sich selbst ein', () => {
  assert.equal(istLeer([255, 0, 255]), true);
  assert.equal(istLeer([230, 40, 220]), true);
  assert.equal(istLeer([210, 32, 44]), false);
  PALETTE.forEach((p, i) => assert.equal(einrasten(p.rgb), i, p.rolle));
});

test('Rahmen, Ausschnitt und Teile trennen an Lücken', () => {
  const k = index('kontur');
  const raster = [
    [-1, -1, -1, -1, -1, -1, -1, -1],
    [-1, k, k, -1, -1, -1, k, -1],
    [-1, k, -1, -1, -1, -1, k, -1],
    [-1, -1, -1, -1, -1, -1, -1, -1],
  ];
  assert.deepEqual(rahmen(raster), [1, 1, 6, 2]);
  assert.deepEqual(ausschneiden(raster, [1, 1, 2, 2]), [
    [k, k],
    [k, -1],
  ]);
  assert.deepEqual(spaltenTeile(raster, 3), [
    [1, 2],
    [6, 6],
  ]);
  assert.deepEqual(zeilenTeile(raster, 1), [[1, 2]]);
});

test('Pfade fassen gleiche Läufe untereinander zu Rechtecken zusammen', () => {
  const k = index('kontur');
  const s = index('signal');
  const ebenen = pfade([
    [k, k, s],
    [k, k, -1],
  ]);
  assert.deepEqual(ebenen, [
    ['kontur', 'M0 0h2v2h-2z'],
    ['signal', 'M2 0h1v1h-1z'],
  ]);
});

test('figuren.ts ist genau die Ausgabe des Generators (nicht von Hand geändert)', async () => {
  const sharp = createRequire(path.join(WURZEL, 'package.json'))('sharp');
  const erwartet = alsTs(await erzeugen(sharp));
  assert.equal(fs.readFileSync(path.join(WURZEL, 'src/components/pixel/figuren.ts'), 'utf8'), erwartet);
});
