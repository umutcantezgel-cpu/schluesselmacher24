// tore.test.mjs – Selbsttest der Tor-Auswertung (tore.mjs): Lighthouse-Budget und Grundlinie, Ratsche Ladeweg,
// Bildrate und GPU-Hinweis, Schalterprüfung, Hauptprogramm. Kein Server, kein Browser, keine Pakete unter /root.
// Ausführen: sicher.sh --json -- node --test _werkstatt/ausbau/werkzeuge/tore.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  median, budgetPruefen, budgetVerletzungen, leistungGrundlinieVergleichen, LEISTUNG_TOLERANZ,
  toleranzKB, ueberGrenze, unterGrenze, ratschenWert, ratschenVergleichen, ratschenFehlend, ratschenSenken,
  BILDRATE_SCHWELLE, ueberSchwelle, verworfenUndAnteil, ohneGpu, bildrateErgebnis, laufVollstaendig,
  istHauptprogramm, pruefeOptionen,
} from './tore.mjs';

const HIER = fileURLToPath(new URL('./tore.mjs', import.meta.url));

// ---- Median

describe('Median', () => {
  test('ungerade und gerade Anzahl, Nicht-Zahlen werden übergangen', () => {
    assert.equal(median([3, 1, 2]), 2);
    assert.equal(median([4, 1, 3, 2]), 2.5);
    assert.equal(median([5, null, 1, undefined, 3]), 3);
  });
  test('ohne Zahlen: null', () => {
    assert.equal(median([]), null);
    assert.equal(median([null]), null);
  });
});

// ---- Lighthouse

/** Mediane wie statistik() sie liefert; nicht gemessene Werte als null. */
function medianLh({ leistung = 95, a11y = 100, bp = 100, seo = 100, lcp = 2000, cls = 0.05, inp = null } = {}) {
  const m = (wert) => (wert === null ? null : { median: wert });
  return {
    leistung: m(leistung), barrierefreiheit: m(a11y), bestPractices: m(bp), seo: m(seo),
    lcp: m(lcp), cls: m(cls), inp: m(inp),
  };
}
const ergebnis = (ansicht, stat, profil = 'mobil') => ({ ansicht, statistik: stat, pruefungen: budgetPruefen(stat, profil) });
const namen = (liste) => liste.map((v) => v.name).sort();

describe('Lighthouse: festes Budget (--streng)', () => {
  test('eingehalten: keine Verletzung', () => {
    assert.deepEqual(budgetVerletzungen([ergebnis('/', medianLh())]), []);
  });
  test('Grenzwerte gelten als eingehalten (Leistung 90, LCP 2500, CLS 0,1, INP 200)', () => {
    const e = ergebnis('/', medianLh({ leistung: 90, lcp: 2500, cls: 0.1, inp: 200 }));
    assert.deepEqual(budgetVerletzungen([e]), []);
  });
  test('Leistung unter 90, LCP über 2500 ms, CLS über 0,1 und INP über 200 ms sind Verletzungen', () => {
    const e = ergebnis('/', medianLh({ leistung: 89, lcp: 2501, cls: 0.11, inp: 201 }));
    assert.deepEqual(namen(budgetVerletzungen([e])), ['CLS', 'INP', 'LCP', 'Leistung']);
  });
  test('Barrierefreiheit, Best Practices und SEO brauchen 100', () => {
    const e = ergebnis('/', medianLh({ a11y: 99, bp: 100, seo: 97 }));
    assert.deepEqual(namen(budgetVerletzungen([e])), ['Barrierefreiheit', 'SEO']);
  });
  test('nicht gemessener INP (null) ist keine Verletzung', () => {
    assert.deepEqual(budgetVerletzungen([ergebnis('/', medianLh({ inp: null }))]), []);
  });
  test('Desktop prüft Leistung, LCP, CLS und INP nicht', () => {
    const e = ergebnis('/', medianLh({ leistung: 40, lcp: 9000, cls: 0.5, inp: 900 }), 'desktop');
    assert.deepEqual(budgetVerletzungen([e]), []);
  });
  test('Verletzung trägt die Ansicht', () => {
    const [v] = budgetVerletzungen([ergebnis('H02-autoschluessel', medianLh({ seo: 80 }))]);
    assert.equal(v.ansicht, 'H02-autoschluessel');
    assert.equal(v.name, 'SEO');
  });
});

