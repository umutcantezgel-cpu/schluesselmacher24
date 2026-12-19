import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import * as figuren from './figuren';
import type { PixelFigur } from './figuren';

/*
 * Pixelfiguren (A-187): erzeugt aus den Vorlagen in _werkstatt/ausbau/bilder/pixel. Jede Ebene trägt eine Rolle mit
 * Token in pixel.css, jeder Pfad bleibt in seinem Raster, und das Schloss hat vier gleich große Phasen.
 */

const css = readFileSync(join(__dirname, '..', '..', 'app', '(site)', 'pixel.css'), 'utf8');

function alleFiguren(): Array<[string, PixelFigur]> {
  const liste: Array<[string, PixelFigur]> = [];
  for (const [name, wert] of Object.entries(figuren)) {
    if (Array.isArray(wert)) wert.forEach((f, i) => liste.push([`${name}[${i}]`, f as PixelFigur]));
    else if (wert && typeof wert === 'object' && 'ebenen' in wert) liste.push([name, wert as PixelFigur]);
    else if (wert && typeof wert === 'object') {
      for (const [teil, f] of Object.entries(wert)) if (f && typeof f === 'object' && 'ebenen' in f) liste.push([`${name}.${teil}`, f as PixelFigur]);
    }
  }
  return liste;
}

/** Läuft einen Pfad aus M, h, v und z ab und liefert die äußersten Punkte. */
function grenzen(d: string) {
  let x = 0;
  let y = 0;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [, befehl, zahlen] of d.matchAll(/([MhvzZ])\s*([-\d.\s]*)/g)) {
    const werte = zahlen.trim() ? zahlen.trim().split(/\s+/).map(Number) : [];
    if (befehl === 'M') [x, y] = werte;
    if (befehl === 'h') x += werte[0];
    if (befehl === 'v') y += werte[0];
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  return { minX, minY, maxX, maxY };
}

describe('Pixelfiguren', () => {
  const liste = alleFiguren();

  it('alle Figuren sind da', () => {
    expect(liste.length).toBe(6 + 8 + 4 + 2); // sechs Einzelfiguren, acht Funken, vier Schlossphasen, Brett und Schlüssel
  });

  it('jede Rolle hat ein Token und eine Klasse in pixel.css', () => {
    const rollen = new Set(liste.flatMap(([, f]) => f.ebenen.map(([rolle]) => rolle)));
    for (const rolle of rollen) {
      expect(css, rolle).toContain(`--px-${rolle}:`);
      expect(css, rolle).toContain(`.px-${rolle} { fill: oklch(var(--px-${rolle})); }`);
    }
  });

  it('Pfade bestehen nur aus Rechtecken im Raster und bleiben in der Figur', () => {
    for (const [name, f] of liste) {
      for (const [, d] of f.ebenen) {
        expect(d, name).toMatch(/^[Mhvz\d\s-]+$/);
        const g = grenzen(d);
        expect(g.minX, name).toBeGreaterThanOrEqual(0);
        expect(g.minY, name).toBeGreaterThanOrEqual(0);
        expect(g.maxX, name).toBeLessThanOrEqual(f.b);
        expect(g.maxY, name).toBeLessThanOrEqual(f.h);
      }
    }
  });

  it('das Schloss hat vier gleich große Phasen, das Brett fünf Haken', () => {
    expect(figuren.SCHLOSS_PHASEN).toHaveLength(4);
    const { b, h } = figuren.SCHLOSS_PHASEN[0];
    for (const phase of figuren.SCHLOSS_PHASEN) expect([phase.b, phase.h]).toEqual([b, h]);
    expect(figuren.BRETT.platz).toHaveLength(5);
    for (const platz of figuren.BRETT.platz) {
      expect(platz.x + figuren.BRETT.schluessel.b).toBeLessThanOrEqual(figuren.BRETT.leer.b);
      expect(platz.y + figuren.BRETT.schluessel.h).toBeLessThanOrEqual(figuren.BRETT.leer.h);
    }
    expect(figuren.FUNKEN).toHaveLength(8);
  });

  it('Bewegung nur bei data-bewegung „an“, nur transform und opacity', () => {
    const animiert = [...css.matchAll(/^\s*(.+)\{\s*\n\s*(?:[\w-]+:[^;]+;\s*\n\s*)*animation:/gm)].map((m) => m[1]);
    expect(animiert.length).toBeGreaterThan(0);
    for (const auswahl of animiert) expect(auswahl).toContain(":where(:root[data-bewegung='an'])");
    for (const [, inhalt] of css.matchAll(/@keyframes [\w-]+ \{([\s\S]*?)\n {2}\}/g)) {
      const eigenschaften = [...inhalt.matchAll(/([\w-]+):/g)].map((m) => m[1]);
      for (const e of eigenschaften) expect(['transform', 'opacity']).toContain(e);
    }
  });
});
