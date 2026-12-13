// bilder-einlesen.mjs – Bildpipeline des Fusionslaufs F5 (Auftrag P5, Dokument 17 Abschnitte 3.2, 4, 5.1 bis 5.6, 8).
//
//   node _werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs [--eingang <ordner>] [--wurzel <repo-wurzel>] [--trocken]
//
// Liest Dateien aus dem Eingangsordner, ordnet sie einer Bild-ID zu, schneidet sie auf das Master-Maß zu, schreibt
// den Master als WebP nach <wurzel>/src/bilder/…, erzeugt Auslieferungsbreiten im Arbeitsordner und baut das
// Register src/bilder/register.ts neu. Alles außerhalb des Eingangs wird nur unter <wurzel> geschrieben.
import { readFileSync, existsSync, mkdirSync } from 'node:fs';
import { readFile, writeFile, mkdir, readdir } from 'node:fs/promises';
import { join, dirname, basename, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HIER = dirname(fileURLToPath(import.meta.url));
const WURZEL_STANDARD = resolve(HIER, '..', '..', '..');
const QUELLEN_STANDARD = {
  auftraege: resolve(HIER, '..', '..', 'redesign-paket-2026-12', 'auftraege.csv'),
  designelemente: resolve(HIER, '..', '..', 'redesign-paket-2026-12', 'fusion', 'GEMINI-DESIGNELEMENTE.md'),
  reihe: resolve(HIER, '..', '..', 'redesign-paket-2026-12', 'gemini-json', 'runde9', 'reihe.json'),
};
const BILD_ENDUNGEN = new Set(['.png', '.jpg', '.jpeg', '.webp']);
const KB_GRENZE = 800 * 1024;
const QUALITAET_MINDEST = 75;
const HERO_BREITE_MINDEST = 1920;
const AUSLIEFERUNG_STANDARD = [640, 828, 1080];
const AUSLIEFERUNG_FLAECHEN = [256, 384];

// ---------------------------------------------------------------- CSV

/** RFC-4180-Leser: Anführungszeichen, verdoppelte Anführungszeichen, CRLF, BOM. */
export function parseCsv(text) {
  const s = String(text).replace(/^﻿/, '');
  const zeilen = [];
  let zeile = [];
  let feld = '';
  let inQ = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (inQ) {
      if (c === '"') {
        if (s[i + 1] === '"') { feld += '"'; i++; } else inQ = false;
      } else feld += c;
    } else if (c === '"') {
      inQ = true;
    } else if (c === ',') {
      zeile.push(feld); feld = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      zeile.push(feld); zeilen.push(zeile); zeile = []; feld = '';
    } else feld += c;
  }
  if (feld !== '' || zeile.length) { zeile.push(feld); zeilen.push(zeile); }
  return zeilen.filter((z) => !(z.length === 1 && z[0] === ''));
}

// ---------------------------------------------------------------- IDs

/** Kanonische Schreibweise: A01, K07, DE-01, DE-H1, DE-T1 (auch DE01, deh1, de-h1). */
function kanonisch(text) {
  const u = text.trim().toUpperCase();
  if (u.startsWith('DE')) return 'DE-' + u.slice(2).replace(/^-/, '');
  return u;
}

/** Prüft eine ID aus der Protokolldatei; null bei unbekannter Form. */
function normalisiereId(text) {
  const m = String(text ?? '').trim().match(/^(DE-?(?:H[1-5]|T1|\d{2})|[ABCEFHKLR]\d{2})$/i);
  return m ? kanonisch(m[1]) : null;
}

/** Alle IDs im Dateinamen (ohne Rücksicht auf Groß- und Kleinschreibung), kanonisch und ohne Doppelte. */
export function idsAusDateiname(name) {
  const re = /(?<![A-Za-z0-9])(DE-?(?:H[1-5]|T1|\d{2})|[ABCEFHKLR]\d{2})(?!\d)/gi;
  const treffer = new Set();
  for (const m of String(name).matchAll(re)) treffer.add(kanonisch(m[1]));
  return [...treffer];
}

/** Erkennt ID und Fassung aus einem Dateinamen; null, wenn keine oder mehrere IDs enthalten sind. */
export function idAusDateiname(name) {
  const ids = idsAusDateiname(name);
  if (ids.length !== 1) return null;
  const stamm = basename(name, extname(name));
  const fassung = /(?:^|[-_ .])mobil(?![a-z])/i.test(stamm) ? 'mobil' : 'desktop';
  return { id: ids[0], fassung };
}

