import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * Abgleich von Bewegungsregister und Code (A-194 Ü2, Ü3). Das Register steht in K-007 von `_werkstatt/ausbau/KERN.md`
 * und sagt: „Jede Animation trägt `data-motion="B-xx"`“ und „Bewegung ohne Eintrag wird entfernt“. Dieser Test macht
 * beides prüfbar:
 * - Jede Kennung im Code (`data-motion`, `kennung`, jedes `B-xx` in Quelltext und Kommentar) steht im Register.
 * - Jede Zeile des Registers hat eine Fundstelle im Code.
 * - Jede `@keyframes`-Definition in den CSS-Dateien unter `src` nennt ihre Kennung in ihrem Fenster (Regel unten).
 *   Die Zahl der erkannten Keyframes gleicht der Zahl aller `@keyframes`-Vorkommen außerhalb von Kommentaren.
 *
 * Fensterregel für `@keyframes` (Ü3): Das Fenster ist die Zeile des Keyframes und höchstens drei Zeilen darüber. Zu ihm
 * zählt eine Zeile, die leer ist oder nur aus Kommentar besteht; ein Kommentarblock zählt nur, soweit er in diesen Zeilen
 * liegt. Das Fenster endet an der ersten Zeile darüber mit Code, auch wenn sie einen Schlusskommentar trägt
 * (`.a {} /* B-05 *\/`); die schließende Klammer des vorigen Keyframes beendet es also. Ein Gruppenkommentar über
 * mehreren Keyframes zählt deshalb nicht: jeder Keyframe nennt seine Kennung selbst.
 */
const WURZEL = process.cwd();
const KERN = readFileSync(path.join(WURZEL, '_werkstatt/ausbau/KERN.md'), 'utf8');

/** Anzahl der Keyframes im Quelltext (A-194 Ü3: 69; ohne die drei des alten Startseiten-Heros, A-197: 66); fällt die Suche dahinter zurück, schlägt der Test an. */
const KEYFRAME_MINDESTANZAHL = 66;

