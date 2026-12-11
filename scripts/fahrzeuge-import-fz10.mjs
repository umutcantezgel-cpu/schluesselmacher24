#!/usr/bin/env node
/*
 * Ergänzung des Pkw-Katalogs aus KBA FZ 10 (Neuzulassungen von Personenkraftwagen nach Marken und
 * Modellreihen, Monatsergebnisse): Marken und Modellreihen, die neu auf dem Markt sind und deshalb im
 * Bestand zum 1.1.2026 (FZ 12, FZ 2) noch fehlen, etwa Rolls-Royce Spectre, Lucid Gravity, Zeekr 7X.
 *
 * Aufruf: node scripts/fahrzeuge-import-fz10.mjs [pfad.xlsx] [--trocken] [--liste]
 *   Standard: _werkstatt/ausbau/daten/kba/fz10_2026_10.xlsx (nicht im Repo, Herkunft in _werkstatt/ausbau/QUELLEN.md)
 *
 * Regeln (R4, nichts erfinden):
 *   - Nur benannte Modellreihen; „SONSTIGE“ und Summenzeilen fallen weg.
 *   - Marken nur über die Aliasliste (MARKEN aus scripts/fahrzeuge-import.mjs und FZ10_MARKEN); eine
 *     unbekannte Marke bricht ab, statt einen Namen zu raten.
 *   - Eine Modellreihe, die einer vorhandenen Reihe derselben Marke entspricht (gleiche Kennung, gleicher
 *     Name oder ein Teil wie „GLK, GLC“), bleibt beim Bestand; nur neue Reihen kommen hinzu.
 *   - Lkw-Baureihen in der Pkw-Statistik (FZ10_OHNE) kommen nicht in die Pkw-Auswahl.
 *   - Neuzulassungen sind kein Bestand: Die Zeilen tragen keinen Bestand, nur die Quelle.
 *
 * Ein erneuter Lauf ersetzt die Zeilen dieses Imports (Quelle beginnt mit FZ10_PRAEFIX); gepflegte Felder
 * gehen je Kennung über. FZ-12- und FZ-2-Läufe behalten diese Zeilen (istFremdeZeile, istFz2Zeile).
 */

import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { kennung, MARKEN, reiheAnzeige, schluessel } from './fahrzeuge-import.mjs';
import { entsprichtReihe, GEPFLEGTE_FELDER, KLASSEN_FOLGE, leseXlsx, reihenSchluessel, UNTERMARKEN } from './fahrzeuge-import-fz2.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STANDARD_XLSX = path.join(WURZEL, '_werkstatt/ausbau/daten/kba/fz10_2026_10.xlsx');
const ZIEL_DATEI = path.join(WURZEL, 'content/fahrzeugkatalog.json');

/** Anfang der Quelle aller Zeilen dieses Imports. */
export const FZ10_PRAEFIX = 'Quelle: Kraftfahrt-Bundesamt (KBA), FZ 10,';
export const FZ10_QUELLE =
  'Quelle: Kraftfahrt-Bundesamt (KBA), FZ 10, Neuzulassungen Januar bis Oktober 2026, © Kraftfahrt-Bundesamt, Flensburg, Datenlizenz Deutschland - Namensnennung - Version 2.0';

/**
 * Marken aus FZ 10, die FZ 12 nicht führt (Anzeigename wie beim Hersteller). „MG ROEWE“ ist in FZ 10 die
 * Marke MG (FZ 12: „MG“), „LYNK & CO“ die Marke Lynk & Co (FZ 12: „LYNK“).
 */
