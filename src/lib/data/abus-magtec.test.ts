import { afterEach, describe, expect, it, vi } from 'vitest';

import roh from '../../../content/abus-magtec.json';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';

import { defaults } from './defaults';
import { JsonFileAdapter } from './json-adapter';

/*
 * ABUS Magtec.1500 in der Datenschicht (Paket B28-MAGTEC-01): JSON-Modus liest content/abus-magtec.json, der
 * Rückfall (auch für Payload, solange das Global „Zylindersysteme“ leer ist) ist dieselbe Datei. Keine Zahl kommt dazu;
 * der Schalter „Preise bestätigt“ kommt aus den Daten.
 */

describe('Datenschicht ABUS Magtec.1500', () => {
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
    expect(daten.preiseBestaetigt).toBe(false);
    expect(daten.ausfuehrungen).toHaveLength(4);
    expect(daten.profil.kennungPraefix).toBe('MAGTEC');
    expect(daten).not.toHaveProperty('_quelle');
  });
});
