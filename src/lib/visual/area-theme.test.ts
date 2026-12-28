import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { AREA_KEYS } from '@/lib/server/record-schema';
import {
  ABSTUFUNG,
  AREA_THEMES,
  DEFAULT_AREA_THEME,
  FARBVARIANTE,
  HANDLUNGSFARBE,
  MARKENBLAU,
  MARKEN_FARBTON,
  MARKEN_HOVER,
  MARKEN_RING,
  WEISS,
  contrastRatio,
  farbton,
  imSrgb,
  istLilaOderIndigo,
  oklchZuHex,
  parseOklch,
  WORTMARKE_24,
  type AreaTheme,
} from './area-theme';

const STUFEN = ['accent', 'strong', 'soft', 'muted'] as const;

/* Helle Flächen aus globals.css, auf denen Akzentfarben stehen (Dokument 06, 2.2; gleich mit globals.css, Test unten). */
const SURFACE_MUTED = '0.972 0.003 255';
const SURFACE_SUNKEN = '0.945 0.005 255';
/** Tinte der Seite (--foreground), gegen die sich die „24“ der Wortmarke absetzen muss. */
const TINTE = '0.2497 0.0366 266';

/** Orange oder Rot-Orange: bunter Farbton zwischen 20° und 80° (OKLCH). */
function istOrange(wert: string): boolean {
  const [, c, h] = parseOklch(wert);
  return c > 0.06 && h >= 20 && h <= 80;
}

function checkTheme(name: string, theme: AreaTheme) {
  it(`${name}: Text in Akzentfarbe ist lesbar (≥ 4,5:1)`, () => {
    for (const flaeche of [WEISS, theme.soft, SURFACE_MUTED, SURFACE_SUNKEN]) {
      expect(contrastRatio(theme.strong, flaeche), flaeche).toBeGreaterThanOrEqual(4.5);
    }
  });

  it(`${name}: Grafikfarbe hebt sich ab (≥ 3:1)`, () => {
    for (const flaeche of [WEISS, theme.soft, SURFACE_MUTED, SURFACE_SUNKEN]) {
      expect(contrastRatio(theme.accent, flaeche), flaeche).toBeGreaterThanOrEqual(3);
    }
  });

  it(`${name}: folgt der Abstufungsregel (Helligkeit je Stufe, Buntheit gedeckelt, im sRGB-Farbraum)`, () => {
    for (const stufe of STUFEN) {
      const [l, c] = parseOklch(theme[stufe]);
      expect(Math.abs(l - ABSTUFUNG[stufe].L), `${stufe} L`).toBeLessThanOrEqual(0.002);
      expect(c, `${stufe} C`).toBeLessThanOrEqual(ABSTUFUNG[stufe].cHoechstens);
      expect(imSrgb(theme[stufe]), `${stufe} im Farbraum`).toBe(true);
    }
  });

  it(`${name}: kein Lila und kein Indigo (S2)`, () => {
    for (const stufe of STUFEN) expect(istLilaOderIndigo(theme[stufe]), stufe).toBe(false);
  });
}

