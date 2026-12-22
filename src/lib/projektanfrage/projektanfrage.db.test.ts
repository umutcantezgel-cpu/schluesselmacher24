import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { submitRecord } from '@/lib/actions/records';
import { getRecord } from '@/lib/data';
import { startSignieren } from '@/lib/server/formular-schutz';
import { resetRateLimits } from '@/lib/server/rate-limit';

import { SCHLIESSANLAGE_QUELLE, buildPayloadBase } from './schliessanlage';
import {
  SCHLIESSANLAGE_EINGABE,
  SCHLIESSANLAGE_KONTAKT,
  SCHLIESSANLAGE_UPLOADS,
  ZUTRITT_EINGABE,
  ZUTRITT_UPLOADS,
  zutrittKontakt,
} from '@/test/projektanfrage-eingaben';
import { ZUTRITT_QUELLE, buildPayload } from './zutritt';

/*
 * Paket B28-OBJEKT-01 gegen die Testdatenbank (src/test/db-global-setup.ts): Beide Projektanfragen gehen mit jedem
 * Feld über `submitRecord` in Postgres und kommen unverändert zurück: Daten, Zusammenfassung des Servers und die
 * Arten der Unterlagen. Ohne Schemaänderung: Die Felder liegen im JSON-Feld `payload`. Erfundene Daten (G4).
 */

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '198.51.100.31' }),
}));

const schutz = () => ({ start: startSignieren(Date.now() - 10_000), website: '' });

beforeAll(() => {
  resetRateLimits();
});
beforeEach(() => {
  resetRateLimits();
});
afterAll(() => {
  resetRateLimits();
});

describe('Projektanfragen in der Datenbank (B28-OBJEKT-01)', () => {
  it('Schließanlage: jedes Feld, die Matrix, die Zusammenfassung und die Unterlagen kommen an', async () => {
    const antwort = await submitRecord({
      schutz: schutz(),
      kind: 'projekt',
      area: 'schliessanlagen',
      process: 'projektkonfigurator',
      contact: SCHLIESSANLAGE_KONTAKT,
      payload: { quelle: SCHLIESSANLAGE_QUELLE, ...buildPayloadBase(SCHLIESSANLAGE_EINGABE) },
      summary: [],
      uploads: SCHLIESSANLAGE_UPLOADS,
    });
    expect(antwort.ok, antwort.error).toBe(true);
    const vorgang = await getRecord(antwort.recordId!);
    expect(vorgang).not.toBeNull();
    for (const [feld, wert] of Object.entries(SCHLIESSANLAGE_EINGABE)) {
      expect(vorgang!.payload[feld], feld).toEqual(feld === 'contact' ? expect.objectContaining(SCHLIESSANLAGE_KONTAKT) : wert);
    }
    expect(vorgang!.payload.quelle).toBe(SCHLIESSANLAGE_QUELLE);
    // Vorgabe aus Migration und Seed (REQ-42).
    expect(vorgang!.payload.lieferprofil).toEqual({ profil: 'werksprofil' });
    const titel = vorgang!.summary.map((s) => s.title);
    expect(titel).toContain('Schließmatrix: Türen und Schlüssel');
    expect(titel).toContain('8. Service');
    expect(vorgang!.uploads.map((u) => [u.category, u.fileName])).toEqual(SCHLIESSANLAGE_UPLOADS.map((u) => [u.category, u.fileName]));
  });

  it('Zutritt: jedes Feld, die Zusammenfassung mit Kontakt und die Unterlagen kommen an', async () => {
    const antwort = await submitRecord({
      schutz: schutz(),
      kind: 'projekt',
      area: 'elektronische-zutrittsloesungen',
      process: 'projektkonfigurator',
      contact: zutrittKontakt(ZUTRITT_EINGABE),
      payload: { quelle: ZUTRITT_QUELLE, ...buildPayload(ZUTRITT_EINGABE) },
      summary: [],
      uploads: ZUTRITT_UPLOADS,
    });
    expect(antwort.ok, antwort.error).toBe(true);
    const vorgang = await getRecord(antwort.recordId!);
    expect(vorgang).not.toBeNull();
    for (const [feld, wert] of Object.entries(ZUTRITT_EINGABE)) {
      expect(vorgang!.payload[feld], feld).toEqual(wert);
    }
    expect(vorgang!.contact).toMatchObject({ street: 'Teststraße 5', postalCode: '35390', city: 'Gießen' });
    expect(vorgang!.summary.map((s) => s.title)).toEqual([
      '1. Objekt',
      '2. Umfang',
      '3. Gewünschte Lösung',
      '4. Verwaltung',
      '5. Nutzung und Berechtigungen',
      '6. Standorte',
      '7. Vorhandene Technik',
      '8. Besondere Türen',
      '9. Projektablauf',
      '10. Unterlagen',
      'Kontakt',
    ]);
    expect(vorgang!.uploads.map((u) => u.category)).toEqual(['grundriss', 'objektfoto', 'dokument']);
  });
});