/** Kennung als ganzes Wort: nicht Teil einer Befundnummer wie `E4-B-09` und nicht Teil von `DB-123`. */
const KENNUNG = /(?<![\w-])B-\d{2}a?(?![\w-])/g;
/** Beginn eines Keyframes, auch mit Herstellerpräfix, in jeder Schreibweise und mit Anführungszeichen um den Namen. */
const KEYFRAME = /@(?:-[a-z]+-)?keyframes\s+["']?([\w-]+)/gi;
/** Jedes Vorkommen von `@keyframes`, auch mit Präfix; zum Gegenzählen der erkannten Keyframes. */
const KEYFRAME_WORT = /@[-\w]*keyframes/gi;

/** Kennungen aus der Tabelle in K-007, in der Reihenfolge des Registers. */
function registerKennungen(kern: string): string[] {
  const anfang = kern.indexOf('## K-007');
  const ende = kern.indexOf('## K-008');
  if (anfang < 0 || ende < anfang) return [];
  return [...kern.slice(anfang, ende).matchAll(/^\| (B-\d{2}a?) \|/gm)].map((treffer) => treffer[1]);
}

/**
 * Alle `B-xx` im Text, dazu jeder feste Wert von `data-motion` und von `kennung` an `InView`, auch wenn er nicht wie
 * B-xx aussieht. `kennung` an anderen Bausteinen meint etwas anderes (etwa Sprungziele) und zählt nicht.
 */
function kennungenImQuelltext(text: string): string[] {
  const muster = [...text.matchAll(KENNUNG)].map((treffer) => treffer[0]);
  const wert = (treffer: RegExpMatchArray) => treffer[1] ?? treffer[2];
  const attribute = [...text.matchAll(/\bdata-motion=(?:"([^"]+)"|\{\s*'([^']+)'\s*\})/g)].map(wert);
  const inView = [...text.matchAll(/<InView\b[^>]*?\bkennung=(?:"([^"]+)"|\{\s*'([^']+)'\s*\})/g)].map(wert);
  return [...muster, ...attribute, ...inView];
}

/** Kommentare (`/*` bis `*` `/`) durch Leerzeichen gleicher Länge ersetzen; Zeilen und Zeichenpositionen bleiben. */
function ohneKommentare(text: string): string {
  return text.replace(/\/\*[\s\S]*?\*\//g, (kommentar) => kommentar.replace(/[^\n]/g, ' '));
}

/**
 * Kennungen im Fenster eines Keyframes: die Zeile `index` (0-basiert) und bis zu drei Zeilen darüber, solange sie leer
 * sind oder nur aus Kommentar bestehen (`ohne` ist der Text ohne Kommentare, siehe Kopf der Datei).
 */
function kennungenImFenster(zeilen: string[], ohne: string[], index: number): string[] {
  const fenster = [zeilen[index]];
  for (let i = index - 1; i >= Math.max(0, index - 3); i--) {
    if (ohne[i].trim() !== '') break;
    fenster.unshift(zeilen[i]);
  }
  return fenster.flatMap((zeile) => [...zeile.matchAll(KENNUNG)].map((treffer) => treffer[0]));
}

interface Keyframe {
  datei: string;
  zeile: number;
  name: string;
  kennungen: string[];
}

/** Keyframes einer CSS-Datei; `zeile` zählt ab 1. Erkannt wird ohne Kommentare, Kennungen kommen aus dem Originaltext. */
function keyframesIn(datei: string, text: string): Keyframe[] {
  const zeilen = text.split('\n');
  const frei = ohneKommentare(text);
  const freieZeilen = frei.split('\n');
  return [...frei.matchAll(KEYFRAME)].map((treffer) => {
    const zeile = frei.slice(0, treffer.index).split('\n').length;
    return { datei, zeile, name: treffer[1], kennungen: kennungenImFenster(zeilen, freieZeilen, zeile - 1) };
  });
}

/** Zahl aller `@keyframes`-Vorkommen außerhalb von Kommentaren. */
function keyframeVorkommen(text: string): number {
  return ohneKommentare(text).match(KEYFRAME_WORT)?.length ?? 0;
}

function quelldateien(ordner: string): string[] {
  return readdirSync(ordner, { withFileTypes: true, recursive: true })
    .filter((eintrag) => eintrag.isFile() && /\.(tsx?|css)$/.test(eintrag.name) && !/\.test\.tsx?$/.test(eintrag.name))
    .map((eintrag) => path.join(eintrag.parentPath, eintrag.name));
}

const REGISTER = registerKennungen(KERN);
const FUNDSTELLEN = new Map<string, string[]>();
const KEYFRAMES: Keyframe[] = [];
let KEYFRAME_VORKOMMEN_GESAMT = 0;
for (const datei of quelldateien(path.join(WURZEL, 'src'))) {
  const text = readFileSync(datei, 'utf8');
  for (const kennung of kennungenImQuelltext(text)) {
    FUNDSTELLEN.set(kennung, [...(FUNDSTELLEN.get(kennung) ?? []), path.relative(WURZEL, datei)]);
  }
  if (datei.endsWith('.css')) {
    KEYFRAMES.push(...keyframesIn(path.relative(WURZEL, datei), text));
    KEYFRAME_VORKOMMEN_GESAMT += keyframeVorkommen(text);
  }
}

describe('Bewegungsregister K-007', () => {
  it('liest die Tabelle des Registers', () => {
    expect(REGISTER.length).toBeGreaterThanOrEqual(42);
    expect(REGISTER[0]).toBe('B-01');
  });

  it('führt jede Kennung genau einmal und lückenlos', () => {
    expect(new Set(REGISTER).size).toBe(REGISTER.length);
    const nummern = REGISTER.filter((kennung) => !kennung.endsWith('a')).map((kennung) => Number(kennung.slice(2)));
    expect(nummern).toEqual(nummern.map((_, index) => index + 1));
    for (const unter of REGISTER.filter((kennung) => kennung.endsWith('a'))) {
      expect(REGISTER.indexOf(unter), unter).toBe(REGISTER.indexOf(unter.slice(0, -1)) + 1);
    }
  });

  it('kennt jede Kennung, die im Code steht', () => {
    const unbekannt = [...FUNDSTELLEN.entries()]
      .filter(([kennung]) => !REGISTER.includes(kennung))
      .map(([kennung, dateien]) => `${kennung} in ${[...new Set(dateien)].join(', ')}`);
    expect(unbekannt).toEqual([]);
  });

  it('hat für jede Zeile eine Fundstelle im Code', () => {
    expect(REGISTER.filter((kennung) => !FUNDSTELLEN.has(kennung))).toEqual([]);
  });

  it('findet jede @keyframes-Definition im Quelltext', () => {
    expect(KEYFRAMES.length).toBeGreaterThanOrEqual(KEYFRAME_MINDESTANZAHL);
    expect(KEYFRAMES.length, 'erkannte Keyframes gegen Vorkommen von @keyframes').toBe(KEYFRAME_VORKOMMEN_GESAMT);
  });

  it('nennt jede @keyframes-Definition ihre Kennung in ihrem Fenster', () => {
    const ohne = KEYFRAMES.filter((keyframe) => keyframe.kennungen.length === 0).map((keyframe) => `${keyframe.name} (${keyframe.datei}:${keyframe.zeile})`);
    expect(ohne).toEqual([]);
  });

  it('führt die Kennung jedes @keyframes im Register', () => {
    const fehlt = KEYFRAMES.flatMap((keyframe) =>
      keyframe.kennungen
        .filter((kennung) => !REGISTER.includes(kennung))
        .map((kennung) => `${keyframe.name} (${keyframe.datei}:${keyframe.zeile}): ${kennung}`),
    );
    expect(fehlt).toEqual([]);
  });

  it('erkennt Kennungen in Attributen, Konstanten und Kommentaren', () => {
    expect(
      kennungenImQuelltext(
        `<g data-motion="B-27" /> <InView as="div" kennung={'X-1'}> const K = 'B-37'; // B-11a DB-123 <Liste kennung="agb" />`,
      ),
    ).toEqual(['B-27', 'B-37', 'B-11a', 'B-27', 'X-1']);
  });

  it('zählt Befundnummern wie E4-B-09 nicht als Kennung', () => {
    expect(kennungenImQuelltext('// Befund E4-B-09 und DB-123 und B-123, sonst B-09')).toEqual(['B-09']);
    expect(kennungenImQuelltext('// Befund E4-B-13 und E5-B-23 und B-13')).toEqual(['B-13']);
  });

  it('wertet das Fenster eines Keyframes nach der Fensterregel aus', () => {
    const css = ['/* B-01 */', '.a {', '}', '/* Gruppe B-02 */', '@keyframes x {', '}', '', '@keyframes y {', '}'].join('\n');
    expect(keyframesIn('test.css', css).map((keyframe) => [keyframe.name, keyframe.kennungen])).toEqual([
      ['x', ['B-02']],
      ['y', []],
    ]);
  });

  it('endet das Fenster an einer Codezeile mit Schlusskommentar und zählt höchstens drei Zeilen', () => {
    const css = ['.a {} /* B-05 */', '/* B-06 */', '@keyframes x {', '}', '/* B-07 */', '', '', '', '@keyframes y {', '}'].join('\n');
    expect(keyframesIn('test.css', css).map((keyframe) => [keyframe.name, keyframe.kennungen])).toEqual([
      ['x', ['B-06']],
      ['y', []],
    ]);
  });

  it('zählt von einem Kommentarblock nur die Zeilen im Fenster', () => {
    const css = ['/* B-10', '/* B-08', ' * Mitte B-09', ' * Ende */', '@keyframes z {', '}'].join('\n');
    expect(keyframesIn('test.css', css).map((keyframe) => [keyframe.name, keyframe.kennungen])).toEqual([['z', ['B-08', 'B-09']]]);
  });

  it('erkennt jede Schreibweise von @keyframes, auch einzeilig', () => {
    const faelle: [string, string][] = [
      ['@keyframes  x {', 'x'],
      ['@keyframes\tx {', 'x'],
      ['@keyframes x\n{', 'x'],
      ['@-webkit-keyframes x {', 'x'],
      ['@KEYFRAMES x {', 'x'],
      ['@keyframes "x" {', 'x'],
      ['@media(x){@keyframes y{}}', 'y'],
    ];
    for (const [css, name] of faelle) {
      expect(keyframesIn('test.css', css).map((keyframe) => [keyframe.name, keyframe.kennungen]), css).toEqual([[name, []]]);
      expect(keyframeVorkommen(css), css).toBe(1);
    }
  });
});
