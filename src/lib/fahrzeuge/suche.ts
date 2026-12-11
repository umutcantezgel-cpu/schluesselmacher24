/*
 * Fahrzeugsuche mit Tippfehlertoleranz (G-14): Marke und Reihe in einem Feld, Umlaute und
 * Akzente egal, gängige Kurzformen (VW, Benz), ein bis zwei Tippfehler je Wort. Gewichtet nach
 * Bestand laut KBA, damit häufige Fahrzeuge zuerst stehen. Reine Funktionen.
 */

import type { FahrzeugKlasse, FahrzeugReihe } from '../types';

/** Kleinschreibung, ohne Akzente, ß als ss, nur Buchstaben und Ziffern. */
export function normalisiere(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Kurzformen von Marken (Suchwort → Teil des Markennamens). */
export const MARKEN_ALIAS: Readonly<Record<string, string>> = {
  vw: 'volkswagen',
  benz: 'mercedes',
  mb: 'mercedes',
  merc: 'mercedes',
  chevy: 'chevrolet',
  alfa: 'alfa romeo',
  landrover: 'land rover',
  ssangyong: 'kgm',
  bmw: 'bmw',
};

/**
 * Untermarken und ihre Stammmarke (FA-06-U3), belegt durch die Handelsnamen in KBA FZ 2.2 („CUPRA LEON“ unter
 * SEAT (E), „ABARTH 500“ unter FCA (I), „BMW ALPINA B3“, „Genesis GV80“ unter HYUNDAI MOTOR (ROK)). Das KBA
 * führt etwa den Cupra Born unter SEAT: „Cupra Born“ findet deshalb auch SEAT Born, eigene Reihen der
 * Untermarke stehen davor. Dieselbe Liste nutzt der Import (scripts/fahrzeuge-import-fz2.mjs).
 */
export const UNTERMARKEN: Readonly<Record<string, string>> = {
  abarth: 'fiat',
  alpina: 'bmw',
  cupra: 'seat',
  genesis: 'hyundai',
};

/** Abstand nach Damerau-Levenshtein (Vertauschung zählt einmal), mit Abbruch über `grenze`. */
export function abstand(a: string, b: string, grenze = 3): number {
  if (Math.abs(a.length - b.length) > grenze) return grenze + 1;
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    let zeileMin = Infinity;
    for (let j = 1; j <= b.length; j += 1) {
      const kosten = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + kosten);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      zeileMin = Math.min(zeileMin, d[i][j]);
    }
    if (zeileMin > grenze) return grenze + 1;
  }
  return d[a.length][b.length];
}

/** Erlaubte Tippfehler je Wortlänge: bis 3 Zeichen keiner, bis 6 einer, darüber zwei. */
function erlaubt(laenge: number): number {
  return laenge <= 3 ? 0 : laenge <= 6 ? 1 : 2;
}

/** Punkte für ein Suchwort gegen die Wörter einer Reihe: genau 3, Anfang 2, Tippfehler 1, sonst 0. */
function wortPunkte(wort: string, woerter: string[]): number {
  let beste = 0;
  for (const w of woerter) {
    if (w === wort) return 3;
    if (w.startsWith(wort) && wort.length >= 1) beste = Math.max(beste, 2);
    else if (erlaubt(wort.length) > 0 && abstand(wort, w, erlaubt(wort.length)) <= erlaubt(wort.length)) beste = Math.max(beste, 1);
  }
  return beste;
}

/** Aufschlag je Suchwort, das im Namen der Reihe selbst trifft; größer als der Unterschied durch den Bestand. */
const NAMENS_BONUS = 0.75;

/** Felder, die die Suche liest; ein schlanker Index für den Browser genügt (E4-OPUS-05). */
export type SuchReihe = Pick<FahrzeugReihe, 'marke' | 'reihe' | 'alias' | 'bestand' | 'sichtbar' | 'klasse'> & {
  /** Bezeichnungen der Generationen („Golf 7“, „W205“) als weitere Treffertexte. */
  generationen?: ReadonlyArray<{ bezeichnung: string }>;
  /**
   * Weitere Suchwörter aus den Handelsnamen des KBA (FZ 2.2, „Golf Variant“, „Octavia Combi“, „A4 Avant“), schon
   * normalisiert und durch Leerzeichen getrennt (A-119). Zählen wie ein Alias, nicht wie der Name der Reihe.
   */
  suchwoerter?: string;
};

export interface Treffer<T extends SuchReihe = FahrzeugReihe> {
  reihe: T;
  punkte: number;
}

/**
 * Generationsangaben wie „7“, „8V“ oder „VII“ (etwa „Golf 7“): Die meisten Reihen tragen keine Generation.
 * Passt ein solches Wort nicht, schließt es eine Reihe nicht aus (E4-PROBENUTZER-01); gepflegte Generationen
 * zählen als Treffertext.
 */
const GENERATION = /^(\d+[a-z]?|[ivx]{1,4})$/;

/**
 * Sucht Reihen zu einer Eingabe wie „vw golf“, „Mercedes A Klasse“ oder „Volkswagn Glf“. Mit `klasse` nur
 * Reihen dieser Fahrzeugklasse (Autoschlüssel: pkw, Motorradweg: kraftrad); Reihen ohne Klasse sind Pkw.
 */