describe('Lighthouse: Grundlinie der Leistung (Toleranz 5 Punkte)', () => {
  const basis = { '/': 96 };
  const lauf = (leistung) => [ergebnis('/', medianLh({ leistung }))];
  test('Toleranz ist 5 Punkte', () => {
    assert.equal(LEISTUNG_TOLERANZ, 5);
  });
  test('genau 5 Punkte darunter gilt noch als innerhalb', () => {
    assert.equal(leistungGrundlinieVergleichen(lauf(91), basis)[0].ok, true);
  });
  test('mehr als 5 Punkte darunter ist ein Rückschritt', () => {
    assert.equal(leistungGrundlinieVergleichen(lauf(90.5), basis)[0].ok, false);
  });
  test('gleich oder besser ist innerhalb', () => {
    assert.equal(leistungGrundlinieVergleichen(lauf(96), basis)[0].ok, true);
    assert.equal(leistungGrundlinieVergleichen(lauf(100), basis)[0].ok, true);
  });
  test('ohne Messung (null) ist das Ergebnis offen, kein Rückschritt', () => {
    const [v] = leistungGrundlinieVergleichen([ergebnis('/', medianLh({ leistung: null }))], basis);
    assert.equal(v.ok, null);
    assert.equal(v.aktuell, null);
  });
  test('Ansicht ohne Grundlinie wird nicht verglichen', () => {
    assert.deepEqual(leistungGrundlinieVergleichen([ergebnis('/shop', medianLh({ leistung: 10 }))], basis), []);
  });
  test('Grundlinie enthält die Ansicht, aber ohne Zahl: kein Vergleich', () => {
    assert.deepEqual(leistungGrundlinieVergleichen(lauf(10), { '/': undefined }), []);
  });
});

// ---- Ladeweg: Ratsche

/** Eine Zeile der Zusammenfassung, wie ladeweg.mjs sie erzeugt (Mediane; FCP null = nicht gemessen). */
const zeile = (ansicht, { fcp = 800, blockierend = 120 } = {}) => ({ ansicht, fcp, blockierendKB: blockierend });

describe('Ladeweg: Toleranz max(5 %, 2 KB)', () => {
  test('Toleranz: 5 % ab 40 KB, darunter 2 KB', () => {
    assert.equal(toleranzKB(100), 5);
    assert.equal(toleranzKB(20), 2);
    assert.equal(toleranzKB(0), 2);
  });
  test('genau an der Grenze ist innerhalb, darüber ein Anstieg', () => {
    assert.equal(ueberGrenze(105, 100), false);
    assert.equal(ueberGrenze(105.01, 100), true);
    assert.equal(ueberGrenze(21.9, 20), false);
    assert.equal(ueberGrenze(22.1, 20), true);
  });
  test('Senkung: erst mehr als die Toleranz darunter', () => {
    assert.equal(unterGrenze(95, 100), false);
    assert.equal(unterGrenze(94.9, 100), true);
  });
});

describe('Ladeweg: Wert der Ratsche', () => {
  test('blockierende Bytes aus dem Median der Läufe', () => {
    assert.equal(ratschenWert(zeile('/', { blockierend: 118.5 })), 118.5);
  });
  test('ohne FCP ist nichts gemessen (null), nicht 0', () => {
    assert.equal(ratschenWert(zeile('/', { fcp: null })), null);
  });
  test('fehlender Wert: null', () => {
    assert.equal(ratschenWert({ ansicht: '/', fcp: 700 }), null);
  });
});

