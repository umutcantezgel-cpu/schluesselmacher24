import type { AreaKey } from '@/lib/types';

/**
 * Bereichsfarben — einzige Quelle für die Akzentfarbe je Leistungsbereich.
 *
 * Das Tailwind-Plugin `bereichsfarben-plugin.ts` liest diese Werte und legt daraus die
 * Variablen `--area*` für `[data-area="…"]` an. Seiten, Icons und Grafiken
 * verwenden nur `text-area-strong`, `bg-area-soft`, `fill-area` usw. — nie
 * einen festen Farbwert.
 *
 * Seit dem Auftrag vom 17.11.2026 (A-074, ersetzt FA-04 in der Akzentfarbe) gibt es
 * eine einzige Akzentfarbe: das Markenblau, ein tiefes Dunkelblau aus der Tinte der
 * Seite (Farbton um 262°), kräftiger gemacht. Schaltflächen, aktive Zustände, Icons
 * und Handlungsaufrufe tragen überall dasselbe Blau. Die Tabelle je Bereich bleibt
 * als Quelle bestehen, damit ein Bereich später wieder einen eigenen Ton bekommen
 * kann, ohne dass eine Seite angefasst wird. Den Farbton verschiebt man an einer
 * Stelle: `MARKEN_FARBTON` und `MARKENBLAU` hier, `--primary*` und `--ring` in
 * `globals.css`.
 *
 * Fusionslauf (A-092, Dokument 06): Für dunkle Bänder, Topbar, Hero-Grund und Karten gibt es die
 * dunkle Fläche (`.flaeche-dunkel` in `globals.css`): derselbe Satz Tokens, dort hell neu belegt,
 * auch `--area*`. Links und Auswahl tragen `--accent` (= `MARKENBLAU.strong`), die Handlungsfarbe
 * `--primary` schaltet `FARBVARIANTE` unten.
 *
 * Werte als OKLCH-Tripel „L C H“ (wie alle Tokens in `globals.css`).
 * Abstufungsregel (ABSTUFUNG): ein Farbton H und vier feste Helligkeiten; die
 * Buntheit C ist gedeckelt und bleibt im sRGB-Farbraum.
 * - `accent` L 0,52: Flächen und Linien in Grafiken, die „24“ der Wortmarke auf
 *   hellem Grund (≥ 4,5:1 auf Weiß, ≥ 3:1 auf `soft` und `surface-sunken`)
 * - `strong` L 0,36 (= `--primary`): Text, Schaltflächen mit weißer Schrift,
 *   Kennzeichnungen (≥ 4,5:1 auf Weiß, `soft`, `surface-muted` und `surface-sunken`)
 * - `soft`   L 0,96: heller Hintergrund
 * - `muted`  L 0,90: zarte Linien und Füllungen in Grafiken (rein dekorativ)
 * Der Fokusring (`--ring`, L 0,58) steht in `globals.css`.
 *
 * Kein Lila und kein Indigo (Anti-Slop S2). Kein Signalgelb auf Schwarz: keine
 * Notdienstoptik. Statusfarben (Erfolg, Warnung, Fehler) stehen in `globals.css`
 * und sind nie Markenfläche.
 */
export interface AreaTheme {
  label: string;
  accent: string;
  strong: string;
  soft: string;
  muted: string;
}

/** Abstufungsregel: Helligkeit L je Stufe und Obergrenze der Buntheit C. */
export const ABSTUFUNG = {
  accent: { L: 0.52, cHoechstens: 0.17 },
  strong: { L: 0.36, cHoechstens: 0.13 },
  soft: { L: 0.96, cHoechstens: 0.022 },
  muted: { L: 0.9, cHoechstens: 0.06 },
} as const;

/** Farbton des Markenblaus in Grad (OKLCH). */
export const MARKEN_FARBTON = 262;

