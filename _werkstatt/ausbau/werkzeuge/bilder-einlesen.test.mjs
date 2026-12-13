// bilder-einlesen.test.mjs – Selbsttest der Bildpipeline (P5). Erfundene Testbilder, temporäre Wurzel.
// Ausführen: node --test _werkstatt/ausbau/werkzeuge/bilder-einlesen.test.mjs
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, existsSync, readFileSync, readdirSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import {
  parseCsv, idAusDateiname, idsAusDateiname, leseAuftraege, leseDesignelemente, leseReihe, leseZuordnung,
  altBereinigen, zielFuer, masterMass, masterSchreiben, einlesen, registerQuelltext, registerErzeugen, leseKatalog,
} from './bilder-einlesen.mjs';

const HIER = dirname(fileURLToPath(import.meta.url));
const ECHTES_GERUEST = resolve(HIER, '..', '..', '..', 'src', 'bilder', 'register.ts');
const CSV_KOPF = 'los,nr_im_los,auftrag_id,stil,akzent,prompt_ref,prompt_datei,seitenverhaeltnis_soll,bild_id,variante,titel,prioritaet,datei_final,ordner_final,alt_text,hinweis';

let basis;
let wurzel;
let eingang;
let quellen;

/** Erfundenes einfarbiges Testbild (PNG); mit Alpha, wenn `alpha` gesetzt ist. */
async function bild(pfad, breite, hoehe, alpha = false) {
  mkdirSync(dirname(pfad), { recursive: true });
  const farbe = alpha ? { r: 200, g: 120, b: 60, alpha: 0.9 } : { r: 200, g: 120, b: 60 };
  await sharp({ create: { width: breite, height: hoehe, channels: alpha ? 4 : 3, background: farbe } }).png().toFile(pfad);
}

async function maasse(pfad) {
  const m = await sharp(pfad).metadata();
  return { breite: m.width, hoehe: m.height, format: m.format, alpha: m.hasAlpha === true };
}

/** Alle Dateien unterhalb eines Ordners (rekursiv), als absolute Pfade. */
function alleDateien(ordner) {
  if (!existsSync(ordner)) return [];
  const liste = [];
  for (const e of readdirSync(ordner, { withFileTypes: true })) {
    const p = join(ordner, e.name);
    if (e.isDirectory()) liste.push(...alleDateien(p));
    else liste.push(p);
  }
  return liste;
}

