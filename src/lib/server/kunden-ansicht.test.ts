import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import type { BusinessRecord } from '@/lib/types';

import { vorgangFuerKunden } from './kunden-ansicht';

/* Was Kunden von einem Vorgang sehen (E-14, Konzept Abschnitt 6): genau diese Felder, nie der ganze Datensatz.
 * Erfundene Daten (G4); jeder interne Wert trägt das Wort „geheim“. */

const FELDER = [
  'reference', 'kind', 'status', 'statusLabel', 'statusText', 'statusHinweis', 'sendung', 'sendungZuUns',
  'createdAt', 'updatedAt', 'appointment', 'ort', 'payment', 'summary',
];

const vorgang = {
  id: 'geheim-kennung',
  reference: 'SM24-T-2026-0003',
  kind: 'termin',
  area: 'autoschluessel',
  process: 'termin-mit-anzahlung',
  status: 'terminiert',
  createdAt: '2026-12-21T10:00:00.000Z',
  updatedAt: '2026-12-21T11:00:00.000Z',
  contact: { firstName: 'geheim-vorname', lastName: 'geheim-nachname', email: 'geheim@example.com', phone: '0301234567', country: 'Deutschland' },
  payload: { notiz: 'geheim-eingabe' },
  summary: [{ title: 'Fahrzeug', rows: [{ label: 'Marke', value: 'Volkswagen' }] }],
  uploads: [{ id: 'u1', filename: 'geheim-ausweis.jpg' }],
  internalNotes: [{ at: '2026-12-21T10:00:00.000Z', actor: 'team', message: 'geheim-notiz' }],
  timeline: [{ at: '2026-12-21T10:00:00.000Z', actor: 'team', message: 'geheim-verlauf' }],
  appointment: { date: '2027-01-12', time: '09:30', durationMinutes: 90, location: 'werkstatt' },
  payment: {
    scope: 'anzahlung',
    amountCents: 6990,
    status: 'bezahlt',
    paidAt: '2026-12-21T10:05:00.000Z',
    checkoutSessionId: 'geheim-sitzung',
    paymentIntentId: 'geheim-zahlung',
  },
  partner: { name: 'geheim-partner' },
  auszahlung: { status: 'geheim-auszahlung' },
  mailProtokoll: [{ betreff: 'geheim-mail' }],
} as unknown as BusinessRecord;

describe('vorgangFuerKunden', () => {
  const ansicht = vorgangFuerKunden(vorgang, defaults.settings());

  it('gibt genau die feste Feldliste aus', () => {
    expect(Object.keys(ansicht).sort()).toEqual([...FELDER].sort());
    expect(ansicht.payment).toEqual({ scope: 'anzahlung', amountCents: 6990, status: 'bezahlt', paidAt: '2026-12-21T10:05:00.000Z' });
    expect(ansicht.summary).toEqual(vorgang.summary);
    expect(ansicht.statusLabel).not.toBe('');
  });

  it('storniert ohne Zahlung: keine Angabe „offen“, mit Zahlung bleibt der Stand sichtbar', () => {
    const mit = (status: 'offen' | 'bezahlt') =>
      vorgangFuerKunden({ ...vorgang, status: 'storniert', payment: { ...vorgang.payment!, status } }, defaults.settings()).payment;
    expect(mit('offen')).toBeUndefined();
    expect(mit('bezahlt')?.status).toBe('bezahlt');
  });

  it('enthält nichts Internes: Kennung, Kontakt, Dateien, Notizen, Verlauf, Vermittlung, Auszahlung, Zahlungsdienst', () => {
    expect(JSON.stringify(ansicht)).not.toMatch(/geheim|0301234567/i);
  });
});
