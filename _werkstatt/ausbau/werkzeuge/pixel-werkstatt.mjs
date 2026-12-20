// pixel-werkstatt.mjs – Figuren des Werkstatt-Spiels (A-190) aus dem Atlas in _werkstatt/ausbau/bilder/pixel-wand als Code.
//
// Der Atlas (vom Nutzer am 20.12.2026 geliefert, A-189) ist ein echtes Pixelraster: 1 Pixel = 1 Zelle, voll deckend
// oder leer, genau zehn Farben. Jede Farbe gehört zu einer Rolle der Pixelfiguren aus A-187 (`--px-*` in pixel.css).
// Übernommen werden nur die Figuren, die das Spiel zeigt: drei Rätselteile und sechs Fundstücke. Ausgabe:
// src/components/pixel/werkstatt-figuren.ts im Format von figuren.ts (je Rolle ein SVG-Pfad), gezeichnet mit
// `pfade()` aus pixel-figuren.mjs. Aufruf: node _werkstatt/ausbau/werkzeuge/pixel-werkstatt.mjs [--trocken].
// Test: pixel-werkstatt.test.mjs (node --test).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { PALETTE, pfade } from './pixel-figuren.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const QUELLE = path.join(WURZEL, '_werkstatt/ausbau/bilder/pixel-wand');
const ZIEL = path.join(WURZEL, 'src/components/pixel/werkstatt-figuren.ts');

/** Rollen in der Reihenfolge der A-187-Palette (Index = Rolle in `pfade`). */
export const ROLLEN = PALETTE.map((p) => p.rolle);

/** Die zehn Farben des Atlas (gemessen, exakt) und ihre Rolle. Das dunkle Rot zählt als Signal. */
export const ATLAS_FARBEN = {
  '11,15,19': 'kontur',
  '246,247,249': 'glanz',
  '195,200,205': 'hell',
  '122,128,136': 'mittel',
  '66,72,80': 'dunkel',
  '232,196,106': 'messing-hell',
  '201,162,74': 'messing',
  '140,107,42': 'messing-dunkel',
  '208,36,43': 'signal',
  '169,28,33': 'signal',
};

/**
 * Atlasname → Exportname und Bedeutung im Spiel. Buntbart-, Wendeschlüssel, Wandleser, Schloss und Funken kommen
 * schon aus A-187 (figuren.ts); die Uhr bleibt draußen (R9: kein Versprechen von Erreichbarkeit).
 */
export const FIGUREN = {
  'key-car': ['FUNKSCHLUESSEL', 'Rätselteil: Funkschlüssel'],
  blank2: ['ROHLING', 'Rätselteil: Schlüsselrohling'],
  cylinder: ['PROFILZYLINDER', 'Rätselteil: Profilzylinder'],
  toolbox: ['WERKZEUGKASTEN', 'Fundstück'],
  magnifier: ['LUPE', 'Fundstück'],
  shield: ['SCHILD', 'Fundstück'],
  door: ['HAUSTUER', 'Fundstück'],
  smartlock: ['ELEKTRONIKSCHLOSS', 'Fundstück'],
  mailbox: ['BRIEFKASTEN', 'Fundstück'],
};

/** Raster einer Atlasfigur: Zeilen von Rollenindizes, -1 = leer. Wirft bei fremder Farbe oder halber Deckung. */
export function rasterAus(data, breite, f, name) {
  const raster = [];
  for (let y = f.y; y < f.y + f.h; y++) {
    const zeile = [];
    for (let x = f.x; x < f.x + f.w; x++) {
      const o = (y * breite + x) * 4;
      if (data[o + 3] === 0) {
        zeile.push(-1);
        continue;
      }
      const rolle = ATLAS_FARBEN[`${data[o]},${data[o + 1]},${data[o + 2]}`];
      if (!rolle || data[o + 3] !== 255) throw new Error(`Fremde Farbe in ${name} bei ${x},${y}`);
      zeile.push(ROLLEN.indexOf(rolle));
    }
    raster.push(zeile);
  }
  return raster;
}

export async function erzeugen(sharp) {
  const rahmen = JSON.parse(fs.readFileSync(path.join(QUELLE, 'atlas.json'), 'utf8')).frames;
  const { data, info } = await sharp(path.join(QUELLE, 'atlas.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const figuren = {};
  for (const [atlasName, [exportName, bedeutung]] of Object.entries(FIGUREN)) {
    const f = rahmen[atlasName];
    if (!f) throw new Error(`Figur fehlt im Atlas: ${atlasName}`);
    const raster = rasterAus(data, info.width, f, atlasName);
    figuren[exportName] = { bedeutung, figur: { b: f.w, h: f.h, ebenen: pfade(raster) } };
  }
  return figuren;
}

export function alsTs(figuren) {
  const bloecke = Object.entries(figuren).map(
    ([name, { bedeutung, figur }]) => `/** ${bedeutung} (${figur.b}×${figur.h}). */\nexport const ${name}: PixelFigur = ${JSON.stringify(figur)};`,
  );
  return `/* Erzeugt von _werkstatt/ausbau/werkzeuge/pixel-werkstatt.mjs (A-190) aus _werkstatt/ausbau/bilder/pixel-wand – nicht von Hand ändern. */

import type { PixelFigur } from './figuren';

${bloecke.join('\n\n')}
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { createRequire } = await import('node:module');
  const sharp = createRequire(path.join(WURZEL, 'package.json'))('sharp');
  const figuren = await erzeugen(sharp);
  const text = alsTs(figuren);
  const zahlen = `${Object.keys(figuren).length} Figuren, ${(text.length / 1024).toFixed(1)} KB`;
  if (process.argv.includes('--trocken')) {
    console.log(`trocken: ${zahlen}`);
  } else {
    fs.writeFileSync(ZIEL, text);
    console.log(`geschrieben: ${path.relative(WURZEL, ZIEL)} · ${zahlen}`);
  }
}
