import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { INTRO_KLASSE, INTRO_ZEITLIMIT_MS } from '@/lib/bewegung';

import { FILM_FRIST_MS, FILM_FRUEHESTENS_MS, FILM_KLASSE, FILM_OEFFNET_S, FILM_ORDNER, FILM_QUER, FILMSKRIPT } from './eingangsfilm';

const WURZEL = join(__dirname, '..', '..', '..');
const ORDNER = join(WURZEL, 'public', FILM_ORDNER);
const css = readFileSync(join(WURZEL, 'src', 'app', '(site)', 'eingang.css'), 'utf8');

function kopf(datei: string) {
  const d = readFileSync(join(ORDNER, datei));
  const n = d.readUInt32LE(0);
  return { ...(JSON.parse(d.subarray(4, 4 + n).toString('utf8')) as { codec: string; breite: number; hoehe: number; bild: number; takt: number; stuecke: number[] }), daten: d.length - 4 - n };
}

interface Umgebung {
  klasse?: boolean;
  dekodierer?: boolean;
  verbindung?: { saveData?: boolean; effectiveType?: string; downlink?: number };
  verborgen?: boolean;
  quer?: boolean;
}

function lauf({ klasse = true, dekodierer = true, verbindung, verborgen = false, quer = true }: Umgebung = {}) {
  let jetzt = 100;
  let beobachter = () => {};
  const klassen = new Set(klasse ? [INTRO_KLASSE] : []);
  const zeitgeber: { fn: () => void; ms: number }[] = [];
  const angehaengt: object[] = [];
  const stil = new Map<string, string>();
  const attribute = new Map<string, string>();
  const leinwand = {
    className: '',
    weg: false,
    setAttribute: (n: string, w: string) => attribute.set(n, w),
    transferControlToOffscreen: () => 'flaeche',
    remove() {
      this.weg = true;
    },
  };
  const spieler: { adresse: string; nachrichten: unknown[]; beendet: boolean; onmessage?: (m: { data: string }) => void; onerror?: () => void }[] = [];
  class Worker {
    nachrichten: unknown[] = [];
    beendet = false;
    constructor(public adresse: string) {
      spieler.push(this);
    }
    postMessage(m: unknown) {
      this.nachrichten.push(m);
    }
    terminate() {
      this.beendet = true;
    }
  }
  const html = {
    classList: { add: (k: string) => klassen.add(k), contains: (k: string) => klassen.has(k) },
    style: { setProperty: (n: string, w: string) => stil.set(n, w) },
    appendChild: (e: object) => angehaengt.push(e),
  };
  new Function('document', 'self', 'navigator', 'performance', 'HTMLCanvasElement', 'Worker', 'MutationObserver', 'setTimeout', 'matchMedia', FILMSKRIPT)(
    { documentElement: html, hidden: verborgen, createElement: () => leinwand },
    { VideoDecoder: dekodierer ? class {} : undefined, Worker },
    { connection: verbindung },
    { now: () => jetzt },
    { prototype: { transferControlToOffscreen: () => {} } },
    Worker,
    class {
      constructor(fn: () => void) {
        beobachter = fn;
      }
      observe() {}
      disconnect() {}
    },
    (fn: () => void, ms: number) => zeitgeber.push({ fn, ms }),
    (anfrage: string) => ({ matches: anfrage === FILM_QUER && quer }),
  );
  return { klassen, zeitgeber, angehaengt, stil, attribute, leinwand, spieler, vor: (ms: number) => (jetzt = 100 + ms), klasseWeg: () => (klassen.delete(INTRO_KLASSE), beobachter()) };
}

