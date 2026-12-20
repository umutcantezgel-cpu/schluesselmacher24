import { describe, expect, it } from 'vitest';

import { SCHLOSS_AUF, WAND_FIGUREN, WAND_ROLLEN } from './figuren-daten';
import { ABSTAND_FREI, entpacken, freieStelle, ueberlappt, waehleFigur, WAND_RAND, zellgroesse, zielAnzahl } from './figuren';

/** Fester Zufall für wiederholbare Würfe. */
function folge(...werte: number[]) {
  let i = 0;
  return () => werte[i++ % werte.length] ?? 0;
}

describe('Pixel-Hintergrund: Figurendaten (A-189)', () => {
  it('jede Figur entpackt genau Breite mal Höhe Zellen mit gültigen Rollen', () => {
    for (const [name, f] of Object.entries(WAND_FIGUREN)) {
      const werte = entpacken(f);
      expect(werte.length, name).toBe(f.b * f.h);
      expect([...werte].every((v) => v >= -1 && v < WAND_ROLLEN.length), name).toBe(true);
      expect([...werte].some((v) => v >= 0), name).toBe(true);
    }
  });

  it('Rollen sind die der Pixelfiguren (Tokens --px-* in pixel.css)', () => {
    expect(WAND_ROLLEN).toEqual(['kontur', 'glanz', 'hell', 'mittel', 'dunkel', 'messing-hell', 'messing', 'messing-dunkel', 'signal-hell', 'signal']);
  });

  it('keine Uhr (R9) und vier gleich große Schlossphasen', () => {
    expect(Object.keys(WAND_FIGUREN).some((n) => n.includes('uhr'))).toBe(false);
    const phasen = SCHLOSS_AUF.map((n) => WAND_FIGUREN[n]);
    expect(phasen.every((p) => p && p.b === phasen[0]?.b && p.h === phasen[0]?.h)).toBe(true);
  });
});

describe('Pixel-Hintergrund: Zellgröße', () => {
  it('Dinge um 96 px, Karten um 210 px, immer ganzzahlig', () => {
    expect(zellgroesse({ b: 44, h: 43, gruppe: 'ding' }, 600)).toBe(2);
    expect(zellgroesse({ b: 24, h: 12, gruppe: 'ding' }, 600)).toBe(4);
    expect(zellgroesse({ b: 42, h: 58, gruppe: 'karte' }, 600)).toBe(4);
    expect(zellgroesse({ b: 74, h: 106, gruppe: 'karte' }, 600)).toBe(2);
  });

  it('hintere Figuren eine Stufe kleiner, nie unter 2 px', () => {
    expect(zellgroesse({ b: 24, h: 12, gruppe: 'ding' }, 600, 0.35)).toBe(3);
    expect(zellgroesse({ b: 44, h: 43, gruppe: 'ding' }, 600, 0.35)).toBe(2);
  });

  it('passt die Figur nicht in die Wand, bleibt sie weg', () => {
    expect(zellgroesse({ b: 24, h: 12, gruppe: 'ding' }, 112)).toBe(4);
    expect(zellgroesse({ b: 34, h: 53, gruppe: 'ding' }, 112)).toBeNull();
    expect(zellgroesse({ b: 34, h: 53, gruppe: 'ding' }, 128)).toBe(2);
  });
});

describe('Pixel-Hintergrund: freie Stellen', () => {
  it('Kästen mit Abstand berühren sich', () => {
    expect(ueberlappt({ x: 0, y: 0, b: 10, h: 10 }, { x: 20, y: 0, b: 10, h: 10 })).toBe(false);
    expect(ueberlappt({ x: 0, y: 0, b: 10, h: 10 }, { x: 20, y: 0, b: 10, h: 10 }, 12)).toBe(true);
  });

  it('meidet freizuhaltende Bereiche mit Abstand', () => {
    const frei = [{ x: 0, y: 0, b: 600, h: 400 }];
    for (let k = 0; k < 50; k++) {
      const stelle = freieStelle({ breite: 1200, hoehe: 400, b: 96, h: 96, frei, belegt: [], randNeigung: 0.55 });
      expect(stelle).not.toBeNull();
      expect(stelle!.x).toBeGreaterThanOrEqual(600 + ABSTAND_FREI);
      expect(stelle!.x + stelle!.b).toBeLessThanOrEqual(1200 - WAND_RAND);
    }
  });

  it('ohne Platz kein Treffer', () => {
    expect(freieStelle({ breite: 300, hoehe: 200, b: 96, h: 96, frei: [{ x: 0, y: 0, b: 300, h: 200 }], belegt: [], randNeigung: 0 })).toBeNull();
    expect(freieStelle({ breite: 80, hoehe: 200, b: 96, h: 96, frei: [], belegt: [], randNeigung: 0 })).toBeNull();
  });

  it('mit größerem Rand bleibt der Weg für Parallaxe frei', () => {
    for (let k = 0; k < 50; k++) {
      const stelle = freieStelle({ breite: 600, hoehe: 400, b: 96, h: 96, frei: [], belegt: [], randNeigung: 1, rand: 38 });
      expect(stelle!.x).toBeGreaterThanOrEqual(38);
      expect(stelle!.x + stelle!.b).toBeLessThanOrEqual(600 - 38);
    }
  });

  it('im Regal stehen Figuren unten auf der Kante', () => {
    const stelle = freieStelle({ breite: 800, hoehe: 112, b: 88, h: 48, frei: [], belegt: [], randNeigung: 0, regal: true, zufall: folge(0.5) });
    expect(stelle).toEqual({ x: WAND_RAND + Math.round(0.5 * (800 - 88 - 2 * WAND_RAND)), y: 112 - 48, b: 88, h: 48 });
  });
});

describe('Pixel-Hintergrund: Auswahl und Anzahl', () => {
  it('nimmt zuerst Figuren, die noch nicht stehen', () => {
    const vorrat = [
      { name: 'a', gewicht: 1 },
      { name: 'b', gewicht: 1 },
    ];
    expect(waehleFigur(vorrat, new Set(['a']), folge(0.1))).toBe('b');
    expect(waehleFigur(vorrat, new Set(['a', 'b']), folge(0.9))).toBe('b');
    expect(waehleFigur([], new Set())).toBeNull();
  });

  it('Kopf nach Fläche, Fries nach Breite, mit Grenzen', () => {
    expect(zielAnzahl('kopf', 1440, 330)).toBe(3);
    expect(zielAnzahl('kopf', 400, 200)).toBe(2);
    expect(zielAnzahl('fries', 358, 112)).toBe(2);
    expect(zielAnzahl('fries', 1280, 128)).toBe(6);
    expect(zielAnzahl('fries', 4000, 128)).toBe(7);
  });
});
