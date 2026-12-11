import { readFileSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { DEFAULT_AREA_THEME, oklchZuHex } from '@/lib/visual/area-theme';

import { ANTEIL_BREITE, ANTEIL_RAND, WORTMARKE, WORTMARKE_FARBEN, lageDerWortmarke, wortmarkeAblegen, wortmarkeAnbringen, wortmarkeAuftragen, wortmarkeSvg } from './wortmarke';
import { WORTMARKE_PFADE } from './wortmarke-pfade';

/*
 * Wortmarke unten rechts (Paket FA-INHALT-04B): Pfade aus der Seitenschrift, Farben aus derselben Quelle wie der
 * Seitenkopf, Lage und Größe, Bild außerhalb der Wortmarke unverändert, Hooks der Medienablage.
 * Die Testbilder sind erkennbar erfunden (Farbverlauf mit Gitter), entstehen hier und werden nicht gespeichert (G13).
 */

const WURZEL = path.resolve(__dirname, '../../..');
const CSS = readFileSync(path.join(WURZEL, 'src/app/(site)/globals.css'), 'utf8');
const KOPF = readFileSync(path.join(WURZEL, 'src/components/layout/site-header.tsx'), 'utf8');

/** Wert eines Tokens in `:root` (erster Treffer in globals.css). */
const token = (name: string) => new RegExp(`--${name}:\\s*([^;]+);`).exec(CSS)![1].trim();

/* ---------- Schrift: dieselbe Erzeugung wie in wortmarke-pfade.ts ---------- */

interface Glyphe {
  path: { commands: { command: string; args: number[] }[] };
}
interface Schrift {
  familyName: string;
  subfamilyName: string;
  capHeight: number;
  layout(text: string): { glyphs: Glyphe[]; positions: { xAdvance: number; xOffset: number; yOffset: number }[] };
}
/* fontkit liegt über pdfkit im Projekt (pdfkit 0.20.2 → fontkit 2.0.4); nur dieser Test liest damit die Schriftdatei. */
const fontkit = createRequire(import.meta.url)('fontkit') as { openSync(datei: string): Schrift };

const BEFEHLE: Record<string, string> = { moveTo: 'M', lineTo: 'L', quadraticCurveTo: 'Q', bezierCurveTo: 'C', closePath: 'Z' };

/** Umrisse von „SCHLÜSSELMACHER“ und „24“ aus der Schriftdatei, in derselben Schreibweise wie wortmarke-pfade.ts. */
function pfadeAusSchrift(schrift: Schrift) {
  const zahl = (v: number) => String(Math.round(v * 10) / 10);
  const xs: number[] = [];
  const ys: number[] = [];
  const lauf = (text: string, start: number) => {
    const { glyphs, positions } = schrift.layout(text);
    let x = start;
    let d = '';
    glyphs.forEach((g, i) => {
      const p = positions[i];
      for (const c of g.path.commands) {
        const teile: string[] = [];
        for (let k = 0; k < c.args.length; k += 2) {
          const px = x + p.xOffset + c.args[k];
          const py = -(p.yOffset + c.args[k + 1]);
          xs.push(px);
          ys.push(py);
          teile.push(zahl(px), zahl(py));
        }
        d += BEFEHLE[c.command] + teile.join(' ');
      }
      x += p.xAdvance + WORTMARKE_PFADE.laufweite;
    });
    return { d, ende: x };
  };
  const tinte = lauf('SCHLÜSSELMACHER', 0);
  const ziffern = lauf('24', tinte.ende + WORTMARKE_PFADE.abstand);
  return {
    versalhoehe: schrift.capHeight,
    kasten: { links: Math.floor(Math.min(...xs)), rechts: Math.ceil(Math.max(...xs)), oben: Math.floor(Math.min(...ys)), unten: Math.ceil(Math.max(...ys)) },
    tinte: tinte.d,
    ziffern: ziffern.d,
  };
}

describe('Wortmarke in der Seitenschrift, als Vektor', () => {
  it('die Pfade sind genau die Umrisse von IBM Plex Sans Bold aus dem Projekt', () => {
    const schrift = fontkit.openSync(path.join(WURZEL, WORTMARKE_PFADE.schriftdatei));
    expect([schrift.familyName, schrift.subfamilyName]).toEqual(['IBM Plex Sans', 'Bold']);
    const neu = pfadeAusSchrift(schrift);
    expect(neu.versalhoehe).toBe(WORTMARKE_PFADE.versalhoehe);
    expect(neu.kasten).toEqual(WORTMARKE_PFADE.kasten);
    expect(neu.tinte).toBe(WORTMARKE_PFADE.tinte);
    expect(neu.ziffern).toBe(WORTMARKE_PFADE.ziffern);
    // 15 Buchstaben (mit Ü) und 2 Ziffern, jeder Umriss geschlossen
    expect(WORTMARKE_PFADE.tinte.match(/M/g)!.length).toBeGreaterThanOrEqual(15);
    expect(WORTMARKE_PFADE.ziffern.match(/Z/g)!.length).toBeGreaterThanOrEqual(2);
  });

  it('dieselbe Schrift wie die Seite und wie die Wortmarke im Seitenkopf (fett, eng, Abstand vor der 24)', () => {
    const seitenschrift = fontkit.openSync(path.join(WURZEL, 'src/fonts/ibm-plex-sans-latin-wght.woff2'));
    expect(seitenschrift.familyName).toBe('IBM Plex Sans');
    expect(readFileSync(path.join(WURZEL, 'src/fonts/schriften.ts'), 'utf8')).toMatch(/ibm-plex-sans-latin-wght\.woff2/);
    const wortmarke = KOPF.slice(KOPF.indexOf('{/* Wortmarke'), KOPF.indexOf('</Link>', KOPF.indexOf('{/* Wortmarke')));
    expect(wortmarke).toMatch(/gap-1\.5/);
    expect(wortmarke.match(/font-display text-title-sm font-bold tracking-tight/g)).toHaveLength(2);
    expect(WORTMARKE_PFADE.laufweite).toBe(-25); // tracking-tight: −0,025 em
    expect(WORTMARKE_PFADE.abstand).toBe(Math.round((1000 * 0.375) / 1.375)); // gap-1.5 bei text-wortmarke (höchstens 1,375 rem)
    expect(token('text-wortmarke')).toMatch(/1\.375rem\)$/);
    expect(wortmarke.match(/md:text-wortmarke/g)).toHaveLength(2);
  });

  it('SVG nur aus Pfaden, ohne Text und ohne Schriftangabe', () => {
    const svg = wortmarkeSvg(192, 22);
    expect(svg).not.toMatch(/<text|font-family|@font-face/);
    expect(svg.match(/<path /g)).toHaveLength(2);
    expect(svg).toContain(`fill="${WORTMARKE_FARBEN.ziffern}" d="${WORTMARKE_PFADE.ziffern}"`);
    expect(svg).toContain(`fill="${WORTMARKE_FARBEN.tinte}" d="${WORTMARKE_PFADE.tinte}"`);
    expect(svg).toMatch(/<rect [^>]*fill-opacity="0\.\d+"/);
  });
});