/** Familie für die Master-Maße: A (auch DE-01 bis DE-10), H (auch DE-H1 bis DE-H5), T (DE-T1), sonst der Buchstabe. */
export function familieVon(id) {
  if (/^DE-H\d$/.test(id)) return 'H';
  if (/^DE-T\d$/.test(id)) return 'T';
  if (/^DE-\d{2}$/.test(id)) return 'A';
  return id[0];
}

// ---------------------------------------------------------------- Alt-Text

/**
 * Akzent der Aufgaben-Kachel A02 nach D-FARBE (Variante A, Blau und Orange): Die Kachel trägt den
 * orangen Kunststoffkopf (ENTSCHEIDUNGEN A-094). Wechselt der Inhaber, nur diesen Wert ändern.
 */
export const AKZENT_ZEICHNUNG = 'ORANGE';

/**
 * Alt-Text ohne Zusatz (Dokument 17, Abschnitt 6.1): Bei mehreren Fassungen „Zeichnung: … · Render: …“
 * oder „Zeichnung ORANGE: … · Zeichnung BLAU: … · Render …“ gilt der Zeichnungsteil (D-KACHELSTIL),
 * bei Farbangaben der mit dem Akzent aus D-FARBE. Danach Klammerzusätze und Leerraum entfernen.
 */
export function altBereinigen(text) {
  let t = String(text ?? '').trim();
  const teile = t.split(' · ').map((teil) => teil.match(/^(Zeichnung|Render)(?: ([A-ZÄÖÜ]+))?: (.+)$/s));
  if (teile.length > 1 && teile.every(Boolean)) {
    const zeichnungen = teile.filter((m) => m[1] === 'Zeichnung');
    const wahl = zeichnungen.find((m) => m[2] === AKZENT_ZEICHNUNG) ?? zeichnungen.find((m) => !m[2]) ?? zeichnungen[0];
    if (wahl) t = wahl[3];
  }
  t = t.replace(/\s*\([^()]*\)/g, '');
  t = t.replace(/^Symbolbild:\s*/, '');
  return t.replace(/\s+/g, ' ').trim();
}

// ---------------------------------------------------------------- Quellen

/** auftraege.csv: je bild_id die Zeile mit stil Z, sonst die erste Zeile. Desktop-Pfad ohne „-mobil“. */
export function leseAuftraege(pfad) {
  const zeilen = parseCsv(readFileSync(pfad, 'utf8'));
  const kopf = zeilen[0] ?? [];
  const spalte = (n) => kopf.indexOf(n);
  const gruppen = new Map();
  for (const r of zeilen.slice(1)) {
    const id = (r[spalte('bild_id')] ?? '').trim();
    if (!id) continue;
    const eintrag = Object.fromEntries(kopf.map((k, i) => [k, r[i] ?? '']));
    if (!gruppen.has(id)) gruppen.set(id, []);
    gruppen.get(id).push(eintrag);
  }
  const katalog = new Map();
  for (const [id, liste] of gruppen) {
    const zeile = liste.find((z) => z.stil === 'Z') ?? liste[0];
    const ordner = zeile.ordner_final.replace(/\/?$/, '/');
    const pfadDesktop = (ordner + zeile.datei_final).replace(/-mobil\.webp$/, '.webp');
    katalog.set(id, {
      id,
      pfad: pfadDesktop,
      alt: altBereinigen(zeile.alt_text),
      seitenverhaeltnis: zeile.seitenverhaeltnis_soll,
      quelle: 'auftraege',
    });
  }
  return katalog;
}