before(() => {
  basis = mkdtempSync(join(tmpdir(), 'sm24-bilder-'));
  wurzel = join(basis, 'wurzel');
  eingang = join(basis, 'eingang');
  mkdirSync(join(wurzel, 'src', 'bilder'), { recursive: true });
  mkdirSync(eingang, { recursive: true });
  copyFileSync(ECHTES_GERUEST, join(wurzel, 'src', 'bilder', 'register.ts'));

  mkdirSync(join(basis, 'quellen', 'fusion'), { recursive: true });
  quellen = {
    auftraege: join(basis, 'quellen', 'auftraege.csv'),
    designelemente: join(basis, 'quellen', 'fusion', 'GEMINI-DESIGNELEMENTE.md'),
  };
  // A01: erste Zeile ohne Z (andere Alt-Form), zweite mit Z: die Z-Zeile gewinnt.
  // Komma und Anführungszeichen im Alt-Text der F01-Zeile prüfen den CSV-Leser.
  writeFileSync(quellen.auftraege, [
    CSV_KOPF,
    'M-01,1,A01a,R,-,14:A01:R:a,p,1:1,A01,a,Titel,P1,sm24-a01-aufgabe-autoschluessel.webp,src/bilder/aufgaben/,"Erste Zeile ohne Z (KI-generiert)",x',
    'M-02,1,A01b,Z,-,14:A01:Z:b,p,1:1,A01,b,Titel,P1,sm24-a01-aufgabe-autoschluessel.webp,src/bilder/aufgaben/,"Zeichnung: Zeichnung eines Schlüssels, mit Bart (KI-generiert) · Render: Darstellung eines Schlüssels (KI-generiert)",x',
    'G-1,1,H01a,-,-,14:H01:D:a,p,21:9,H01,a,Titel,P1,sm24-h01-hero-test.webp,src/bilder/hero/,Hero Desktop,x',
    'G-2,1,H01a-M,-,-,14:H01:M:a,p,9:16,H01,a,Titel,P1,sm24-h01-hero-test-mobil.webp,src/bilder/hero/,Hero Mobil,x',
    'G-3,1,F01a,-,-,14:F01:D:a,p,4:3,F01,a,Titel,P1,sm24-f01-fahrzeug.webp,src/bilder/fahrzeugklassen/,"Fahrzeugklasse, Zylinder (KI-generiert)",x',
    'G-4,1,K07a,-,-,14:K07:S:a,p,1:1,K07,a,Titel,P1,sm24-k07-test.webp,src/bilder/kategorien/,"Symbolbild: Schlüssel (KI-generiert)",x',
    'G-5,1,K19a,-,-,14:K19:S:a,p,4:3,K19,a,Titel,P1,sm24-k19-test.webp,src/bilder/kategorien/,"Symbolbild: Zylinder (KI-generiert)",x',
    'G-6,1,K20a,-,-,14:K20:S:a,p,4:3,K20,a,Titel,P1,sm24-k20-test.webp,src/bilder/kategorien/,"Symbolbild: Zylinder (KI-generiert)",x',
    'G-7,1,L01a,-,-,14:L01:D:a,p,3:2,L01,a,Titel,P1,sm24-l01-test.webp,src/bilder/leistungen/,"Kopf, Schlüssel (KI-generiert)",x',
    'G-8,1,A03a,-,-,14:A03:D:a,p,1:1,A03,a,Titel,P1,sm24-a03-test.webp,src/bilder/aufgaben/,"Zeichnung: Schlüssel (KI-generiert) · Render: Schlüssel (KI-generiert)",x',
    'G-9,1,A05a,-,-,14:A05:D:a,p,1:1,A05,a,Titel,P1,sm24-a05-test.webp,src/bilder/aufgaben/,Schlüssel,x',
    '',
  ].join('\n'));
  writeFileSync(quellen.designelemente, [
    '# Testelemente',
    '',
    '## DE-01 · Schlüssel einschicken',
    '',
    '- **Familie:** Zeichnung · **Format:** 1:1',
    '- **Zieldatei:** `src/bilder/illustrationen/sm24-de01-test.webp`',
    '- **Alt-Text:** Gepolsterter Versandumschlag mit Schlüssel',
    '',
    '## DE-H1 · Themenwelt Test',
    '',
    '- **Zieldatei:** `src/bilder/kopf/sm24-deh1-test.webp` (Mobil mit `-mobil` vor `.webp`)',
    '- **Alt-Text:** Schlüssel vor einem Auto',
    '',
    '## DE-T1 · Dunkle Fläche',
    '',
    '- **Zieldatei:** `src/bilder/flaechen/sm24-det1-dunkel.webp`',
    '- **Alt-Text:** leer (`alt=""`, reine Gestaltung)',
    '',
  ].join('\n'));
});

after(() => {
  if (basis) rmSync(basis, { recursive: true, force: true });
});

