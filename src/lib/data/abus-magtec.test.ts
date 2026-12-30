import { afterEach, describe, expect, it, vi } from 'vitest';

import roh from '../../../content/abus-magtec.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';

import { defaults } from './defaults';
import { JsonFileAdapter } from './json-adapter';

/*
 * ABUS Magtec in der Datenschicht (Paket B28-MAGTEC-01): JSON-Modus liest content/abus-magtec.json, der
 * Rückfall (auch für Payload, solange das Global „Zylindersysteme“ leer ist) ist dieselbe Datei. Keine Zahl kommt dazu;
 * der Schalter „Preise bestätigt“ kommt aus den Daten.
 */

describe('Datenschicht ABUS Magtec', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('der JSON-Adapter liest content/abus-magtec.json', async () => {
    const gelesen = await new JsonFileAdapter().read('abusMagtec');
    expect(ladeAbusMagtec(gelesen)).toEqual(ladeAbusMagtec(roh));
  });

  it('der Rückfall der Defaults ist dieselbe Datei', () => {
    expect(defaults.abusMagtec()).toEqual(ladeAbusMagtec(roh));
  });

  it('getAbusMagtec liefert im JSON-Modus die geprüften Daten mit dem Schalter der Inhaberin', async () => {
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    const { getAbusMagtec } = await import('@/lib/data');
    const daten = await getAbusMagtec();
    expect(daten.regeln).toEqual(roh.regeln);
    // Neue Preise vom 30.12.2026: gesperrt, bis der Inhaber sie bestätigt (A-202).
    expect(daten.preiseBestaetigt).toBe(false);
    expect(daten.modelle.map((m) => m.name)).toEqual(['ABUS Magtec 1500', 'ABUS Magtec 2500']);
    expect(daten.ausfuehrungen).toHaveLength(5);
    expect(daten.profil.kennungPraefix).toBe('MAGTEC');
    expect(daten).not.toHaveProperty('_quelle');
  });
});
