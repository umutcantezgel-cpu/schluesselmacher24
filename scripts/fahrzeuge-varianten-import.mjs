#!/usr/bin/env node
// Motorisierungen je Pkw-Modellreihe aus der KBA-Statistik FZ 2, Blatt FZ 2.2, Stand 1.1.2026 (Fahrzeugauswahl).
//
//   node scripts/fahrzeuge-varianten-import.mjs [pfad-zur-xlsx] [--trocken] [--liste]
//
// FZ 2.2 führt je Hersteller und Handelsname jede Typschlüsselnummer (die ersten drei Zeichen in Feld 2.2 des
// Fahrzeugscheins) mit Leistung in kW, Kraftstoffart, Allrad, Aufbauart und Bestand. Dieses Skript ordnet jede
// Typzeile der Modellreihe des Katalogs zu (content/fahrzeugkatalog.json) und schreibt die Varianten nach
// content/fahrzeugvarianten.json. Die Zuordnung folgt derselben Deutung wie der Katalogimport
// (pkwTypDeutung, entsprichtReihe in scripts/fahrzeuge-import-fz2.mjs): erst die Reihen aus FZ 12 und dem
// Bestand, dann die Reihen, die der FZ-2-Import selbst gebildet hat. Was keiner Reihe sicher zugeordnet werden
// kann, wird gezählt und mit --liste genannt, nie geraten (R4). Wohnmobil-Aufbauten und Sammelzeilen zählen
// nicht als Motorisierung.
//
// Kürzel der Kraftstoffart: Die Datei erklärt sie nicht. Belegt sind sie durch die Handelsnamen derselben
// Datei (QUELLEN.md): E bei „e-tron“, „ELECTRIC“ und Tesla, H bei „TFSIe“ und „hybrid“, G bei „g-tron“, G/B bei
// bivalenten Gasfahrzeugen. S bleibt „Sonstige“. Ein unbekanntes Kürzel bricht den Lauf ab.
//
// Reihenfolge: nach scripts/fahrzeuge-import.mjs und scripts/fahrzeuge-import-fz2.mjs laufen lassen, damit die
// Kennungen des Katalogs stimmen. Der Lauf ist wiederholbar und ändert content/fahrzeugkatalog.json nicht.

import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { kennung, schluessel } from './fahrzeuge-import.mjs';
import {
  abgleichVarianten,
  AUSSTATTUNG,
  entsprichtReihe,
  FZ2_QUELLE,
  handelsnameAnzeige,
  istFz2Zeile,
  leseHandelsnamen,
  leseXlsx,
  neueReihe,
  pkwTypDeutung,
  reiheAusHandelsnamen,
  reihenSchluessel,
  STANDARD_XLSX,
} from './fahrzeuge-import-fz2.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KATALOG_DATEI = path.join(WURZEL, 'content/fahrzeugkatalog.json');
const ZIEL_DATEI = path.join(WURZEL, 'content/fahrzeugvarianten.json');

/** Kürzel der Spalte „Kraftstoffart“ in FZ 2.2 und ihre Anzeige (Herleitung im Kopf dieser Datei). */
export const KRAFTSTOFFE = {
  B: 'Benzin',
  D: 'Diesel',
  E: 'Elektro',
  H: 'Hybrid',
  G: 'Gas',
  'G/B': 'Gas/Benzin',
  S: 'Sonstige',
  '': 'ohne Angabe',
};

/**
 * Hersteller in FZ 2.2, die Modelle einer anderen Marke bauen, und diese Marken. Belegt durch die Handelsnamen
 * der Datei: „fortwo“, „forfour“ unter DAIMLER (D) neben denselben Namen unter SMART (D); „DUSTER“, „COLT“,
 * „ASX“, „A110“ unter RENAULT (F); „TUCSON,ix35“ unter KIA MOTORS (SK); „VENGA“ unter HYUNDAI MOTOR (CZ);
 * „VIVARO / ZAFIRA LIFE“ und „Ulysse“ unter PEUGEOT (F). Nur diese Paare, damit ein allgemeines Wort
 * („Roadster“, „Rapid“) keine fremde Reihe trifft.
 */
export const BAUGLEICH = {
  'DAIMLER (D)': ['Smart'],
  'RENAULT (F)': ['Dacia', 'Mitsubishi', 'Alpine'],
  'KIA MOTORS (SK)': ['Hyundai'],
  'HYUNDAI MOTOR (CZ)': ['Kia'],
  'PEUGEOT (F)': ['Opel', 'Fiat'],
};