describe('Erkennung', () => {
  test('IDs aus Dateinamen, ohne Rücksicht auf Groß- und Kleinschreibung', () => {
    assert.deepEqual(idAusDateiname('sm24-h01-hero-x.webp'), { id: 'H01', fassung: 'desktop' });
    assert.deepEqual(idAusDateiname('h01_MOBIL.png'), { id: 'H01', fassung: 'mobil' });
    assert.deepEqual(idAusDateiname('a04-mobil.jpg'), { id: 'A04', fassung: 'mobil' });
    assert.deepEqual(idAusDateiname('k07.jpeg'), { id: 'K07', fassung: 'desktop' });
    assert.deepEqual(idAusDateiname('r18.webp'), { id: 'R18', fassung: 'desktop' });
    assert.deepEqual(idAusDateiname('E04.jpeg'), { id: 'E04', fassung: 'desktop' }, 'Familie E (Anleitungen, A-162)');
  });

  test('Designelement-IDs in allen Schreibweisen', () => {
    assert.equal(idAusDateiname('DE-01.png').id, 'DE-01');
    assert.equal(idAusDateiname('DE01.png').id, 'DE-01');
    assert.equal(idAusDateiname('de-01.png').id, 'DE-01');
    assert.equal(idAusDateiname('DE-H1.png').id, 'DE-H1');
    assert.equal(idAusDateiname('DEH1.png').id, 'DE-H1');
    assert.equal(idAusDateiname('DE-H1-mobil.png').fassung, 'mobil');
    assert.equal(idAusDateiname('DE-T1.png').id, 'DE-T1');
  });

  test('keine ID oder mehrere IDs: keine Zuordnung', () => {
    assert.equal(idAusDateiname('foto.png'), null);
    assert.equal(idAusDateiname('a03 und k07.png'), null);
    assert.deepEqual(idsAusDateiname('a03 und k07.png'), ['A03', 'K07']);
  });

  test('gültig geformte, aber unbekannte ID wird erkannt (Ablehnung erst beim Einlesen)', () => {
    assert.equal(idAusDateiname('Bild_Z99.png'), null, 'Z ist keine Familie');
    assert.equal(idAusDateiname('sm24-a99.png').id, 'A99');
  });

  test('Protokoll: Spalten datei, bild_id, fassung; leere Fassung ist desktop', () => {
    const pfad = join(basis, 'protokoll-test.csv');
    writeFileSync(pfad, 'datei,bild_id,fassung\n"Gemini_Generated_Image_a,b.png",A01,\nGemini_2.png,h01,mobil\n');
    const karte = leseZuordnung(pfad);
    assert.deepEqual(karte.get('Gemini_Generated_Image_a,b.png'), { id: 'A01', fassung: 'desktop' });
    assert.deepEqual(karte.get('Gemini_2.png'), { id: 'H01', fassung: 'mobil' });
  });
});

