import { describe, expect, it } from 'vitest';

import { bestellBereich, istMassbestellung, istSonderanfertigung, massePruefungVon } from './kasse';

describe('istMassbestellung: Bitte, die Maße noch einmal zu prüfen (REQ-34)', () => {
  it('gilt für Zylinder nach Maß, nicht für Codeschlüssel und nicht für Artikel nach Größe', () => {
    for (const kind of ['zylinder-schliessung', 'bks-pz88', 'abus-magtec'] as const) {
      expect(istMassbestellung({ kind })).toBe(true);
      expect(istSonderanfertigung({ kind })).toBe(true);
    }
    expect(istMassbestellung({ kind: 'code-schluessel' })).toBe(false);
    expect(istSonderanfertigung({ kind: 'code-schluessel' })).toBe(true);
    expect(istMassbestellung({ kind: 'standard' })).toBe(false);
    expect(istSonderanfertigung({ kind: 'standard' })).toBe(false);
  });
});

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

describe('massePruefungVon: gespeicherte Antwort zur Prüfung der Maße (REQ-34)', () => {
  it('liest nur die zwei bekannten Antworten', () => {
    expect(massePruefungVon({ massePruefung: { entscheidung: 'sofort', am: '2026-12-21T10:00:00.000Z' } })).toBe('sofort');
    expect(massePruefungVon({ massePruefung: { entscheidung: 'abwarten' } })).toBe('abwarten');
    for (const massePruefung of [undefined, null, 'sofort', {}, { entscheidung: 'morgen' }]) expect(massePruefungVon({ massePruefung })).toBeUndefined();
    expect(massePruefungVon({})).toBeUndefined();
  });
});
