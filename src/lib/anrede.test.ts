import { describe, expect, it } from 'vitest';

import { ANREDEN, istAnrede, nameMitAnrede } from './anrede';

describe('Anrede (REQ-58)', () => {
  it('kennt genau Herr, Frau und Divers in dieser Reihenfolge', () => {
    expect(ANREDEN).toEqual(['Herr', 'Frau', 'Divers']);
    for (const wert of ANREDEN) expect(istAnrede(wert)).toBe(true);
    for (const wert of ['', 'herr', 'Dr.', 'Keine Angabe']) expect(istAnrede(wert)).toBe(false);
  });

  it('setzt Herr und Frau vor den Namen, Divers nie', () => {
    expect(nameMitAnrede('Herr', 'Max', 'Muster')).toBe('Herr Max Muster');
    expect(nameMitAnrede('Frau', 'Erika', 'Muster')).toBe('Frau Erika Muster');
    expect(nameMitAnrede('Divers', 'Kim', 'Muster')).toBe('Kim Muster');
    expect(nameMitAnrede(' Divers ', 'Kim', 'Muster')).toBe('Kim Muster');
  });

  it('ohne Anrede steht nur der Name, ohne überzählige Leerzeichen', () => {
    for (const leer of ['', '  ', undefined]) expect(nameMitAnrede(leer, ' Erika ', ' Muster ')).toBe('Erika Muster');
    expect(nameMitAnrede('Frau', '', 'Muster')).toBe('Frau Muster');
    expect(nameMitAnrede(undefined, undefined, undefined)).toBe('');
  });

  it('behält den freien Text älterer Vorgänge', () => {
    expect(nameMitAnrede('Dr.', 'Erika', 'Muster')).toBe('Dr. Erika Muster');
    // Frei getippt auch klein geschrieben: trotzdem nie vor dem Namen.
    expect(nameMitAnrede('divers', 'Kim', 'Muster')).toBe('Kim Muster');
  });
});