describe('FILMSKRIPT (A-198)', () => {
  it('lädt den Film nur mit Vorhang, Dekodierer, sichtbarer Seite und guter Leitung', () => {
    expect(lauf().spieler.map((s) => s.adresse)).toEqual([`${FILM_ORDNER}film.js`]);
    expect(lauf({ verbindung: { effectiveType: '4g', downlink: 10 } }).spieler).toHaveLength(1);
    for (const u of [
      { klasse: false },
      { dekodierer: false },
      { verborgen: true },
      { verbindung: { saveData: true } },
      { verbindung: { effectiveType: '3g' } },
      { verbindung: { effectiveType: 'slow-2g' } },
      { verbindung: { effectiveType: '4g', downlink: 1.5 } },
    ])
      expect(lauf(u).spieler, JSON.stringify(u)).toHaveLength(0);
  });

  it('wählt das Format wie das CSS und übergibt die Leinwand', () => {
    expect(lauf().spieler[0].nachrichten[0]).toEqual({ leinwand: 'flaeche', format: 'quer', frist: FILM_FRIST_MS });
    expect(lauf({ quer: false }).spieler[0].nachrichten[0]).toMatchObject({ format: 'hoch' });
    expect(css).toContain(`@media ${FILM_QUER} {`);
  });

  it('löst die Zeichnung ab, sobald der Film bereit ist, frühestens nach der Zeichnung', () => {
    const l = lauf();
    l.vor(400);
    l.spieler[0].onmessage?.({ data: 'bereit' });
    const start = l.zeitgeber.at(-1)!;
    expect(start.ms).toBe(FILM_FRUEHESTENS_MS - 400);
    expect(l.angehaengt).toEqual([]);
    l.vor(FILM_FRUEHESTENS_MS);
    start.fn();
    expect(l.angehaengt).toEqual([l.leinwand]);
    expect(l.klassen.has(FILM_KLASSE)).toBe(true);
    expect(l.spieler[0].nachrichten.at(-1)).toBe('los');
    // Die Ladebewegung darunter beginnt, wenn die Seite im Türspalt erscheint
    expect(l.stil.get('--vorhang-verzug')).toBe(`${(FILM_FRUEHESTENS_MS / 1000 + FILM_OEFFNET_S).toFixed(2)}s`);
    expect(l.attribute.get('aria-hidden')).toBe('true');
    l.spieler[0].onmessage?.({ data: 'ende' });
    expect(l.leinwand.weg).toBe(true);
    expect(l.spieler[0].beendet).toBe(true);
  });

  it('kommt der Film zu spät oder fällt er aus, endet das Laden, und die Zeichnung öffnet selbst', () => {
    const spaet = lauf();
    const frist = spaet.zeitgeber[0];
    expect(frist.ms).toBeGreaterThan(FILM_FRIST_MS);
    frist.fn();
    expect(spaet.spieler[0].beendet).toBe(true);
    spaet.vor(FILM_FRIST_MS + 100);
    spaet.spieler[0].onmessage?.({ data: 'bereit' });
    spaet.zeitgeber.at(-1)!.fn();
    expect(spaet.angehaengt).toEqual([]);
    const kaputt = lauf();
    kaputt.spieler[0].onmessage?.({ data: 'aus' });
    expect(kaputt.spieler[0].beendet).toBe(true);
    expect(kaputt.klassen.has(FILM_KLASSE)).toBe(false);
  });

  it('eine Berührung (Klasse weg) blendet den Film kurz aus und beendet ihn', () => {
    const l = lauf();
    l.vor(800);
    l.spieler[0].onmessage?.({ data: 'bereit' });
    l.zeitgeber.at(-1)!.fn();
    l.klasseWeg();
    expect(l.attribute.has('data-weg')).toBe(true);
    const ende = l.zeitgeber.at(-1)!;
    expect(ende.ms).toBe(200);
    ende.fn();
    expect(l.leinwand.weg).toBe(true);
    expect(l.spieler[0].beendet).toBe(true);
  });

  it('speichert nichts im Gerät und fragt keinen Zwischenspeicher ab', () => {
    expect(FILMSKRIPT).not.toMatch(/Storage|cookie|caches|indexedDB/);
    expect(readFileSync(join(ORDNER, 'film.js'), 'utf8')).not.toMatch(/Storage|cookie|caches|indexedDB/);
    expect(FILMSKRIPT).not.toContain('</');
  });
});

describe('Eingangsfilm: Dateien', () => {
  const spieler = readFileSync(join(ORDNER, 'film.js'), 'utf8');

  for (const [format, breite, hoehe] of [
    ['quer', 1520, 1200],
    ['hoch', 720, 2340],
  ] as const) {
    for (const art of ['av1', 'h264'] as const) {
      it(`${format}-${art}: Kopf passt zu Daten und Spieler, die Datei bleibt klein`, () => {
        const datei = `${format}-${art}.bin`;
        expect(existsSync(join(ORDNER, datei)), datei).toBe(true);
        const k = kopf(datei);
        expect([k.breite, k.hoehe, k.bild]).toEqual([breite, hoehe, (hoehe * 2) / 3]);
        expect(k.stuecke.reduce((a, b) => a + b, 0)).toBe(k.daten);
        expect(spieler).toContain(`['${art}', '${k.codec}']`);
        expect(spieler).toContain(`${format}: [${breite}, ${hoehe}]`);
        expect(statSync(join(ORDNER, datei)).size).toBeLessThan(art === 'av1' ? 1_500_000 : 2_600_000);
        // Zeichnung, Film und Ladebewegung passen in das Zeitlimit des Vorhangs
        expect(FILM_FRIST_MS + (k.stuecke.length * 1000) / k.takt + 800).toBeLessThan(INTRO_ZEITLIMIT_MS);
      });
    }
  }
});
