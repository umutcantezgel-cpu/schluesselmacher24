import { afterEach, describe, expect, it, vi } from 'vitest';

import roh from '../../../content/bks-pz88.json';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';

import { defaults } from './defaults';
import { JsonFileAdapter } from './json-adapter';

/*
 * BKS PZ 88 in der Datenschicht (Paket B28-PZ88-01): JSON-Modus liest content/bks-pz88.json, der Rückfall
 * (auch für Payload, solange das Global „Zylindersysteme“ leer ist) ist dieselbe Datei. Keine Zahl kommt dazu.
 */

describe('Datenschicht BKS PZ 88', () => {
  afterEach(() => vi.unstubAllEnvs());

  it('der JSON-Adapter liest content/bks-pz88.json', async () => {
    const gelesen = await new JsonFileAdapter().read('bksPz88');
    expect(ladeBksPz88(gelesen)).toEqual(ladeBksPz88(roh));
  });

  it('der Rückfall der Defaults ist dieselbe Preisliste', () => {
    expect(defaults.bksPz88()).toEqual(ladeBksPz88(roh));
  });

  it('getBksPz88 liefert im JSON-Modus die geprüfte Preisliste', async () => {
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    const { getBksPz88 } = await import('@/lib/data');
    const daten = await getBksPz88();
    expect(daten.regeln).toEqual(roh.regeln);
    expect(daten.ausfuehrungen).toHaveLength(5);
    // Unbekannte Zusatzfelder der Datei (Quelle) fallen weg.
    expect(daten).not.toHaveProperty('_quelle');
  });
});
