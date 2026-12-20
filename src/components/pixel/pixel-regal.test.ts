import { describe, expect, it } from 'vitest';

import { regalErlaubt } from './pixel-regal';

describe('Werkstattregal im Fuß (A-189, DESIGN.md Pixel-Hintergrund)', () => {
  it('steht auf Start-, Leistungs- und Übersichtsseiten', () => {
    for (const pfad of ['/', '/informationsportal', '/autoschluessel/vw', '/shop', '/kassenhinweise', null]) {
      expect(regalErlaubt(pfad), String(pfad)).toBe(true);
    }
  });

  it('fehlt auf Kasse, Warenkorb, Bestätigungen und Rechtstexten', () => {
    for (const pfad of ['/kasse', '/kasse/zahlung', '/warenkorb', '/bestellung/abc', '/auftrag-bestaetigen/abc', '/rechtliches/impressum']) {
      expect(regalErlaubt(pfad), pfad).toBe(false);
    }
  });
});