describe('Texte und Quellen', () => {
  test('CSV mit Anführungszeichen, verdoppelten Anführungszeichen und CRLF', () => {
    assert.deepEqual(parseCsv('a,b\r\n"x, ""y""",2\r\n'), [['a', 'b'], ['x, "y"', '2']]);
  });

  test('Alt-Bereinigung: Zeichnungsteil ohne Klammerzusätze und ohne Render-Teil', () => {
    const roh = 'Zeichnung: Zeichnung eines Klapp-Funkschlüssels mit Transponderchip (KI-generiert) · Render: Darstellung eines Schlüssels (KI-generiert)';
    assert.equal(altBereinigen(roh), 'Zeichnung eines Klapp-Funkschlüssels mit Transponderchip');
    assert.equal(altBereinigen('Gepolstert   (KI)  mit  Schlüssel'), 'Gepolstert mit Schlüssel');
    assert.equal(altBereinigen('Symbolbild: Zylinder (KI-generiert)'), 'Zylinder');
  });

  test('Alt-Bereinigung bei Farbfassungen: Zeichnung im Akzent aus D-FARBE, nie die ganze Liste', () => {
    const roh =
      'Zeichnung ORANGE: Zeichnung zweier Möbelschlüssel, einer mit orangem Kopf (KI-generiert) · Zeichnung BLAU: Zeichnung zweier Möbelschlüssel, einer mit blauem Kopf (KI-generiert) · Render ORANGE: Darstellung zweier Möbelschlüssel, einer mit orangem Kopf (KI-generiert) · Render BLAU: Darstellung zweier Möbelschlüssel, einer mit blauem Kopf (KI-generiert)';
    assert.equal(altBereinigen(roh), 'Zeichnung zweier Möbelschlüssel, einer mit orangem Kopf');
    assert.doesNotMatch(altBereinigen(roh), /·|BLAU|Render|:/);
  });

  test('CSV-Zeile mit stil Z gewinnt, sonst die erste Zeile', () => {
    const katalog = leseAuftraege(quellen.auftraege);
    assert.equal(katalog.get('A01').alt, 'Zeichnung eines Schlüssels, mit Bart');
    assert.equal(katalog.get('A01').pfad, 'src/bilder/aufgaben/sm24-a01-aufgabe-autoschluessel.webp');
    assert.equal(katalog.get('H01').pfad, 'src/bilder/hero/sm24-h01-hero-test.webp', 'Desktop ohne -mobil');
    assert.equal(katalog.get('H01').seitenverhaeltnis, '21:9');
    assert.equal(katalog.get('F01').alt, 'Fahrzeugklasse, Zylinder');
  });

  test('Designelemente: Zieldatei, Alt-Text, leerer Alt-Text bei DE-T1', () => {
    const katalog = leseDesignelemente(quellen.designelemente);
    assert.equal(katalog.get('DE-01').pfad, 'src/bilder/illustrationen/sm24-de01-test.webp');
    assert.equal(katalog.get('DE-H1').pfad, 'src/bilder/kopf/sm24-deh1-test.webp');
    assert.equal(katalog.get('DE-T1').alt, '');
  });

  test('Runde 9 (reihe.json) ersetzt ältere Zeilen derselben ID; ohne Datei leer', () => {
    const pfad = join(basis, 'reihe-test.json');
    writeFileSync(pfad, JSON.stringify({ auftraege: [
      { bild_id: 'F01', datei_final: 'src/bilder/fahrzeugklassen/sm24-f01-neu.webp', alt_text: 'Kompaktwagen in Seitenansicht (KI-generiert)', seitenverhaeltnis: '4:3' },
      { bild_id: 'E02', datei_final: 'src/bilder/beispiele/sm24-e02-test.webp', alt_text: 'Zeichnung: gewendeter Schlüssel (KI-generiert)', seitenverhaeltnis: '4:3' },
    ] }));
    const reihe = leseReihe(pfad);
    assert.equal(reihe.get('E02').alt, 'Zeichnung: gewendeter Schlüssel');
    const katalog = leseKatalog({ ...quellen, reihe: pfad });
    assert.equal(katalog.get('F01').alt, 'Kompaktwagen in Seitenansicht', 'die jüngere Runde gewinnt');
    assert.equal(katalog.get('F01').pfad, 'src/bilder/fahrzeugklassen/sm24-f01-neu.webp');
    assert.equal(katalog.get('A01').alt, 'Zeichnung eines Schlüssels, mit Bart', 'andere IDs bleiben');
    assert.equal(leseReihe(join(basis, 'fehlt.json')).size, 0);
  });

  test('Ziel der Mobilfassung: -mobil vor .webp', () => {
    const k = leseAuftraege(quellen.auftraege).get('H01');
    assert.equal(zielFuer(k, 'mobil'), 'src/bilder/hero/sm24-h01-hero-test-mobil.webp');
    assert.equal(zielFuer(k), 'src/bilder/hero/sm24-h01-hero-test.webp');
  });
});

describe('Master-Maße je Familie', () => {
  const faelle = [
    ['H01', 'desktop', '21:9', 2560, 960, false],
    ['H01', 'mobil', '9:16', 1170, 2028, false],
    ['DE-H3', 'desktop', '21:9', 2560, 960, false],
    ['A01', 'desktop', '1:1', 704, 704, false],
    ['DE-01', 'desktop', '1:1', 704, 704, false],
    ['K01', 'desktop', '1:1', 960, 960, true],
    ['K14', 'desktop', '1:1', 960, 960, true],
    ['K15', 'desktop', '4:3', 1200, 900, true],
    ['K21', 'desktop', '4:3', 1200, 900, true],
    ['K45', 'desktop', '1:1', 960, 960, true],
    ['K29', 'desktop', '4:3', 1200, 900, true],
    ['E01', 'desktop', '4:3', 1920, 1440, false],
    ['E03', 'desktop', '1:1', 1920, 1920, false],
    ['E04', 'desktop', '16:9', 1920, 1080, false],
    ['F01', 'desktop', '4:3', 1200, 900, false],
    ['L01', 'desktop', '3:2', 1920, 1280, false],
    ['L02', 'desktop', '4:3', 1920, 1440, false],
    ['L03', 'desktop', '16:9', 1920, 1080, false],
    ['C01', 'desktop', '3:2', 1600, 1000, false],
    ['R01', 'desktop', '16:9', 1600, 1000, false],
    ['B01', 'desktop', '4:3', 1600, 1200, false],
    ['B02', 'desktop', '16:9', 1920, 1080, false],
    ['DE-T1', 'desktop', '16:9', 1920, 1080, false],
  ];
  for (const [id, fassung, sv, w, h, alpha] of faelle) {
    test(`${id} ${fassung}: ${w} × ${h}`, () => {
      const m = masterMass(id, fassung, sv);
      assert.equal(m.breite, w);
      assert.equal(m.hoehe, h);
      assert.equal(m.alpha, alpha);
    });
  }
  test('Qualität: A und DE-01 bis DE-10 mit 90, sonst 85', () => {
    assert.equal(masterMass('A01').qualitaet, 90);
    assert.equal(masterMass('DE-05').qualitaet, 90);
    assert.equal(masterMass('H02').qualitaet, 85);
    assert.equal(masterMass('K07').qualitaet, 85);
  });
  test('unbekannte Familie wirft Fehler', () => {
    assert.throws(() => masterMass('Q01'));
  });
});

