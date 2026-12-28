import { describe, expect, it } from 'vitest';

import { GRENZE, luftzug, pendle, stoss, type Pendel } from './pendel';

/** Rechnet bis zur Ruhe, höchstens `sekunden`; meldet Dauer und größten Ausschlag. */
function schwinge(p: Pendel, sekunden = 10) {
  const dt = 1 / 60;
  let weitester = Math.abs(p.winkel);
  for (let t = 0; t < sekunden; t += dt) {
    if (!pendle(p, dt)) return { dauer: t, weitester };
    weitester = Math.max(weitester, Math.abs(p.winkel));
  }
  return { dauer: Infinity, weitester };
}

describe('Pendel am Schlüsselbrett (B-48)', () => {
  it('kommt nach dem Anfangsausschlag in wenigen Sekunden genau in der Mitte zur Ruhe', () => {
    const p: Pendel = { winkel: 9, tempo: 0 };
    expect(schwinge(p).dauer).toBeLessThan(7);
    expect(p).toEqual({ winkel: 0, tempo: 0 });
  });

  it('schwingt auch nach einem heftigen Stoß nie weiter als die Grenze', () => {
    const p: Pendel = { winkel: 0, tempo: 0 };
    for (let i = 0; i < 5; i++) stoss(p, -40);
    expect(schwinge(p).weitester).toBeLessThanOrEqual(GRENZE);
  });

  it('weicht in die Richtung des Zeigers aus: Unten geht das Ding mit, der Winkel wird bei Bewegung nach rechts negativ', () => {
    const p: Pendel = { winkel: 0, tempo: 0 };
    stoss(p, 1);
    pendle(p, 0.016);
    expect(p.winkel).toBeLessThan(0);
  });

  it('der Luftzug der Türen beginnt in der Ruhe und schiebt spiegelbildlich nach außen, ohne anzustoßen', () => {
    const ausschlag = (lage: number, gerade: boolean) => {
      const p: Pendel = { winkel: 0, tempo: 0 };
      luftzug(p, lage, gerade);
      pendle(p, 1 / 60);
      const richtung = Math.sign(p.winkel);
      return { richtung, erster: Math.abs(p.winkel), ...schwinge(p) };
    };
    const [links, mitte, rechts] = [ausschlag(-0.7, true), ausschlag(0, false), ausschlag(0.7, true)];
    expect([links.richtung, rechts.richtung]).toEqual([1, -1]);
    for (const a of [links, mitte, rechts]) {
      expect(a.erster).toBeLessThan(1);
      expect(a.weitester).toBeGreaterThan(0.8);
      expect(a.weitester).toBeLessThan(6);
      expect(a.dauer).toBeLessThan(6);
    }
  });
});
