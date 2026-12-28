import { afterEach, describe, expect, it, vi } from 'vitest';

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import {
  BEWEGUNG_SCHLUESSEL,
  AUF_KLASSE,
  EINSTIEG_KLASSE,
  INTRO_ABBRUCH_MS,
  INTRO_KLASSE,
  INTRO_ZEITLIMIT_MS,
  INTROSKRIPT,
  START_KLASSE,
  START_ZEITLIMIT_MS,
  STARTSKRIPT,
  bewegungAusWahl,
  bewegungReduziert,
  scrollVerhalten,
} from './bewegung';

function fensterMit(reduziert: boolean) {
  vi.stubGlobal('window', {
    matchMedia: (anfrage: string) => ({ matches: anfrage === '(prefers-reduced-motion: reduce)' && reduziert }),
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('scrollVerhalten', () => {
  it('scrollt sanft, wenn Bewegung erlaubt ist', () => {
    expect(scrollVerhalten(false)).toBe('smooth');
  });

  it('springt sofort bei „Bewegung reduzieren“', () => {
    expect(scrollVerhalten(true)).toBe('auto');
  });

  it('liest die Einstellung des Browsers, wenn nichts übergeben wird', () => {
    fensterMit(true);
    expect(bewegungReduziert()).toBe(true);
    expect(scrollVerhalten()).toBe('auto');

    fensterMit(false);
    expect(bewegungReduziert()).toBe(false);
    expect(scrollVerhalten()).toBe('smooth');
  });

  it('bewegt ohne Browser nichts', () => {
    expect(typeof window).toBe('undefined');
    expect(bewegungReduziert()).toBe(true);
    expect(scrollVerhalten()).toBe('auto');
  });
});

describe('bewegungAusWahl', () => {
  it('nimmt eine gültige Wahl im Gerät, sonst die Systemeinstellung', () => {
    expect(bewegungAusWahl('an', true)).toBe('an');
    expect(bewegungAusWahl('ruhig', false)).toBe('ruhig');
    expect(bewegungAusWahl(null, true)).toBe('ruhig');
    expect(bewegungAusWahl(undefined, false)).toBe('an');
    expect(bewegungAusWahl('vielleicht', false)).toBe('an');
  });
});

/** Führt das Startskript mit erfundenen Browser-Objekten aus. */
function starte({ gespeichert, reduziert, speicherFehler = false, alles = false }: {
  gespeichert?: string | null;
  reduziert: boolean;
  speicherFehler?: boolean;
  alles?: boolean;
}) {
  const attribute: Record<string, string> = {};
  const klassen = new Set<string>();
  const zeitgeber: Array<{ fn: () => void; ms: number }> = [];
  const html = {
    setAttribute: (n: string, w: string) => { attribute[n] = w; },
    classList: { add: (k: string) => klassen.add(k), remove: (k: string) => klassen.delete(k) },
  };
  const speicher = {
    getItem: (k: string) => {
      if (speicherFehler) throw new Error('gesperrt');
      return k === BEWEGUNG_SCHLUESSEL ? (gespeichert ?? null) : null;
    },
  };
  const fenster = {
    matchMedia: (anfrage: string) => {
      if (alles) throw new Error('kein matchMedia');
      return { matches: anfrage === '(prefers-reduced-motion: reduce)' && reduziert };
    },
  };
  new Function('document', 'localStorage', 'window', 'setTimeout', STARTSKRIPT)(
    { documentElement: html },
    speicher,
    fenster,
    (fn: () => void, ms: number) => zeitgeber.push({ fn, ms }),
  );
  return { attribute, klassen, zeitgeber };
}

describe('STARTSKRIPT', () => {
  it('setzt die gespeicherte Wahl vor dem ersten Rendern', () => {
    expect(starte({ gespeichert: 'an', reduziert: true }).attribute['data-bewegung']).toBe('an');
    expect(starte({ gespeichert: 'ruhig', reduziert: false }).attribute['data-bewegung']).toBe('ruhig');
  });

  it('folgt ohne Wahl der Systemeinstellung', () => {
    expect(starte({ reduziert: true }).attribute['data-bewegung']).toBe('ruhig');
    expect(starte({ reduziert: false }).attribute['data-bewegung']).toBe('an');
  });

  it('nimmt bei gesperrtem Speicher die Systemeinstellung und bei jedem Fehler die ruhige Fassung', () => {
    expect(starte({ reduziert: false, speicherFehler: true }).attribute['data-bewegung']).toBe('an');
    expect(starte({ reduziert: false, speicherFehler: true, alles: true }).attribute['data-bewegung']).toBe('ruhig');
  });

  it('setzt die Startklasse nur bei Bewegung und nimmt sie spätestens nach 2 s weg', () => {
    const an = starte({ reduziert: false });
    expect(an.klassen.has(START_KLASSE)).toBe(true);
    expect(an.zeitgeber).toHaveLength(1);
    expect(an.zeitgeber[0].ms).toBe(START_ZEITLIMIT_MS);
    expect(START_ZEITLIMIT_MS).toBeLessThanOrEqual(2000);
    an.zeitgeber[0].fn();
    expect(an.klassen.has(START_KLASSE)).toBe(false);
    const ruhig = starte({ reduziert: true });
    expect(ruhig.klassen.size).toBe(0);
    expect(ruhig.zeitgeber).toHaveLength(0);
  });

  it('bleibt klein und hat eine feste Prüfsumme (für eine spätere CSP mit Hash)', () => {
    expect(STARTSKRIPT.length).toBeLessThan(700);
    const pruefsumme = createHash('sha256').update(STARTSKRIPT).digest('base64');
    expect(pruefsumme).toBe('qCEkOCiIvf9hq/BzIpAc0gRp+OahB7RC/laL4EU10ZA=');
  });
});

/** Führt das Intro-Skript mit erfundenen Browser-Objekten aus (A-176). */
function intro({
  bewegung = 'an',
  pfad = '/',
  art = 'navigate',
  herkunft = '',
  fehler = false,
}: { bewegung?: string; pfad?: string; art?: string | null; herkunft?: string; fehler?: boolean } = {}) {
  const klassen = new Set<string>();
  const hoerer = new Map<string, (e: object) => void>();
  const zeitgeber: Array<{ fn: () => void; ms: number }> = [];
  const dokument = {
    documentElement: {
      getAttribute: (n: string) => (n === 'data-bewegung' ? bewegung : null),
      classList: {
        add: (...k: string[]) => k.forEach((x) => klassen.add(x)),
        remove: (...k: string[]) => k.forEach((x) => klassen.delete(x)),
      },
    },
    referrer: herkunft,
  };
  const leistung = {
    getEntriesByType: () => {
      if (fehler) throw new Error('keine Messung');
      return art ? [{ type: art }] : [];
    },
  };
  new Function('document', 'location', 'performance', 'addEventListener', 'removeEventListener', 'setTimeout', INTROSKRIPT)(
    dokument,
    { pathname: pfad, origin: 'https://www.schluesselmacher24.de' },
    leistung,
    (typ: string, fn: (e: object) => void) => hoerer.set(typ, fn),
    (typ: string) => hoerer.delete(typ),
    (fn: () => void, ms: number) => zeitgeber.push({ fn, ms }),
  );
  return { klassen, hoerer, zeitgeber };
}

describe('INTROSKRIPT (A-176)', () => {
  it('zeigt den Vorhang beim Aufruf der Startseite von außen, nur bei Bewegung „an“', () => {
    expect(intro().klassen.has(INTRO_KLASSE)).toBe(true);
    expect(intro({ herkunft: 'https://www.google.de/' }).klassen.has(INTRO_KLASSE)).toBe(true);
    expect(intro({ art: null }).klassen.has(INTRO_KLASSE)).toBe(true);
    expect(intro({ bewegung: 'ruhig' }).klassen.size).toBe(0);
  });

  it('nicht auf anderen Seiten, nicht beim Neuladen oder Zurück, nicht von eigenen Seiten, nicht bei Fehlern', () => {
    expect(intro({ pfad: '/autoschluessel' }).klassen.size).toBe(0);
    expect(intro({ art: 'reload' }).klassen.size).toBe(0);
    expect(intro({ art: 'back_forward' }).klassen.size).toBe(0);
    expect(intro({ herkunft: 'https://www.schluesselmacher24.de/shop' }).klassen.size).toBe(0);
    expect(intro({ fehler: true }).klassen.size).toBe(0);
  });

  it('jede Berührung, Taste oder Scrollbewegung blendet den Vorhang weich aus (A-198)', () => {
    const lauf = intro();
    expect([...lauf.hoerer.keys()].sort()).toEqual(['keydown', 'pointerdown', 'touchstart', 'wheel']);
    lauf.hoerer.get('wheel')?.({ type: 'wheel', target: {} });
    expect(lauf.hoerer.size).toBe(0);
    expect([...lauf.klassen].sort()).toEqual([AUF_KLASSE, EINSTIEG_KLASSE, INTRO_KLASSE].sort());
    const ende = lauf.zeitgeber.at(-1)!;
    expect(ende.ms).toBe(INTRO_ABBRUCH_MS);
    ende.fn();
    // Der Hero bleibt bis zum Zeitlimit „fertig“, sonst liefe seine Ladebewegung mitten im Blick von vorn
    expect([...lauf.klassen]).toEqual([EINSTIEG_KLASSE]);
    lauf.zeitgeber[0].fn();
    expect(lauf.klassen.size).toBe(0);
  });

  it('Antippen des Vorhangs löst keinen Verweis darunter aus; das nächste Antippen wirkt (A-198)', () => {
    const vorhang = { closest: (s: string) => (s.includes('.sm24-vorhang') && s.includes('.sm24-film-leinwand') ? {} : null) };
    const klick = () => {
      const e = { type: 'click', verhindert: 0, preventDefault: () => (e.verhindert += 1), stopPropagation: () => (e.verhindert += 1) };
      return e;
    };
    const lauf = intro();
    lauf.hoerer.get('pointerdown')?.({ type: 'pointerdown', target: vorhang });
    expect([...lauf.hoerer.keys()].sort()).toEqual(['click', 'keydown', 'pointerdown']);
    const erster = klick();
    lauf.hoerer.get('click')?.(erster);
    expect(erster.verhindert).toBe(2);
    expect(lauf.hoerer.size).toBe(0);
    // Wischen statt Tippen: kein Klick; die nächste Berührung hebt die Sperre auf
    const gewischt = intro();
    gewischt.hoerer.get('pointerdown')?.({ type: 'pointerdown', target: vorhang });
    gewischt.hoerer.get('pointerdown')?.({ type: 'pointerdown', target: {} });
    expect(gewischt.hoerer.size).toBe(0);
    // Türen schon offen: Das Antippen trifft die Seite selbst und wirkt sofort
    const offen = intro();
    offen.hoerer.get('pointerdown')?.({ type: 'pointerdown', target: { closest: () => null } });
    expect(offen.hoerer.size).toBe(0);
  });

  it('endet ohne Berührung nach dem Zeitlimit', () => {
    const still = intro();
    expect(still.zeitgeber).toEqual([{ fn: expect.any(Function), ms: INTRO_ZEITLIMIT_MS }]);
    still.zeitgeber[0].fn();
    expect(still.klassen.size).toBe(0);
    expect(still.hoerer.size).toBe(0);
  });

  it('speichert nichts im Gerät', () => {
    expect(INTROSKRIPT).not.toMatch(/Storage|cookie/);
  });
});

describe('Scrollen im Quelltext', () => {
  // A-165: Der Berater scrollte fest „smooth“ und überging so den Schalter und die Systemeinstellung.
  it('kein fest eingebautes sanftes Scrollen; alles über scrollVerhalten()', () => {
    const wurzel = join(__dirname, '..');
    const dateien = readdirSync(wurzel, { recursive: true, encoding: 'utf8' }).filter(
      (d) => /\.(ts|tsx)$/.test(d) && !/\.test\.(ts|tsx)$/.test(d) && !d.endsWith(join('lib', 'bewegung.ts')),
    );
    expect(dateien.length).toBeGreaterThan(100);
    const treffer = dateien.filter((d) => /behavior:\s*['"]smooth['"]/.test(readFileSync(join(wurzel, d), 'utf8')));
    expect(treffer).toEqual([]);
  });
});