/** Spalten mit Merkmalen, als Text gelesen (Kopftexte des Blatts). */
export const MERKMALE = { kw: 'kW', kraftstoff: 'Kraftstoffart', allrad: 'Allrad', aufbau: 'Aufbauart' };

function kwZahl(text, ort) {
  if (text === '' || text === '-') return null;
  if (!/^\d{1,4}$/.test(text)) throw new Error(`${ort}: Leistung „${text}“ ist keine Zahl in kW`);
  return Number(text);
}

/**
 * Reihe zu den Namensteilen einer Typzeile: ein genau gleicher Schlüssel geht vor, sonst der längste Schlüssel,
 * den `entsprichtReihe` gelten lässt. So landet „XC60“ bei Volvo XC60 und nicht über die Zahlenregel bei Volvo 60,
 * „TRANSIT CUSTOM“ bei Transit Custom und nicht bei Transit. `nurGenau` lässt nur gleiche Schlüssel und den
 * Anfang eines Namens ab drei Zeichen gelten (Abgleich mit baugleichen Modellen anderer Marken).
 */
export function besteReihe(namensTeile, mitWort, liste, nurGenau = false) {
  if (!liste) return undefined;
  let beste;
  for (const teil of namensTeile.flatMap(abgleichVarianten)) {
    const p = schluessel(teil);
    for (const s of liste) {
      const genau = p === s.k;
      const passt = genau || (!nurGenau && entsprichtReihe(teil, [s])) || (nurGenau && !s.genau && s.k.length >= 3 && p.startsWith(s.k));
      if (!passt) continue;
      const rang = (genau ? 1000 : 0) + s.k.length;
      if (!beste || rang > beste.rang) beste = { rang, reihe: s.reihe };
    }
  }
  if (!beste && !nurGenau) {
    const s = liste.find((x) => !x.genau && mitWort.includes(x.k));
    if (s) return s.reihe;
  }
  return beste?.reihe;
}

/**
 * Ordnet die Typzeilen aus FZ 2.2 den Pkw-Reihen des Katalogs zu. Reine Funktion. Eine Variante ist
 * [Typschlüssel, kW, Kraftstoff, Allrad 0/1, Cabriolet 0/1, Bestand, Index des Handelsnamens in `n`].
 * Rückgabe: `reihen` (Kennung → Varianten und Handelsnamen) und `zaehler` mit den nicht zugeordneten Zeilen.
 */
