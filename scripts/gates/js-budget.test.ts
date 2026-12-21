import { afterAll, describe, expect, it } from 'vitest';
import { gzipSync } from 'node:zlib';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  istHauptprogramm as istBudgetHauptprogramm,
  laufe as laufeBudget,
  messeRouten,
  neueGrundlinie,
  pruefeAnstieg,
  TOLERANZ_BYTE,
} from './js-budget.mjs';
import { gzipGroesse, referenzPuffer, zlibFingerabdruck } from './zlib-fingerabdruck.mjs';

/**
 * Chunks im Test selbst: deterministische Pseudozufallsbytes, die gzip kaum verkleinert. So liegen die
 * gemessenen Größen im Kilobyte-Bereich wie bei echten Chunks, und Abweichungen von 500 bis 5000 Byte sind
 * im Test sinnvoll abbildbar.
 */
const chunk = (seed: number) => {
  const puffer = Buffer.alloc(20000);
  let zustand = seed;
  for (let i = 0; i < puffer.length; i += 1) {
    zustand = (zustand * 1103515245 + 12345) & 0x7fffffff;
    puffer[i] = (zustand >>> 16) & 0xff;
  }
  return puffer;
};
const CHUNKS: Record<string, Buffer> = {
  '.next/static/chunks/a.js': chunk(1),
  '.next/static/chunks/b.js': chunk(2),
};
const lesen = (pfad: string) => {
  const inhalt = CHUNKS[pfad];
  if (!inhalt) throw new Error(`Chunk fehlt: ${pfad}`);
  return inhalt;
};
/** Ausgabe der Größe wie im Lauf (eine Nachkommastelle, deutsches Komma). */
const kb = (byte: number) => `${(byte / 1024).toFixed(1).replace('.', ',')} KB`;

const temporaer: string[] = [];
afterAll(() => {
  for (const ordner of temporaer) rmSync(ordner, { recursive: true, force: true });
});
function neuerOrdner(praefix: string) {
  const ordner = mkdtempSync(join(tmpdir(), praefix));
  temporaer.push(ordner);
  return ordner;
}

/**
 * Testaufbau auf der Platte: Chunks unter einer Wurzel und eine Stats-Datei mit zwei Routen. Liefert die
 * echte Messung dazu. Die Grundlinie schreibt der jeweilige Test selbst.
 */
function aufbau() {
  const wurzel = neuerOrdner('sm24-budget-');
  for (const [pfad, inhalt] of Object.entries(CHUNKS)) {
    mkdirSync(join(wurzel, pfad, '..'), { recursive: true });
    writeFileSync(join(wurzel, pfad), inhalt);
  }
  const stats = [
    { route: '/', firstLoadChunkPaths: ['.next/static/chunks/a.js', '.next/static/chunks/b.js'] },
    { route: '/kontakt', firstLoadChunkPaths: ['.next/static/chunks/a.js'] },
  ];
  const statsPfad = join(wurzel, 'stats.json');
  writeFileSync(statsPfad, JSON.stringify(stats));
  const messung = messeRouten(stats, (pfad: string) => readFileSync(join(wurzel, pfad)));
  return {
    messung,
    pfade: { stats: statsPfad, grundlinie: join(wurzel, 'grundlinie.json'), wurzel },
  };
}

/**
 * Schreibt eine Grundlinie mit aktueller zlib-Version und passendem Fingerabdruck; `zusatz` überschreibt
 * Felder für Sonderfälle.
 */
function schreibeGrundlinie(pfad: string, routen: Record<string, unknown>, zusatz: Record<string, unknown> = {}) {
  writeFileSync(
    pfad,
    JSON.stringify({
      stand: 'test',
      zlib: process.versions.zlib,
      zlibFingerabdruck: zlibFingerabdruck(),
      routen,
      begruendungen: [],
      ...zusatz,
    }),
  );
}