/** GEMINI-DESIGNELEMENTE.md: Abschnitte „## DE-… ·“, Zieldatei und Alt-Text. Leerer Alt-Text bei DE-T1 (dekorativ). */
export function leseDesignelemente(pfad) {
  const text = readFileSync(pfad, 'utf8');
  const katalog = new Map();
  for (const teil of text.split(/^## /m).slice(1)) {
    const kopf = teil.match(/^(DE-(?:H\d|T\d|\d{2}))\b/);
    if (!kopf) continue;
    const id = kopf[1];
    const ziel = teil.match(/\*\*Zieldatei:\*\*\s*`([^`]+)`/)?.[1];
    if (!ziel) continue;
    const roh = teil.match(/\*\*Alt-Text:\*\*\s*(.+)/)?.[1]?.trim() ?? '';
    const alt = /^leer\b/.test(roh) ? '' : altBereinigen(roh);
    katalog.set(id, { id, pfad: ziel, alt, seitenverhaeltnis: '', quelle: 'designelemente' });
  }
  return katalog;
}

/**
 * reihe.json der jüngsten Bildrunde (Runde 9, A-162): je Bild-ID Zieldatei, Alt-Text und Format. Die Runde ist der
 * jüngste Auftrag und ersetzt ältere Zeilen derselben ID in auftraege.csv (dort fehlten K29 bis K44, und K27 trug
 * noch den Alt-Text des verworfenen Wandbilds). Ohne Datei bleibt der Katalog unverändert.
 */
export function leseReihe(pfad) {
  const katalog = new Map();
  if (!pfad || !existsSync(pfad)) return katalog;
  for (const z of JSON.parse(readFileSync(pfad, 'utf8')).auftraege ?? []) {
    const id = normalisiereId(z.bild_id);
    if (!id || !z.datei_final) continue;
    katalog.set(id, { id, pfad: z.datei_final, alt: altBereinigen(z.alt_text), seitenverhaeltnis: z.seitenverhaeltnis ?? '', quelle: 'reihe' });
  }
  return katalog;
}

/** Vereinigt die Quellen zu einem Katalog nach ID: Aufträge, darüber die jüngste Runde, darüber die Designelemente. */
export function leseKatalog(quellen = QUELLEN_STANDARD) {
  const katalog = new Map([...leseAuftraege(quellen.auftraege)]);
  for (const [id, e] of leseReihe(quellen.reihe)) katalog.set(id, e);
  for (const [id, e] of leseDesignelemente(quellen.designelemente)) katalog.set(id, e);
  return katalog;
}

/** zuordnung.csv im Eingangsordner: datei, bild_id, fassung (leer = desktop). */
export function leseZuordnung(pfad) {
  const karte = new Map();
  if (!existsSync(pfad)) return karte;
  const zeilen = parseCsv(readFileSync(pfad, 'utf8'));
  const kopf = zeilen[0] ?? [];
  const spalte = (n) => kopf.indexOf(n);
  for (const r of zeilen.slice(1)) {
    const datei = (r[spalte('datei')] ?? '').trim();
    if (!datei) continue;
    const roh = (r[spalte('fassung')] ?? '').trim().toLowerCase();
    const fassung = roh === '' ? 'desktop' : roh;
    karte.set(datei, { id: normalisiereId(r[spalte('bild_id')]), fassung });
  }
  return karte;
}

// ---------------------------------------------------------------- Ziel und Maße

/** Zielpfad relativ zur Wurzel; Mobilfassung mit „-mobil“ vor „.webp“. */
export function zielFuer(eintrag, fassung = 'desktop') {
  return fassung === 'mobil' ? eintrag.pfad.replace(/\.webp$/, '-mobil.webp') : eintrag.pfad;
}

/** Master-Maße nach Dokument 17, Abschnitt 5.5, mit Zuschnittanker. */
export function masterMass(id, fassung = 'desktop', seitenverhaeltnis = '') {
  const f = familieVon(id);
  const mitte = { x: 'mitte', y: 'mitte' };
  switch (f) {
    case 'H':
      return fassung === 'mobil'
        ? { breite: 1170, hoehe: 2028, qualitaet: 85, alpha: false, anker: { x: 'mitte', y: 'unten' } }
        : { breite: 2560, hoehe: 960, qualitaet: 85, alpha: false, anker: { x: 'rechts', y: 'mitte' } };
    case 'A':
      return { breite: 704, hoehe: 704, qualitaet: 90, alpha: false, anker: mitte };
    case 'K': {
      const n = Number(id.slice(1));
      return n <= 14 || seitenverhaeltnis === '1:1'
        ? { breite: 960, hoehe: 960, qualitaet: 85, alpha: true, anker: mitte }
        : { breite: 1200, hoehe: 900, qualitaet: 85, alpha: true, anker: mitte };
    }
    case 'F':
      return { breite: 1200, hoehe: 900, qualitaet: 85, alpha: false, anker: mitte };
    case 'E':
    case 'L': {
      const m = String(seitenverhaeltnis).match(/^(\d+):(\d+)$/);
      if (!m) throw new Error(`Seitenverhältnis fehlt oder ist ungültig: „${seitenverhaeltnis}“`);
      const a = Number(m[1]);
      const b = Number(m[2]);
      const [breite, hoehe] = a >= b ? [1920, Math.round((1920 * b) / a)] : [Math.round((1920 * a) / b), 1920];
      return { breite, hoehe, qualitaet: 85, alpha: false, anker: mitte };
    }
    case 'C':
    case 'R':
      return { breite: 1600, hoehe: 1000, qualitaet: 85, alpha: false, anker: mitte };
    case 'B':
      return id === 'B01'
        ? { breite: 1600, hoehe: 1200, qualitaet: 85, alpha: false, anker: mitte }
        : { breite: 1920, hoehe: 1080, qualitaet: 85, alpha: false, anker: mitte };
    case 'T':
      // DE-T1 hat nach Abschnitt 16:9 und keine Maßangabe; 1920 × 1080 wie die 16:9-Fassung von L (Annahme, im Bericht).
      return { breite: 1920, hoehe: 1080, qualitaet: 85, alpha: false, anker: mitte };
    default:
      throw new Error(`Keine Master-Maße für ${id}`);
  }
}

// ---------------------------------------------------------------- Verarbeitung

/**
 * Schneidet auf das Master-Maß zu (nie vergrößern), schreibt WebP mit sRGB und ohne Metadaten.
 * Über 800 KB: Qualität in Fünferschritten bis höchstens 75 senken.
 */
export async function masterSchreiben(quelle, ziel, mass) {
  const original = await readFile(quelle);
  const meta = await sharp(original).metadata();
  const sw = meta.width;
  const sh = meta.height;
  if (!sw || !sh) throw new Error('Bildmaße nicht lesbar');
  const r = mass.breite / mass.hoehe;
  let cw;
  let ch;
  if (sw / sh > r) {
    ch = sh;
    cw = Math.round(sh * r);
  } else {
    cw = sw;
    ch = Math.round(sw / r);
  }
  const links = Math.round((sw - cw) * (mass.anker.x === 'rechts' ? 1 : 0.5));
  const oben = Math.round((sh - ch) * (mass.anker.y === 'unten' ? 1 : 0.5));
  const tw = Math.min(mass.breite, cw);
  const th = Math.round(tw / r);
  const warnungen = [];

  const bauen = (q) => {
    let p = sharp(original)
      .extract({ left: links, top: oben, width: cw, height: ch })
      .resize(tw, th, { fit: 'fill' })
      .toColourspace('srgb');
    p = mass.alpha ? p.ensureAlpha() : p.flatten({ background: '#ffffff' });
    return p.webp({ quality: q, ...(mass.alpha ? { alphaQuality: 100 } : {}) }).toBuffer();
  };

  let q = mass.qualitaet;
  let puffer = await bauen(q);
  while (puffer.length > KB_GRENZE && q > QUALITAET_MINDEST) {
    q = Math.max(QUALITAET_MINDEST, q - 5);
    puffer = await bauen(q);
  }
  if (puffer.length > KB_GRENZE) warnungen.push(`über 800 KB auch bei Qualität ${q}`);
  const neu = await sharp(puffer).metadata();
  await mkdir(dirname(ziel), { recursive: true });
  await writeFile(ziel, puffer);
  return { puffer, breite: neu.width, hoehe: neu.height, qualitaet: q, bytes: puffer.length, quellBreite: sw, warnungen };
}

/** Auslieferungsbreiten als AVIF und WebP im Arbeitsordner; nur Breiten unter der Masterbreite. */
export async function auslieferungSchreiben(puffer, ordner, stamm, breiten, alpha) {
  await mkdir(ordner, { recursive: true });
  const meta = await sharp(puffer).metadata();
  const ergebnis = [];
  for (const w of breiten) {
    if (w >= meta.width) continue;
    const basis = sharp(puffer).resize({ width: w });
    const avif = await basis.clone().avif({ quality: 75 }).toBuffer();
    const webp = await basis.clone().webp({ quality: 75, ...(alpha ? { alphaQuality: 100 } : {}) }).toBuffer();
    await writeFile(join(ordner, `${stamm}-${w}.avif`), avif);
    await writeFile(join(ordner, `${stamm}-${w}.webp`), webp);
    ergebnis.push({ breite: w, avif_kb: Math.round(avif.length / 1024), webp_kb: Math.round(webp.length / 1024) });
  }
  return ergebnis;
}

// ---------------------------------------------------------------- Register

function bezeichner(id) {
  return 'bild' + id.split('-').map((t) => t[0] + t.slice(1).toLowerCase()).join('');
}

function zeichenkette(s) {
  return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
}

/**
 * Setzt das Register aus der Vorlage (Typ, Kopfkommentar und Funktion bleiben wörtlich) und den Einträgen zusammen.
 * Ohne Einträge entsteht die Vorlage unverändert.
 */
export function registerQuelltext(vorlage, eintraege) {
  const zeilen = vorlage.split('\n');
  const importZeile = zeilen.find((z) => z.startsWith('import type '));
  const kopfStart = vorlage.indexOf('/* ====');
  const registerStart = vorlage.indexOf('/** Alle freigegebenen Bilder');
  const funktionStart = vorlage.indexOf('/** Das Bild zu einer ID');
  if (importZeile === undefined || kopfStart < 0 || registerStart < 0 || funktionStart < 0) {
    throw new Error('register.ts: Gerüst (Importzeile, Kopfkommentar, BILDREGISTER, Funktion) unvollständig');
  }
  const kopf = vorlage.slice(kopfStart, registerStart);
  const funktion = vorlage.slice(funktionStart);

  const imports = [];
  for (const e of eintraege) {
    const ziel = './' + e.pfad.replace(/^src\/bilder\//, '');
    imports.push(`import ${bezeichner(e.id)} from '${ziel}';`);
    if (e.mobilPfad) {
      const zielMobil = './' + e.mobilPfad.replace(/^src\/bilder\//, '');
      imports.push(`import ${bezeichner(e.id)}Mobil from '${zielMobil}';`);
    }
  }

  let register;
  if (eintraege.length === 0) {
    register = '/** Alle freigegebenen Bilder nach ID. Leer, solange keine Bilder eingelesen sind. */\n' +
      'export const BILDREGISTER: Readonly<Record<string, BildEintrag>> = {};\n';
  } else {
    const bloecke = eintraege.map((e) => {
      const schluessel = /^[A-Za-z_$][\w$]*$/.test(e.id) ? e.id : zeichenkette(e.id);
      const mobil = e.mobilPfad ? `    mobil: ${bezeichner(e.id)}Mobil,\n` : '';
      return `  ${schluessel}: {\n` +
        `    id: ${zeichenkette(e.id)},\n` +
        `    datei: ${bezeichner(e.id)},\n` +
        mobil +
        `    pfad: ${zeichenkette(e.pfad)},\n` +
        `    breite: ${e.breite},\n` +
        `    hoehe: ${e.hoehe},\n` +
        `    alt: ${zeichenkette(e.alt)},\n` +
        `    symbolbild: ${e.symbolbild},\n` +
        '  },\n';
    });
    register = '/** Alle freigegebenen Bilder nach ID. */\n' +
      'export const BILDREGISTER: Readonly<Record<string, BildEintrag>> = {\n' +
      bloecke.join('') + '};\n';
  }

  const importBlock = imports.length ? imports.join('\n') + '\n' : '';
  return importZeile + '\n' + importBlock + '\n' + kopf + register + '\n' + funktion;
}

/** Baut src/bilder/register.ts aus allen Mastern, die im Katalog einer ID zugeordnet sind und auf der Platte liegen. */
export async function registerErzeugen({ wurzel, katalog }) {
  const ziel = join(wurzel, 'src', 'bilder', 'register.ts');
  if (!existsSync(ziel)) throw new Error(`Gerüst fehlt: ${ziel}`);
  const vorlage = readFileSync(ziel, 'utf8');
  const eintraege = [];
  const hinweise = [];
  for (const id of [...katalog.keys()].sort()) {
    const k = katalog.get(id);
    if (!k.alt) { hinweise.push(`${id}: ohne Alt-Text (dekorativ), nicht im Register`); continue; }
    const desktop = join(wurzel, k.pfad);
    if (!existsSync(desktop)) continue;
    const mobilPfad = familieVon(id) === 'H' ? zielFuer(k, 'mobil') : null;
    const hatMobil = mobilPfad !== null && existsSync(join(wurzel, mobilPfad));
    const meta = await sharp(desktop).metadata();
    eintraege.push({
      id,
      pfad: k.pfad,
      mobilPfad: hatMobil ? mobilPfad : null,
      breite: meta.width,
      hoehe: meta.height,
      alt: k.alt,
      symbolbild: id.startsWith('K'),
    });
  }
  await writeFile(ziel, registerQuelltext(vorlage, eintraege));
  return { anzahl: eintraege.length, pfad: ziel, eintraege, hinweise };
}

// ---------------------------------------------------------------- Ablauf

/**
 * Hauptablauf. Schreibt nur unter `wurzel` (Master, Auslieferung, Bericht, Register).
 * @returns {Promise<{zugeordnet:object[], uebersprungen:object[], nichtZugeordnet:object[], register:number}>}
 */
export async function einlesen({
  eingang,
  wurzel = WURZEL_STANDARD,
  quellen = QUELLEN_STANDARD,
  trocken = false,
  ausgabe = (z) => console.log(z),
} = {}) {
  const eingangOrdner = eingang ?? join(wurzel, '_werkstatt', 'ausbau', 'bilder', 'eingang');
  const arbeitOrdner = join(wurzel, '_werkstatt', 'ausbau', 'bilder', 'arbeit');
  const auslieferungOrdner = join(arbeitOrdner, 'auslieferung');
  const katalog = leseKatalog(quellen);
  const protokoll = leseZuordnung(join(eingangOrdner, 'zuordnung.csv'));

  const zugeordnet = [];
  const uebersprungen = [];
  const nichtZugeordnet = [];
  const dateien = existsSync(eingangOrdner)
    ? (await readdir(eingangOrdner)).filter((d) => BILD_ENDUNGEN.has(extname(d).toLowerCase())).sort()
    : [];

  // 1. Zuordnung Datei → ID und Fassung
  const kandidaten = [];
  for (const datei of dateien) {
    let id;
    let fassung;
    if (protokoll.has(datei)) {
      const p = protokoll.get(datei);
      id = p.id;
      fassung = p.fassung;
      if (!id) { nichtZugeordnet.push({ datei, grund: 'Protokoll: ungültige oder unbekannte Bild-ID' }); continue; }
      if (!['desktop', 'mobil'].includes(fassung)) { nichtZugeordnet.push({ datei, grund: `Protokoll: ungültige Fassung „${fassung}“` }); continue; }
    } else {
      const ids = idsAusDateiname(datei);
      if (ids.length === 0) { nichtZugeordnet.push({ datei, grund: 'keine Bild-ID im Dateinamen' }); continue; }
      if (ids.length > 1) { nichtZugeordnet.push({ datei, grund: `mehrere Bild-IDs im Dateinamen: ${ids.join(', ')}` }); continue; }
      id = ids[0];
      fassung = idAusDateiname(datei).fassung;
    }
    if (!katalog.has(id)) { nichtZugeordnet.push({ datei, grund: `unbekannte ID ${id}` }); continue; }
    if (fassung === 'mobil' && familieVon(id) !== 'H') { nichtZugeordnet.push({ datei, grund: `Mobilfassung für ${id} nicht vorgesehen` }); continue; }
    kandidaten.push({ datei, id, fassung, eintrag: katalog.get(id) });
  }

  // 2. Mehrere Dateien je ID und Fassung: nichts überschreiben
  const gruppen = new Map();
  for (const k of kandidaten) {
    const schluessel = `${k.id}|${k.fassung}`;
    if (!gruppen.has(schluessel)) gruppen.set(schluessel, []);
    gruppen.get(schluessel).push(k);
  }
  const bericht = [];
  for (const [schluessel, liste] of gruppen) {
    if (liste.length > 1) {
      const [id, fassung] = schluessel.split('|');
      for (const k of liste) {
        uebersprungen.push({ datei: k.datei, grund: `mehrere Dateien für ${id} (${fassung}), Abbruch dieser Zuordnung` });
      }
      continue;
    }
    const k = liste[0];
    const ziel = zielFuer(k.eintrag, k.fassung);
    if (trocken) {
      zugeordnet.push({ datei: k.datei, id: k.id, fassung: k.fassung, ziel });
      continue;
    }
    // 3. Master, Auslieferung, Bericht
    try {
      const mass = masterMass(k.id, k.fassung, k.eintrag.seitenverhaeltnis);
      const erg = await masterSchreiben(join(eingangOrdner, k.datei), join(wurzel, ziel), mass);
      const warnungen = [...erg.warnungen];
      if (familieVon(k.id) === 'H' && k.fassung === 'desktop' && erg.quellBreite < HERO_BREITE_MINDEST) {
        warnungen.push(`Quelle nur ${erg.quellBreite} px breit (unter ${HERO_BREITE_MINDEST})`);
      }
      const stamm = basename(ziel, '.webp');
      const breiten = familieVon(k.id) === 'A' ? AUSLIEFERUNG_FLAECHEN : AUSLIEFERUNG_STANDARD;
      const auslieferung = await auslieferungSchreiben(erg.puffer, auslieferungOrdner, stamm, breiten, mass.alpha);
      zugeordnet.push({ datei: k.datei, id: k.id, fassung: k.fassung, ziel });
      bericht.push({
        datei: k.datei, id: k.id, fassung: k.fassung, ziel,
        master: { breite: erg.breite, hoehe: erg.hoehe, qualitaet: erg.qualitaet, kb: Math.round(erg.bytes / 1024) },
        auslieferung,
        warnungen,
      });
      for (const w of warnungen) ausgabe(`Warnung         ${k.datei}: ${w}`);
    } catch (e) {
      uebersprungen.push({ datei: k.datei, grund: `nicht lesbar oder Zuschnitt fehlgeschlagen: ${e.message}` });
    }
  }

  // 4. Register aus allen Mastern im Katalog; Bericht
  let registerAnzahl = 0;
  if (!trocken) {
    mkdirSync(arbeitOrdner, { recursive: true });
    await writeFile(join(arbeitOrdner, 'einlesen-bericht.json'), JSON.stringify(bericht, null, 2) + '\n');
    const reg = await registerErzeugen({ wurzel, katalog });
    registerAnzahl = reg.anzahl;
    for (const h of reg.hinweise) ausgabe(`Hinweis         ${h}`);
  }

  for (const z of zugeordnet.sort((a, b) => a.datei.localeCompare(b.datei))) {
    ausgabe(`zugeordnet     ${z.datei} → ${z.id} ${z.fassung} → ${z.ziel}`);
  }
  for (const u of uebersprungen) ausgabe(`übersprungen   ${u.datei}: ${u.grund}`);
  for (const n of nichtZugeordnet) ausgabe(`nicht zugeordnet ${n.datei}: ${n.grund}`);
  ausgabe(
    `Summe: ${zugeordnet.length} zugeordnet, ${uebersprungen.length} übersprungen, ${nichtZugeordnet.length} nicht zugeordnet` +
      (trocken ? ' (Trockenlauf, nichts geschrieben)' : `, Register: ${registerAnzahl} Einträge`),
  );
  return { zugeordnet, uebersprungen, nichtZugeordnet, register: registerAnzahl };
}

// ---------------------------------------------------------------- Aufruf

function argumente(argv) {
  const o = { trocken: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--trocken') o.trocken = true;
    else if (a === '--eingang') o.eingang = resolve(argv[++i] ?? '');
    else if (a === '--wurzel') o.wurzel = resolve(argv[++i] ?? '');
    else if (a === '-h' || a === '--hilfe') {
      console.log('node bilder-einlesen.mjs [--eingang <ordner>] [--wurzel <repo-wurzel>] [--trocken]');
      process.exit(0);
    } else throw new Error(`Unbekannte Option ${a}`);
  }
  return o;
}

if (resolve(process.argv[1] ?? '') === fileURLToPath(import.meta.url)) {
  try {
    const o = argumente(process.argv.slice(2));
    await einlesen({ eingang: o.eingang, wurzel: o.wurzel ?? WURZEL_STANDARD, trocken: o.trocken });
  } catch (e) {
    console.error(`Fehler: ${e.message}`);
    process.exit(1);
  }
}