/** Das Markenblau in vier Stufen: #2e62c9, #123780, #ebf2fe, #cddffe. */
export const MARKENBLAU = {
  /* Grafik und Linien; die „24“ der Wortmarke auf hellem Grund */
  accent: '0.52 0.17 262',
  /* = --primary: Links, Schaltflächen, Kennzeichnungen */
  strong: '0.36 0.13 262',
  soft: '0.96 0.018 262',
  muted: '0.9 0.047 262',
} as const;

/** = --primary-hover auf hellem Grund: Aktion bei Hover (#092661, Weiß darauf 14,4:1). */
export const MARKEN_HOVER = '0.29 0.11 262';

/** = --ring auf hellem Grund: Fokusring (#3672e9, ≥ 3:1 auf allen hellen Flächen). */
export const MARKEN_RING = '0.58 0.19 262';

/** Grundfarbe außerhalb der Bereiche (Startseite, Warenkorb, Kasse …): das Markenblau. */
export const DEFAULT_AREA_THEME: AreaTheme = { label: 'Allgemein', ...MARKENBLAU };

export const AREA_THEMES: Record<AreaKey, AreaTheme> = {
  autoschluessel: { label: 'Autoschlüssel', ...MARKENBLAU },
  'schluessel-nach-vorlage': { label: 'Schlüssel nach Vorlage', ...MARKENBLAU },
  'schluessel-nach-code': { label: 'Schlüssel nach Code', ...MARKENBLAU },
  'gleichschliessende-zylinder': { label: 'Gleichschließende Zylinder', ...MARKENBLAU },
  schliessanlagen: { label: 'Schließanlagen', ...MARKENBLAU },
  'elektronische-zutrittsloesungen': { label: 'Elektronische Zutrittslösungen', ...MARKENBLAU },
  'tuer-und-schliesstechnik': { label: 'Tür- und Schließtechnik', ...MARKENBLAU },
  sicherheitstechnik: { label: 'Sicherheitstechnik', ...MARKENBLAU },
  'service-und-termin': { label: 'Service und Termin', ...MARKENBLAU },
};

export const AREA_KEYS_WITH_THEME = Object.keys(AREA_THEMES) as AreaKey[];

/** Weiß als OKLCH-Tripel (Schrift auf `strong`). */
export const WEISS = '1 0 0';

/** CSS-Variablen eines Bereichs, z. B. für `style` oder das Tailwind-Plugin. */
export function areaCssVariables(theme: AreaTheme): Record<string, string> {
  return {
    '--area': theme.accent,
    '--area-strong': theme.strong,
    '--area-soft': theme.soft,
    '--area-muted': theme.muted,
    '--area-foreground': WEISS,
  };
}

/* ---------- Umrechnung OKLCH → sRGB (Björn Ottosson, CSS Color 4) ----------- */

