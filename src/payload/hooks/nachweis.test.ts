import { describe, expect, it } from 'vitest';

import { NACHWEIS_NOTIZ } from '../../lib/nachweis/arten';
import type { Vorgaenge } from '../../payload-types';
import { MELDUNG_NACHWEIS_HOCHGELADEN, nachweisVorAenderung } from './nachweis';
import { SYSTEM_AENDERUNG } from './vorgang-benachrichtigen';

/* Feld „Nachweis“ beim Speichern im Backend (E-07). Erfundene Testdaten (G4). */

const TEAM = { id: 3, email: 'team@example.org', name: 'Mina Saad', rollen: ['mitarbeiter'] };
const HOCHGELADEN = { am: '2026-12-22T09:00:00.000Z', von: 'system' as const, text: `${NACHWEIS_NOTIZ}Der Kunde hat hochgeladen: Fahrzeugschein (1 Datei). Bitte prüfen.` };

const speichern = (data: Partial<Vorgaenge>, originalDoc: Partial<Vorgaenge>, teil: Record<string, unknown> = {}) =>
  nachweisVorAenderung({ data, originalDoc, operation: 'update', req: { user: TEAM, context: {} }, ...teil } as never) as Partial<Vorgaenge>;

describe('nachweisVorAenderung', () => {
  it('vermerkt die Änderung mit altem und neuem Stand und Namen in den Notizen', () => {
    const daten = speichern({ nachweis: 'geprueft', notizen: [HOCHGELADEN] }, { nachweis: 'liegt-vor', notizen: [HOCHGELADEN] });
    expect(daten.nachweis).toBe('geprueft');
    expect(daten.notizen?.at(-1)).toMatchObject({ von: 'team', text: 'Nachweis von „liegt vor, bitte prüfen“ auf „geprüft“ gesetzt (Mina Saad).' });
    expect(speichern({ nachweis: 'fehlt' }, { nachweis: null, notizen: [] }).notizen?.at(-1)?.text).toBe('Nachweis von „nicht nötig“ auf „fehlt“ gesetzt (Mina Saad).');
  });

  it('dreht den Stand aus einem älteren Formular nicht zurück und lässt „geprüft“ erst nach dem Neuladen zu', () => {
    // Das Formular war offen (Stand „fehlt“), dann hat der Kunde hochgeladen.
    const gespeichert = { nachweis: 'liegt-vor' as const, notizen: [HOCHGELADEN] };
    const daten = speichern({ nachweis: 'fehlt', status: 'in-pruefung', notizen: [] }, gespeichert);
    expect(daten).toMatchObject({ nachweis: 'liegt-vor', status: 'in-pruefung' });
    expect(daten.notizen).toEqual([]);
    expect(() => speichern({ nachweis: 'geprueft', notizen: [] }, gespeichert)).toThrow(MELDUNG_NACHWEIS_HOCHGELADEN);
  });

  it('greift nicht ohne Änderung, ohne Benutzer, beim Anlegen und bei Änderungen des Servers', () => {
    const alt = { nachweis: 'fehlt' as const, notizen: [] };
    expect(speichern({ nachweis: 'fehlt' }, alt)).toEqual({ nachweis: 'fehlt' });
    expect(speichern({ status: 'geprueft' }, alt)).toEqual({ status: 'geprueft' });
    expect(speichern({ nachweis: 'liegt-vor' }, alt, { req: { context: {} } })).toEqual({ nachweis: 'liegt-vor' });
    expect(speichern({ nachweis: 'liegt-vor' }, alt, { operation: 'create' })).toEqual({ nachweis: 'liegt-vor' });
    expect(speichern({ nachweis: 'liegt-vor' }, alt, { req: { user: TEAM, context: { [SYSTEM_AENDERUNG]: true } } })).toEqual({ nachweis: 'liegt-vor' });
  });
});
