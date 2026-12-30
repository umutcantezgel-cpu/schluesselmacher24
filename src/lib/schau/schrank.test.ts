// @vitest-environment happy-dom
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FILM_FRIST_MS, FILM_QUER, spieleSchrank, type SchrankStand } from './schrank';

const ORDNER = join(process.cwd(), 'public', 'schau', 'eingang-1');

function kopf(datei: string) {
  const d = readFileSync(join(ORDNER, datei));
  const n = d.readUInt32LE(0);
  return { ...(JSON.parse(d.subarray(4, 4 + n).toString('utf8')) as { codec: string; breite: number; hoehe: number; bild: number; takt: number; stuecke: number[] }), daten: d.length - 4 - n };
}

const spielerListe: Spieler[] = [];
class Spieler {
  nachrichten: unknown[] = [];
  beendet = false;
  onmessage?: (m: { data: string }) => void;
  onerror?: () => void;
  constructor(public adresse: string) {
    spielerListe.push(this);
  }
  postMessage(m: unknown) {
    this.nachrichten.push(m);
  }
  terminate() {
    this.beendet = true;
  }
}

describe('Schlüsselschrank auf Knopfdruck (A-203)', () => {
  let staende: SchrankStand[];
  const leinwand = () => document.querySelector('.sm24-film-leinwand');

  beforeEach(() => {
    vi.useFakeTimers();
    spielerListe.length = 0;
    staende = [];
    vi.stubGlobal('Worker', Spieler);
    vi.stubGlobal('VideoDecoder', class {});
    vi.stubGlobal('matchMedia', (anfrage: string) => ({ matches: anfrage === FILM_QUER }));
    HTMLCanvasElement.prototype.transferControlToOffscreen = () => 'flaeche' as unknown as OffscreenCanvas;
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    document.body.innerHTML = '';
  });
  const start = () => ({ raeumeAuf: spieleSchrank((s) => staende.push(s)), spieler: spielerListe[0] });

  it('legt die Leinwand erst mit dem ersten Bild über die Seite, spielt einmal und räumt auf', () => {
    const { spieler } = start();
    expect(spieler.adresse).toBe('/schau/eingang-1/film.js');
    expect(spieler.nachrichten).toEqual([{ leinwand: 'flaeche', format: 'quer', frist: FILM_FRIST_MS }]);
    expect(leinwand()).toBeNull();
    spieler.onmessage?.({ data: 'bereit' });
    expect(leinwand()?.getAttribute('aria-hidden')).toBe('true');
    expect(spieler.nachrichten.at(-1)).toBe('los');
    spieler.onmessage?.({ data: 'ende' });
    expect(leinwand()).toBeNull();
    expect(spieler.beendet).toBe(true);
    expect(staende).toEqual(['laeuft', 'ende']);
  });

  it('eine Berührung oder Taste beendet den Film sofort, davor stört sie das Laden nicht', () => {
    const { spieler } = start();
    window.dispatchEvent(new Event('keydown'));
    expect(staende).toEqual([]);
    spieler.onmessage?.({ data: 'bereit' });
    window.dispatchEvent(new Event('keydown'));
    expect(leinwand()).toBeNull();
    expect(spieler.beendet).toBe(true);
    window.dispatchEvent(new Event('pointerdown'));
    expect(staende).toEqual(['laeuft', 'ende']);
  });

  it('meldet „aus“, wenn das Gerät, das Laden oder der Spieler versagt', () => {
    start().spieler.onmessage?.({ data: 'aus' });
    expect(staende).toEqual(['aus']);
    spielerListe.length = 0;
    const stumm = start();
    vi.advanceTimersByTime(FILM_FRIST_MS + 1000);
    expect(staende).toEqual(['aus', 'aus']);
    expect(stumm.spieler.beendet).toBe(true);
    vi.unstubAllGlobals();
    spielerListe.length = 0;
    spieleSchrank((s) => staende.push(s));
    expect(staende).toEqual(['aus', 'aus', 'aus']);
    expect(spielerListe).toEqual([]);
  });

  it('verlässt man die Seite, endet der Film ohne Meldung', () => {
    const { spieler, raeumeAuf } = start();
    spieler.onmessage?.({ data: 'bereit' });
    raeumeAuf();
    expect(leinwand()).toBeNull();
    expect(spieler.beendet).toBe(true);
    expect(staende).toEqual(['laeuft']);
  });

  it('der Spieler speichert nichts im Gerät', () => {
    expect(readFileSync(join(ORDNER, 'film.js'), 'utf8')).not.toMatch(/Storage|cookie|caches|indexedDB/);
  });
});

describe('Schlüsselschrank: Dateien', () => {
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
        // Kurz genug, dass niemand auf die Seite wartet
        expect((k.stuecke.length * 1000) / k.takt).toBeLessThan(4000);
      });
    }
  }
});
