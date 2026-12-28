import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FOLGEN, type Folge } from './folgen';
import MASSE from './spulen.json';

const ORDNER = path.join(process.cwd(), 'public/schau/spule-2');
const QUELLE = readFileSync(path.join(ORDNER, 'spule.js'), 'utf8');

/** Kopf und Daten einer Filmdatei (Aufbau: packen_spule.py). */
function lies(name: string) {
  const datei = readFileSync(path.join(ORDNER, name));
  const laenge = datei.readUInt32LE(0);
  const kopf = JSON.parse(datei.subarray(4, 4 + laenge).toString()) as { breite: number; hoehe: number; bild: number; gruppe: number; stuecke: number[] };
  return { kopf, daten: datei.subarray(4 + laenge) };
}

describe('Filme an der Hand: Dateien (A-200)', () => {
  it('jede Folge der Schau hat ihren Film in jedem Format', () => {
    const erwartet = Object.entries(FOLGEN as Record<string, Folge>).flatMap(([name, f]) => [`${name}-quer`, ...(f.hoch ? [`${name}-hoch`] : [])]);
    expect(Object.keys(MASSE).sort()).toEqual(erwartet.sort());
  });

  it.each(Object.entries(MASSE).flatMap(([name, masse]) => (['av1', 'h264'] as const).map((art) => [name, art, masse] as const)))(
    '%s als %s: Kopf passt zu den Daten, jede Gruppe beginnt mit einem Vollbild, höchstens 3 MB',
    (name, art, [breite, hoehe]) => {
      const { kopf, daten } = lies(`${name}-${art}.bin`);
      expect([kopf.breite, kopf.hoehe]).toEqual([breite, hoehe]);
      // Größer dekodieren manche Telefone nicht in der Hardware.
      expect([breite % 2, hoehe % 2, Math.min(breite, hoehe) <= 1200, Math.max(breite, hoehe) <= 1920]).toEqual([0, 0, true, true]);
      const frei = (FOLGEN as Record<string, Folge>)[name.replace(/-(quer|hoch)$/, '')].frei;
      expect(kopf.bild < kopf.hoehe).toBe(Boolean(frei));
      expect(kopf.stuecke.reduce((a, b) => a + b, 0)).toBe(daten.length);
      expect(statSync(path.join(ORDNER, `${name}-${art}.bin`)).size).toBeLessThan(3_000_000);
      let ab = 0;
      kopf.stuecke.forEach((stueck, i) => {
        const bild = daten.subarray(ab, ab + stueck);
        ab += stueck;
        // H.264: Parametersatz (NAL-Art 7), AV1: Folgenkopf (OBU-Art 1) stehen nur vor einem Vollbild.
        const voll = art === 'h264' ? bild.includes(Buffer.from([0, 0, 1, 0x67])) : ((bild[bild[0] === 0x12 ? 2 : 0] >> 3) & 15) === 1;
        expect(voll, `${name}-${art} Bild ${i}`).toBe(i % kopf.gruppe === 0);
      });
    },
  );
});

