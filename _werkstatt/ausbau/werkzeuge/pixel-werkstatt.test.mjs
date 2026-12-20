// pixel-wand.test.mjs – Werkzeugtest zum Generator des Pixel-Hintergrunds (A-189). Aufruf: node --test <datei>.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { ATLAS_FARBEN, AUSGELASSEN, ROLLEN, alsTs, auspacken, erzeugen, laeufe } from './pixel-wand.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const sharp = createRequire(path.join(WURZEL, 'package.json'))('sharp');

test('Lauflängen gehen verlustfrei hin und zurück', () => {
  const werte = [-1, -1, 0, 0, 0, 9, -1, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3];
  assert.equal(laeufe(werte), '.2a3j1.1d12');
  assert.deepEqual(auspacken(laeufe(werte)), werte);
});

test('Jede Atlasfarbe hat eine Rolle der Pixelfiguren', () => {
  for (const rolle of Object.values(ATLAS_FARBEN)) assert.ok(ROLLEN.includes(rolle), rolle);
  assert.equal(ROLLEN.length, 10);
});

test('Jede Figur deckt genau Breite mal Höhe; die Uhr fehlt (R9); das Schloss hat vier gleich große Phasen', async () => {
  const figuren = await erzeugen(sharp);
  for (const [name, f] of Object.entries(figuren)) {
    assert.equal(auspacken(f.daten).length, f.b * f.h, name);
    assert.ok(auspacken(f.daten).some((v) => v >= 0), `${name} ist leer`);
  }
  assert.ok('clock' in AUSGELASSEN);
  assert.ok('padlock-closed' in AUSGELASSEN && !('vorhaengeschloss' in figuren));
  assert.ok(!Object.keys(figuren).some((n) => /uhr|clock/.test(n)));
  const phasen = [1, 2, 3, 4].map((i) => figuren[`schloss-auf-${i}`]);
  assert.ok(phasen.every((p) => p && p.b === phasen[0].b && p.h === phasen[0].h));
});

test('figuren-daten.ts ist genau die Ausgabe des Generators (nicht von Hand geändert)', async () => {
  const erwartet = alsTs(await erzeugen(sharp));
  assert.equal(fs.readFileSync(path.join(WURZEL, 'src/lib/pixel-wand/figuren-daten.ts'), 'utf8'), erwartet);
});
