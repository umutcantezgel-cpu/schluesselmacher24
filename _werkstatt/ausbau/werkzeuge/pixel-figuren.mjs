// pixel-figuren.mjs – Pixelfiguren (A-187) aus den Vorlagen in _werkstatt/ausbau/bilder/pixel als Code erzeugen.
//
// Die Vorlagen sind JPEGs auf Magenta (Chroma-Key). Je Vorlage ist das Pixelraster bekannt (RASTER). Je Zelle zählt
// der Median der Zellmitte (40 %), damit JPEG-Ränder nicht mitzählen; Magenta heißt leer. Jede Farbe rastet auf die
// gemeinsame Palette (PALETTE, 10 Farben) ein, die alle Vorlagen teilen. Ausgabe: src/components/pixel/figuren.ts mit
// je Figur Breite, Höhe und einem SVG-Pfad je Palettenrolle. Die Farben setzt src/app/(site)/pixel.css über die Tokens --px-*,
// so folgen die Figuren dem Designsystem und der dunklen Fläche. Aufruf: node _werkstatt/ausbau/werkzeuge/pixel-figuren.mjs
// [--trocken]. Test: pixel-figuren.test.mjs (node --test).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const QUELLE = path.join(WURZEL, '_werkstatt/ausbau/bilder/pixel');
const ZIEL = path.join(WURZEL, 'src/components/pixel/figuren.ts');

/** Gemeinsame Palette der Vorlagen (gemessen) und ihre Rolle; die Rolle wird zur Klasse `px-<rolle>`. */
export const PALETTE = [
  { rolle: 'kontur', rgb: [14, 17, 21] },
  { rolle: 'glanz', rgb: [245, 246, 248] },
  { rolle: 'hell', rgb: [194, 199, 205] },
  { rolle: 'mittel', rgb: [121, 128, 137] },
  { rolle: 'dunkel', rgb: [64, 71, 78] },
  { rolle: 'messing-hell', rgb: [230, 198, 121] },
  { rolle: 'messing', rgb: [201, 161, 75] },
  { rolle: 'messing-dunkel', rgb: [142, 107, 42] },
  { rolle: 'signal-hell', rgb: [230, 72, 86] },
  { rolle: 'signal', rgb: [210, 32, 44] },
];

/** Vorlage → Rasterweite (Zellen) und Versatz einzelner Bänder in Pixeln (die untere Funkenreihe liegt halb versetzt). */
export const RASTER = {
  'schluessel-buntbart': { nx: 64, ny: 64 },
  'schluessel-profil': { nx: 48, ny: 48 },
  uhr: { nx: 48, ny: 48 },
  altstadt: { nx: 96, ny: 128 },
  funken: { nx: 80, ny: 80, baender: [{ abY: 950, oy: 12.5 }] },
  schloss: { nx: 128, ny: 72 },
  wandleser: { nx: 32, ny: 32 },
  'schluessel-wende': { nx: 64, ny: 64 },
  schluesselbrett: { nx: 96, ny: 96 },
};

const median = (werte) => {
  werte.sort((a, b) => a - b);
  return werte[werte.length >> 1];
};

/** Magenta-Grund der Vorlagen (auch durch JPEG leicht verschoben). */
export function istLeer([r, g, b]) {
  return r > 160 && b > 160 && g < 120 && r - g > 90;
}

/** Nächste Palettenfarbe (euklidisch in RGB); liefert den Index. */
export function einrasten(rgb) {
  let beste = 0;
  let abstand = Infinity;
  PALETTE.forEach((p, i) => {
    const d = Math.hypot(p.rgb[0] - rgb[0], p.rgb[1] - rgb[1], p.rgb[2] - rgb[2]);
    if (d < abstand) {
      abstand = d;
      beste = i;
    }
  });
  return beste;
}

/** Raster lesen: Matrix [y][x] mit Palettenindex oder -1 (leer). */
async function rasterLesen(sharp, name) {
  const { nx, ny, baender = [] } = RASTER[name];
  const { data, info } = await sharp(path.join(QUELLE, `${name}.jpg`)).raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels: c } = info;
  const sx = w / nx;
  const sy = h / ny;
  const zeilen = [];
  for (let gy = 0; gy < ny; gy++) {
    const zeile = [];
    for (let gx = 0; gx < nx; gx++) {
      const band = baender.find((b) => gy * sy >= b.abY);
      const ox = band?.ox ?? 0;
      const oy = band?.oy ?? 0;
      const x0 = Math.floor(gx * sx + ox + sx * 0.3);
      const y0 = Math.floor(gy * sy + oy + sy * 0.3);
      const x1 = Math.min(w, Math.ceil(gx * sx + ox + sx * 0.7));
      const y1 = Math.min(h, Math.ceil(gy * sy + oy + sy * 0.7));
      const R = [];
      const G = [];
      const B = [];
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const o = (y * w + x) * c;
          R.push(data[o]);
          G.push(data[o + 1]);
          B.push(data[o + 2]);
        }
      }
      const rgb = [median(R), median(G), median(B)];
      // Halb gedeckte Zellen (Magenta mit Kontur gemischt) zählen als leer; sie liegen nur an Kanten.
      const misch = rgb[0] > 90 && rgb[2] > 90 && rgb[1] < 70;
      zeile.push(istLeer(rgb) || misch ? -1 : einrasten(rgb));
    }
    zeilen.push(zeile);
  }
  return zeilen;
}