export const FZ10_MARKEN = {
  CHERY: 'Chery',
  DEEPAL: 'Deepal',
  DENZA: 'Denza',
  DONGFENG: 'Dongfeng',
  FISKER: 'Fisker',
  GEELY: 'Geely',
  JAC: 'JAC',
  JAECOO: 'Jaecoo',
  LUCID: 'Lucid',
  'LYNK & CO': 'Lynk & Co',
  MAXUS: 'Maxus',
  'MG ROEWE': 'MG',
  NIO: 'NIO',
  OMODA: 'Omoda',
  'ROLLS ROYCE': 'Rolls-Royce',
  TOGG: 'Togg',
  VINFAST: 'VinFast',
  ZEEKR: 'Zeekr',
};

/** Lkw-Marken und -Baureihen, die FZ 10 unter Pkw zählt; sie gehören nicht in die Pkw-Auswahl. */
export const FZ10_OHNE = {
  'DAF TRUCKS': '*',
  IVECO: ['EUROCARGO', 'STRALIS'],
  MAN: ['TGL', 'TGM', 'TGS', 'TGX'],
  MERCEDES: ['ACTROS', 'AROCS', 'ATEGO', 'UNIMOG'],
  VOLVO: ['FH'],
};

/** Schreibweisen, die die Wortregel nicht trifft (Herstellerschreibweise, KBA ohne Leerzeichen). */
const SONDERSCHREIBWEISE = { 'CHERY|TIGGO9': 'Tiggo 9' };

/** Anzeigename einer FZ-10-Marke; unbekannte brechen ab (R4). */
export function fz10Marke(kbaMarke) {
  if (Object.hasOwn(FZ10_MARKEN, kbaMarke)) return FZ10_MARKEN[kbaMarke];
  if (Object.hasOwn(MARKEN, kbaMarke)) return MARKEN[kbaMarke];
  throw new Error(`FZ 10: Marke „${kbaMarke}“ fehlt in FZ10_MARKEN und MARKEN`);
}

/** Anzeigename einer Modellreihe aus FZ 10. */
export function fz10Reihe(kbaMarke, modellreihe) {
  const key = `${kbaMarke}|${modellreihe}`;
  return Object.hasOwn(SONDERSCHREIBWEISE, key) ? SONDERSCHREIBWEISE[key] : reiheAnzeige(kbaMarke, modellreihe);
}

const ausgeschlossen = (kbaMarke, modellreihe) => {
  const regel = FZ10_OHNE[kbaMarke];
  return regel === '*' || (Array.isArray(regel) && regel.includes(modellreihe));
};

/**
 * Zeilen aus dem Blatt FZ 10.1: Marke (steht nur in der ersten Zeile einer Marke), Modellreihe und die
 * Neuzulassungen seit Januar. Spalten werden über die Kopfzeile gesucht.
 */
export function leseFz10(zeilen) {
  const kopf = zeilen.findIndex((z) => Object.values(z).some((w) => String(w).trim() === 'Modellreihe'));
  if (kopf < 0) throw new Error('FZ 10.1: Kopfzeile mit „Modellreihe“ fehlt');
  const spalte = (zeile, test) => Object.entries(zeile).find(([, w]) => test(String(w).replace(/\s+/g, ' ').trim()))?.[0];
  const markeSp = spalte(zeilen[kopf], (w) => w === 'Marke');
  const reiheSp = spalte(zeilen[kopf], (w) => w === 'Modellreihe');
  const summeSp = spalte(zeilen[kopf + 1] ?? {}, (w) => /^Jan\. - /.test(w));
  if (!markeSp || !reiheSp || !summeSp) throw new Error('FZ 10.1: Spalten Marke, Modellreihe oder „Jan. - …“ fehlen');
  const eintraege = [];
  let marke;
  for (const z of zeilen.slice(kopf + 2)) {
    const m = String(z[markeSp] ?? '').trim();
    const r = String(z[reiheSp] ?? '').trim();
    if (m) marke = m;
    if (/ZUSAMMEN$|INSGESAMT$|^©/.test(m) || !r) continue;
    if (!marke) throw new Error(`FZ 10.1: Modellreihe „${r}“ ohne Marke`);
    const anzahl = Number(z[summeSp]);
    if (!Number.isFinite(anzahl)) throw new Error(`FZ 10.1: ${marke} ${r} ohne Zahl`);
    eintraege.push({ kbaMarke: marke, modellreihe: r, anzahl });
  }
  return eintraege;
}

