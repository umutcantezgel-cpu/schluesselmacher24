import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { BILDREGISTER, bildAusRegister } from './register';

const WURZEL = fileURLToPath(new URL('../../', import.meta.url));
const eintraege = Object.entries(BILDREGISTER);

describe('Bildregister', () => {
  it.each(eintraege)('Eintrag %s: Schlüssel entspricht der ID', (schluessel, eintrag) => {
    expect(eintrag.id).toBe(schluessel);
  });

  it.each(eintraege)(
    'Eintrag %s: Master liegt unter src/bilder/ und existiert',
    (_schluessel, eintrag) => {
      expect(eintrag.pfad.startsWith('src/bilder/')).toBe(true);
      expect(existsSync(WURZEL + eintrag.pfad)).toBe(true);
    },
  );

  it.each(eintraege)('Eintrag %s: Maße größer 0', (_schluessel, eintrag) => {
    expect(eintrag.breite).toBeGreaterThan(0);
    expect(eintrag.hoehe).toBeGreaterThan(0);
  });

  it.each(eintraege)(
    'Eintrag %s: Alt-Text nicht leer, ohne Klammern und ohne „KI“',
    (_schluessel, eintrag) => {
      expect(eintrag.alt.trim().length).toBeGreaterThan(0);
      expect(eintrag.alt).not.toMatch(/[()]/);
      expect(eintrag.alt).not.toMatch(/KI/);
    },
  );

  it.each(eintraege)('Eintrag %s: Symbolbild genau bei Familie K', (schluessel, eintrag) => {
    expect(eintrag.symbolbild).toBe(schluessel.startsWith('K'));
  });

  it('bildAusRegister liefert für eine ID genau den Registereintrag oder undefined', () => {
    if (Object.prototype.hasOwnProperty.call(BILDREGISTER, 'A01')) {
      expect(bildAusRegister('A01')?.id).toBe('A01');
    } else {
      expect(bildAusRegister('A01')).toBeUndefined();
    }
    expect(bildAusRegister('ZZ99')).toBeUndefined();
  });

  it('die Datei exportiert den Typ BildEintrag', () => {
    const quelle = readFileSync(new URL('./register.ts', import.meta.url), 'utf8');
    expect(quelle).toMatch(/export interface BildEintrag\b/);
  });
});
