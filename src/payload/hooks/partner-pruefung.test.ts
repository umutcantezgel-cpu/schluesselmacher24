import { APIError, type PayloadRequest } from 'payload';
import { describe, expect, it } from 'vitest';

import { partnerbetriebVorAenderung } from './partner-pruefung';

/** Ruft den Hook wie Payload beim Speichern im Admin auf (erfundener Betrieb, G4). */
function speichern(data: Record<string, unknown>, originalDoc: Record<string, unknown>) {
  return partnerbetriebVorAenderung({
    data,
    originalDoc,
    req: { user: { email: 'team@example.test', collection: 'benutzer' } } as unknown as PayloadRequest,
    operation: 'update',
    collection: {} as never,
    context: {},
  } as never);
}

function abweisung(aufruf: () => unknown): APIError {
  try {
    aufruf();
  } catch (fehler) {
    return fehler as APIError;
  }
  throw new Error('Speichern wurde nicht abgewiesen');
}

describe('Partnerbetrieb im Admin speichern (FA-QA-01, Befund B1)', () => {
  it('weist einen unzulässigen Statuswechsel als APIError mit 400 ab, damit der Admin den deutschen Grund zeigt', () => {
    const fehler = abweisung(() => speichern({ status: 'freigeschaltet' }, { status: 'eingegangen' }));
    expect(fehler).toBeInstanceOf(APIError);
    expect(fehler.status).toBe(400);
    expect(fehler.message).not.toBe('');
    expect(fehler.message).not.toMatch(/something went wrong/i);
  });

  it('weist Modell B ohne Schalter ebenfalls mit 400 ab', () => {
    const vorher = process.env.PARTNERMODELL_B;
    delete process.env.PARTNERMODELL_B;
    try {
      const fehler = abweisung(() => speichern({ abrechnungsmodell: 'B' }, { status: 'eingegangen' }));
      expect(fehler).toBeInstanceOf(APIError);
      expect(fehler.status).toBe(400);
      expect(fehler.message).toContain('Modell B ist ausgeschaltet');
    } finally {
      if (vorher !== undefined) process.env.PARTNERMODELL_B = vorher;
    }
  });
});
