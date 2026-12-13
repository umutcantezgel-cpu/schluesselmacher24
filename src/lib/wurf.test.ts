import { describe, expect, it } from 'vitest';

import { imRahmen, ruht, schritt, WURF, wurfTempo, type Koerper, type Rahmen } from './wurf';

const RAHMEN: Rahmen = { links: 8, oben: 80, rechts: 400, unten: 700 };

/** Fliegt den Körper mit 60 Bildern je Sekunde, bis er ruht (höchstens zehn Sekunden). */
function fliegen(start: Koerper): { k: Koerper; bilder: number; aufpralle: number } {
  let k = start;
  let aufpralle = 0;
  for (let bild = 1; bild <= 600; bild++) {
    const ergebnis = schritt(k, 1 / 60, RAHMEN);
    k = ergebnis.k;
    if (ergebnis.aufprall) aufpralle++;
    if (ruht(k, RAHMEN)) return { k, bilder: bild, aufpralle };
  }
  return { k, bilder: 600, aufpralle };
}

describe('Wurfphysik des WhatsApp-Knopfs (A-166)', () => {
  it('fällt, prallt ab und kommt am Boden zur Ruhe', () => {
    const { k, bilder, aufpralle } = fliegen({ x: 200, y: 200, vx: 1500, vy: -900 });
    expect(bilder).toBeLessThan(600);
    expect(aufpralle).toBeGreaterThan(0);
    expect(k.y).toBe(RAHMEN.unten);
    expect(k.x).toBeGreaterThanOrEqual(RAHMEN.links);
    expect(k.x).toBeLessThanOrEqual(RAHMEN.rechts);
  });

  it('bleibt bei jedem Schritt im Rahmen, auch bei Höchstgeschwindigkeit und langer Bildpause', () => {
    let k: Koerper = { x: 300, y: 300, vx: WURF.hoechst, vy: -WURF.hoechst };
    for (let i = 0; i < 200; i++) {
      k = schritt(k, i % 10 === 0 ? 0.5 : 1 / 60, RAHMEN).k;
      expect(k.x).toBeGreaterThanOrEqual(RAHMEN.links);
      expect(k.x).toBeLessThanOrEqual(RAHMEN.rechts);
      expect(k.y).toBeGreaterThanOrEqual(RAHMEN.oben);
      expect(k.y).toBeLessThanOrEqual(RAHMEN.unten);
    }
  });

  it('meldet den stärksten Aufprall mit Wand und ignoriert ungültige Zeitschritte', () => {
    const { aufprall } = schritt({ x: 399, y: 300, vx: 2000, vy: 0 }, 1 / 60, RAHMEN);
    expect(aufprall?.wand).toBe('rechts');
    expect(aufprall!.tempo).toBeGreaterThan(1000);
    expect(schritt({ x: 1, y: 2, vx: 3, vy: 4 }, Number.NaN, RAHMEN)).toEqual({ k: { x: 1, y: 2, vx: 3, vy: 4 }, aufprall: null });
    expect(schritt({ x: 1, y: 2, vx: 3, vy: 4 }, 0, RAHMEN).aufprall).toBeNull();
  });

  it('misst das Wurftempo nur aus den letzten 100 ms und begrenzt es', () => {
    expect(wurfTempo([])).toEqual({ vx: 0, vy: 0 });
    expect(wurfTempo([{ x: 0, y: 0, t: 0 }])).toEqual({ vx: 0, vy: 0 });
    const v = wurfTempo([
      { x: 0, y: 0, t: 0 },
      { x: 100, y: 0, t: 200 },
      { x: 150, y: 50, t: 250 },
    ]);
    expect(v.vx).toBeCloseTo(1000);
    expect(v.vy).toBeCloseTo(1000);
    const schnell = wurfTempo([
      { x: 0, y: 0, t: 0 },
      { x: 1000, y: 0, t: 10 },
    ]);
    expect(Math.hypot(schnell.vx, schnell.vy)).toBeCloseTo(WURF.hoechst);
  });

  it('hält eine Lage im Rahmen, auch wenn der Rahmen schmaler als der Knopf ist', () => {
    expect(imRahmen(-50, 900, RAHMEN)).toEqual({ x: 8, y: 700 });
    expect(imRahmen(200, 300, RAHMEN)).toEqual({ x: 200, y: 300 });
    expect(imRahmen(50, 50, { links: 8, oben: 80, rechts: 4, unten: 60 })).toEqual({ x: 8, y: 80 });
  });
});