describe('Farben aus derselben Quelle wie der Seitenkopf', () => {
  it('die „24“ hat die Farbe der „24“ im Seitenkopf (--wortmarke-24, gleich DEFAULT_AREA_THEME.accent)', () => {
    expect(KOPF).toMatch(/font-bold tracking-tight text-wortmarke-24 md:text-wortmarke">24</);
    expect(token('wortmarke-24')).toBe(DEFAULT_AREA_THEME.accent);
    expect(WORTMARKE_FARBEN.ziffern).toBe(oklchZuHex(DEFAULT_AREA_THEME.accent));
  });

  it('Schrift und Fläche wie im Seitenkopf: --foreground und --surface', () => {
    expect(WORTMARKE_FARBEN.tinte).toBe(oklchZuHex(token('foreground')));
    expect(WORTMARKE_FARBEN.flaeche).toBe(oklchZuHex(token('surface')));
    expect(KOPF).toMatch(/bg-surface/);
  });
});

describe('Lage: unten rechts, mit Abstand, höchstens ein Fünftel der Breite', () => {
  it.each([
    [960, 720],
    [960, 540],
    [720, 960],
    [1600, 900],
    [480, 360],
  ])('%i × %i', (breite, hoehe) => {
    const lage = lageDerWortmarke(breite, hoehe)!;
    const rand = Math.round(Math.min(breite, hoehe) * ANTEIL_RAND);
    expect(lage.breite).toBeLessThanOrEqual(breite * ANTEIL_BREITE);
    expect(lage.breite).toBeGreaterThanOrEqual(breite * ANTEIL_BREITE - 1);
    expect(lage.links + lage.breite).toBe(breite - rand);
    expect(lage.oben + lage.hoehe).toBe(hoehe - rand);
    expect(rand).toBeGreaterThan(0);
    expect(lage.hoehe).toBeLessThan(lage.breite / 5);
  });

  it('zu kleine Bilder bleiben ohne Wortmarke', () => {
    expect(lageDerWortmarke(100, 80)).toBeNull();
  });
});

/** Erkennbar erfundenes Testbild: Farbverlauf mit Gitterlinien. */
async function testbild(breite: number, hoehe: number, dunkel = false) {
  const unten = dunkel ? '#202733' : '#e6e1d4';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}"><defs><linearGradient id="v" x2="1" y2="1"><stop offset="0" stop-color="#7a8a9a"/><stop offset="1" stop-color="${unten}"/></linearGradient><pattern id="g" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#5a6a7a" stroke-width="2"/></pattern></defs><rect width="100%" height="100%" fill="url(#v)"/><rect width="100%" height="100%" fill="url(#g)"/></svg>`;
  return sharp(Buffer.from(svg)).png().toBuffer();
}