/** Spielt `spule.js` in einer Umgebung nach, in der jeder Takt und jedes dekodierte Bild von Hand kommt. */
function buehne({ anzahl = 30, gruppe = 5, av1 = true, h264 = true, sparsam = true } = {}) {
  const kopf = Buffer.from(JSON.stringify({ breite: 80, hoehe: 60, bild: 60, gruppe, stuecke: Array(anzahl).fill(4) }));
  const laenge = Buffer.alloc(4);
  laenge.writeUInt32LE(kopf.length);
  const datei = new Uint8Array(Buffer.concat([laenge, kopf, Buffer.alloc(anzahl * 4)]));
  const stand = { gemalt: [] as number[], dekodiert: [] as number[], bekommen: [] as string[], geladen: [] as string[], offen: 0, hoechstens: 0, jetzt: 0, dekodierer: 0 };
  let takte: (() => void)[] = [];
  class VideoDecoder {
    static isConfigSupported = async ({ codec }: { codec: string }) => ({ supported: codec.startsWith('av01') ? av1 : h264 });
    state = 'unconfigured';
    decodeQueueSize = 0;
    braucht = true;
    naechstes = -1;
    constructor(private ruf: { output(b: unknown): void; error(e: unknown): void }) {
      stand.dekodierer += 1;
    }
    configure() {
      this.state = 'configured';
    }
    decode({ type, timestamp }: { type: string; timestamp: number }) {
      const i = timestamp / 1000;
      // Wie ein echter Dekodierer: ohne Vollbild und ohne den direkten Vorgänger geht es nicht weiter.
      if (type !== 'key' && (this.braucht || i !== this.naechstes)) throw new Error(`Bild ${i} ohne Vorgänger`);
      this.braucht = false;
      this.naechstes = i + 1;
      stand.dekodiert.push(i);
      stand.offen += 1;
      stand.hoechstens = Math.max(stand.hoechstens, stand.offen);
      this.ruf.output({ timestamp, close: () => (stand.offen -= 1) });
    }
    async flush() {
      this.braucht = true;
    }
    close() {
      this.state = 'closed';
    }
  }
  const umgebung: Record<string, unknown> = {
    VideoDecoder,
    EncodedVideoChunk: class {
      constructor(angaben: object) {
        Object.assign(this, angaben);
      }
    },
    AbortController,
    TextDecoder,
    navigator: { mediaCapabilities: { decodingInfo: async () => ({ smooth: true, powerEfficient: sparsam }) } },
    performance: { now: () => stand.jetzt },
    requestAnimationFrame: (f: () => void) => takte.push(f),
    postMessage: ({ was }: { was: string }) => stand.bekommen.push(was),
    fetch: async (adresse: string) => {
      stand.geladen.push(adresse);
      return new Response(datei);
    },
  };
  umgebung.self = umgebung;
  vm.runInNewContext(QUELLE, vm.createContext(umgebung));
  const sende = (data: object) => (umgebung.onmessage as (e: { data: object }) => void)({ data: { id: 1, ...data } });
  const leinwand = { width: 0, height: 0, getContext: () => ({ drawImage: (b: { timestamp: number }) => stand.gemalt.push(b.timestamp / 1000) }) };
  const arten = [
    { name: 'av1', codec: 'av01.0.12M.08', breite: 80, hoehe: 60 },
    { name: 'h264', codec: 'avc1.64002A', breite: 80, hoehe: 60 },
  ];
  /** Lässt `n` Bilder des Bildschirms vergehen, dazwischen laufen alle Versprechen aus. */
  const laufe = async (n: number) => {
    for (let i = 0; i < n; i++) {
      await new Promise((ok) => setImmediate(ok));
      stand.jetzt += 16;
      const faellig = takte;
      takte = [];
      faellig.forEach((f) => f());
    }
  };
  return { stand, sende, laufe, takte: () => takte.length, beginne: (wo = 0, weich = false) => sende({ leinwand, adresse: '/f', arten, frei: false, weich, wo }) };
}

