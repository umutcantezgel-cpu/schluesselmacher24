// pixel-wand.mjs – Figuren des Pixel-Hintergrunds (A-189) aus dem Atlas in _werkstatt/ausbau/bilder/pixel-wand als Code.
//
// Der Atlas (vom Nutzer am 20.12.2026 geliefert) ist ein echtes Pixelraster: 1 Pixel = 1 Zelle, voll deckend oder leer,
// genau zehn Farben. Jede Farbe gehört zu einer Rolle der Pixelfiguren aus A-187 (`--px-*` in pixel.css); die Seite
// färbt die Rollen mit ihren Tokens, so folgt der Hintergrund dem Designsystem. Ausgabe: src/lib/pixel-wand/figuren-daten.ts
// mit je Figur Breite, Höhe, Gruppe und Lauflängen (`a12` = 12 Zellen der Rolle a, `.3` = 3 leere Zellen).
// Aufruf: node _werkstatt/ausbau/werkzeuge/pixel-wand.mjs [--trocken]. Test: pixel-wand.test.mjs (node --test).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const QUELLE = path.join(WURZEL, '_werkstatt/ausbau/bilder/pixel-wand');
const ZIEL = path.join(WURZEL, 'src/lib/pixel-wand/figuren-daten.ts');

/** Rollen in fester Reihenfolge; der Buchstabe einer Rolle ist ihr Index ab `a`. */
export const ROLLEN = ['kontur', 'glanz', 'hell', 'mittel', 'dunkel', 'messing-hell', 'messing', 'messing-dunkel', 'signal-hell', 'signal'];

/** Die zehn Farben des Atlas (gemessen, exakt) und ihre Rolle. Das dunkle Rot zählt als Signal: 5 Zellen im ganzen Atlas. */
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

/** Atlasname → Name und Gruppe auf der Seite. Fehlt ein Name hier, bricht das Werkzeug ab. */
export const FIGUREN = {
  'key-bit': ['bartschluessel', 'ding'],
  'key-profile': ['profilschluessel', 'ding'],
  'key-car': ['autoschluessel', 'ding'],
  'key-dimple': ['wendeschluessel', 'ding'],
  keyring: ['schluesselbund', 'ding'],
  'padlock-open': ['vorhaengeschloss-offen', 'ding'],
  cylinder: ['zylinder', 'ding'],
  keyhole: ['rosette', 'ding'],
  lever: ['druecker', 'ding'],
  door: ['haustuer', 'ding'],
  blank: ['rohling', 'ding'],
  tools: ['werkzeug', 'ding'],
  toolbox: ['werkzeugkasten', 'ding'],
  shield: ['schild', 'ding'],
  house: ['fachwerkhaus', 'ding'],
  magnifier: ['lupe', 'ding'],
  pins: ['stifte', 'ding'],
  cutter: ['fraese', 'ding'],
  safe: ['tresor', 'ding'],
  car: ['auto', 'ding'],
  mailbox: ['briefkasten', 'ding'],
  smartlock: ['elektronikschloss', 'ding'],
  hookboard: ['schluesselbrett', 'ding'],
  door2: ['haustuer-gross', 'ding'],
  blank2: ['rohling-gross', 'ding'],
  'card-door': ['karte-altstadttuer', 'karte'],
  'card-car': ['karte-auto', 'karte'],
  'card-bench': ['karte-werkbank', 'karte'],
  'card-town': ['karte-wetzlar', 'karte'],
  'card-lock': ['karte-schloss', 'karte'],
  ...Object.fromEntries(Array.from({ length: 8 }, (_, i) => [`spark-${i + 1}`, [`funke-${i + 1}`, 'funke']])),
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`dust-${i + 1}`, [`staub-${i + 1}`, 'staub']])),
  ...Object.fromEntries(Array.from({ length: 4 }, (_, i) => [`padlock-open-anim-${i + 1}`, [`schloss-auf-${i + 1}`, 'phase']])),
};

