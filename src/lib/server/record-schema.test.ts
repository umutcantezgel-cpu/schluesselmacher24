import { describe, expect, it } from 'vitest';

import { ANREDEN } from '../anrede';
import { contactSchema } from './record-schema';

/* Erfundene Testdaten (G4). */
const KONTAKT = { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' };

describe('contactSchema: Anrede (REQ-58)', () => {
  it('nimmt jede Auswahl der Formulare und keine Angabe', () => {
    for (const salutation of [...ANREDEN, '', undefined]) {
      const ergebnis = contactSchema.safeParse({ ...KONTAKT, salutation });
      expect(ergebnis.success, String(salutation)).toBe(true);
      expect(ergebnis.data?.salutation).toBe(salutation);
    }
    expect(contactSchema.safeParse(KONTAKT).success).toBe(true);
  });

  it('nimmt freien Text aus älteren Zwischenständen, aber keinen Text über 40 Zeichen', () => {
    expect(contactSchema.safeParse({ ...KONTAKT, salutation: 'Dr.' }).data?.salutation).toBe('Dr.');
    expect(contactSchema.safeParse({ ...KONTAKT, salutation: 'x'.repeat(41) }).success).toBe(false);
  });
});