/** Liest ein OKLCH-Tripel „L C H“ (L 0 bis 1, H in Grad). */
export function parseOklch(value: string): [number, number, number] {
  const match = value.trim().match(/^([\d.]+)\s+([\d.]+)\s+(-?[\d.]+)$/);
  if (!match) throw new Error(`Kein OKLCH-Tripel: "${value}"`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** Farbton H eines OKLCH-Tripels in Grad. */
export function farbton(value: string): number {
  return parseOklch(value)[2];
}

/** Lineares sRGB (ungeklemmt, 0 bis 1 heißt im Farbraum). */
export function oklchZuLinearRgb(value: string): [number, number, number] {
  const [l, c, h] = parseOklch(value);
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l1 = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m1 = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s1 = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l1 - 3.3077115913 * m1 + 0.2309699292 * s1,
    -1.2684380046 * l1 + 2.6097574011 * m1 - 0.3413193965 * s1,
    -0.0041960863 * l1 - 0.7034186147 * m1 + 1.707614701 * s1,
  ];
}

/** Liegt die Farbe im sRGB-Farbraum (kleine Rundungstoleranz)? */
export function imSrgb(value: string): boolean {
  return oklchZuLinearRgb(value).every((kanal) => kanal >= -1e-4 && kanal <= 1 + 1e-4);
}

const klemmen = (v: number) => Math.min(1, Math.max(0, v));
const gamma = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

/** sRGB-Kanäle 0 bis 1 (geklemmt, mit Gammakurve). */
export function oklchZuSrgb(value: string): [number, number, number] {
  return oklchZuLinearRgb(value).map((kanal) => klemmen(gamma(klemmen(kanal)))) as [number, number, number];
}

/** Hex-Wert für Stellen ohne OKLCH (Manifest, Vorschaubild). */
export function oklchZuHex(value: string): string {
  return `#${oklchZuSrgb(value).map((kanal) => Math.round(kanal * 255).toString(16).padStart(2, '0')).join('')}`;
}

/** HSL-Farbton und -Sättigung des sRGB-Werts (für die Lila-Prüfung nach A-005). */
export function hslTonUndSaettigung(value: string): { ton: number; saettigung: number } {
  const [r, g, b] = oklchZuSrgb(value);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return { ton: 0, saettigung: 0 };
  const l = (max + min) / 2;
  const saettigung = d / (1 - Math.abs(2 * l - 1));
  let ton: number;
  if (max === r) ton = ((g - b) / d + 6) % 6;
  else if (max === g) ton = (b - r) / d + 2;
  else ton = (r - g) / d + 4;
  return { ton: ton * 60, saettigung };
}

/**
 * Lila oder Indigo nach Anti-Slop S2: bunter Farbton (C über 0,05) zwischen 270° und 335° in
 * OKLCH, oder umgerechnet ein HSL-Ton zwischen 230° und 330° bei Sättigung über 0,25 (A-005).
 */
export function istLilaOderIndigo(value: string): boolean {
  const [, c, h] = parseOklch(value);
  if (c > 0.05 && h >= 270 && h <= 335) return true;
  const { ton, saettigung } = hslTonUndSaettigung(value);
  return c > 0.02 && saettigung > 0.25 && ton >= 230 && ton <= 330;
}

/* ---------- Kontrast (WCAG 2.2) ----------------------------------------- */

function relativeLuminance(value: string): number {
  const [r, g, b] = oklchZuLinearRgb(value).map(klemmen) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Kontrastverhältnis zweier OKLCH-Tripel, z. B. `contrastRatio(WEISS, theme.strong)`. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/**
 * D-FARBE (Dokument 06, 2.3/2.4; Fusionslauf A-092: Variante A „Blau + Orange“). Einzige Schaltstelle:
 * `layout.tsx` setzt daraus `data-farbe` am `<html>`, `globals.css` trägt die Werte beider Varianten,
 * `area-theme.test.ts` prüft, dass CSS und diese Konstanten gleich sind.
 */
export const FARBVARIANTE: 'A' | 'B' = 'A';

/** Handlungsfarbe (`--primary`, `--primary-hover`, `--primary-soft`) je Variante auf hellem und dunklem Grund. */
export const HANDLUNGSFARBE = {
  B: {
    hell: { primary: '0.36 0.13 262', hover: '0.29 0.11 262', soft: '0.96 0.018 262' },
    /* Hover 0.94 statt 0.93 aus Dokument 06: mindestens 0.08 heller als die Fläche (A-092-07) */
    dunkel: { primary: '0.86 0.07 250', hover: '0.94 0.025 250', soft: '0.34 0.06 262' },
  },
  A: {
    hell: { primary: '0.555 0.168 41', hover: '0.49 0.15 41', soft: '0.965 0.017 52' },
    dunkel: { primary: '0.72 0.15 50', hover: '0.8 0.11 55', soft: '0.34 0.06 41' },
  },
} as const;

/**
 * Farbe der „24“ der Wortmarke je Variante. Der Fusionslauf sagt „Logo unverändert“ (G9, A-092-08): In beiden
 * Varianten bleibt die „24“ im Kopf das heutige Blau (#2E62C9); Dokument 06 sah für A Orange vor.
 */
export const WORTMARKE_24 = {
  B: { hell: '0.52 0.17 262', dunkel: '0.84 0.07 250' },
  A: { hell: '0.52 0.17 262', dunkel: '0.84 0.07 250' },
} as const;