describe('Bereichsfarben', () => {
  it('jeder Bereich hat eine Farbe', () => {
    expect(Object.keys(AREA_THEMES).sort()).toEqual([...AREA_KEYS].sort());
  });

  it('alle Bereiche tragen dasselbe Markenblau (Auftrag vom 17.11.2026, A-074)', () => {
    for (const theme of Object.values(AREA_THEMES)) {
      expect({ ...theme, label: '' }).toEqual({ ...DEFAULT_AREA_THEME, label: '' });
    }
    expect({ ...DEFAULT_AREA_THEME, label: '' }).toEqual({ ...MARKENBLAU, label: '' });
    expect(farbton(DEFAULT_AREA_THEME.accent)).toBe(MARKEN_FARBTON);
  });

  it('das Markenblau ist ein Dunkelblau: Farbton im Blau der Tinte, tief, kräftig, aber nicht grell', () => {
    /* Tinte der Seite liegt bei 266°; Blau zwischen 250° und 268°, darüber beginnt Indigo. */
    expect(MARKEN_FARBTON).toBeGreaterThanOrEqual(250);
    expect(MARKEN_FARBTON).toBeLessThanOrEqual(268);
    const [lStark, cStark] = parseOklch(DEFAULT_AREA_THEME.strong);
    expect(lStark).toBeGreaterThanOrEqual(0.3);
    expect(lStark).toBeLessThanOrEqual(0.42);
    expect(cStark).toBeGreaterThanOrEqual(0.1);
    expect(cStark).toBeLessThanOrEqual(0.16);
    const [lGrafik, cGrafik] = parseOklch(DEFAULT_AREA_THEME.accent);
    expect(lGrafik).toBeLessThanOrEqual(0.6);
    expect(cGrafik).toBeGreaterThanOrEqual(0.12);
    expect(cGrafik).toBeLessThanOrEqual(0.2);
  });

  it('kein Orange mehr in der Marke', () => {
    for (const stufe of STUFEN) expect(istOrange(DEFAULT_AREA_THEME[stufe]), stufe).toBe(false);
  });

  it('die „24“ der Wortmarke (--wortmarke-24) hebt sich in beiden Varianten von der Tinte ab (≥ 2,5:1) und ist lesbar (≥ 4,5:1 auf Weiß)', () => {
    /* Dokument 06, Abschnitt 14 (fachlich): Die „24“ trägt ein eigenes Token; das Markenblau `strong` läge zu nah an der Tinte. */
    for (const variante of ['A', 'B'] as const) {
      const wert = WORTMARKE_24[variante].hell;
      expect(contrastRatio(wert, TINTE), variante).toBeGreaterThanOrEqual(2.5);
      expect(contrastRatio(wert, WEISS), variante).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrastRatio(DEFAULT_AREA_THEME.strong, TINTE)).toBeLessThan(2.5);
    expect(WORTMARKE_24.B.hell).toBe(DEFAULT_AREA_THEME.accent);
  });

  it('Fläche, Text und Linie eines Bereichs teilen seinen Farbton', () => {
    for (const theme of [DEFAULT_AREA_THEME, ...Object.values(AREA_THEMES)]) {
      const ton = farbton(theme.accent);
      expect([theme.strong, theme.soft, theme.muted].map(farbton)).toEqual([ton, ton, ton]);
    }
  });

  checkTheme('Allgemein', DEFAULT_AREA_THEME);
  for (const [key, theme] of Object.entries(AREA_THEMES)) {
    checkTheme(key, theme);
  }
});

describe('Umrechnung', () => {
  it('rechnet OKLCH in Hex um und erkennt Lila', () => {
    expect(oklchZuHex(WEISS)).toBe('#ffffff');
    expect(oklchZuHex('0 0 0')).toBe('#000000');
    /* Markenblau: Text- und Aktionsfarbe, Grafikfarbe; das frühere Markenorange als Rechenprobe */
    expect(oklchZuHex('0.36 0.13 262')).toBe('#123780');
    expect(oklchZuHex('0.52 0.17 262')).toBe('#2e62c9');
    expect(oklchZuHex('0.555 0.168 41')).toBe('#c04606');
    /* früheres Primärblau HSL 214 80% 40%, als Rechenprobe */
    expect(oklchZuHex('0.4852 0.1611 257.63')).toBe('#145bb8');
    expect(istLilaOderIndigo('0.606 0.25 292.7')).toBe(true); /* Tailwind violet-500 */
    expect(istLilaOderIndigo('0.585 0.233 277.1')).toBe(true); /* Tailwind indigo-500 */
    expect(istLilaOderIndigo('0.6165 0.2269 322.07')).toBe(true); /* bisherige Schließanlagen */
    expect(istLilaOderIndigo('0.5904 0.2181 347.28')).toBe(true); /* bisheriger Service (HSL 322°) */
    expect(istLilaOderIndigo('0.2497 0.0366 266')).toBe(false); /* Schriftfarbe, kaum bunt */
  });

  it('meldet ein ungültiges Tripel, statt eine Farbe zu raten', () => {
    expect(() => parseOklch('214 80% 40%')).toThrow(/OKLCH/);
  });
});