describe('JS-Budget: Messung', () => {
  it('summiert gzip-Größen je Route und lässt /admin und /api aus', () => {
    const stats = [
      { route: '/', firstLoadChunkPaths: ['.next/static/chunks/a.js', '.next/static/chunks/b.js'] },
      { route: '/kontakt', firstLoadChunkPaths: ['.next/static/chunks/a.js'] },
      { route: '/admin/[[...segments]]', firstLoadChunkPaths: ['.next/static/chunks/a.js'] },
      { route: '/api/[...slug]', firstLoadChunkPaths: ['.next/static/chunks/b.js'] },
    ];
    const a = gzipSync(CHUNKS['.next/static/chunks/a.js'], { level: 9 }).length;
    const b = gzipSync(CHUNKS['.next/static/chunks/b.js'], { level: 9 }).length;
    expect(gzipGroesse(CHUNKS['.next/static/chunks/a.js'])).toBe(a);
    expect(messeRouten(stats, lesen)).toEqual({ '/': a + b, '/kontakt': a });
  });
});

describe('JS-Budget: Ratsche', () => {
  const grundlinie = { '/': 10000, '/kontakt': 5000 };

  it('lässt einen Anstieg bis genau Grundlinie + Toleranz zu', () => {
    const befund = pruefeAnstieg({ '/': 10000 + TOLERANZ_BYTE, '/kontakt': 5000 }, grundlinie);
    expect(befund.anstiege).toEqual([]);
  });

  it('meldet einen Anstieg ab einem Byte über der Toleranz', () => {
    const befund = pruefeAnstieg({ '/': 10000 + TOLERANZ_BYTE + 1, '/kontakt': 5000 }, grundlinie);
    expect(befund.anstiege).toEqual([{ route: '/', grundlinie: 10000, messung: 10000 + TOLERANZ_BYTE + 1 }]);
  });

  it('senkt Werte, hebt sie aber bei der Aktualisierung nie an', () => {
    expect(neueGrundlinie({ '/': 9000, '/kontakt': 12000 }, grundlinie)).toEqual({ '/': 9000, '/kontakt': 5000 });
  });

  it('nimmt eine neue Route nur als Hinweis auf und fügt sie bei der Aktualisierung hinzu', () => {
    const messung = { '/': 10000, '/kontakt': 5000, '/neu': 3000 };
    const befund = pruefeAnstieg(messung, grundlinie);
    expect(befund.anstiege).toEqual([]);
    expect(befund.neu).toEqual(['/neu']);
    expect(neueGrundlinie(messung, grundlinie)).toEqual({ '/': 10000, '/kontakt': 5000, '/neu': 3000 });
  });

  it('meldet eine Grundlinien-Route, die der Build nicht mehr liefert, nur als Hinweis', () => {
    const befund = pruefeAnstieg({ '/': 10000 }, grundlinie);
    expect(befund.fehlend).toEqual(['/kontakt']);
    expect(befund.anstiege).toEqual([]);
  });

  it('meldet Routen, die mehr als die Toleranz unter der Grundlinie liegen, nur als Hinweis', () => {
    const befund = pruefeAnstieg({ '/': 10000 - TOLERANZ_BYTE - 1, '/kontakt': 5000 - TOLERANZ_BYTE }, grundlinie);
    expect(befund.gesenkt).toEqual([['/', 10000 - TOLERANZ_BYTE - 1]]);
    expect(befund.anstiege).toEqual([]);
  });
});