describe('Ladeweg: Vergleich mit der Grundlinie', () => {
  const grundlinie = { routen: { '/': { blockierendKB: 120 } } };

  test('innerhalb der Toleranz (120 · 1,05 = 126)', () => {
    const [v] = ratschenVergleichen([zeile('/', { blockierend: 126 })], grundlinie);
    assert.equal(v.ok, true);
  });
  test('über die Toleranz: Befund', () => {
    const [v] = ratschenVergleichen([zeile('/', { blockierend: 126.5 })], grundlinie);
    assert.equal(v.ok, false);
  });
  test('Senkung ist kein Befund', () => {
    const [v] = ratschenVergleichen([zeile('/', { blockierend: 60 })], grundlinie);
    assert.equal(v.ok, true);
  });
  test('nicht gemessene Route: ok null, kein Befund', () => {
    const [v] = ratschenVergleichen([zeile('/', { fcp: null })], grundlinie);
    assert.equal(v.ok, null);
  });
  test('Route ohne Grundlinie wird übergangen', () => {
    assert.deepEqual(ratschenVergleichen([zeile('/shop', { blockierend: 9999 })], grundlinie), []);
  });
  test('Grundlinie-Route, die im Lauf fehlt: nur als Hinweis', () => {
    assert.deepEqual(ratschenFehlend([zeile('/shop')], grundlinie), ['/']);
    assert.deepEqual(ratschenFehlend([zeile('/')], grundlinie), []);
  });
});

describe('Ladeweg: Grundlinie schreiben (--aktualisieren): nur Senkungen und Ergänzungen', () => {
  const alt = { routen: { '/': { blockierendKB: 120 } } };

  test('Senkung über die Toleranz wird übernommen', () => {
    const { grundlinie, geaendert } = ratschenSenken([zeile('/', { blockierend: 100 })], alt);
    assert.equal(geaendert, true);
    assert.equal(grundlinie.routen['/'].blockierendKB, 100);
  });
  test('Senkung innerhalb der Toleranz (weniger als 6 KB) bleibt', () => {
    const { grundlinie, geaendert } = ratschenSenken([zeile('/', { blockierend: 115 })], alt);
    assert.equal(geaendert, false);
    assert.equal(grundlinie.routen['/'].blockierendKB, 120);
  });
  test('Anstieg wird nicht übernommen', () => {
    const { grundlinie, geaendert } = ratschenSenken([zeile('/', { blockierend: 200 })], alt);
    assert.equal(geaendert, false);
    assert.equal(grundlinie.routen['/'].blockierendKB, 120);
  });
  test('neue Route wird ergänzt, nicht gemessene nicht', () => {
    const { grundlinie, geaendert } = ratschenSenken(
      [zeile('/shop', { blockierend: 80 }), zeile('/kasse', { fcp: null })],
      alt,
    );
    assert.equal(geaendert, true);
    assert.deepEqual(grundlinie.routen['/shop'], { blockierendKB: 80 });
    assert.equal('/kasse' in grundlinie.routen, false);
  });
  test('leere Grundlinie wird angelegt', () => {
    const { grundlinie, geaendert } = ratschenSenken([zeile('/')], { routen: {} });
    assert.equal(geaendert, true);
    assert.equal(grundlinie.werkzeug, 'ladeweg');
    assert.equal(grundlinie.routen['/'].blockierendKB, 120);
  });
  test('die übergebene Grundlinie bleibt unverändert', () => {
    ratschenSenken([zeile('/', { blockierend: 1 })], alt);
    assert.equal(alt.routen['/'].blockierendKB, 120);
  });
});

// ---- Bewegung: Bildrate und GPU

/** Rückgabe rAF-Zeitstempel mit festen Abständen (ms). */
const takt = (abstaende) => abstaende.reduce((liste, d) => [...liste, liste.at(-1) + d], [0]);