/** Pixel innerhalb und außerhalb eines Rechtecks vergleichen. */
async function vergleich(vorher: Buffer, nachher: Buffer, r: { links: number; oben: number; breite: number; hoehe: number }) {
  const a = await sharp(vorher).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const b = await sharp(nachher).removeAlpha().raw().toBuffer();
  const { width } = a.info;
  let aussenAnders = 0;
  let innenAnders = 0;
  let blau = 0;
  for (let i = 0; i < b.length; i += 3) {
    const p = i / 3;
    const x = p % width;
    const y = Math.floor(p / width);
    const anders = a.data[i] !== b[i] || a.data[i + 1] !== b[i + 1] || a.data[i + 2] !== b[i + 2];
    const innen = x >= r.links && x < r.links + r.breite && y >= r.oben && y < r.oben + r.hoehe;
    if (anders && innen) innenAnders++;
    if (anders && !innen) aussenAnders++;
    if (innen && x > r.links + r.breite * 0.8 && b[i + 2] - b[i] > 60) blau++;
  }
  return { aussenAnders, innenAnders, flaeche: r.breite * r.hoehe, blau };
}

describe('wortmarkeAuftragen', () => {
  it('setzt die Wortmarke unten rechts; außerhalb bleibt jedes Pixel gleich (PNG, verlustfrei)', async () => {
    for (const dunkel of [false, true]) {
      const vorher = await testbild(960, 720, dunkel);
      const nachher = await wortmarkeAuftragen(vorher, sharp);
      const meta = await sharp(nachher).metadata();
      expect([meta.format, meta.width, meta.height]).toEqual(['png', 960, 720]);
      const lage = lageDerWortmarke(960, 720)!;
      const { aussenAnders, innenAnders, flaeche, blau } = await vergleich(vorher, nachher, lage);
      expect(aussenAnders).toBe(0);
      // Die Fläche ist halbtransparent über das ganze Rechteck gelegt, die Schrift darauf nicht leer.
      expect(innenAnders).toBeGreaterThan(flaeche * 0.9);
      expect(blau).toBeGreaterThan(20); // die „24“ im Markenblau, ganz rechts
    }
  });

  it('behält das Format: JPEG bleibt JPEG, WebP bleibt WebP, AVIF bleibt AVIF', async () => {
    const png = await testbild(640, 480);
    for (const [format, erwartet] of [
      ['jpeg', 'jpeg'],
      ['webp', 'webp'],
      ['avif', 'heif'],
    ] as const) {
      const eingang = await sharp(png).toFormat(format).toBuffer();
      const meta = await sharp(await wortmarkeAuftragen(eingang, sharp)).metadata();
      expect([meta.format, meta.width, meta.height]).toEqual([erwartet, 640, 480]);
    }
  });

  it('ein zu kleines Bild bleibt unverändert', async () => {
    const klein = await testbild(100, 80);
    expect(await wortmarkeAuftragen(klein, sharp)).toBe(klein);
  });
});

