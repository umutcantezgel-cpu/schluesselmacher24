import { describe, expect, it } from 'vitest';

import { bestellBereich } from './kasse';

describe('bestellBereich: Bereich einer Bestellung im Admin', () => {
  it('führt reine Shop-Artikel unter Tür- und Schließtechnik, nicht unter Schlüssel nach Code', () => {
    expect(bestellBereich([{ kind: 'standard' }])).toBe('tuer-und-schliesstechnik');
    expect(bestellBereich([{ kind: 'standard' }, { kind: 'standard' }])).toBe('tuer-und-schliesstechnik');
  });

  it('führt Codeschlüssel unter Schlüssel nach Code, auch gemischt mit Shop-Artikeln', () => {
    expect(bestellBereich([{ kind: 'code-schluessel' }])).toBe('schluessel-nach-code');
    expect(bestellBereich([{ kind: 'standard' }, { kind: 'code-schluessel' }])).toBe('schluessel-nach-code');
  });

  it('führt jede Bestellung mit Zylindern unter Gleichschließende Zylinder', () => {
    for (const kind of ['zylinder-schliessung', 'bks-pz88', 'abus-magtec'] as const) {
      expect(bestellBereich([{ kind }])).toBe('gleichschliessende-zylinder');
      expect(bestellBereich([{ kind: 'code-schluessel' }, { kind }, { kind: 'standard' }])).toBe('gleichschliessende-zylinder');
    }
  });
});
