import { writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { CollectionAfterChangeHook, CollectionBeforeChangeHook, ImageSize, SharpDependency } from 'payload';

import { DEFAULT_AREA_THEME, WEISS, oklchZuHex } from '@/lib/visual/area-theme';
import type { Medien } from '@/payload-types';

import { WORTMARKE_PFADE } from './wortmarke-pfade';

/* ==========================================================================
   Wortmarke unten rechts auf eigenen Fotos (Paket FA-INHALT-04B, Vorgabe des Inhabers, Abschnitte 20 und 04).

   Beim Hochladen entsteht neben den üblichen Größen eine weitere Fassung „wortmarke“: dasselbe Foto in der
   mittleren Größe (höchstens 960 px breit, wie die Seite es zeigt), unten rechts dezent die Wortmarke
   „SCHLÜSSELMACHER24“ auf einer halbtransparenten hellen Fläche. Das Original bleibt Byte für Byte, wie es
   hochgeladen wurde. Ob die Seite diese Fassung zeigt, entscheidet der Haken „Mit Wortmarke versehen“
   (`medienFuerSeite` in src/lib/data/medien.ts); die Fassung entsteht bei jedem Hochladen, damit der Haken
   ohne neues Hochladen wirkt und der Betrieb sie vorher ansehen kann.

   Bildverarbeitung: `sharp` aus der Payload-Konfiguration, dieselbe wie für die Größen der Medienablage (G7).
   Die Wortmarke ist ein Vektor aus den Umrissen der Seitenschrift (wortmarke-pfade.ts), kein Text: So hängt
   das Bild nicht an Schriften des Servers.
   ========================================================================== */

/** Name der Fassung mit Wortmarke unter `sizes`. */
export const WORTMARKE = 'wortmarke';

/**
 * Größe der Medienablage für die Fassung mit Wortmarke: so breit wie `mittel` (960 px), ohne Vergrößern, damit es
 * sie für jedes Foto gibt. Eigener Dateiname, sonst trüge sie denselben Namen wie `mittel`.
 */
export const WORTMARKE_GROESSE: ImageSize = {
  name: WORTMARKE,
  width: 960,
  withoutEnlargement: true,
  generateImageName: ({ originalName, width, height, extension }) => `${originalName}-wortmarke-${width}x${height}.${extension}`,
};

/** Farben aus derselben Quelle wie die Wortmarke im Seitenkopf. */
export const WORTMARKE_FARBEN = {
  /** die „24“: `text-area` auf hellem Grund, also `DEFAULT_AREA_THEME.accent` (site-header.tsx) */
  ziffern: oklchZuHex(DEFAULT_AREA_THEME.accent),
  /** „SCHLÜSSELMACHER“: `--foreground` in globals.css (der Test vergleicht den Wert) */
  tinte: oklchZuHex('0.2497 0.0366 266'),
  /** Fläche hinter der Wortmarke: `--surface` (Weiß), wie der Seitenkopf */
  flaeche: oklchZuHex(WEISS),
} as const;

/** Breite der Fläche mit Wortmarke: höchstens ein Fünftel des Bildes. */
export const ANTEIL_BREITE = 1 / 5;
/** Abstand zum unteren und rechten Rand: 3 % der kürzeren Bildseite. */
export const ANTEIL_RAND = 0.03;
/** Halbtransparent: Deckkraft der Fläche und der Schrift. */
const DECKKRAFT_FLAECHE = 0.72;
const DECKKRAFT_SCHRIFT = 0.88;
/** Innenabstand der Fläche in Versalhöhen. */
const INNENABSTAND = 0.45;
/** Unter dieser Breite (Pixel) wäre die Wortmarke nicht mehr lesbar; das Foto bleibt dann ohne. */
const KLEINSTE_FLAECHE = 24;

const polster = WORTMARKE_PFADE.versalhoehe * INNENABSTAND;
const flaecheBreite = WORTMARKE_PFADE.kasten.rechts - WORTMARKE_PFADE.kasten.links + 2 * polster;
const flaecheHoehe = WORTMARKE_PFADE.versalhoehe + 2 * polster;

/** Lage der Fläche mit Wortmarke in einem Bild der Größe `breite` × `hoehe` (Pixel). */
export function lageDerWortmarke(breite: number, hoehe: number): { links: number; oben: number; breite: number; hoehe: number } | null {
  const b = Math.floor(breite * ANTEIL_BREITE);
  const h = Math.round((b * flaecheHoehe) / flaecheBreite);
  const rand = Math.round(Math.min(breite, hoehe) * ANTEIL_RAND);
  if (b < KLEINSTE_FLAECHE || h + rand > hoehe) return null;
  return { links: breite - rand - b, oben: hoehe - rand - h, breite: b, hoehe: h };
}

/** Die Wortmarke als SVG mit Pfaden (ohne Text), `breite` × `hoehe` Pixel. */
export function wortmarkeSvg(breite: number, hoehe: number): string {
  const { kasten, versalhoehe, tinte, ziffern } = WORTMARKE_PFADE;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${breite}" height="${hoehe}" viewBox="0 0 ${flaecheBreite} ${flaecheHoehe}" preserveAspectRatio="none">`,
    `<rect width="${flaecheBreite}" height="${flaecheHoehe}" rx="${polster * 0.6}" fill="${WORTMARKE_FARBEN.flaeche}" fill-opacity="${DECKKRAFT_FLAECHE}"/>`,
    `<g transform="translate(${polster - kasten.links} ${polster + versalhoehe})" fill-opacity="${DECKKRAFT_SCHRIFT}">`,
    `<path fill="${WORTMARKE_FARBEN.tinte}" d="${tinte}"/>`,
    `<path fill="${WORTMARKE_FARBEN.ziffern}" d="${ziffern}"/>`,
    '</g></svg>',
  ].join('');
}

