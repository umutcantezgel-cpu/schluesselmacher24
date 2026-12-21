import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Abgleich von Bewegungsregister und Code (A-194 Ü2). Das Register steht in K-007 von `_werkstatt/ausbau/KERN.md`
 * und sagt: „Jede Animation trägt `data-motion="B-xx"`“ und „Bewegung ohne Eintrag wird entfernt“. Dieser Test macht
 * beides prüfbar: Jede Kennung im Code steht im Register, und jede Zeile des Registers hat eine Fundstelle im Code.
 */
const WURZEL = process.cwd();
const KERN = readFileSync(path.join(WURZEL, '_werkstatt/ausbau/KERN.md'), 'utf8');

/** Kennungen aus der Tabelle in K-007, in der Reihenfolge des Registers. */
function registerKennungen(kern: string): string[] {
  const anfang = kern.indexOf('## K-007');
  const ende = kern.indexOf('## K-008');
  if (anfang < 0 || ende < anfang) return [];
  return [...kern.slice(anfang, ende).matchAll(/^\| (B-\d{2}a?) \|/gm)].map((treffer) => treffer[1]);
}

/**
 * Alle `B-xx` im Text, dazu jeder feste Wert von `data-motion` und von `kennung` an `InView`, auch wenn er nicht wie
 * B-xx aussieht. `kennung` an anderen Bausteinen meint etwas anderes (etwa Sprungziele) und zählt nicht.
 */
function kennungenImQuelltext(text: string): string[] {
  const muster = [...text.matchAll(/\bB-\d{2}a?\b/g)].map((treffer) => treffer[0]);
  const wert = (treffer: RegExpMatchArray) => treffer[1] ?? treffer[2];
  const attribute = [...text.matchAll(/\bdata-motion=(?:"([^"]+)"|\{\s*'([^']+)'\s*\})/g)].map(wert);
  const inView = [...text.matchAll(/<InView\b[^>]*?\bkennung=(?:"([^"]+)"|\{\s*'([^']+)'\s*\})/g)].map(wert);
  return [...muster, ...attribute, ...inView];
}

function quelldateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true, recursive: true })
    .filter((eintrag) => eintrag.isFile() && /\.(tsx?|css)$/.test(eintrag.name) && !/\.test\.tsx?$/.test(eintrag.name))
    .map((eintrag) => path.join(eintrag.parentPath, eintrag.name));
}

const REGISTER = registerKennungen(KERN);
const FUNDSTELLEN = new Map<string, string[]>();
for (const datei of quelldateien(path.join(WURZEL, 'src'))) {
  for (const kennung of kennungenImQuelltext(readFileSync(datei, 'utf8'))) {
    FUNDSTELLEN.set(kennung, [...(FUNDSTELLEN.get(kennung) ?? []), path.relative(WURZEL, datei)]);
  }
}

describe('Bewegungsregister K-007', () => {
  it('liest die Tabelle des Registers', () => {
    expect(REGISTER.length).toBeGreaterThanOrEqual(42);
    expect(REGISTER[0]).toBe('B-01');
  });

  it('führt jede Kennung genau einmal und lückenlos', () => {
    expect(new Set(REGISTER).size).toBe(REGISTER.length);
    const nummern = REGISTER.filter((kennung) => !kennung.endsWith('a')).map((kennung) => Number(kennung.slice(2)));
    expect(nummern).toEqual(nummern.map((_, index) => index + 1));
    for (const unter of REGISTER.filter((kennung) => kennung.endsWith('a'))) {
      expect(REGISTER.indexOf(unter), unter).toBe(REGISTER.indexOf(unter.slice(0, -1)) + 1);
    }
  });

  it('kennt jede Kennung, die im Code steht', () => {
    const unbekannt = [...FUNDSTELLEN.entries()]
      .filter(([kennung]) => !REGISTER.includes(kennung))
      .map(([kennung, dateien]) => `${kennung} in ${[...new Set(dateien)].join(', ')}`);
    expect(unbekannt).toEqual([]);
  });

  it('hat für jede Zeile eine Fundstelle im Code', () => {
    expect(REGISTER.filter((kennung) => !FUNDSTELLEN.has(kennung))).toEqual([]);
  });

  it('erkennt Kennungen in Attributen, Konstanten und Kommentaren', () => {
    expect(
      kennungenImQuelltext(
        `<g data-motion="B-27" /> <InView as="div" kennung={'X-1'}> const K = 'B-37'; // B-11a DB-123 <Liste kennung="agb" />`,
      ),
    ).toEqual(['B-27', 'B-37', 'B-11a', 'B-27', 'X-1']);
  });
});
