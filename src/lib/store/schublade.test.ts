import { describe, expect, it } from 'vitest';

import { neuePositionen } from './schublade';

/*
 * Neu hinzugefügte Positionen (A-110, Plan E1-08): nur was die Schublade noch nicht kennt, trägt „Neu“.
 */
describe('neuePositionen', () => {
  it('liefert nichts, wenn alle Positionen schon bekannt sind', () => {
    expect(neuePositionen(new Set(['a', 'b']), [{ uid: 'a' }, { uid: 'b' }])).toEqual([]);
  });

  it('liefert genau die Kennungen, die neu dazugekommen sind, in ihrer Reihenfolge', () => {
    expect(neuePositionen(new Set(['a']), [{ uid: 'a' }, { uid: 'c' }, { uid: 'd' }])).toEqual(['c', 'd']);
  });

  it('meldet bei leerem Stand alle Positionen als neu', () => {
    expect(neuePositionen(new Set(), [{ uid: 'x' }])).toEqual(['x']);
  });

  it('meldet entfernte Positionen nicht als neu', () => {
    expect(neuePositionen(new Set(['a', 'b']), [{ uid: 'a' }])).toEqual([]);
  });
});
