import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/* ==========================================================================
   `space-y-*` und `divide-*` behalten unter Tailwind 4 die Wirkung von Tailwind 3 (A-182):
   Abstand und Linie oben an jedem sichtbaren Kind nach dem ersten. globals.css stellt das je
   Wert her; ein neuer Wert im Quelltext ohne Regel fiele auf die Fassung von Tailwind 4 zurück.
   ========================================================================== */

const WURZEL = path.resolve(__dirname, '../../..');
const CSS = readFileSync(path.join(WURZEL, 'src/app/(site)/globals.css'), 'utf8');

function quelltext(ordner: string): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const voll = path.join(ordner, name);
    if (statSync(voll).isDirectory()) return quelltext(voll);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [voll] : [];
  });
}

const KLASSEN = new Set(
  quelltext(path.join(WURZEL, 'src')).flatMap((datei) =>
    [...readFileSync(datei, 'utf8').matchAll(/(?<=^|[\s"'`])((?:[a-z]+:)*(?:space-y-[0-9.]+|divide-(?:x|y|border-strong)))\b/gm)].map(
      (m) => m[1],
    ),
  ),
);

/** Selektor der Tailwind-3-Regel einer Klasse, wie er in globals.css steht. */
const selektor = (klasse: string) => `.${klasse.replace(/[.:]/g, (z) => `\\${z}`)} > :not([hidden]) ~ :not([hidden])`;

describe('space-y und divide wie unter Tailwind 3 (A-182)', () => {
  it('findet die Klassen im Quelltext', () => {
    expect(KLASSEN.has('space-y-4')).toBe(true);
    expect(KLASSEN.has('divide-y')).toBe(true);
  });

  it.each([...KLASSEN].sort())('%s hat ihre Regel mit Abstand oder Linie oben', (klasse) => {
    const start = CSS.indexOf(`${selektor(klasse)} {`);
    expect(start).toBeGreaterThan(-1);
    const regel = CSS.slice(start, CSS.indexOf('}', start));
    expect(regel).toMatch(klasse.startsWith('divide-x') ? /border-left-width: 1px;/ : /(margin-top|border-top-width|border-color):/);
  });

  it('die Regeln stehen nach den erzeugten Klassen und heben die Fassung von Tailwind 4 auf', () => {
    const erzeugt = CSS.indexOf('@tailwind utilities');
    expect(CSS.indexOf(":where([class*='space-y-'] > *)")).toBeGreaterThan(erzeugt);
    expect(CSS.indexOf(selektor('space-y-4'))).toBeGreaterThan(erzeugt);
    expect(CSS).not.toMatch(/@apply[^;]*\bspace-y-/);
  });
});