export function pkwVarianten(blatt, katalog) {
  const { typen } = leseHandelsnamen(blatt, 'FZ 2.2', { anzahl: 'Insgesamt', wohnmobile: 'Wohnmobile' }, MERKMALE);
  const pkw = katalog.filter((r) => (r.klasse ?? 'pkw') === 'pkw');
  const ids = new Set(pkw.map((r) => r.id));
  const jeMarke = (zeilen) => {
    const m = new Map();
    for (const r of zeilen) m.set(r.marke, [...(m.get(r.marke) ?? []), r]);
    return new Map([...m].map(([marke, rs]) => [marke, reihenSchluessel(rs)]));
  };
  // Erst die Reihen, gegen die der FZ-2-Import abgeglichen hat (FZ 12, Bestand), dann alle.
  const basis = jeMarke(pkw.filter((r) => !istFz2Zeile(r)));
  /** @type {Record<string, any>} */
  const zaehler = {
    typzeilen: typen.length, sammel: 0, ohneName: 0, wohnmobil: 0, wohnmobilBestand: 0, nurMarke: 0, ohneMarke: [],
    zugeordnet: 0, zugeordnetBestand: 0, ohneReihe: [], ohneReiheBestand: 0, ohneTyp: 0, fremdeMarke: [], ohneMarkeZugeordnet: [],
  };
  const reihen = new Map();
  const ohneSichereMarke = [];
  const gedeutet = pkwTypDeutung(typen, zaehler, ohneSichereMarke);
  // Hersteller mehrerer Marken ohne Markenwort im Namen („DISCOVERY SPORT“ unter JAGUAR LAND ROVER (UK),
  // „COMPASS“ unter FCA (USA)): Der Name muss genau eine Reihe aller Marken treffen, gleich oder als Anfang ab
  // drei Zeichen; sonst bleibt die Zeile ohne Reihe.
  for (const { t, alle } of ohneSichereMarke) {
    const treffer = new Set();
    for (const [, liste] of basis) {
      const r = besteReihe(alle.filter((teil) => schluessel(teil).length >= 3), [], liste?.filter((x) => !AUSSTATTUNG.has(x.k)), true);
      if (r) treffer.add(r);
    }
    if (treffer.size === 1) {
      const r = [...treffer][0];
      gedeutet.push({ t, marke: r.marke, namensTeile: alle, mitWort: [], ziel: r.id });
      zaehler.ohneMarkeZugeordnet.push(`${t.hersteller}: ${t.handelsname} → ${r.id}`);
    }
  }
  for (const { t, marke, namensTeile, mitWort, ziel } of gedeutet) {
    const ort = `FZ 2.2, Zeile ${t.zeile}`;
    if (!Object.hasOwn(KRAFTSTOFFE, t.kraftstoff)) throw new Error(`${ort}: unbekannte Kraftstoffart „${t.kraftstoff}“`);
    if (t.allrad !== '' && t.allrad !== 'A') throw new Error(`${ort}: unbekanntes Kürzel Allrad „${t.allrad}“`);
    if (t.aufbau !== '' && t.aufbau !== 'C') throw new Error(`${ort}: unbekanntes Kürzel Aufbauart „${t.aufbau}“`);
    // Eigene Marke: erst die Reihen aus FZ 12 und dem Bestand, dann eine Reihe, die der FZ-2-Import gebildet hat.
    let id = ziel ?? besteReihe(namensTeile, mitWort, basis.get(marke))?.id;
    if (!id) {
      const name = reiheAusHandelsnamen(namensTeile[0], undefined, marke)?.reihe ?? handelsnameAnzeige(neueReihe(namensTeile[0]));
      const zahl = /^(\d{3,4})(?: |$)/.exec(name)?.[1];
      if (ids.has(kennung(marke, name))) id = kennung(marke, name);
      else if (zahl && ids.has(kennung(marke, zahl))) id = kennung(marke, zahl);
    }
    // Baugleiches Modell einer anderen Marke aus dem Werk eines Herstellers in BAUGLEICH („DUSTER“ bei Renault,
    // „fortwo“ bei Daimler, „TUCSON,ix35“ bei Kia Slowakei): nur ein gleicher Name oder Namensanfang, der genau
    // eine Reihe der genannten Marken trifft, keine Ausstattungswörter.
    if (!id && BAUGLEICH[t.hersteller]) {
      const fremde = new Set();
      for (const andere of BAUGLEICH[t.hersteller]) {
        const liste = basis.get(andere)?.filter((x) => !AUSSTATTUNG.has(x.k));
        const r = besteReihe(namensTeile.filter((teil) => schluessel(teil).length >= 3), [], liste, true);
        if (r) fremde.add(r.id);
      }
      if (fremde.size === 1) {
        id = [...fremde][0];
        zaehler.fremdeMarke.push(`${t.hersteller}: ${t.handelsname} → ${id}`);
      }
    }
    if (!id) {
      zaehler.ohneReihe.push(`${t.hersteller}: ${t.handelsname} → ${marke}`);
      zaehler.ohneReiheBestand += t.anzahl;
      continue;
    }
    if (!t.typ) zaehler.ohneTyp += 1;
    if (!reihen.has(id)) reihen.set(id, { namen: [], varianten: new Map() });
    const r = reihen.get(id);
    const anzeige = handelsnameAnzeige(t.handelsname);
    let ni = r.namen.indexOf(anzeige);
    if (ni < 0) ni = r.namen.push(anzeige) - 1;
    const v = [t.typ, kwZahl(t.kw, ort), t.kraftstoff, t.allrad === 'A' ? 1 : 0, t.aufbau === 'C' ? 1 : 0, 0, ni];
    // Gleiche Typzeile bei mehreren Werken eines Herstellers: eine Variante, Bestände addiert.
    const k = JSON.stringify([v[0], v[1], v[2], v[3], v[4], v[6]]);
    const vorhanden = r.varianten.get(k);
    if (vorhanden) vorhanden[5] += t.anzahl;
    else r.varianten.set(k, Object.assign(v, { 5: t.anzahl }));
    zaehler.zugeordnet += 1;
    zaehler.zugeordnetBestand += t.anzahl;
  }
  const sortierer = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
  const ergebnis = {};
  for (const id of [...reihen.keys()].sort()) {
    const { namen, varianten } = reihen.get(id);
    const liste = [...varianten.values()].sort(
      (a, b) => (a[1] ?? 0) - (b[1] ?? 0) || sortierer.compare(a[2], b[2]) || a[3] - b[3] || a[4] - b[4] || sortierer.compare(a[0], b[0]) || a[6] - b[6],
    );
    ergebnis[id] = { n: namen, v: liste };
  }
  zaehler.reihen = Object.keys(ergebnis).length;
  zaehler.reihenOhneVarianten = pkw.filter((r) => !ergebnis[r.id]).map((r) => r.id);
  return { reihen: ergebnis, zaehler };
}