/**
 * Neue Pkw-Reihen aus FZ 10 gegenüber dem Katalog `katalog` (ohne frühere FZ-10-Zeilen). Reine Funktion.
 * `zaehler` nennt, was wegfiel: Sammelzeilen, Lkw, Reihen, die es schon gibt.
 */
export function fz10Ergaenzung(eintraege, katalog, quelle = FZ10_QUELLE) {
  const jeMarke = new Map();
  for (const r of katalog) {
    if ((r.klasse ?? 'pkw') !== 'pkw') continue;
    if (!jeMarke.has(r.marke)) jeMarke.set(r.marke, []);
    jeMarke.get(r.marke).push(r);
  }
  const ids = new Set(katalog.map((r) => r.id));
  /** @type {{ zeilen: number, sonstige: number, lkw: string[], vorhanden: number, neu: number, neueMarken: string[] }} */
  const zaehler = { zeilen: eintraege.length, sonstige: 0, lkw: [], vorhanden: 0, neu: 0, neueMarken: [] };
  /** @type {import('../src/lib/types').FahrzeugReihe[]} */
  const reihen = [];
  for (const e of eintraege) {
    if (e.modellreihe === 'SONSTIGE') {
      zaehler.sonstige += 1;
      continue;
    }
    if (ausgeschlossen(e.kbaMarke, e.modellreihe)) {
      zaehler.lkw.push(`${e.kbaMarke} ${e.modellreihe}`);
      continue;
    }
    const marke = fz10Marke(e.kbaMarke);
    const reihe = fz10Reihe(e.kbaMarke, e.modellreihe);
    const id = kennung(marke, reihe);
    // Untermarken zählen mit: FZ 10 führt Genesis unter Hyundai, Cupra unter SEAT.
    const untermarken = Object.entries(UNTERMARKEN).filter(([, stamm]) => stamm === marke).map(([u]) => u);
    const liste = reihenSchluessel([marke, ...untermarken].flatMap((m) => jeMarke.get(m) ?? []));
    // „GLK, GLC“, „ID.4, ID.5“: Eine Reihe gilt als vorhanden, wenn einer ihrer Teile einer Reihe entspricht.
    // Reine Buchstabennamen wie „ES“, „RZ“ entsprechen auch Reihen mit Motorkennung („ES300H“, „RZ450E“).
    const teile = e.modellreihe.split(/\s*,\s*/).filter(Boolean);
    const entspricht = (t) => {
      const k = schluessel(t);
      return entsprichtReihe(t, liste) || liste.some((s) => s.k === k || (/^[a-z]{2,}$/.test(k) && new RegExp(`^${k}\\d`).test(s.k)));
    };
    if (ids.has(id) || teile.some(entspricht)) {
      zaehler.vorhanden += 1;
      continue;
    }
    ids.add(id);
    reihen.push({
      id,
      klasse: 'pkw',
      marke,
      reihe,
      kbaName: `${e.kbaMarke} ${e.modellreihe}`,
      quelle,
      klonbar: 'unbekannt',
      gehaeuse: 'unbekannt',
      leistungen: [],
      sichtbar: true,
    });
  }
  zaehler.neu = reihen.length;
  zaehler.neueMarken = [...new Set(reihen.map((r) => r.marke))].filter((m) => !jeMarke.has(m)).sort();
  return { reihen, zaehler };
}

/** Zeile einer FZ-10-Übernahme? */
export const istFz10Zeile = (r) => typeof r.quelle === 'string' && r.quelle.startsWith(FZ10_PRAEFIX);