/**
 * Setzt die Wortmarke unten rechts in das Bild und gibt es im selben Format zurück. Pixel außerhalb der Fläche
 * bleiben unverändert. Zu kleine Bilder bleiben ohne Wortmarke.
 */
export async function wortmarkeAuftragen(bild: Buffer, sharp: SharpDependency): Promise<Buffer> {
  const { width, height, format } = await sharp(bild).metadata();
  const lage = width && height ? lageDerWortmarke(width, height) : null;
  if (!lage || !format) return bild;
  return sharp(bild)
    .composite([{ input: Buffer.from(wortmarkeSvg(lage.breite, lage.hoehe)), left: lage.links, top: lage.oben }])
    .toFormat(format === 'heif' ? 'avif' : format)
    .toBuffer();
}

type Fassung = { dateiname: string; inhalt: Buffer };
const KONTEXT = 'sm24Wortmarke';

/**
 * Vor dem Speichern: Hat Payload gerade die Größen erzeugt (neues Foto, ersetzte Datei, neuer Ausschnitt), bekommt
 * die Fassung „wortmarke“ ihre Wortmarke. Die Dateiablage (S3) lädt danach genau diese Fassung hoch
 * (`req.payloadUploadSizes`); für die lokale Ablage schreibt `wortmarkeAblegen` sie nach dem Speichern.
 */
export const wortmarkeAnbringen: CollectionBeforeChangeHook<Medien> = async ({ data, req }) => {
  // Nichts aus einem früheren, abgebrochenen Speichern derselben Anfrage weiterreichen.
  delete req.context[KONTEXT];
  const fassung = req.payloadUploadSizes?.[WORTMARKE];
  const eintrag = data.sizes?.[WORTMARKE];
  const sharp = req.payload.config.sharp;
  if (!fassung || !eintrag?.filename || !sharp) return data;
  const inhalt = await wortmarkeAuftragen(fassung, sharp);
  req.payloadUploadSizes![WORTMARKE] = inhalt;
  req.context[KONTEXT] = { dateiname: eintrag.filename, inhalt } satisfies Fassung;
  return { ...data, sizes: { ...data.sizes, [WORTMARKE]: { ...eintrag, filesize: inhalt.byteLength } } };
};

/**
 * Nach dem Speichern, nur bei lokaler Ablage: Payload hat die Größen schon geschrieben, auch die Fassung ohne
 * Wortmarke; sie wird hier durch die Fassung mit Wortmarke ersetzt.
 */
export const wortmarkeAblegen: CollectionAfterChangeHook<Medien> = async ({ collection, doc, req }) => {
  const fassung = req.context[KONTEXT] as Fassung | undefined;
  if (!fassung) return doc;
  delete req.context[KONTEXT];
  const ablage = collection.upload;
  if (ablage && !ablage.disableLocalStorage && ablage.staticDir) {
    await writeFile(path.join(ablage.staticDir, path.basename(fassung.dateiname)), fassung.inhalt);
  }
  return doc;
};