describe('Spieler im eigenen Rechenfaden (A-200)', () => {
  beforeEach(() => vi.useRealTimers());

  it('lädt und dekodiert erst in der Nähe und meldet das erste Bild an der richtigen Stelle', async () => {
    const b = buehne();
    b.beginne(0.5);
    await b.laufe(3);
    expect([b.stand.geladen, b.stand.dekodierer]).toEqual([[], 0]);
    b.sende({ nah: true });
    await b.laufe(12);
    expect(b.stand.geladen).toEqual(['/f-av1.bin']);
    expect(b.stand.gemalt[0]).toBeGreaterThanOrEqual(14);
    expect(b.stand.bekommen).toEqual(['bild']);
    expect(b.stand.gemalt.at(-1)).toBe(15);
  });

  it('läuft vorwärts, rückwärts und in Sprüngen, hält höchstens acht fertige Bilder und ruht danach', async () => {
    const b = buehne();
    b.beginne();
    b.sende({ nah: true });
    await b.laufe(8);
    for (const wo of [0.1, 0.2, 0.3, 0.4, 1, 0.9, 0.8, 0.7, 0.2, 0]) {
      b.sende({ wo });
      await b.laufe(10);
      expect(b.stand.gemalt.at(-1), String(wo)).toBe(Math.round(wo * 29));
    }
    // Während eine Gruppe hereinkommt, ist kurz eines mehr offen, als liegen bleibt.
    expect(b.stand.hoechstens).toBeLessThanOrEqual(9);
    expect(b.stand.bekommen).toEqual(['bild']);
    await b.laufe(10);
    expect(b.takte()).toBe(0);
  });

  it('holt bei schnellem Wischen nur Vollbilder und danach wieder jedes Bild', async () => {
    const b = buehne({ anzahl: 151 });
    b.beginne();
    b.sende({ nah: true });
    await b.laufe(8);
    b.stand.dekodiert.length = 0;
    for (let i = 5; i <= 125; i += 5) {
      b.sende({ wo: (i + 2) / 150 });
      await b.laufe(1);
    }
    expect(b.stand.dekodiert.length).toBeGreaterThan(15);
    expect(b.stand.dekodiert.filter((i) => i % 5)).toEqual([]);
    await b.laufe(6);
    expect(b.stand.gemalt.at(-1)).toBe(127);
    for (let i = 128; i <= 140; i++) {
      b.sende({ wo: i / 150 });
      await b.laufe(1);
    }
    await b.laufe(4);
    expect(b.stand.gemalt.slice(-13)).toEqual(Array.from({ length: 13 }, (_, k) => 128 + k));
  });

  it('läuft dem Finger weich nach, statt zu springen', async () => {
    const b = buehne();
    b.beginne(0, true);
    b.sende({ nah: true });
    await b.laufe(8);
    b.sende({ wo: 1 });
    await b.laufe(60);
    const weg = b.stand.gemalt;
    expect(weg.at(-1)).toBe(29);
    expect(weg.length).toBeGreaterThan(10);
    expect([...weg].sort((x, y) => x - y)).toEqual(weg);
  });

  it('nimmt H.264, wenn AV1 das Gerät anstrengt, und gibt ohne beides an die Einzelbilder ab', async () => {
    const schwach = buehne({ sparsam: false });
    schwach.beginne();
    schwach.sende({ nah: true });
    await schwach.laufe(6);
    expect(schwach.stand.geladen).toEqual(['/f-h264.bin']);
    const nurAv1 = buehne({ sparsam: false, h264: false });
    nurAv1.beginne();
    nurAv1.sende({ nah: true });
    await nurAv1.laufe(6);
    expect(nurAv1.stand.geladen).toEqual(['/f-av1.bin']);
    const nichts = buehne({ av1: false, h264: false });
    nichts.beginne();
    nichts.sende({ nah: true });
    await nichts.laufe(6);
    expect([nichts.stand.bekommen, nichts.stand.geladen]).toEqual([['aus'], []]);
  });

  it('gibt weit weg alles Entpackte zurück und macht in der Nähe ohne neues Laden weiter', async () => {
    const b = buehne();
    b.beginne(0.2);
    b.sende({ nah: true });
    await b.laufe(12);
    b.sende({ nah: false });
    expect(b.stand.offen).toBe(0);
    b.sende({ nah: true, wo: 0.6 });
    await b.laufe(12);
    expect(b.stand.gemalt.at(-1)).toBe(17);
    expect(b.stand.geladen).toHaveLength(1);
    b.sende({ ende: true });
    expect(b.stand.offen).toBe(0);
  });

  it('holt nur seine Filme aus dem eigenen Ordner und speichert nichts im Gerät', () => {
    expect(QUELLE).not.toMatch(/importScripts|\bimport\b|\beval\(|new Function|WebAssembly|https?:|["'`]\/\/|Storage|cookie|caches|indexedDB/);
    expect(existsSync(path.join(ORDNER, 'spule.js'))).toBe(true);
  });
});