describe('Bildrate: verworfene Bilder', () => {
  test('gleichmäßige 60 Hz: nichts verworfen', () => {
    const t = takt([16.67, 16.67, 16.67, 16.67]);
    assert.deepEqual(verworfenUndAnteil(t), { gezeichnet: 5, verworfen: 0, anteil: 0 });
  });
  test('ein Abstand von 50 ms entspricht zwei verworfenen Bildern', () => {
    const r = verworfenUndAnteil([0, 16.67, 66.67]);
    assert.equal(r.verworfen, 2);
    assert.equal(r.gezeichnet, 3);
    assert.equal(Math.round(r.anteil * 10) / 10, 40);
  });
  test('keine Zeitstempel: kein Anteil, keine Division durch 0', () => {
    assert.deepEqual(verworfenUndAnteil([]), { gezeichnet: 0, verworfen: 0, anteil: 0 });
  });
  test('Schwelle 5 %: genau 5 innerhalb, darüber über der Schwelle', () => {
    assert.equal(BILDRATE_SCHWELLE, 5);
    assert.equal(ueberSchwelle(5), false);
    assert.equal(ueberSchwelle(5.1), true);
  });
});

describe('Bildrate: GPU-Hinweis', () => {
  test('Software-Renderer zählt als ohne GPU', () => {
    assert.equal(ohneGpu('Google SwiftShader'), true);
    assert.equal(ohneGpu('llvmpipe (LLVM 15.0.7, 256 bits)'), true);
  });
  test('kein Renderer nachweisbar zählt als ohne GPU', () => {
    assert.equal(ohneGpu(null), true);
  });
  test('Hardware-Renderer zählt nicht als ohne GPU', () => {
    assert.equal(ohneGpu('ANGLE (NVIDIA, NVIDIA GeForce RTX 3060)'), false);
  });
  test('ohne GPU nie ein Urteil: auch unter der Schwelle „nicht bewertbar (Richtwert)“', () => {
    assert.equal(bildrateErgebnis(false, true), 'nicht bewertbar (Richtwert)');
    assert.equal(bildrateErgebnis(true, true), 'nicht bewertbar (Richtwert)');
  });
  test('mit GPU: über oder innerhalb der Schwelle', () => {
    assert.equal(bildrateErgebnis(true, false), 'über Schwelle');
    assert.equal(bildrateErgebnis(false, false), 'innerhalb Schwelle');
  });
});

describe('Ladeweg: Vollständigkeit vor dem Schreiben der Grundlinie', () => {
  test('drei Läufe je Route und kein Fehler: vollständig', () => {
    assert.equal(laufVollstaendig([3, 3], 0), true);
  });
  test('ein technischer Fehler, auch bei genügend Läufen: nicht vollständig', () => {
    assert.equal(laufVollstaendig([3, 3], 1), false);
  });
  test('eine Route mit 1 von 3 Läufen: nicht vollständig, auch ohne gezählten Fehler', () => {
    assert.equal(laufVollstaendig([3, 1], 0), false);
  });
  test('leere Liste von Routen gilt als vollständig (nichts zu schreiben)', () => {
    assert.equal(laufVollstaendig([], 0), true);
  });
});

// ---- Aufrufhilfen

/**
 * Führt pruefeOptionen in einem eigenen Node-Prozess aus, damit der Exit-Code geprüft werden kann.
 * optionen: { positionen, ohneWert } wie in tore.mjs; fehlt eine, gilt der Standard.
 */
function schalterProzess(argv, erlaubt, optionen = {}) {
  const code = 'const m = await import(process.argv[1]); const o = JSON.parse(process.argv[4]);'
    + ' m.pruefeOptionen(JSON.parse(process.argv[2]), JSON.parse(process.argv[3]), o.positionen ?? Infinity, o.ohneWert ?? []);';
  const args = [HIER, JSON.stringify(argv), JSON.stringify(erlaubt), JSON.stringify(optionen)];
  return spawnSync(process.execPath, ['--input-type=module', '-e', code, ...args], { encoding: 'utf8' });
}

