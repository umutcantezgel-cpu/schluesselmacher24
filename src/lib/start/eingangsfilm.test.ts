import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { AUF_KLASSE, INTRO_KLASSE, INTRO_ZEITLIMIT_MS } from '@/lib/bewegung';

import { EINGANGSKRIPT, FILM_FRIST_MS, FILM_FRUEHESTENS_MS, FILM_ORDNER, FILM_QUER, TUER_FRIST_MS, TUER_FRUEHESTENS_MS } from './eingangsfilm';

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
    style: {} as Record<string, string>,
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
  let geparst = () => {};
  const bilder: (() => void)[] = [];
  const bild = () => ({ getBoundingClientRect: () => ({ top: 200 }), decode: () => new Promise<void>((fertig) => bilder.push(fertig)) });
  /** Kachelbild unter dem ersten Bildschirm: Es lädt erst beim Blättern und darf die Türen nicht aufhalten (A-201). */
  const spaetesBild = { getBoundingClientRect: () => ({ top: 900 }), decode: () => new Promise<void>(() => {}) };
  new Function('document', 'self', 'navigator', 'performance', 'HTMLCanvasElement', 'Worker', 'MutationObserver', 'setTimeout', 'matchMedia', 'innerHeight', EINGANGSKRIPT)(
    {
      documentElement: html,
      hidden: verborgen,
      createElement: () => leinwand,
      addEventListener: (_: string, fn: () => void) => (geparst = fn),
      querySelectorAll: () => [bild(), bild(), spaetesBild],
      fonts: { ready: Promise.resolve() },
    },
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
    800,
  );
  return {
    klassen,
    zeitgeber,
    angehaengt,
    stil,
    attribute,
    leinwand,
    spieler,
    vor: (ms: number) => (jetzt = 100 + ms),
    klasseWeg: () => (klassen.delete(INTRO_KLASSE), beobachter()),
    /** Hero fertig: HTML gelesen, alle Bilder dekodiert. */
    heroDa: async () => {
      geparst();
      bilder.forEach((fertig) => fertig());
      await new Promise((f) => setTimeout(f));
    },
    tueren: () => [stil.get('--vorhang-loesen'), stil.get('--vorhang-heben')],
  };
}

const zeiten = (ms: number) => [`${ms}ms`, `${ms + 350}ms`];

describe('EINGANGSKRIPT: Türen warten auf den Hero (A-198)', () => {
  it('ohne Vorhang rührt es nichts an', () => {
    expect(lauf({ klasse: false }).stil.size).toBe(0);
  });

  it('öffnet zuerst nur zur spätesten Zeit, mit fertigem Hero sofort, aber nie vor dem Ende der Zeichnung', async () => {
    const schnell = lauf({ dekodierer: false });
    expect(schnell.tueren()).toEqual(zeiten(TUER_FRIST_MS));
    schnell.vor(300);
    await schnell.heroDa();
    expect(schnell.tueren()).toEqual(zeiten(TUER_FRUEHESTENS_MS));
    const langsam = lauf({ dekodierer: false });
    langsam.vor(2100);
    await langsam.heroDa();
    expect(langsam.tueren()).toEqual(zeiten(2160));
  });

  it('kommt der Hero erst kurz vor oder nach der Frist, bleibt es bei ihr', async () => {
    const l = lauf({ dekodierer: false });
    l.vor(TUER_FRIST_MS + 200);
    await l.heroDa();
    expect(l.tueren()).toEqual(zeiten(TUER_FRIST_MS));
  });

  it('wartet auf den Film und öffnet selbst, sobald er ausfällt; danach übernimmt kein Film mehr', async () => {
    const l = lauf();
    await l.heroDa();
    expect(l.tueren()).toEqual(zeiten(TUER_FRIST_MS));
    l.vor(1300);
    l.spieler[0].onmessage?.({ data: 'aus' });
    expect(l.tueren()).toEqual(zeiten(1360));
    l.spieler[0].onmessage?.({ data: 'bereit' });
    l.zeitgeber.at(-1)!.fn();
    expect(l.angehaengt).toEqual([]);
  });
});

describe('EINGANGSKRIPT: Film (A-198)', () => {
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
    expect(l.spieler[0].nachrichten.at(-1)).toBe('los');
    // Die Zeichnung verschwindet unter dem Metall (640 ms) und vor den Türen im Film (240 ms + 2,36 s nach dem Start)
    const weg = Number(l.stil.get('--vorhang-heben')!.replace('ms', '')) + 750 - FILM_FRUEHESTENS_MS;
    expect(weg).toBeGreaterThan(640);
    expect(weg).toBeLessThan(2600);
    expect(l.stil.get('--vorhang-loesen')).toBe('9000ms');
    // Tipper fängt die Leinwand ab, bis der Hero im Spalt zu sehen ist
    expect(l.leinwand.style.pointerEvents).toBeUndefined();
    const frei = l.zeitgeber.at(-1)!;
    expect(frei.ms).toBeGreaterThan(2600);
    frei.fn();
    expect(l.leinwand.style.pointerEvents).toBe('none');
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
    expect(kaputt.angehaengt).toEqual([]);
  });

  it('nach einer Berührung beginnt kein Film mehr; ist der Vorhang ausgeblendet, endet er', () => {
    const vorher = lauf();
    vorher.klassen.add(AUF_KLASSE);
    vorher.vor(800);
    vorher.spieler[0].onmessage?.({ data: 'bereit' });
    vorher.zeitgeber.at(-1)!.fn();
    expect(vorher.angehaengt).toEqual([]);
    const l = lauf();
    l.vor(800);
    l.spieler[0].onmessage?.({ data: 'bereit' });
    l.zeitgeber.at(-1)!.fn();
    l.klassen.add(AUF_KLASSE);
    expect(l.leinwand.weg).toBe(false);
    l.klasseWeg();
    expect(l.leinwand.weg).toBe(true);
    expect(l.spieler[0].beendet).toBe(true);
  });

  it('speichert nichts im Gerät und fragt keinen Zwischenspeicher ab', () => {
    expect(EINGANGSKRIPT).not.toMatch(/Storage|cookie|caches|indexedDB/);
    expect(readFileSync(join(ORDNER, 'film.js'), 'utf8')).not.toMatch(/Storage|cookie|caches|indexedDB/);
    expect(EINGANGSKRIPT).not.toContain('</');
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
        // Zeichnung, Film und Ausklang passen in das Zeitlimit des Vorhangs
        expect(FILM_FRIST_MS + (k.stuecke.length * 1000) / k.takt + 800).toBeLessThan(INTRO_ZEITLIMIT_MS);
      });
    }
  }
});
