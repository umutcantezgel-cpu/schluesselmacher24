import { describe, expect, it } from 'vitest';

import { GRENZE, pendle, stoss, type Pendel } from './pendel';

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
});