/** Bewusst weggelassen, mit Grund. */
export const AUSGELASSEN = {
  // Das Paket nennt sie „Uhr (24/7)“; Erreichbarkeit steht nur im Wortlaut des Inhabers (R9), eine große Wanduhr im
  // Hintergrund läse sich leicht als Versprechen.
  clock: 'R9',
  // Das große geschlossene Schloss (38×54) ist größer als die Öffnungsfolge (29×33); die Vorlage sprang beim
  // Öffnen in der Größe. Ruhebild ist die erste Phase der Folge, die selbst geschlossen ist.
  'padlock-closed': 'Größensprung',
};

/** Lauflängen einer Zeile von Rollenindizes (-1 = leer), Zeilen hintereinander. */
export function laeufe(werte) {
  let aus = '';
  let i = 0;
  while (i < werte.length) {
    const v = werte[i];
    let n = 1;
    while (i + n < werte.length && werte[i + n] === v) n++;
    aus += (v < 0 ? '.' : String.fromCharCode(97 + v)) + n;
    i += n;
  }
  return aus;
}

/** Gegenstück zu `laeufe` (dieselbe Logik wie `entpacken` in src/lib/pixel-wand/figuren.ts). */
export function auspacken(daten) {
  const werte = [];
  for (const [, z, n] of daten.matchAll(/([.a-j])(\d+)/g)) {
    const v = z === '.' ? -1 : z.charCodeAt(0) - 97;
    for (let k = 0; k < Number(n); k++) werte.push(v);
  }
  return werte;
}

export async function erzeugen(sharp) {
  const rahmen = JSON.parse(fs.readFileSync(path.join(QUELLE, 'atlas.json'), 'utf8')).frames;
  const { data, info } = await sharp(path.join(QUELLE, 'atlas.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const figuren = {};
  for (const [atlasName, f] of Object.entries(rahmen)) {
    if (atlasName in AUSGELASSEN) continue;
    const eintrag = FIGUREN[atlasName];
    if (!eintrag) throw new Error(`Unbekannte Figur im Atlas: ${atlasName}`);
    const werte = [];
    for (let y = f.y; y < f.y + f.h; y++) {
      for (let x = f.x; x < f.x + f.w; x++) {
        const o = (y * info.width + x) * 4;
        if (data[o + 3] === 0) {
          werte.push(-1);
          continue;
        }
        const rolle = ATLAS_FARBEN[`${data[o]},${data[o + 1]},${data[o + 2]}`];
        if (!rolle || data[o + 3] !== 255) throw new Error(`Fremde Farbe in ${atlasName} bei ${x},${y}`);
        werte.push(ROLLEN.indexOf(rolle));
      }
    }
    const [name, gruppe] = eintrag;
    figuren[name] = { b: f.w, h: f.h, gruppe, daten: laeufe(werte) };
  }
  return figuren;
}

export function alsTs(figuren) {
  const zeilen = Object.entries(figuren).map(([name, f]) => `  '${name}': ${JSON.stringify(f)},`);
  return `/* Erzeugt von _werkstatt/ausbau/werkzeuge/pixel-wand.mjs (A-189) aus _werkstatt/ausbau/bilder/pixel-wand – nicht von Hand ändern. */

/** Farbrollen der Pixelfiguren (Tokens \`--px-<rolle>\` in pixel.css); Buchstabe \`a\` ist die erste Rolle. */
export const WAND_ROLLEN = ${JSON.stringify(ROLLEN)} as const;

export type WandGruppe = 'ding' | 'karte' | 'funke' | 'staub' | 'phase';

/** Eine Figur: Breite und Höhe in Zellen, Gruppe und Lauflängen (\`a12\` = 12 Zellen der Rolle a, \`.3\` = 3 leere Zellen). */
export interface WandFigur {
  b: number;
  h: number;
  gruppe: WandGruppe;
  daten: string;
}

export const WAND_FIGUREN: Readonly<Record<string, WandFigur>> = {
${zeilen.join('\n')}
};

/** Das kleine Vorhängeschloss öffnet sich in diesen Phasen (alle gleich groß). */
export const SCHLOSS_AUF = ['schloss-auf-1', 'schloss-auf-2', 'schloss-auf-3', 'schloss-auf-4'] as const;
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
    fs.mkdirSync(path.dirname(ZIEL), { recursive: true });
    fs.writeFileSync(ZIEL, text);
    console.log(`geschrieben: ${path.relative(WURZEL, ZIEL)} · ${zahlen}`);
  }
}