/** Inhalt der Zieldatei: Quelle, Stand, Kürzel und Varianten je Reihe. */
export function variantenDatei(reihen) {
  return {
    quelle: FZ2_QUELLE,
    blatt: 'FZ 2.2 Bestand an Personenkraftwagen am 1. Januar 2026 nach Herstellern, Handelsnamen und ausgewählten Merkmalen',
    spalten: ['typschluessel', 'kw', 'kraftstoff', 'allrad', 'cabriolet', 'bestand', 'handelsname'],
    kraftstoffe: Object.fromEntries(Object.entries(KRAFTSTOFFE).filter(([k]) => k !== '')),
    reihen,
  };
}

function schreibeAtomar(datei, inhalt) {
  const tmp = `${datei}.tmp-${process.pid}`;
  writeFileSync(tmp, inhalt, 'utf8');
  renameSync(tmp, datei);
}

const zahlText = new Intl.NumberFormat('de-DE');

function main(argumente) {
  const trocken = argumente.includes('--trocken');
  const liste = argumente.includes('--liste');
  const datei = argumente.find((a) => !a.startsWith('--'));
  const xlsx = datei ? path.resolve(datei) : STANDARD_XLSX;
  const blaetter = leseXlsx(readFileSync(xlsx), ['Impressum', 'FZ 2.2']);
  const impressum = blaetter.Impressum.map((z) => Object.values(z).join(' ')).join('\n');
  if (!impressum.includes('Datenlizenz Deutschland - Namensnennung - Version 2.0') || !impressum.includes('1. Januar 2026')) {
    throw new Error('Impressum ohne erwarteten Lizenzwortlaut oder Stand; Quellenvermerk prüfen');
  }
  const katalog = JSON.parse(readFileSync(KATALOG_DATEI, 'utf8'));
  const { reihen, zaehler: z } = pkwVarianten(blaetter['FZ 2.2'], katalog);
  const varianten = Object.values(reihen).reduce((s, r) => s + r.v.length, 0);
  console.log(
    `FZ 2.2: ${z.typzeilen} Typzeilen; ${z.zugeordnet} zugeordnet (${zahlText.format(z.zugeordnetBestand)} Pkw) als ${varianten} Varianten in `
      + `${z.reihen} Reihen; ohne Reihe ${z.ohneReihe.length} (${zahlText.format(z.ohneReiheBestand)} Pkw); Sammelzeilen ${z.sammel}, `
      + `Wohnmobil-Aufbauten ${z.wohnmobil}, ohne sichere Marke ${z.ohneMarke.length}, nur Markenname ${z.nurMarke}, ohne Typschlüssel ${z.ohneTyp}; `
      + `Pkw-Reihen ohne Varianten: ${z.reihenOhneVarianten.length}`,
  );
  if (liste) {
    console.log('\nHersteller mehrerer Marken, über den Namen eindeutig zugeordnet:');
    for (const n of z.ohneMarkeZugeordnet) console.log(`  ${n}`);
    console.log('\nBaugleich, einer anderen Marke zugeordnet:');
    for (const n of z.fremdeMarke) console.log(`  ${n}`);
    console.log('\nOhne Reihe (gezählt, nicht zugeordnet):');
    for (const n of z.ohneReihe) console.log(`  ${n}`);
    console.log('\nReihen ohne Varianten:');
    console.log(`  ${z.reihenOhneVarianten.join(', ')}`);
  }
  const inhalt = `${JSON.stringify(variantenDatei(reihen))}\n`;
  console.log(`Größe: ${(Buffer.byteLength(inhalt) / 1024).toFixed(1).replace('.', ',')} KB`);
  if (trocken) return;
  schreibeAtomar(ZIEL_DATEI, inhalt);
  console.log(`Geschrieben: ${ZIEL_DATEI}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2));
}