export function sucheFahrzeuge<T extends SuchReihe = FahrzeugReihe>(
  anfrage: string,
  katalog: readonly T[],
  { hoechstens = 8, klasse }: { hoechstens?: number; klasse?: FahrzeugKlasse } = {},
): Treffer<T>[] {
  const roh = normalisiere(anfrage).split(' ').filter(Boolean);
  if (!roh.length) return [];
  const woerter = roh.flatMap((w) => normalisiere(MARKEN_ALIAS[w] ?? w).split(' '));
  const treffer: Treffer<T>[] = [];
  for (const reihe of katalog) {
    if (!reihe.sichtbar) continue;
    if (klasse && (reihe.klasse ?? 'pkw') !== klasse) continue;
    const name = normalisiere([reihe.marke, reihe.reihe].join(' '));
    const namensWoerter = name.split(' ').concat(name.replace(/ /g, ''));
    const text = normalisiere(
      [reihe.marke, reihe.reihe, ...(reihe.alias ?? []), ...(reihe.generationen ?? []).map((g) => g.bezeichnung), reihe.suchwoerter ?? ''].join(' '),
    );
    const eigene = text.split(' ').concat(text.replace(/ /g, ''));
    let summe = 0;
    let alle = true;
    for (const wort of woerter) {
      // Untermarke: eigene Reihen voll, Reihen der Stammmarke etwas schwächer.
      const stamm = UNTERMARKEN[wort];
      const p = Math.max(wortPunkte(wort, eigene), stamm ? Math.min(2, wortPunkte(stamm, eigene)) : 0);
      if (p === 0) {
        if (GENERATION.test(wort)) continue;
        alle = false;
        break;
      }
      // Ein Treffer im Namen der Reihe zählt etwas mehr als einer, der nur über einen weiteren Namen (Alias,
      // Generation) zustande kommt: „Vespa GTS“ zeigt die GTS vor der GTV, die „GTS“ nur als Alias führt.
      summe += p + (wortPunkte(wort, namensWoerter) >= p ? NAMENS_BONUS : 0);
    }
    if (!alle || summe === 0) continue;
    const gewicht = reihe.bestand ? Math.log10(reihe.bestand + 1) / 10 : 0;
    treffer.push({ reihe, punkte: summe + gewicht });
  }
  return treffer.sort((a, b) => b.punkte - a.punkte || a.reihe.marke.localeCompare(b.reihe.marke, 'de') || a.reihe.reihe.localeCompare(b.reihe.reihe, 'de')).slice(0, hoechstens);
}

/** Höchstzahl weiterer Suchwörter je Reihe: hält den Index im Browser schlank (A-119). */
const SUCHWOERTER_HOECHSTENS = 40;

/**
 * Weitere Suchwörter einer Reihe aus ihren Handelsnamen (A-119): nur Wörter, die nicht schon in Marke, Reihe,
 * Alias oder Generation stehen, ohne Wörter aus einem Zeichen (sie träfen sonst jeden Wortanfang), ohne
 * Dubletten, in der Folge des ersten Auftretens. Ergebnis: normalisiert, durch Leerzeichen getrennt, oder leer.
 */
export function suchwoerterAus(
  reihe: Pick<SuchReihe, 'marke' | 'reihe' | 'alias' | 'generationen'>,
  namen: readonly string[],
): string {
  const vorhanden = new Set(
    normalisiere([reihe.marke, reihe.reihe, ...(reihe.alias ?? []), ...(reihe.generationen ?? []).map((g) => g.bezeichnung)].join(' ')).split(' '),
  );
  const neu: string[] = [];
  for (const name of namen) {
    for (const wort of normalisiere(name).split(' ')) {
      if (wort.length < 2 || vorhanden.has(wort)) continue;
      vorhanden.add(wort);
      neu.push(wort);
      if (neu.length >= SUCHWOERTER_HOECHSTENS) return neu.join(' ');
    }
  }
  return neu.join(' ');
}

/**
 * Ist der beste Treffer schwach (FZ-25, A-119)? Ja ohne Treffer und wenn die Suchwörter im Mittel nur über
 * Tippfehler treffen (unter 2,5 Punkten je Wort; Wortanfang mit Namensbonus ergibt 2,75). Generationsangaben wie
 * „7“ zählen nicht mit, weil sie meist nicht treffen. Dann lohnt ein Blick in den Katalog der anderen Klasse:
 * „Vespa“ trifft bei den Pkw nur „Lada Vesta“.
 */
export function trefferSchwach(anfrage: string, treffer: readonly Treffer<SuchReihe>[]): boolean {
  const woerter = normalisiere(anfrage)
    .split(' ')
    .filter(Boolean)
    .flatMap((w) => normalisiere(MARKEN_ALIAS[w] ?? w).split(' '));
  if (!woerter.length) return false;
  const zahl = woerter.filter((w) => !GENERATION.test(w)).length || woerter.length;
  const beste = treffer[0];
  return !beste || beste.punkte < 2.5 * zahl;
}