const sortierer = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
const klassenRang = (klasse) => {
  const rang = KLASSEN_FOLGE.indexOf(klasse ?? 'pkw');
  return rang < 0 ? KLASSEN_FOLGE.length : rang;
};

/** Katalog ohne frühere FZ-10-Zeilen plus die neuen; gepflegte Felder gehen je Kennung über. */
export function fuehreFz10Zusammen(katalog, neue) {
  const alte = new Map(katalog.filter(istFz10Zeile).map((r) => [r.id, r]));
  const bleibende = katalog.filter((r) => !istFz10Zeile(r));
  const ids = new Set(bleibende.map((r) => r.id));
  const uebernommen = neue.map((r) => {
    if (ids.has(r.id)) throw new Error(`Kennung doppelt vergeben: ${r.id}`);
    ids.add(r.id);
    const alt = alte.get(r.id);
    return alt ? { ...r, ...Object.fromEntries(GEPFLEGTE_FELDER.filter((f) => alt[f] !== undefined).map((f) => [f, alt[f]])) } : r;
  });
  const verloren = [...alte.values()].filter((r) => !ids.has(r.id) && GEPFLEGTE_FELDER.some((f) => f !== 'sichtbar' && r[f] !== undefined));
  if (verloren.length) throw new Error(`FZ-10-Zeilen mit gepflegten Angaben fielen weg: ${verloren.map((r) => r.id).join(', ')}`);
  return [...bleibende, ...uebernommen].sort(
    (a, b) =>
      klassenRang(a.klasse) - klassenRang(b.klasse)
      || sortierer.compare(a.marke, b.marke)
      || sortierer.compare(a.reihe, b.reihe)
      || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0),
  );
}

function main(argumente) {
  const trocken = argumente.includes('--trocken');
  const liste = argumente.includes('--liste');
  const datei = argumente.find((a) => !a.startsWith('--'));
  const blaetter = leseXlsx(readFileSync(datei ? path.resolve(datei) : STANDARD_XLSX), ['Impressum', 'FZ 10.1']);
  const impressum = blaetter.Impressum.map((z) => Object.values(z).join(' ')).join('\n');
  if (!impressum.includes('Datenlizenz Deutschland - Namensnennung - Version 2.0') || !impressum.includes('© Kraftfahrt-Bundesamt, Flensburg')) {
    throw new Error('Impressum ohne den erwarteten Lizenzwortlaut; Quellenvermerk prüfen');
  }
  if (!impressum.includes('Oktober 2026')) throw new Error('Impressum nennt nicht den Berichtszeitraum Oktober 2026');
  const katalog = JSON.parse(readFileSync(ZIEL_DATEI, 'utf8'));
  const basis = katalog.filter((r) => !istFz10Zeile(r));
  const { reihen, zaehler } = fz10Ergaenzung(leseFz10(blaetter['FZ 10.1']), basis);
  const neu = fuehreFz10Zusammen(katalog, reihen);
  console.log(
    `FZ 10.1: ${zaehler.zeilen} Zeilen, ${zaehler.sonstige} „Sonstige“, ${zaehler.lkw.length} Lkw (${zaehler.lkw.join(', ')}), `
      + `${zaehler.vorhanden} schon im Katalog, ${zaehler.neu} neue Reihen; neue Marken: ${zaehler.neueMarken.join(', ')}`,
  );
  if (liste) for (const r of reihen) console.log(`  ${r.marke} | ${r.reihe} | ${r.kbaName}`);
  const inhalt = `${JSON.stringify(neu, null, 2)}\n`;
  console.log(`Katalogzeilen: ${neu.length}`);
  if (trocken) return;
  const tmp = `${ZIEL_DATEI}.tmp-${process.pid}`;
  writeFileSync(tmp, inhalt, 'utf8');
  renameSync(tmp, ZIEL_DATEI);
  console.log(`Geschrieben: ${ZIEL_DATEI}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2));
}