describe('Schalterprüfung (pruefeOptionen)', () => {
  test('bekannte Schalter: kein Abbruch', () => {
    const r = schalterProzess(['--routen', '/,/shop', '--streng', 'Wert'], ['routen', 'streng']);
    assert.equal(r.status, 0);
  });
  test('Tippfehler (--strenge): Meldung und Exit 2, das Tor bleibt nicht still aus', () => {
    const r = schalterProzess(['--strenge'], ['routen', 'streng']);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /unbekannter Schalter --strenge/);
  });
  test('Werte, die kein Schalter sind, werden ohne Positionsgrenze nicht geprüft', () => {
    const r = schalterProzess(['/', 'x'], ['routen']);
    assert.equal(r.status, 0);
  });
  test('Positionsargument ohne Schalter (streng): Exit 2, auch wenn es wie ein Wert aussieht', () => {
    const r = schalterProzess(['streng', '--laeufe', '1', '--routen', '/'], ['routen', 'laeufe', 'streng'], { positionen: 0 });
    assert.equal(r.status, 2);
    assert.match(r.stderr, /zu viele Argumente ohne Schalter: „streng“/);
  });
  test('einfacher Strich vorn (-streng): Exit 2', () => {
    assert.equal(schalterProzess(['-streng'], ['streng']).status, 2);
  });
  test('Gedankenstrich vorn (—streng): Exit 2', () => {
    assert.equal(schalterProzess(['—streng'], ['streng']).status, 2);
  });
  test('Halbgeviertstrich vorn (–streng): Exit 2', () => {
    assert.equal(schalterProzess(['–streng'], ['streng']).status, 2);
  });
  test('einfacher Strich auch als Wert eines Schalters: Exit 2', () => {
    assert.equal(schalterProzess(['--routen', '-/'], ['routen']).status, 2);
  });
  test('--laeufe 3 mit keinem Positionsargument: kein Fehler', () => {
    const r = schalterProzess(['--laeufe', '3'], ['laeufe'], { positionen: 0 });
    assert.equal(r.status, 0);
    assert.equal(r.stderr, '');
  });
  test('boolescher Schalter nimmt das folgende Wort nicht als Wert: Wort zählt als Position', () => {
    const r = schalterProzess(['--echtzeit', '/pfad'], ['echtzeit'], { positionen: 0, ohneWert: ['echtzeit'] });
    assert.equal(r.status, 2);
    assert.equal(schalterProzess(['--echtzeit', '/pfad'], ['echtzeit'], { positionen: 1, ohneWert: ['echtzeit'] }).status, 0);
  });
  test('Positionsüberschuss bei bewegung reduziert (ein Modusname erlaubt): Exit 2', () => {
    const r = schalterProzess(['reduziert', 'extra'], ['routen', 'json'], { positionen: 1 });
    assert.equal(r.status, 2);
  });
  test('Positionsüberschuss bei bewegung einzelbilder (Modus und ein Pfad erlaubt): Exit 2', () => {
    assert.equal(schalterProzess(['einzelbilder', '/a', '/b'], ['selektor'], { positionen: 2 }).status, 2);
    assert.equal(schalterProzess(['einzelbilder', '/a'], ['selektor'], { positionen: 2 }).status, 0);
  });
});

describe('Hauptprogramm (istHauptprogramm, realpath)', () => {
  test('ein anderer Pfad als die Datei ist kein Hauptprogramm', () => {
    const alt = process.argv[1];
    process.argv[1] = path.join(path.dirname(HIER), 'gibt-es-nicht.mjs');
    try {
      assert.equal(istHauptprogramm(new URL('./tore.mjs', import.meta.url).href), false);
    } finally {
      process.argv[1] = alt;
    }
  });
  test('ein Symlink auf die Datei ist das Hauptprogramm', () => {
    const alt = process.argv[1];
    const ordner = mkdtempSync(path.join(os.tmpdir(), 'tore-'));
    const link = path.join(ordner, 'link.mjs');
    try {
      symlinkSync(HIER, link);
      process.argv[1] = link;
      assert.equal(istHauptprogramm(new URL('./tore.mjs', import.meta.url).href), true);
    } finally {
      process.argv[1] = alt;
      rmSync(ordner, { recursive: true, force: true });
    }
  });
});
