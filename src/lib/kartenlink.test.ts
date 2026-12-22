import { describe, expect, it } from 'vitest';

import { kartenLink } from './kartenlink';
import type { CompanyProfile } from './types';

const FIRMA = {
  street: 'Musterweg 1',
  postalCode: '12345',
  city: 'Beispielstadt',
  country: 'Deutschland',
  isPlaceholder: false,
} as CompanyProfile;

describe('kartenLink (REQ-45)', () => {
  it('sucht die Anschrift des Firmensitzes und kodiert sie', () => {
    const adresse = new URL(kartenLink(FIRMA)!);
    expect(adresse.origin + adresse.pathname).toBe('https://www.google.com/maps/search/');
    expect(adresse.searchParams.get('api')).toBe('1');
    expect(adresse.searchParams.get('query')).toBe('Musterweg 1, 12345 Beispielstadt, Deutschland');
  });

  it('liefert nichts, solange die Firmendaten Platzhalter sind', () => {
    expect(kartenLink({ ...FIRMA, isPlaceholder: true })).toBeUndefined();
    expect(kartenLink({ ...FIRMA, street: '[Straße eintragen]' })).toBeUndefined();
  });

  it('liefert nichts ohne Straße oder Ort, das Land darf fehlen', () => {
    expect(kartenLink({ ...FIRMA, street: '' })).toBeUndefined();
    expect(kartenLink({ ...FIRMA, city: '' })).toBeUndefined();
    expect(kartenLink({ ...FIRMA, country: '' })).toContain(encodeURIComponent('Musterweg 1, 12345 Beispielstadt'));
  });
});