describe('Einlesen mit erfundenen Testbildern', () => {
  let ergebnis;
  const meldungen = [];

  before(async () => {
    await bild(join(eingang, 'sm24-h01-hero-test.png'), 3000, 1300);
    await bild(join(eingang, 'sm24-h01-hero-test-mobil.png'), 1500, 2600);
    await bild(join(eingang, 'A01_test.png'), 800, 800);
    await bild(join(eingang, 'a03-klein.png'), 500, 500);
    await bild(join(eingang, 'A05_a.png'), 600, 600);
    await bild(join(eingang, 'A05_b.png'), 600, 600);
    await bild(join(eingang, 'k07.png'), 1200, 1200, true);
    await bild(join(eingang, 'K19_klein.png'), 500, 500, true);
    await bild(join(eingang, 'L01.png'), 2400, 1600);
    await bild(join(eingang, 'Gemini_Generated_Image_1.png'), 1400, 1000);
    await bild(join(eingang, 'Gemini_Generated_Image_2.png'), 900, 900);
    await bild(join(eingang, 'Bild_A99.png'), 400, 400);
    await bild(join(eingang, 'foto.png'), 400, 400);
    await bild(join(eingang, 'sm24-f01-m-mobil.png'), 400, 300);
    await bild(join(eingang, 'DE-T1.png'), 1600, 900);
    await bild(join(eingang, 'deh1.png'), 3000, 1300);
    await bild(join(eingang, 'deh1-mobil.png'), 1500, 2600);
    writeFileSync(join(eingang, 'zuordnung.csv'),
      'datei,bild_id,fassung\nGemini_Generated_Image_1.png,F01,\nGemini_Generated_Image_2.png,K20,desktop\n');
    writeFileSync(join(eingang, 'notiz.txt'), 'wird ignoriert');
    ergebnis = await einlesen({ eingang, wurzel, quellen, ausgabe: (z) => meldungen.push(z) });
  });

  test('Master-Maße und WebP-Format', async () => {
    const h = await maasse(join(wurzel, 'src/bilder/hero/sm24-h01-hero-test.webp'));
    assert.deepEqual([h.breite, h.hoehe, h.format], [2560, 960, 'webp']);
    const hm = await maasse(join(wurzel, 'src/bilder/hero/sm24-h01-hero-test-mobil.webp'));
    assert.deepEqual([hm.breite, hm.hoehe], [1170, 2028]);
    const a = await maasse(join(wurzel, 'src/bilder/aufgaben/sm24-a01-aufgabe-autoschluessel.webp'));
    assert.deepEqual([a.breite, a.hoehe], [704, 704]);
    const l = await maasse(join(wurzel, 'src/bilder/leistungen/sm24-l01-test.webp'));
    assert.deepEqual([l.breite, l.hoehe], [1920, 1280]);
  });

  test('kein Vergrößern: kleine Quelle bleibt klein', async () => {
    const a3 = await maasse(join(wurzel, 'src/bilder/aufgaben/sm24-a03-test.webp'));
    assert.deepEqual([a3.breite, a3.hoehe], [500, 500]);
  });

  test('K: Alpha, Maße 960 × 960 bzw. ohne Vergrößern 500 × 375', async () => {
    const k7 = await maasse(join(wurzel, 'src/bilder/kategorien/sm24-k07-test.webp'));
    assert.deepEqual([k7.breite, k7.hoehe, k7.alpha], [960, 960, true]);
    const k19 = await maasse(join(wurzel, 'src/bilder/kategorien/sm24-k19-test.webp'));
    assert.deepEqual([k19.breite, k19.hoehe, k19.alpha], [500, 375, true]);
  });

  test('Nicht-K ohne Alpha, Mittelpunkt-Zuschnitt auf 4:3', async () => {
    const f = await maasse(join(wurzel, 'src/bilder/fahrzeugklassen/sm24-f01-fahrzeug.webp'));
    assert.equal(f.alpha, false);
    assert.deepEqual([f.breite, f.hoehe], [1200, 900]);
  });

  test('Zuordnung über Protokoll, Mobilfassung, unbekannte ID, keine ID', () => {
    const zu = Object.fromEntries(ergebnis.zugeordnet.map((z) => [z.datei, z]));
    assert.equal(zu['Gemini_Generated_Image_1.png'].id, 'F01');
    assert.equal(zu['Gemini_Generated_Image_2.png'].id, 'K20');
    assert.equal(zu['sm24-h01-hero-test-mobil.png'].fassung, 'mobil');
    assert.ok(ergebnis.nichtZugeordnet.some((n) => n.datei === 'Bild_A99.png' && /unbekannte ID A99/.test(n.grund)));
    assert.ok(ergebnis.nichtZugeordnet.some((n) => n.datei === 'foto.png' && /keine Bild-ID/.test(n.grund)));
    assert.ok(ergebnis.nichtZugeordnet.some((n) => n.datei === 'sm24-f01-m-mobil.png' && /Mobilfassung für F01 nicht vorgesehen/.test(n.grund)));
    assert.ok(!ergebnis.zugeordnet.some((z) => z.datei === 'notiz.txt'), 'Nicht-Bilddateien werden ignoriert');
  });

  test('mehrere Dateien für dieselbe ID und Fassung: keine davon wird geschrieben', () => {
    const u = ergebnis.uebersprungen.filter((x) => /^A05_[ab]\.png$/.test(x.datei));
    assert.equal(u.length, 2);
    assert.ok(u.every((x) => /mehrere Dateien für A05 \(desktop\)/.test(x.grund)));
    assert.ok(existsSync(join(wurzel, 'src/bilder/aufgaben/sm24-a05-test.webp')) === false);
    assert.ok(meldungen.some((m) => /mehrere Dateien für A05/.test(m)));
  });

  test('DE-H1: Desktop 2560 × 960 und Mobil 1170 × 2028', async () => {
    const d = await maasse(join(wurzel, 'src/bilder/kopf/sm24-deh1-test.webp'));
    assert.deepEqual([d.breite, d.hoehe], [2560, 960]);
    const m = await maasse(join(wurzel, 'src/bilder/kopf/sm24-deh1-test-mobil.webp'));
    assert.deepEqual([m.breite, m.hoehe], [1170, 2028]);
  });

  test('Auslieferung: 256 und 384 bei A, sonst 640, 828, 1080; nur unter der Masterbreite', () => {
    const ordner = join(wurzel, '_werkstatt', 'ausbau', 'bilder', 'arbeit', 'auslieferung');
    const dateien = readdirSync(ordner);
    assert.ok(dateien.includes('sm24-a01-aufgabe-autoschluessel-256.avif'));
    assert.ok(dateien.includes('sm24-a01-aufgabe-autoschluessel-384.webp'));
    assert.ok(!dateien.some((d) => d.startsWith('sm24-a01') && d.includes('-640')), 'A bekommt keine 640');
    assert.ok(dateien.includes('sm24-a03-test-256.webp'), 'A03 mit 500 px: 256 und 384 unter der Masterbreite');
    assert.ok(dateien.includes('sm24-a03-test-384.webp'));
    assert.ok(dateien.includes('sm24-h01-hero-test-640.avif'));
    assert.ok(dateien.includes('sm24-h01-hero-test-1080.webp'));
    assert.ok(!dateien.some((d) => d.startsWith('sm24-k19-test-1080')), 'K19 mit 500 px hat keine 1080');
  });

  test('Bericht: eine Zeile je Bild mit Breiten und Kilobyte', () => {
    const bericht = JSON.parse(readFileSync(join(wurzel, '_werkstatt', 'ausbau', 'bilder', 'arbeit', 'einlesen-bericht.json'), 'utf8'));
    const h = bericht.find((b) => b.id === 'H01' && b.fassung === 'desktop');
    assert.ok(h);
    assert.ok(h.auslieferung.every((a) => typeof a.breite === 'number' && a.avif_kb >= 0 && a.webp_kb >= 0));
    assert.equal(h.master.breite, 2560);
  });

  test('Register: Import, Eintrag, Mobilfassung, Symbolbild nur bei K', () => {
    const text = readFileSync(join(wurzel, 'src', 'bilder', 'register.ts'), 'utf8');
    assert.match(text, /import bildH01 from '\.\/hero\/sm24-h01-hero-test\.webp';/);
    assert.match(text, /import bildH01Mobil from '\.\/hero\/sm24-h01-hero-test-mobil\.webp';/);
    const h01 = text.match(/\n  H01: \{[\s\S]*?\n  \},/)[0];
    assert.match(h01, /mobil: bildH01Mobil,/);
    assert.match(h01, /symbolbild: false,/);
    const k07 = text.match(/\n  K07: \{[\s\S]*?\n  \},/)[0];
    assert.match(k07, /symbolbild: true,/);
    assert.match(text, /'DE-H1': \{/);
    assert.ok(!/DE-T1/.test(text), 'DE-T1 ohne Alt-Text ist nicht im Register');
    assert.match(text, /export interface BildEintrag/);
    assert.match(text, /export function bildAusRegister/);
  });

  test('Register-Einträge erfüllen die Regeln des Registertests', () => {
    const text = readFileSync(join(wurzel, 'src', 'bilder', 'register.ts'), 'utf8');
    const alts = [...text.matchAll(/alt: '([^']*)'/g)].map((m) => m[1]);
    assert.ok(alts.length > 0);
    for (const a of alts) {
      assert.ok(a.length > 0);
      assert.ok(!/[()]/.test(a), `Klammer im Alt-Text: ${a}`);
      assert.ok(!/KI/.test(a), `KI im Alt-Text: ${a}`);
    }
  });

  test('zweiter Lauf ergibt dieselben Dateien', async () => {
    const registerVorher = readFileSync(join(wurzel, 'src', 'bilder', 'register.ts'), 'utf8');
    const masterVorher = readFileSync(join(wurzel, 'src/bilder/hero/sm24-h01-hero-test.webp'));
    await einlesen({ eingang, wurzel, quellen, ausgabe: () => {} });
    assert.equal(readFileSync(join(wurzel, 'src', 'bilder', 'register.ts'), 'utf8'), registerVorher);
    assert.deepEqual(readFileSync(join(wurzel, 'src/bilder/hero/sm24-h01-hero-test.webp')), masterVorher);
  });

  test('Trockenlauf schreibt nichts und zeigt die Zuordnung', async () => {
    const trocken = join(basis, 'trocken');
    const erg = await einlesen({ eingang, wurzel: trocken, quellen, trocken: true, ausgabe: () => {} });
    assert.ok(erg.zugeordnet.some((z) => z.id === 'H01' && z.ziel === 'src/bilder/hero/sm24-h01-hero-test.webp'));
    assert.equal(existsSync(trocken), false);
  });

  test('Qualitätsabsenkung: höchstens bis 75, sonst Warnung', async () => {
    const roh = Buffer.alloc(1200 * 900 * 3);
    for (let i = 0; i < roh.length; i++) roh[i] = Math.imul(i, 2654435761) >>> 24;
    const pfad = join(basis, 'rauschen.png');
    await sharp(roh, { raw: { width: 1200, height: 900, channels: 3 } }).png().toFile(pfad);
    const r = await masterSchreiben(pfad, join(basis, 'rauschen', 'out.webp'), masterMass('F01'));
    assert.ok(r.qualitaet >= 75 && r.qualitaet <= 85);
    assert.ok(r.bytes <= 800 * 1024 || r.warnungen.length > 0);
  });

  test('nichts außerhalb der Wurzel geschrieben: Lauf in einer eigenen Wurzel', async () => {
    const iso = join(basis, 'iso');
    const isoWurzel = join(iso, 'wurzel');
    mkdirSync(join(isoWurzel, 'src', 'bilder'), { recursive: true });
    copyFileSync(ECHTES_GERUEST, join(isoWurzel, 'src', 'bilder', 'register.ts'));
    const vor = new Set(alleDateien(basis));
    await einlesen({ eingang, wurzel: isoWurzel, quellen, ausgabe: () => {} });
    const neu = alleDateien(basis).filter((p) => !vor.has(p));
    assert.ok(neu.length > 0);
    for (const p of neu) assert.ok(p.startsWith(isoWurzel), `außerhalb der Wurzel geschrieben: ${p}`);
  });
});

/** Leerer Registerblock, wie ihn der Einleser ohne Einträge schreibt. */
const LEERES_REGISTER =
  '/** Alle freigegebenen Bilder nach ID. Leer, solange keine Bilder eingelesen sind. */\n' +
  'export const BILDREGISTER: Readonly<Record<string, BildEintrag>> = {};\n';

/** Register ohne Bildimporte und ohne Registerblock: Importzeile des Typs, Kopf, Typen und Funktion. */
function geruestTeile(quelltext) {
  return quelltext
    .replace(/^import bild\S* from '[^']+';\n/gm, '')
    .replace(/\/\*\* Alle freigegebenen Bilder nach ID\.[^\n]*\nexport const BILDREGISTER[^\n]*?(?:\{\};\n|\{\n[\s\S]*?\n\};\n)/, '');
}

describe('Register-Gerüst', () => {
  test('ohne Einträge entsteht das leere Gerüst; Kopf, Typen und Funktion bleiben zeichengleich', () => {
    const echt = readFileSync(ECHTES_GERUEST, 'utf8');
    const leer = registerQuelltext(echt, []);
    assert.doesNotMatch(leer, /^import bild/m, 'ohne Einträge keine Bildimporte');
    assert.ok(leer.includes(LEERES_REGISTER), 'leerer Registerblock');
    assert.equal(geruestTeile(leer), geruestTeile(echt), 'Gerüst außerhalb der Einträge unverändert');
    assert.equal(registerQuelltext(leer, []), leer, 'leeres Gerüst bleibt beim zweiten Lauf gleich');
  });

  test('registerErzeugen ohne Master im Katalog: leeres Register wie das Gerüst', async () => {
    const leer = mkdtempSync(join(basis, 'leer-'));
    mkdirSync(join(leer, 'src', 'bilder'), { recursive: true });
    copyFileSync(ECHTES_GERUEST, join(leer, 'src', 'bilder', 'register.ts'));
    const r = await registerErzeugen({ wurzel: leer, katalog: leseKatalog(quellen) });
    assert.equal(r.anzahl, 0);
    const echt = readFileSync(ECHTES_GERUEST, 'utf8');
    assert.equal(readFileSync(join(leer, 'src', 'bilder', 'register.ts'), 'utf8'), registerQuelltext(echt, []));
  });

  test('das Register im Repository ist genau die Ausgabe des Einlesers (nie von Hand geänderte Einträge)', async () => {
    const echteWurzel = resolve(HIER, '..', '..', '..');
    const kopie = mkdtempSync(join(basis, 'abgleich-'));
    mkdirSync(join(kopie, 'src', 'bilder'), { recursive: true });
    for (const eintrag of readdirSync(join(echteWurzel, 'src', 'bilder'), { withFileTypes: true })) {
      if (eintrag.isDirectory()) symlinkSync(join(echteWurzel, 'src', 'bilder', eintrag.name), join(kopie, 'src', 'bilder', eintrag.name));
    }
    copyFileSync(ECHTES_GERUEST, join(kopie, 'src', 'bilder', 'register.ts'));
    await registerErzeugen({ wurzel: kopie, katalog: leseKatalog() });
    assert.equal(readFileSync(join(kopie, 'src', 'bilder', 'register.ts'), 'utf8'), readFileSync(ECHTES_GERUEST, 'utf8'));
  });
});
