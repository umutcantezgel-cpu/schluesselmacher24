import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { IntegritaetsFehler, modellPruefen, modellVollstaendig, sha256Hex, type CacheSpeicher } from './integritaet';
import { MODELLE, modellBasis, modellDateien } from './modelle';

/*
 * Prüfung der Modelldateien mit nachgestellter Cache Storage. Statt echter Gewichte (Hunderte MB) liefert der
 * Cache Puffer der richtigen Größe; der Hash wird durch eine Tabelle ersetzt, die je Puffer den Soll-Hash
 * aus dem Lock nennt, solange der Inhalt nicht manipuliert ist.
 */

const ID = MODELLE.leicht.f16;
const MANIPULIERT = 0xee;

function fakeCaches(dateien: Map<string, Map<string, ArrayBuffer>>) {
  const geloescht: string[] = [];
  const speicher: CacheSpeicher = {
    has: async (name) => dateien.has(name),
    open: async (name) => {
      const cache = dateien.get(name) ?? new Map<string, ArrayBuffer>();
      return {
        keys: async () => [...cache.keys()].map((url) => ({ url })),
        match: async (url: string) => {
          const daten = cache.get(url);
          return daten ? { arrayBuffer: async () => daten } : undefined;
        },
        delete: async (url: string) => {
          geloescht.push(url);
          return cache.delete(url);
        },
      };
    },
  };
  return { speicher, geloescht };
}

function vollstaendig(): Map<string, Map<string, ArrayBuffer>> {
  const model = new Map<string, ArrayBuffer>();
  const config = new Map<string, ArrayBuffer>();
  const wasm = new Map<string, ArrayBuffer>();
  modellDateien(ID).forEach((d, i) => {
    const ziel = d.url.endsWith('.wasm') ? wasm : d.url.endsWith('mlc-chat-config.json') ? config : model;
    const puffer = new ArrayBuffer(d.size);
    // Byte 1 bis 4: Nummer der Datei, damit der Hash-Ersatz sie erkennt (gleich große Gewichte gibt es mehrfach).
    new DataView(puffer).setUint32(1, i, true);
    ziel.set(d.url, puffer);
  });
  return new Map([
    ['webllm/model', model],
    ['webllm/config', config],
    ['webllm/wasm', wasm],
  ]);
}

/** Hash-Ersatz: der Soll-Hash der Datei mit dieser Nummer, außer der Puffer beginnt mit dem Manipulationsbyte. */
function hashNachGroesse() {
  const soll = modellDateien(ID).map((d) => d.sha256);
  let aufrufe = 0;
  const hash = async (daten: ArrayBuffer) => {
    aufrufe += 1;
    if (daten.byteLength < 5 || new Uint8Array(daten)[0] === MANIPULIERT) return '0'.repeat(64);
    return soll[new DataView(daten).getUint32(1, true)] ?? 'unbekannt';
  };
  return { hash, aufrufe: () => aufrufe };
}

describe('Prüfung der Modelldateien (A-125)', () => {
  it('rechnet sha256 wie Node', async () => {
    const daten = new TextEncoder().encode('SCHLÜSSELMACHER24');
    expect(await sha256Hex(daten.buffer)).toBe(createHash('sha256').update(daten).digest('hex'));
  });

  it('lässt ein vollständiges, unverändertes Modell durch und rechnet bei jedem Start neu', async () => {
    const { speicher } = fakeCaches(vollstaendig());
    const { hash, aufrufe } = hashNachGroesse();
    const fortschritt: number[] = [];
    await modellPruefen(ID, { caches: speicher, hash, fortschritt: (f) => fortschritt.push(f) });
    const anzahl = modellDateien(ID).length;
    expect(aufrufe()).toBe(anzahl);
    expect(fortschritt.at(-1)).toBe(anzahl);
    // Zweiter Start: wieder jede Datei, damit eine gleich große, ausgetauschte Datei auffällt.
    await modellPruefen(ID, { caches: speicher, hash });
    expect(aufrufe()).toBe(2 * anzahl);
  });

  it('erkennt ein vollständig geladenes Modell erst, wenn alle Gewichte da sind', async () => {
    const dateien = vollstaendig();
    expect(await modellVollstaendig(ID, fakeCaches(dateien).speicher)).toBe(true);
    dateien.get('webllm/model')!.delete(`${modellBasis(ID)}params_shard_3.bin`);
    expect(await modellVollstaendig(ID, fakeCaches(dateien).speicher)).toBe(false);
    expect(await modellVollstaendig(ID, fakeCaches(new Map()).speicher)).toBe(false);
  });

  it('löscht eine manipulierte Datei und verweigert das Modell', async () => {
    const dateien = vollstaendig();
    const url = `${modellBasis(ID)}params_shard_1.bin`;
    const kaputt = new Uint8Array(dateien.get('webllm/model')!.get(url)!.slice(0));
    kaputt[0] = MANIPULIERT;
    dateien.get('webllm/model')!.set(url, kaputt.buffer);
    const { speicher, geloescht } = fakeCaches(dateien);
    await expect(modellPruefen(ID, { caches: speicher, hash: hashNachGroesse().hash })).rejects.toBeInstanceOf(IntegritaetsFehler);
    expect(geloescht).toEqual([url]);
  });

  it('löscht Dateien falscher Größe und unbekannte Dateien des Modells', async () => {
    const zuKurz = vollstaendig();
    const url = `${modellBasis(ID)}tokenizer.json`;
    zuKurz.get('webllm/model')!.set(url, new ArrayBuffer(10));
    const a = fakeCaches(zuKurz);
    await expect(modellPruefen(ID, { caches: a.speicher, hash: hashNachGroesse().hash })).rejects.toThrow(/Größe/);
    expect(a.geloescht).toEqual([url]);

    const fremd = vollstaendig();
    fremd.get('webllm/model')!.set(`${modellBasis(ID)}boese.js`, new ArrayBuffer(1));
    const b = fakeCaches(fremd);
    await expect(modellPruefen(ID, { caches: b.speicher, hash: hashNachGroesse().hash })).rejects.toThrow(/Unbekannte/);
    expect(b.geloescht).toEqual([`${modellBasis(ID)}boese.js`]);
  });

  it('verlangt alle Gewichte und lässt Dateien anderer Modelle in Ruhe', async () => {
    const dateien = vollstaendig();
    dateien.get('webllm/model')!.delete(`${modellBasis(ID)}params_shard_0.bin`);
    dateien.get('webllm/model')!.set(`${modellBasis(MODELLE.standard.f16)}params_shard_0.bin`, new ArrayBuffer(3));
    const { speicher, geloescht } = fakeCaches(dateien);
    await expect(modellPruefen(ID, { caches: speicher, hash: hashNachGroesse().hash })).rejects.toThrow(/fehlt/);
    expect(geloescht).toEqual([]);
  });
});