const CSS = readFileSync(path.join(process.cwd(), 'src/app/(site)/globals.css'), 'utf8');
/** Tailwind-Namen der Tokens (Tailwind 4, `@theme` statt tailwind.config.ts, A-182). */
const TAILWIND = readFileSync(path.join(process.cwd(), 'src/app/(site)/tailwind-theme.css'), 'utf8');
/** Erste Belegung eines Tokens: der helle Satz in `:root` (Variante B). */
const token = (name: string) => {
  const match = CSS.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Token --${name} fehlt`);
  return match[1].trim();
};
/** Alle Farbtokens eines Blocks (OKLCH-Tripel), auch mit Ziffern im Namen (`--wortmarke-24`). */
const TRIPEL = /--([a-z][a-z0-9-]*):\s*(\d[\d.]*\s+[\d.]+\s+-?[\d.]+);/g;
function farbtokens(block: string): Map<string, string> {
  return new Map([...block.matchAll(TRIPEL)].map(([, n, w]) => [n, w]));
}
/** Inhalt des ersten Regelblocks nach `selektor {` (ohne verschachtelte Blöcke). */
function block(selektor: string): string {
  const start = CSS.indexOf(`${selektor} {`);
  if (start < 0) throw new Error(`Block ${selektor} fehlt`);
  const auf = CSS.indexOf('{', start);
  return CSS.slice(auf + 1, CSS.indexOf('}', auf));
}
const HELL = farbtokens(block(':root'));
const HELL_A_BLOCK = farbtokens(block(":root[data-farbe='a']"));
/** Heller Satz je Variante: B ist `:root`, A überschreibt genau vier Zeilen. */
const HELL_JE: Record<'A' | 'B', Map<string, string>> = { B: HELL, A: new Map([...HELL, ...HELL_A_BLOCK]) };
const hellA = (name: string) => {
  const wert = HELL_JE.A.get(name);
  if (!wert) throw new Error(`Token --${name} fehlt (A)`);
  return wert;
};
/** Namen der orangen Tokens eines Satzes, sortiert. */
const orange = (satz: Map<string, string>) => [...satz].filter(([, w]) => istOrange(w)).map(([n]) => n).sort();

describe('Grundfarben in globals.css', () => {
  it('die hellen Flächen der Bereichsprüfung gleichen globals.css', () => {
    expect(token('surface-muted')).toBe(SURFACE_MUTED);
    expect(token('surface-sunken')).toBe(SURFACE_SUNKEN);
    expect(token('foreground')).toBe(TINTE);
  });

  it.each([
    ['foreground', 'background'],
    ['foreground', 'surface-muted'],
    ['foreground', 'surface-sunken'],
    ['foreground-muted', 'background'],
    ['foreground-muted', 'surface-muted'],
    ['foreground-muted', 'surface-sunken'],
    ['foreground-subtle', 'background'],
    ['foreground-subtle', 'surface'],
    ['foreground-subtle', 'surface-muted'],
    ['foreground-subtle', 'surface-sunken'],
    ['accent', 'background'],
    ['accent', 'surface-muted'],
    ['accent', 'surface-sunken'],
    ['accent', 'accent-soft'],
    ['primary', 'surface'],
    ['primary', 'surface-muted'],
    ['primary', 'surface-sunken'],
    ['primary', 'primary-soft'],
    ['primary-foreground', 'primary'],
    ['primary-foreground', 'primary-hover'],
    ['success', 'success-soft'],
    ['success', 'background'],
    ['warning', 'warning-soft'],
    ['warning', 'background'],
    ['danger', 'danger-soft'],
    ['danger', 'background'],
    ['accent-foreground', 'accent'],
    ['foreground-inverse', 'surface-ink'],
  ])('%s auf %s ist lesbar (≥ 4,5:1)', (fg, bg) => {
    expect(contrastRatio(token(fg), token(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ['primary-foreground', 'primary'],
    ['primary-foreground', 'primary-hover'],
    ['primary', 'background'],
    ['primary', 'surface-muted'],
    ['primary', 'primary-soft'],
  ])('Variante A: %s auf %s ist lesbar (≥ 4,5:1)', (fg, bg) => {
    expect(contrastRatio(hellA(fg), hellA(bg))).toBeGreaterThanOrEqual(4.5);
  });

  it('Variante A: Orange als Text verfehlt auf --surface-sunken 4,5:1, deshalb steht es dort nie als Text (Dokument 06, 2.4)', () => {
    expect(contrastRatio(hellA('primary'), hellA('surface-sunken'))).toBeLessThan(4.5);
    /* Die „24“ (Logo unverändert) bleibt auf dem Fuß lesbar. */
    expect(contrastRatio(hellA('wortmarke-24'), hellA('surface-sunken'))).toBeGreaterThanOrEqual(4.5);
  });

  it('der Fokusring hebt sich von Weiß, Hintergrund und den getönten Flächen ab (≥ 3:1)', () => {
    for (const flaeche of ['surface', 'background', 'surface-muted', 'surface-sunken']) {
      expect(contrastRatio(token('ring'), token(flaeche)), flaeche).toBeGreaterThanOrEqual(3);
    }
  });

  it('Ränder von Feldern und Kontur-Knöpfen heben sich auf allen hellen Flächen ab (≥ 3:1, Befund behoben)', () => {
    for (const rand of ['input', 'border-strong']) {
      for (const flaeche of ['background', 'surface', 'surface-muted', 'surface-sunken']) {
        expect(contrastRatio(token(rand), token(flaeche)), `${rand} auf ${flaeche}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('die Grafikfarbe der Bereiche hebt sich von den hellen Flächen ab (≥ 3:1)', () => {
    for (const flaeche of ['background', 'surface-muted', 'surface-sunken']) {
      expect(contrastRatio(DEFAULT_AREA_THEME.accent, token(flaeche)), flaeche).toBeGreaterThanOrEqual(3);
    }
  });

  it('alle Farbtokens sind OKLCH-Tripel im sRGB-Farbraum, ohne Lila und Indigo (auch A-Block und --wortmarke-24)', () => {
    const tokens = [...CSS.matchAll(TRIPEL)];
    expect(tokens.length).toBeGreaterThan(25);
    expect(tokens.some(([, name]) => name === 'wortmarke-24')).toBe(true);
    expect(CSS).not.toMatch(/--[a-z-]+:\s*\d[\d.]*\s+[\d.]+%\s+[\d.]+%;/);
    for (const [, name, wert] of tokens) {
      expect(imSrgb(wert), name).toBe(true);
      expect(istLilaOderIndigo(wert), name).toBe(false);
    }
  });

  it('kein Farbwert in globals.css und tailwind-theme.css gleicht einem Tailwind-Standardton', async () => {
    const { default: palette } = (await import('tailwindcss/colors')) as unknown as { default: Record<string, unknown> };
    const VERALTET = new Set(['lightBlue', 'warmGray', 'trueGray', 'coolGray', 'blueGray']);
    const standard = new Set<string>();
    for (const name of Object.keys(palette)) {
      if (VERALTET.has(name)) continue;
      const toene = palette[name];
      if (toene && typeof toene === 'object') for (const hex of Object.values(toene as Record<string, string>)) standard.add(hex.toLowerCase());
    }
    expect(standard.size).toBeGreaterThan(200);
    const werte = [...CSS.matchAll(TRIPEL)].map(([, name, wert]) => [name, oklchZuHex(wert)] as const);
    for (const [name, hex] of werte) expect(standard.has(hex), `--${name} = ${hex}`).toBe(false);
    for (const quelle of [CSS, TAILWIND]) {
      for (const [hex] of quelle.matchAll(/#[0-9a-f]{6}\b/gi)) expect(standard.has(hex.toLowerCase()), hex).toBe(false);
    }
  });

  it('Variante B: Handlungsfarbe ist das Markenblau (A-074); Links und Auswahl tragen es in beiden Varianten als --accent', () => {
    expect(token('primary')).toBe(DEFAULT_AREA_THEME.strong);
    expect(oklchZuHex(token('primary'))).toBe('#123780');
    expect(token('primary-soft')).toBe(DEFAULT_AREA_THEME.soft);
    expect(token('primary-hover')).toBe(MARKEN_HOVER);
    expect(oklchZuHex(token('primary-hover'))).toBe('#092661');
    expect(token('ring')).toBe(MARKEN_RING);
    expect(oklchZuHex(token('ring'))).toBe('#3672e9');
    expect(farbton(token('primary-hover'))).toBe(MARKEN_FARBTON);
    expect(farbton(token('ring'))).toBe(MARKEN_FARBTON);
    expect(token('accent')).toBe(MARKENBLAU.strong);
    expect(token('accent-soft')).toBe(MARKENBLAU.soft);
    expect(hellA('accent')).toBe(MARKENBLAU.strong);
  });

  it('CSS und Konstanten der Farbvarianten sind gleich (HANDLUNGSFARBE, WORTMARKE_24)', () => {
    for (const variante of ['A', 'B'] as const) {
      const satz = HELL_JE[variante];
      expect(satz.get('primary'), variante).toBe(HANDLUNGSFARBE[variante].hell.primary);
      expect(satz.get('primary-hover'), variante).toBe(HANDLUNGSFARBE[variante].hell.hover);
      expect(satz.get('primary-soft'), variante).toBe(HANDLUNGSFARBE[variante].hell.soft);
      expect(satz.get('wortmarke-24'), variante).toBe(WORTMARKE_24[variante].hell);
    }
    expect(oklchZuHex(hellA('primary'))).toBe('#c04606');
    expect(oklchZuHex(hellA('primary-hover'))).toBe('#a33901');
    /* Der A-Block ändert genau drei Zeilen; die „24“ bleibt (Logo unverändert, A-092-08). */
    expect([...HELL_A_BLOCK.keys()].sort()).toEqual(['primary', 'primary-hover', 'primary-soft']);
    expect(WORTMARKE_24.A).toEqual(WORTMARKE_24.B);
    expect(['A', 'B']).toContain(FARBVARIANTE);
  });

  it('Orange nur, wo die Rolle es erlaubt: B nur die Status Warnung und Fehler; A zusätzlich die Handlung', () => {
    expect(orange(HELL)).toEqual(['danger', 'destructive', 'warning']);
    expect(orange(HELL_JE.A)).toEqual(['danger', 'destructive', 'primary', 'primary-hover', 'warning']);
    for (const name of ['accent', 'accent-soft', 'ring', 'info', 'info-soft', 'border', 'border-strong', 'input', 'primary-soft', 'wortmarke-24']) {
      expect(istOrange(hellA(name)), name).toBe(false);
    }
  });
});

describe('Helle Seite: Die dunkle Fläche steht nur an dunklen Bändern (A-078, Dokument 06)', () => {
  const quelle = (datei: string) => readFileSync(path.join(process.cwd(), datei), 'utf8');

  it.each([
    'src/components/layout/site-header.tsx',
    'src/components/layout/site-footer.tsx',
    'src/components/layout/mobile-action-bar.tsx',
    'src/components/layout/fehler-ansicht.tsx',
    'src/components/hub/intent-hub.tsx',
    'src/components/flow/flow-shell.tsx',
  ])('%s steht auf hellem Grund, nicht auf der dunklen Fläche', (datei) => {
    const literale = [...quelle(datei).matchAll(/(["'`])((?:(?!\1)[^\\\n])*)\1/g)].map((t) => t[2]);
    const klassen = literale.flatMap((l) => l.split(/\s+/));
    expect(klassen.length).toBeGreaterThan(20);
    expect(klassen.filter((k) => /^(?:[a-z-]+:)?(?:flaeche-dunkel|buehne(?:-licht)?)$/.test(k))).toEqual([]);
  });

  it('Kopfzeile, Seitenkopf, erster Bildschirm, Fuß und die Leisten am Telefon tragen helle Flächen', () => {
    expect(quelle('src/components/layout/site-header.tsx')).toContain('z-header border-b border-border bg-surface"');
    /* Fusionslauf F2: Die Suchzeile am Telefon und das Menü-Panel sind ebenfalls hell. */
    expect(quelle('src/components/layout/site-header.tsx')).toContain('data-nicht-drucken="" className="bg-surface md:hidden"');
    expect(quelle('src/components/layout/menue.tsx')).toContain("'fixed inset-y-0 right-0 z-drawer flex w-full flex-col bg-surface");
    /* Fusionslauf T2/T3 (A-092-27): Leistungs- und Arbeitskopf hell, ohne Rand (Dokument 09, Abschnitt 2.3). */
    expect(quelle('src/components/layout/page-header.tsx')).toContain('<header className="bg-surface">');
    expect(quelle('src/components/hub/intent-hub.tsx')).toContain('className="border-b border-border bg-surface"');
    expect(quelle('src/components/layout/site-footer.tsx')).toContain('<footer className="bg-surface-sunken pb-safe-nav">');
    expect(quelle('src/components/layout/mobile-action-bar.tsx')).toContain('border-t border-border bg-surface md:hidden');
    expect(quelle('src/components/flow/flow-shell.tsx')).toContain("'sm24-ablauf-leiste fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-surface p-4'");
  });

  it('der Seitenkopf ist hell; dunkel ist nur der Kopf der Themenwelt, wie der Hero der Startseite (Fusionsauftrag T2, A-092-27)', () => {
    const kopf = quelle('src/components/layout/page-header.tsx');
    expect(kopf.match(/\bflaeche-dunkel\b/g)).toHaveLength(1);
    expect(kopf.match(/\bbuehne(?:-licht)?\b/g)).toBeNull();
    const themenwelt = kopf.indexOf("if (art === 'themenwelt') {");
    const hell = kopf.indexOf('<header className="bg-surface">');
    const dunkel = kopf.indexOf('<header className="flaeche-dunkel relative isolate flex flex-col overflow-hidden">');
    expect(themenwelt).toBeGreaterThan(0);
    expect(dunkel).toBeGreaterThan(themenwelt);
    expect(hell).toBeGreaterThan(dunkel);
  });

  it('dunkel sind im Kopfbereich nur die Topbar und Spalte 1 des Menüs (Dokument 07, Abschnitte 1 und 3)', () => {
    const topbar = quelle('src/components/layout/topbar.tsx');
    expect(topbar).toContain('<div role="region" aria-label="Erreichbarkeit" data-nicht-drucken="" data-topbar="" className="flaeche-dunkel pt-safe">');
    expect(topbar.match(/\bflaeche-dunkel\b/g)).toHaveLength(1);
    const menue = quelle('src/components/layout/menue.tsx');
    expect(menue.match(/\bflaeche-dunkel\b/g)).toHaveLength(1);
    expect(menue).toContain('<ul aria-label="Bereiche" className="flaeche-dunkel w-[300px] shrink-0 overflow-y-auto overscroll-contain">');
    /* Schleier 70 % über der Seite, keine Fläche in Handlungsfarbe */
    expect(menue).toContain('bg-surface-ink/70');
    expect(menue).not.toMatch(/-primary\b/);
  });

  it('die „24“ der Wortmarke bleibt in Farbe und Größe wie heute (Logo unverändert, G9, A-092-08)', () => {
    expect(quelle('src/components/layout/site-header.tsx')).toMatch(/tracking-tight text-wortmarke-24 md:text-wortmarke">24</);
    /* Kopf: Grafikfarbe des Markenblaus (#2E62C9) wie bisher `text-area`; Fuß: Markenblau (#123780) wie bisher `text-primary` */
    expect(token('wortmarke-24')).toBe(DEFAULT_AREA_THEME.accent);
    expect(quelle('src/components/layout/site-footer.tsx')).toMatch(/text-wortmarke font-bold tracking-tight text-accent">24</);
    expect(token('accent')).toBe(MARKENBLAU.strong);
    /* --text-wortmarke gleicht dem früheren Wert von --text-title: Größe der Wortmarke unverändert */
    expect(token('text-wortmarke')).toBe('clamp(1.1875rem, 1.12rem + 0.3vw, 1.375rem)');
    expect(TAILWIND).toMatch(/--text-wortmarke:\s*var\(--text-wortmarke\);/);
    expect(TAILWIND).toMatch(/--color-wortmarke-24:\s*oklch\(var\(--wortmarke-24\)\);/);
    for (const variante of ['A', 'B'] as const) {
      expect(contrastRatio(HELL_JE[variante].get('wortmarke-24')!, token('foreground')), variante).toBeGreaterThanOrEqual(2.5);
      expect(contrastRatio(HELL_JE[variante].get('wortmarke-24')!, token('surface')), variante).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('die dunkle Fläche ist ein Baustein (vor den erzeugten Klassen, wie „components“ unter Tailwind 3), nur am Bildschirm', () => {
    const start = CSS.indexOf('    .flaeche-dunkel {');
    expect(start).toBeGreaterThan(0);
    const davor = CSS.slice(0, start);
    expect(davor.slice(davor.lastIndexOf('@layer'))).toMatch(/^@layer utilities \{ \/\* Bausteine \(unter Tailwind 3 die Ebene components\) \*\/\s+@media screen \{\s+$/);
    /* Klassen wie `bg-surface` an derselben Fläche gehen ihr weiter vor (A-182) */
    expect(CSS.indexOf('@tailwind utilities')).toBeGreaterThan(start);
    expect(quelle('src/components/layout/section.tsx')).toMatch(/tone === 'ink' && 'flaeche-dunkel'/);
    expect(quelle('src/components/ui/card.tsx')).toMatch(/ink: 'flaeche-dunkel border border-border'/);
    expect(CSS).not.toMatch(/\.buehne/);
  });

  it('globals.css enthält keinen Verlauf (Dokument 06, Abschnitt 14: strenger als die frühere Lichtregel)', () => {
    expect(CSS).not.toMatch(/linear-gradient|radial-gradient|conic-gradient/);
  });
});

describe('Dunkle Fläche (.flaeche-dunkel in globals.css, Dokument 06, 2.5)', () => {
  const dunkelB = farbtokens(block('.flaeche-dunkel'));
  const dunkelABlock = farbtokens(block(":root[data-farbe='a'] .flaeche-dunkel"));
  const bereich = farbtokens(block('.flaeche-dunkel,\n    .flaeche-dunkel[data-area],\n    .flaeche-dunkel [data-area]'));
  const SAETZE = { B: dunkelB, A: new Map([...dunkelB, ...dunkelABlock]) } as const;
  const wert = (satz: Map<string, string>, name: string) => {
    const w = satz.get(name) ?? bereich.get(name);
    if (!w) throw new Error(`Token --${name} der dunklen Fläche fehlt`);
    return w;
  };
  /** Flächen, auf denen Text und Bedienelemente stehen. */
  const FLAECHEN = ['background', 'surface', 'card', 'surface-muted'] as const;
  const VARIANTEN = ['A', 'B'] as const;

  it('belegt jedes farbtragende Token des hellen Satzes neu (nichts Helles scheint durch)', () => {
    expect(HELL.size).toBeGreaterThan(30);
    for (const name of HELL.keys()) expect(dunkelB.has(name), `--${name}`).toBe(true);
  });

  it('belegt auch die Bereichsfarben neu, für die Fläche selbst und jedes [data-area] darin', () => {
    for (const name of ['area', 'area-strong', 'area-soft', 'area-muted', 'area-foreground']) {
      expect(bereich.has(name), `--${name}`).toBe(true);
    }
    expect(CSS).toMatch(/\.flaeche-dunkel,\s*\.flaeche-dunkel\[data-area\],\s*\.flaeche-dunkel \[data-area\]\s*\{/);
    const vor = CSS.slice(0, CSS.indexOf('.flaeche-dunkel {'));
    expect(vor.slice(vor.lastIndexOf('@media')).startsWith('@media screen')).toBe(true);
  });

  it('der Grund ist die Tinte der Seite (--surface-ink), ohne Verlauf', () => {
    expect(wert(dunkelB, 'background')).toBe(HELL.get('surface-ink'));
    const [l, , h] = parseOklch(wert(dunkelB, 'background'));
    expect(l).toBeLessThanOrEqual(0.3);
    expect(h).toBeGreaterThanOrEqual(250);
    expect(h).toBeLessThanOrEqual(268);
  });

  it('CSS und Konstanten der Varianten sind auf Dunkel gleich; der A-Block ändert genau drei Zeilen', () => {
    for (const v of VARIANTEN) {
      expect(wert(SAETZE[v], 'primary'), v).toBe(HANDLUNGSFARBE[v].dunkel.primary);
      expect(wert(SAETZE[v], 'primary-hover'), v).toBe(HANDLUNGSFARBE[v].dunkel.hover);
      expect(wert(SAETZE[v], 'primary-soft'), v).toBe(HANDLUNGSFARBE[v].dunkel.soft);
      expect(wert(SAETZE[v], 'wortmarke-24'), v).toBe(WORTMARKE_24[v].dunkel);
    }
    expect([...dunkelABlock.keys()].sort()).toEqual(['primary', 'primary-hover', 'primary-soft']);
  });

  it.each(['foreground', 'foreground-muted', 'foreground-subtle', 'card-foreground', 'muted-foreground', 'accent'])(
    'Text %s ist auf Grund, Karte und gedeckter Fläche lesbar (≥ 4,5:1)',
    (fg) => {
      for (const flaeche of FLAECHEN) {
        expect(contrastRatio(wert(dunkelB, fg), wert(dunkelB, flaeche)), flaeche).toBeGreaterThanOrEqual(4.5);
      }
    },
  );

  it.each(['primary', 'primary-hover', 'area', 'area-strong', 'ring', 'wortmarke-24'])(
    'Aktion, Grafik und Fokus %s heben sich in beiden Varianten ab (≥ 3:1)',
    (fg) => {
      for (const v of VARIANTEN) {
        for (const flaeche of [...FLAECHEN, 'surface-sunken', 'area-soft', 'primary-soft']) {
          expect(contrastRatio(wert(SAETZE[v], fg), wert(SAETZE[v], flaeche)), `${v} ${flaeche}`).toBeGreaterThanOrEqual(3);
        }
      }
    },
  );

  it('Handlung, „24“ und Grafik in heller Stufe sind auch als Text lesbar (≥ 4,5:1), beide Varianten', () => {
    for (const v of VARIANTEN) {
      for (const flaeche of FLAECHEN) {
        for (const name of ['primary', 'wortmarke-24', 'area-strong']) {
          expect(contrastRatio(wert(SAETZE[v], name), wert(SAETZE[v], flaeche)), `${v} ${name} auf ${flaeche}`).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(contrastRatio(wert(SAETZE[v], 'primary'), wert(SAETZE[v], 'primary-soft')), v).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('Schrift auf hellen Schaltflächen ist lesbar (≥ 4,5:1), auch bei Hover; Hover ist sichtbar heller (beide Varianten)', () => {
    for (const v of VARIANTEN) {
      const s = SAETZE[v];
      expect(contrastRatio(wert(s, 'primary-foreground'), wert(s, 'primary')), v).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(wert(s, 'primary-foreground'), wert(s, 'primary-hover')), v).toBeGreaterThanOrEqual(4.5);
      /* Tokens tragen drei Nachkommastellen: auf drei Stellen gerundet vergleichen (Gleitkomma) */
      expect(Math.round((parseOklch(wert(s, 'primary-hover'))[0] - parseOklch(wert(s, 'primary'))[0]) * 1000) / 1000, v).toBeGreaterThanOrEqual(0.08);
      expect(imSrgb(wert(s, 'primary-hover')), v).toBe(true);
    }
    expect(contrastRatio(wert(dunkelB, 'area-foreground'), wert(dunkelB, 'area'))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(wert(dunkelB, 'accent-foreground'), wert(dunkelB, 'accent'))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(wert(dunkelB, 'destructive-foreground'), wert(dunkelB, 'destructive'))).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(wert(dunkelB, 'secondary-foreground'), wert(dunkelB, 'secondary'))).toBeGreaterThanOrEqual(4.5);
  });

  it('Ränder von Bedienelementen heben sich ab (≥ 3:1)', () => {
    for (const rand of ['border-strong', 'input']) {
      for (const flaeche of FLAECHEN) {
        expect(contrastRatio(wert(dunkelB, rand), wert(dunkelB, flaeche)), `${rand} auf ${flaeche}`).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it.each([
    ['success', 'success-soft'],
    ['warning', 'warning-soft'],
    ['danger', 'danger-soft'],
    ['accent', 'accent-soft'],
    ['info', 'info-soft'],
  ])('Statusfarbe %s ist auf der dunklen Fläche lesbar (≥ 4,5:1 auf %s und den Flächen)', (fg, soft) => {
    for (const flaeche of [soft, ...FLAECHEN]) {
      expect(contrastRatio(wert(dunkelB, fg), wert(dunkelB, flaeche)), flaeche).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('Marke, Auswahl, Fokus und Grafik sind ein ruhiges helles Blau: kein Orange, kein Neon, kein Lila', () => {
    for (const name of ['accent', 'area', 'area-strong', 'ring']) {
      const [, c, h] = parseOklch(wert(dunkelB, name));
      expect(h, name).toBeGreaterThanOrEqual(220);
      expect(h, name).toBeLessThanOrEqual(255);
      expect(c, name).toBeLessThanOrEqual(0.13);
      expect(istOrange(wert(dunkelB, name)), name).toBe(false);
      expect(istLilaOderIndigo(wert(dunkelB, name)), name).toBe(false);
    }
    /* Orange auf Dunkel nur als Handlung in Variante A, sonst nur die Status */
    expect(orange(dunkelB)).toEqual(['danger', 'destructive', 'warning']);
    expect(orange(SAETZE.A)).toEqual(['danger', 'destructive', 'primary', 'primary-hover', 'warning']);
  });

  it('die Plakette für Herstellerlogos bleibt auf der dunklen Fläche hell und hebt sich vom Grund ab', () => {
    expect(HELL.get('plakette')).toBe(WEISS);
    expect(wert(dunkelB, 'plakette')).toBe(WEISS);
    expect(contrastRatio(TINTE, wert(dunkelB, 'plakette'))).toBeGreaterThanOrEqual(4.5);
    for (const flaeche of FLAECHEN) {
      expect(contrastRatio(wert(dunkelB, 'plakette'), wert(dunkelB, flaeche)), flaeche).toBeGreaterThanOrEqual(3);
    }
  });
});