/** Ausschnitt [x0, y0, x1, y1] (einschließlich) aller belegten Zellen. */
export function rahmen(raster) {
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -1;
  let y1 = -1;
  raster.forEach((zeile, y) =>
    zeile.forEach((v, x) => {
      if (v < 0) return;
      x0 = Math.min(x0, x);
      x1 = Math.max(x1, x);
      y0 = Math.min(y0, y);
      y1 = Math.max(y1, y);
    }),
  );
  return [x0, y0, x1, y1];
}

export function ausschneiden(raster, [x0, y0, x1, y1]) {
  return raster.slice(y0, y1 + 1).map((zeile) => zeile.slice(x0, x1 + 1));
}

/** Spalten-Abschnitte: trennt an Lücken von mindestens `luecke` leeren Spalten (Funken, Schlossphasen). */
export function spaltenTeile(raster, luecke = 3) {
  const breite = raster[0].length;
  const belegt = Array.from({ length: breite }, (_, x) => raster.some((zeile) => zeile[x] >= 0));
  const teile = [];
  let start = -1;
  let leer = 0;
  for (let x = 0; x <= breite; x++) {
    if (x < breite && belegt[x]) {
      if (start < 0) start = x;
      leer = 0;
    } else if (start >= 0) {
      leer++;
      if (leer >= luecke || x === breite) {
        teile.push([start, x - leer]);
        start = -1;
        leer = 0;
      }
    }
  }
  return teile;
}

/** Zeilen-Abschnitte analog (zwei Funkenreihen). */
export function zeilenTeile(raster, luecke = 3) {
  const gedreht = raster[0].map((_, x) => raster.map((zeile) => zeile[x]));
  return spaltenTeile(gedreht, luecke);
}

/** SVG-Pfade je Rolle: Zeilenläufe, gleiche Läufe darunter zu Rechtecken zusammengefasst (`M x y h n v k h -n z`). */
export function pfade(raster) {
  const laeufe = raster.map((zeile) => {
    const liste = [];
    let x = 0;
    while (x < zeile.length) {
      const v = zeile[x];
      let n = 1;
      while (x + n < zeile.length && zeile[x + n] === v) n++;
      if (v >= 0) liste.push({ x, n, v, frei: true });
      x += n;
    }
    return liste;
  });
  const je = new Map();
  laeufe.forEach((liste, y) => {
    for (const lauf of liste) {
      if (!lauf.frei) continue;
      let k = 1;
      for (;;) {
        const unten = laeufe[y + k]?.find((l) => l.frei && l.x === lauf.x && l.n === lauf.n && l.v === lauf.v);
        if (!unten) break;
        unten.frei = false;
        k++;
      }
      const rolle = PALETTE[lauf.v].rolle;
      je.set(rolle, (je.get(rolle) ?? '') + `M${lauf.x} ${y}h${lauf.n}v${k}h-${lauf.n}z`);
    }
  });
  return PALETTE.map((p) => p.rolle)
    .filter((rolle) => je.has(rolle))
    .map((rolle) => [rolle, je.get(rolle)]);
}

function figur(raster) {
  return { b: raster[0].length, h: raster.length, ebenen: pfade(raster) };
}

/** Raster auf eine gemeinsame Fläche setzen (Phasen einer Bewegung), unten und links bündig an `anker`. */
function aufFlaeche(teile) {
  const breite = Math.max(...teile.map((t) => t.dx + t.raster[0].length));
  const hoehe = Math.max(...teile.map((t) => t.raster.length));
  return teile.map(({ raster, dx }) => {
    const flaeche = Array.from({ length: hoehe }, () => Array(breite).fill(-1));
    const oben = hoehe - raster.length;
    raster.forEach((zeile, y) => zeile.forEach((v, x) => (flaeche[oben + y][dx + x] = v)));
    return flaeche;
  });
}