describe('Hooks der Medienablage', () => {
  const daten = (filename: string | null) =>
    ({ alt: 'Erfundenes Testbild', sizes: { mittel: { filename: 'x-960x720.png' }, [WORTMARKE]: { filename, width: 960, height: 720, mimeType: 'image/png', filesize: 1 } } }) as never;

  it('nach dem Erzeugen der Größen bekommt nur die Fassung „wortmarke“ die Wortmarke', async () => {
    const fassung = await testbild(960, 720);
    const mittel = await testbild(960, 720);
    const req = { payloadUploadSizes: { mittel, [WORTMARKE]: fassung }, payload: { config: { sharp } }, context: {} as Record<string, unknown> };
    const ergebnis = (await wortmarkeAnbringen({ data: daten('x-wortmarke-960x720.png'), req } as never)) as { sizes: Record<string, { filesize: number }> };
    const neu = req.payloadUploadSizes[WORTMARKE];
    expect(neu).not.toBe(fassung);
    expect(req.payloadUploadSizes.mittel).toBe(mittel);
    expect(ergebnis.sizes[WORTMARKE].filesize).toBe(neu.byteLength);
    expect(req.context.sm24Wortmarke).toEqual({ dateiname: 'x-wortmarke-960x720.png', inhalt: neu });
    expect((await vergleich(fassung, neu, lageDerWortmarke(960, 720)!)).aussenAnders).toBe(0);
  });

  it('ohne neue Datei (nur Felder geändert) bleibt alles, wie es ist', async () => {
    const req = { payload: { config: { sharp } }, context: {} as Record<string, unknown> };
    const eingang = daten('x-wortmarke-960x720.png');
    expect(await wortmarkeAnbringen({ data: eingang, req } as never)).toBe(eingang);
    expect(req.context).toEqual({});
  });

  it('lokale Ablage: die Fassung mit Wortmarke ersetzt nach dem Speichern die Datei ohne; mit Dateiablage (S3) nichts', async () => {
    const ordner = await mkdtemp(path.join(tmpdir(), 'sm24-wortmarke-'));
    try {
      const inhalt = Buffer.from('erfundene Fassung');
      const req = { context: { sm24Wortmarke: { dateiname: 'x-wortmarke-960x720.png', inhalt } } as Record<string, unknown> };
      await wortmarkeAblegen({ collection: { upload: { staticDir: ordner } }, doc: {}, req } as never);
      expect(await readFile(path.join(ordner, 'x-wortmarke-960x720.png'))).toEqual(inhalt);
      expect(req.context.sm24Wortmarke).toBeUndefined();

      const s3 = { context: { sm24Wortmarke: { dateiname: 'y-wortmarke-960x720.png', inhalt } } as Record<string, unknown> };
      await wortmarkeAblegen({ collection: { upload: { staticDir: ordner, disableLocalStorage: true } }, doc: {}, req: s3 } as never);
      await expect(readFile(path.join(ordner, 'y-wortmarke-960x720.png'))).rejects.toThrow();
    } finally {
      await rm(ordner, { recursive: true, force: true });
    }
  });
});
