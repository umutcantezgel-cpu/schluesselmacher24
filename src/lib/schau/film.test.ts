import { describe, expect, it } from 'vitest';

import { alsNaechstes, naechstes } from './film';

/** Reihenfolge, in der ein Film mit fester Hand lädt. */
function ladefolge(anzahl: number, hand: number): number[] {
  const da = new Set<number>();
  const folge: number[] = [];
  for (let i = alsNaechstes(anzahl, hand, (k) => da.has(k)); i >= 0; i = alsNaechstes(anzahl, hand, (k) => da.has(k))) {
    da.add(i);
    folge.push(i);
  }
  return folge;
}

describe('Film an der Hand (B-65)', () => {
  it('lädt jedes Bild genau einmal, zuerst die Stelle der Hand', () => {
    const folge = ladefolge(48, 20);
    expect(folge[0]).toBe(20);
    expect([...folge].sort((a, b) => a - b)).toEqual(Array.from({ length: 48 }, (_, i) => i));
  });

  it('spannt sich früh über den ganzen Film: Anfang und Ende sind unter den ersten acht Bildern', () => {
    const anfang = ladefolge(48, 0).slice(0, 8);
    expect(anfang).toContain(0);
    expect(anfang).toContain(47);
    expect(anfang).toContain(16);
    expect(anfang).toContain(32);
  });

  it('zeigt das nächstgelegene Bild, solange das richtige fehlt', () => {
    const da = new Set([0, 16, 47]);
    expect(naechstes(48, 20, (i) => da.has(i))).toBe(16);
    expect(naechstes(48, 40, (i) => da.has(i))).toBe(47);
    expect(naechstes(48, 16, (i) => da.has(i))).toBe(16);
    expect(naechstes(48, 5, () => false)).toBe(-1);
  });
});
