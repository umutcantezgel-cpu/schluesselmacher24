import { describe, expect, it } from 'vitest';

import { STIFTZUHALTUNG_HINWEISE } from './stiftzuhaltung-hinweise';

describe('STIFTZUHALTUNG_HINWEISE', () => {
  it('deckt die Bauteile des Profilzylinders ab', () => {
    const titel = STIFTZUHALTUNG_HINWEISE.map((p) => p.titel);
    for (const bauteil of ['Gehäuse', 'Kern', 'Kernstift', 'Gehäusestift', 'Feder', 'Trennlinie', 'Schlüsselkanal']) {
      expect(titel).toContain(bauteil);
    }
  });

  it('hat eindeutige Kennungen und Lagen im Rahmen', () => {
    const ids = STIFTZUHALTUNG_HINWEISE.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of STIFTZUHALTUNG_HINWEISE) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x).toBeLessThanOrEqual(100);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y).toBeLessThanOrEqual(100);
    }
  });

  it('nennt keine Zahlen, Maße oder Preise', () => {
    for (const p of STIFTZUHALTUNG_HINWEISE) {
      expect(`${p.titel} ${p.text}`).not.toMatch(/\d/);
    }
  });
});