describe('JS-Budget: Lauf mit Platte', () => {
  it('hebt nur die Route über der Toleranz an und hält Alt- und Neuwert mit Begründung fest', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] - 2000, '/kontakt': messung['/kontakt'] - 500 });
    const lauf = laufeBudget(['--anstieg-erlauben', 'Neuer Baustein'], pfade);
    expect(lauf.code).toBe(0);
    expect(lauf.zeilen[0]).toBe('Angehoben, Begründung gespeichert: 1 Route(n).');
    const neu = JSON.parse(readFileSync(pfade.grundlinie, 'utf8'));
    expect(neu.routen['/']).toBe(messung['/']);
    // Innerhalb der Toleranz bleibt der alte Wert: nur Überschreitungen werden angehoben.
    expect(neu.routen['/kontakt']).toBe(messung['/kontakt'] - 500);
    expect(neu.begruendungen).toHaveLength(1);
    expect(neu.begruendungen[0].begruendung).toBe('Neuer Baustein');
    expect(neu.begruendungen[0].anstiege).toEqual([{ route: '/', von: messung['/'] - 2000, auf: messung['/'] }]);
  });

  it('nennt bei --anstieg-erlauben jede angehobene Route alt → neu', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] - 2000, '/kontakt': messung['/kontakt'] });
    const lauf = laufeBudget(['--anstieg-erlauben', 'Neuer Baustein'], pfade);
    expect(lauf.zeilen).toContain(`  /: ${kb(messung['/'] - 2000)} → ${kb(messung['/'])}`);
  });

  it('bricht mit Exit 2 ab, wenn keine Route über Grundlinie + Toleranz liegt, und schreibt nichts', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'], '/kontakt': messung['/kontakt'] });
    const vorher = readFileSync(pfade.grundlinie, 'utf8');
    const lauf = laufeBudget(['--anstieg-erlauben', 'Nichts'], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen[0]).toContain('nichts zu erlauben');
    expect(readFileSync(pfade.grundlinie, 'utf8')).toBe(vorher);
  });

  it('weist eine leere, eine mit „--“ beginnende und eine fehlende Begründung mit Exit 2 ab', () => {
    const { pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': 1, '/kontakt': 1 });
    for (const argumente of [['--anstieg-erlauben', '   '], ['--anstieg-erlauben', '--aktualisieren'], ['--anstieg-erlauben']]) {
      expect(laufeBudget(argumente, pfade).code).toBe(2);
    }
  });

  it('weist wiederholte Schalter mit Exit 2 ab und schreibt nichts', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] - 2000, '/kontakt': messung['/kontakt'] }, { zlibFingerabdruck: 1 });
    const vorher = readFileSync(pfade.grundlinie, 'utf8');
    const wiederholt = [
      ['--neu-messen', 'a', '--neu-messen', 'b'],
      ['--anstieg-erlauben', 'a', '--anstieg-erlauben', 'b'],
      ['--aktualisieren', '--aktualisieren'],
    ];
    for (const argumente of wiederholt) {
      const lauf = laufeBudget(argumente, pfade);
      expect(lauf.code).toBe(2);
      expect(lauf.zeilen[0]).toMatch(/nur einmal angeben\.$/);
    }
    expect(readFileSync(pfade.grundlinie, 'utf8')).toBe(vorher);
  });

  it('erzeugt einen festen, wiederholbaren Fingerabdruck aus einem festen Referenzbild', () => {
    expect(referenzPuffer()).toEqual(referenzPuffer());
    expect(referenzPuffer()).toHaveLength(65536);
    expect(Number.isInteger(zlibFingerabdruck())).toBe(true);
    expect(zlibFingerabdruck()).toBe(zlibFingerabdruck());
  });

  it('lässt eine andere zlib-Version bei gleichem Fingerabdruck zu und meldet nur einen Hinweis', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'], '/kontakt': messung['/kontakt'] }, { zlib: 'alt-0.0' });
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(0);
    expect(lauf.zeilen[0]).toBe(`Hinweis: zlib-Version alt-0.0 → ${process.versions.zlib}, Fingerabdruck gleich.`);
  });

  it('bricht mit Exit 2 ab, wenn der Fingerabdruck abweicht, und schreibt mit keinem Schalter außer --neu-messen', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] - 5000, '/kontakt': messung['/kontakt'] }, { zlibFingerabdruck: 1 });
    const vorher = readFileSync(pfade.grundlinie, 'utf8');
    const meldung = `zlib verhält sich anders (Fingerabdruck 1 → ${zlibFingerabdruck()}), Grundlinie mit --neu-messen "<Begründung>" neu setzen.`;
    for (const argumente of [[], ['--aktualisieren'], ['--anstieg-erlauben', 'Test']]) {
      const lauf = laufeBudget(argumente, pfade);
      expect(lauf.code).toBe(2);
      expect(lauf.zeilen).toEqual([meldung]);
    }
    expect(readFileSync(pfade.grundlinie, 'utf8')).toBe(vorher);
  });

  it('meldet eine Grundlinie ohne Fingerabdruck als abweichend, auch wenn die Version stimmt', () => {
    const { pfade } = aufbau();
    writeFileSync(pfade.grundlinie, JSON.stringify({ zlib: process.versions.zlib, routen: { '/': 1 } }));
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen[0]).toContain('Fingerabdruck nicht festgehalten');
  });

  it('schreibt mit --neu-messen Routen, zlib und Fingerabdruck neu und legt die Begründung ab', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': 1, '/kontakt': 1 }, { zlib: 'alt-0.0', zlibFingerabdruck: 1 });
    const lauf = laufeBudget(['--neu-messen', 'Testlauf'], pfade);
    expect(lauf.code).toBe(0);
    const neu = JSON.parse(readFileSync(pfade.grundlinie, 'utf8'));
    expect(neu.routen).toEqual(messung);
    expect(neu.zlib).toBe(process.versions.zlib);
    expect(neu.zlibFingerabdruck).toBe(zlibFingerabdruck());
    expect(neu.begruendungen).toHaveLength(1);
    expect(neu.begruendungen[0]).toMatchObject({
      begruendung: 'Testlauf',
      zlib: { von: 'alt-0.0', auf: process.versions.zlib },
      zlibFingerabdruck: { von: 1, auf: zlibFingerabdruck() },
    });
  });

  it('nennt bei --neu-messen jeden Anstieg alt → neu', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] - 2000, '/kontakt': messung['/kontakt'] }, { zlibFingerabdruck: 1 });
    const lauf = laufeBudget(['--neu-messen', 'Neuer Baustein'], pfade);
    expect(lauf.code).toBe(0);
    expect(lauf.zeilen).toContain(`  /: ${kb(messung['/'] - 2000)} → ${kb(messung['/'])}`);
    expect(lauf.zeilen.filter((zeile) => zeile.startsWith('  '))).toHaveLength(1);
  });

  it('verweigert --neu-messen bei gleichem Fingerabdruck mit fester Meldung und lässt die Datei unverändert', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] - 5000, '/kontakt': messung['/kontakt'] });
    const vorher = readFileSync(pfade.grundlinie, 'utf8');
    const lauf = laufeBudget(['--neu-messen', 'Versuch'], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen).toEqual(['Fingerabdruck gleich: Anstiege mit --anstieg-erlauben begründen.']);
    expect(readFileSync(pfade.grundlinie, 'utf8')).toBe(vorher);
  });

  it('nennt bei --neu-messen auch Anstiege unter der Toleranz', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { ...messung, '/': messung['/'] - 1000 }, { zlibFingerabdruck: 1 });
    expect(laufeBudget(['--neu-messen', 'Test'], pfade).code).toBe(0);
    const daten = JSON.parse(readFileSync(pfade.grundlinie, 'utf8'));
    expect(daten.begruendungen[0].anstiege).toEqual([{ route: '/', von: messung['/'] - 1000, auf: messung['/'] }]);
  });

  it('legt eine fehlende Grundlinie nicht ohne Begründung an, auch nicht mit --aktualisieren', () => {
    const { pfade } = aufbau();
    for (const argumente of [[], ['--aktualisieren'], ['--anstieg-erlauben', 'Test']]) {
      const lauf = laufeBudget(argumente, pfade);
      expect(lauf.code).toBe(2);
      expect(lauf.zeilen[0]).toContain('--neu-messen');
      expect(existsSync(pfade.grundlinie)).toBe(false);
    }
  });

  it.each([
    ['kein JSON', 'kaputt'],
    ['leere Liste', '[]'],
    ['Objekt statt Liste', '{}'],
    ['ohne firstLoadChunkPaths', JSON.stringify([{ route: '/' }])],
    ['mit leeren firstLoadChunkPaths', JSON.stringify([{ route: '/', firstLoadChunkPaths: [] }])],
  ])('meldet eine Stats-Datei mit fremder Form mit Exit 2 statt grün (%s)', (_fall, inhalt) => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, messung);
    writeFileSync(pfade.stats, inhalt);
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen[0]).toContain('Stats kaputt');
  });

  it('erlaubt --neu-messen ohne vorhandene Grundlinie und legt sie neu an', () => {
    const { messung, pfade } = aufbau();
    const lauf = laufeBudget(['--neu-messen', 'Erstmessung'], pfade);
    expect(lauf.code).toBe(0);
    const neu = JSON.parse(readFileSync(pfade.grundlinie, 'utf8'));
    expect(neu.routen).toEqual(messung);
    expect(neu.begruendungen[0].begruendung).toBe('Erstmessung');
  });

  it('meldet eine nicht schreibbare Grundlinie mit Exit 2, Pfad und Fehlercode', () => {
    const { pfade } = aufbau();
    const blockade = join(pfade.wurzel, 'keine-ordnung.txt');
    writeFileSync(blockade, 'x');
    const ziel = join(blockade, 'grundlinie.json');
    const lauf = laufeBudget(['--neu-messen', 'Probe'], { ...pfade, grundlinie: ziel });
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen).toEqual([`Grundlinie nicht schreibbar: ${ziel} (ENOTDIR)`]);
  });

  it('weist --neu-messen ohne Begründung oder zusammen mit anderen Schreibschaltern mit Exit 2 ab', () => {
    const { pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': 1, '/kontakt': 1 }, { zlibFingerabdruck: 1 });
    const vorher = readFileSync(pfade.grundlinie, 'utf8');
    const ungueltig = [
      ['--neu-messen'],
      ['--neu-messen', '   '],
      ['--neu-messen', '--aktualisieren'],
      ['--neu-messen', 'Grund', '--aktualisieren'],
      ['--aktualisieren', '--neu-messen', 'Grund'],
      ['--neu-messen', 'Grund', '--anstieg-erlauben', 'Grund'],
    ];
    for (const argumente of ungueltig) {
      expect(laufeBudget(argumente, pfade).code).toBe(2);
    }
    expect(readFileSync(pfade.grundlinie, 'utf8')).toBe(vorher);
  });

  it('schreibt die zlib-Version und den Fingerabdruck bei der Aktualisierung in die Grundlinie', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, messung, { zlib: '0.0.0' });
    expect(laufeBudget(['--aktualisieren'], pfade).code).toBe(0);
    const neu = JSON.parse(readFileSync(pfade.grundlinie, 'utf8'));
    expect(neu.zlib).toBe(process.versions.zlib);
    expect(neu.zlibFingerabdruck).toBe(zlibFingerabdruck());
  });

  it('nennt Routen mehr als die Toleranz unter der Grundlinie als Hinweis, Exit bleibt 0', () => {
    const { messung, pfade } = aufbau();
    schreibeGrundlinie(pfade.grundlinie, { '/': messung['/'] + 5000, '/kontakt': messung['/kontakt'] });
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(0);
    expect(lauf.zeilen).toContain('Hinweis: 1 Route(n) mehr als 1024 Byte unter der Grundlinie – mit --aktualisieren senken.');
  });

  it('meldet eine Grundlinie ohne JSON mit Exit 2', () => {
    const { pfade } = aufbau();
    writeFileSync(pfade.grundlinie, '{ kaputt');
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen[0]).toContain('kein JSON');
  });

  it('meldet eine Grundlinie ohne Objekt „routen“ mit Exit 2', () => {
    const { pfade } = aufbau();
    writeFileSync(pfade.grundlinie, JSON.stringify({ zlib: process.versions.zlib, routen: ['/'] }));
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen[0]).toContain('ohne Objekt „routen“');
  });

  it('meldet einen Routenwert, der keine ganze Byte-Zahl ist, mit Exit 2', () => {
    const { pfade } = aufbau();
    writeFileSync(pfade.grundlinie, JSON.stringify({ zlib: process.versions.zlib, routen: { '/': 'viel' } }));
    const lauf = laufeBudget([], pfade);
    expect(lauf.code).toBe(2);
    expect(lauf.zeilen[0]).toContain('keine ganze Byte-Zahl bei /');
  });

  it('erkennt das Hauptprogramm auch über einen Symlink, nicht aber einen fremden Pfad', () => {
    const ordner = neuerOrdner('sm24-symlink-');
    const modul = new URL('./js-budget.mjs', import.meta.url);
    const link = join(ordner, 'budget-link.mjs');
    symlinkSync(modul, link);
    expect(istBudgetHauptprogramm(link, modul)).toBe(true);
    expect(istBudgetHauptprogramm(join(ordner, 'fehlt.mjs'), modul)).toBe(false);
    expect(istBudgetHauptprogramm(undefined, modul)).toBe(false);
  });
});