export async function erzeugen(sharp) {
  const figuren = {};
  for (const name of ['schluessel-buntbart', 'schluessel-profil', 'schluessel-wende', 'wandleser', 'uhr', 'altstadt']) {
    const r = await rasterLesen(sharp, name);
    figuren[name] = figur(ausschneiden(r, rahmen(r)));
  }

  // Funken: zwei Reihen, je Reihe an Spaltenlücken getrennt.
  const funkenRoh = await rasterLesen(sharp, 'funken');
  const funken = [];
  for (const [y0, y1] of zeilenTeile(funkenRoh, 4)) {
    const reihe = funkenRoh.slice(y0, y1 + 1);
    for (const [x0, x1] of spaltenTeile(reihe, 3)) {
      const teil = reihe.map((zeile) => zeile.slice(x0, x1 + 1));
      funken.push(figur(ausschneiden(teil, rahmen(teil))));
    }
  }

  // Vorhängeschloss: vier Phasen (zu bis offen), links am Körper und unten bündig.
  const schlossGanz = await rasterLesen(sharp, 'schloss');
  const schlossRoh = ausschneiden(schlossGanz, rahmen(schlossGanz));
  const unten = schlossRoh.length - 1;
  const phasen = spaltenTeile(schlossRoh, 4).map(([x0, x1]) => {
    const teil = schlossRoh.map((zeile) => zeile.slice(x0, x1 + 1));
    const r = rahmen(teil);
    const raster = ausschneiden(teil, r);
    // Körperkante: erste belegte Spalte der untersten Zeile.
    const koerper = teil[unten].findIndex((v) => v >= 0) - r[0];
    return { raster, koerper };
  });
  const links = Math.max(...phasen.map((p) => p.koerper));
  const schloss = aufFlaeche(phasen.map((p) => ({ raster: p.raster, dx: links - p.koerper }))).map(figur);

  // Schlüsselbrett: leeres Brett mit fünf gleichen Haken und ein hängender Messingschlüssel zum Aufsetzen.
  const brettRoh = await rasterLesen(sharp, 'schluesselbrett');
  const brett = ausschneiden(brettRoh, rahmen(brettRoh));
  const HAKEN = { x0: 3, x1: 11, y0: 17, y1: 23 };
  const SCHLUESSEL = { x0: 15, x1: 25, y0: 20, y1: 39 };
  const leer = brett.map((zeile) => [...zeile]);
  for (const j of [1, 3, 4]) {
    for (let y = HAKEN.y0; y < leer.length; y++) for (let x = HAKEN.x0 + 12 * j; x <= SCHLUESSEL.x1 + 12 * (j - 1) + 1 && x < leer[0].length; x++) leer[y][x] = -1;
    for (let y = HAKEN.y0; y <= HAKEN.y1; y++) for (let x = HAKEN.x0; x <= HAKEN.x1; x++) leer[y][x + 12 * j] = brett[y][x];
  }
  const haken = brett.slice(SCHLUESSEL.y0, SCHLUESSEL.y1 + 1).map((zeile) => zeile.slice(SCHLUESSEL.x0, SCHLUESSEL.x1 + 1));

  return {
    figuren,
    funken,
    schloss,
    brett: {
      leer: figur(leer),
      schluessel: figur(haken),
      /** Linke obere Ecke des Schlüssels am Haken j (0 bis 4), in Zellen des leeren Bretts. */
      platz: [0, 1, 2, 3, 4].map((j) => ({ x: SCHLUESSEL.x0 + 12 * (j - 1), y: SCHLUESSEL.y0 })),
    },
  };
}

export function alsTs(daten) {
  const json = (wert) => JSON.stringify(wert);
  const kopf = `/* Erzeugt von _werkstatt/ausbau/werkzeuge/pixel-figuren.mjs (A-187) aus _werkstatt/ausbau/bilder/pixel – nicht von Hand ändern. */

/** Eine Pixelfigur: Breite und Höhe in Zellen, je Farbrolle ein SVG-Pfad (Klasse \`px-<rolle>\`, Farbe aus globals.css). */
export interface PixelFigur {
  b: number;
  h: number;
  ebenen: ReadonlyArray<readonly [string, string]>;
}
`;
  const konstante = (name) => name.toUpperCase().replace(/-/g, '_');
  const teile = Object.entries(daten.figuren).map(([name, f]) => `export const ${konstante(name)}: PixelFigur = ${json(f)};`);
  return `${kopf}
${teile.join('\n\n')}

/** Funken in acht Formen (obere Reihe groß, untere klein). */
export const FUNKEN: readonly PixelFigur[] = ${json(daten.funken)};

/** Vorhängeschloss in vier Phasen von zu bis offen, alle auf derselben Fläche. */
export const SCHLOSS_PHASEN: readonly PixelFigur[] = ${json(daten.schloss)};

/** Schlüsselbrett: leeres Brett mit fünf Haken (Fläche so hoch wie mit hängenden Schlüsseln), der Messingschlüssel und sein Platz je Haken. */
export const BRETT = ${json(daten.brett)} as const;
`;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { createRequire } = await import('node:module');
  const sharp = createRequire(path.join(WURZEL, 'package.json'))('sharp');
  const daten = await erzeugen(sharp);
  const text = alsTs(daten);
  const zahlen = `${Object.keys(daten.figuren).length} Figuren, ${daten.funken.length} Funken, ${daten.schloss.length} Schlossphasen, ${(text.length / 1024).toFixed(1)} KB`;
  if (process.argv.includes('--trocken')) {
    console.log(`trocken: ${zahlen}`);
  } else {
    fs.mkdirSync(path.dirname(ZIEL), { recursive: true });
    fs.writeFileSync(ZIEL, text);
    console.log(`geschrieben: ${path.relative(WURZEL, ZIEL)} · ${zahlen}`);
  }
}
