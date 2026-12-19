// motive-einlesen.mjs – Motivbilder (A-186) als Website-Master einlesen und src/bilder/motive.ts erzeugen.
//
// Quelle: _werkstatt/social/motive-katalog.json (je Motiv Herkunft, 4:3-Fenster, Alt-Text, Unterschrift, Seite).
// Je Motiv: Original laden, 4:3-Fenster an der Stelle `oben` (0 = ganz oben, 100 = ganz unten) ausschneiden,
// höchstens 1600 px breit, WebP mit XMP-Kennzeichnung (IPTC Digital Source Type trainedAlgorithmicMedia, Alt-Text,
// Unterschrift). Next liefert daraus AVIF/WebP in passenden Breiten; die Kennzeichnung trägt der Master selbst,
// den Bild-Sitemap und Strukturdaten nennen.
//
// Ausführen: node _werkstatt/ausbau/werkzeuge/motive-einlesen.mjs [--trocken]
// Selbsttest: node --test _werkstatt/ausbau/werkzeuge/motive-einlesen.test.mjs
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HIER = dirname(fileURLToPath(import.meta.url));
export const WURZEL = resolve(HIER, '..', '..', '..');
export const KATALOG = '_werkstatt/social/motive-katalog.json';
export const ZIELORDNER = 'src/bilder/motive';
export const REGISTER = 'src/bilder/motive.ts';
export const MAX_BREITE = 1600;
const QUALITAET = 80;
const IPTC_KI = 'http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia';
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+){1,7}$/;

/** Prüft einen Katalogeintrag; gibt die Fehler als Text zurück (leer, wenn alles stimmt). */
export function pruefeEintrag(e) {
  const fehler = [];
  if (!NAME.test(e.id ?? '')) fehler.push('id ist kein Dateiname aus 2–8 Wörtern (a–z, 0–9, Bindestrich)');
  if (!/^SW-\d{6}-[123]$/.test(e.herkunft ?? '')) fehler.push('herkunft ist keine Post-ID');
  if (typeof e.quelle !== 'string' || !e.quelle) fehler.push('quelle fehlt');
  if (!(Number.isFinite(e.oben) && e.oben >= 0 && e.oben <= 100)) fehler.push('oben liegt nicht zwischen 0 und 100');
  if (!e.alt || e.alt.length < 20 || e.alt.length > 160) fehler.push('alt fehlt oder ist nicht 20–160 Zeichen lang');
  if (/\bKI\b|Symbolbild|[()]/.test(e.alt ?? '')) fehler.push('alt enthält KI, Symbolbild oder Klammern');
  if (!e.unterschrift || e.unterschrift.length < 20 || e.unterschrift.length > 160) fehler.push('unterschrift fehlt oder ist nicht 20–160 Zeichen lang');
  if (/\b(wir|uns|unser\w*)\b|\bKI\b|Symbolbild/i.test(e.unterschrift ?? '')) fehler.push('unterschrift spricht für den Betrieb oder nennt KI/Symbolbild');
  if (!/^\/[a-z0-9/-]*$/.test(e.seite ?? '')) fehler.push('seite ist kein Pfad');
  if (e.anker !== undefined && !/^[a-z0-9-]+$/.test(e.anker)) fehler.push('anker ist kein Bezeichner');
  return fehler;
}

/** Liest und prüft den Katalog: eindeutige IDs und Herkunft, jeder Eintrag gültig. */
export function leseKatalog(wurzel = WURZEL) {
  const liste = JSON.parse(readFileSync(join(wurzel, KATALOG), 'utf8'));
  const fehler = [];
  const ids = new Set();
  const herkunft = new Set();
  for (const e of liste) {
    for (const f of pruefeEintrag(e)) fehler.push(`${e.id ?? e.herkunft ?? '?'}: ${f}`);
    if (ids.has(e.id)) fehler.push(`${e.id}: doppelt`);
    if (herkunft.has(e.herkunft)) fehler.push(`${e.herkunft}: zweimal vergeben`);
    ids.add(e.id);
    herkunft.add(e.herkunft);
  }
  if (fehler.length) throw new Error('Katalog ungültig:\n' + fehler.join('\n'));
  return liste;
}

const xmlText = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** XMP-Paket mit IPTC-Kennzeichnung der KI-Herkunft, Alt-Text und Beschreibung. */
export function xmpPaket({ alt, unterschrift }) {
  const sprache = (wert) => `<rdf:Alt><rdf:li xml:lang="x-default">${xmlText(wert)}</rdf:li></rdf:Alt>`;
  return '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>' +
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
    '<rdf:Description rdf:about=""' +
    ' xmlns:dc="http://purl.org/dc/elements/1.1/"' +
    ' xmlns:Iptc4xmpCore="http://iptc.org/std/Iptc4xmpCore/1.0/xmlns/"' +
    ' xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"' +
    ` Iptc4xmpExt:DigitalSourceType="${IPTC_KI}">` +
    `<dc:title>${sprache(unterschrift)}</dc:title>` +
    `<dc:description>${sprache(alt)}</dc:description>` +
    `<Iptc4xmpCore:AltTextAccessibility>${sprache(alt)}</Iptc4xmpCore:AltTextAccessibility>` +
    '</rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>';
}

/** Lage und Größe des 4:3-Fensters im Original. */
export function fenster(breite, hoehe, oben) {
  let b = breite;
  let h = Math.round((breite * 3) / 4);
  if (h > hoehe) {
    h = hoehe;
    b = Math.round((hoehe * 4) / 3);
  }
  const left = Math.round((breite - b) / 2);
  const top = Math.round(((hoehe - h) * oben) / 100);
  return { left, top, width: b, height: h };
}

/** Schreibt den Master eines Motivs; gibt Maße und Prüfsumme des Originals zurück. */
export async function masterSchreiben(e, wurzel = WURZEL) {
  const quelle = join(wurzel, e.quelle);
  if (!existsSync(quelle)) throw new Error(`${e.id}: Original fehlt (${e.quelle})`);
  const original = readFileSync(quelle);
  // Maße nach der EXIF-Drehung, denn der Zuschnitt läuft nach rotate().
  const { width, height } = (await sharp(original).metadata()).autoOrient;
  const f = fenster(width, height, e.oben);
  const ziel = join(wurzel, ZIELORDNER, `${e.id}.webp`);
  mkdirSync(dirname(ziel), { recursive: true });
  const info = await sharp(original)
    .rotate()
    .extract(f)
    .resize({ width: Math.min(MAX_BREITE, f.width), withoutEnlargement: true })
    .toColourspace('srgb')
    .webp({ quality: QUALITAET, effort: 6 })
    .withXmp(xmpPaket(e))
    .toFile(ziel);
  return {
    breite: info.width,
    hoehe: info.height,
    bytes: info.size,
    sha256: createHash('sha256').update(original).digest('hex'),
  };
}

const zeichenkette = (s) => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const bezeichner = (id) => 'motiv' + id.split('-').map((t) => t[0].toUpperCase() + t.slice(1)).join('');

/** Quelltext von src/bilder/motive.ts aus Vorlage (Kopf und Funktionen bleiben wörtlich) und Einträgen. */
export function registerQuelltext(vorlage, eintraege) {
  const start = vorlage.indexOf('/* ====');
  const listeStart = vorlage.indexOf('/** Alle Motive');
  const listeEnde = vorlage.indexOf('/** Ende der Motivliste */');
  if (start < 0 || listeStart < 0 || listeEnde < 0) throw new Error('motive.ts: Gerüst unvollständig');
  const importe = ["import type { StaticImageData } from 'next/image';",
    ...eintraege.map((e) => `import ${bezeichner(e.id)} from './motive/${e.id}.webp';`)];
  const bloecke = eintraege.map((e) => '  {\n' +
    `    id: ${zeichenkette(e.id)},\n` +
    `    herkunft: ${zeichenkette(e.herkunft)},\n` +
    `    datei: ${bezeichner(e.id)},\n` +
    `    pfad: ${zeichenkette(`${ZIELORDNER}/${e.id}.webp`)},\n` +
    `    breite: ${e.breite},\n` +
    `    hoehe: ${e.hoehe},\n` +
    `    alt: ${zeichenkette(e.alt)},\n` +
    `    unterschrift: ${zeichenkette(e.unterschrift)},\n` +
    `    seite: ${zeichenkette(e.seite)},\n` +
    (e.anker ? `    anker: ${zeichenkette(e.anker)},\n` : '') +
    '  },\n');
  return importe.join('\n') + '\n\n' + vorlage.slice(start, listeStart) +
    '/** Alle Motive in der Reihenfolge des Katalogs. */\n' +
    'export const MOTIVE: readonly MotivEintrag[] = [\n' + bloecke.join('') + '];\n\n' +
    vorlage.slice(listeEnde);
}

/** Hauptablauf: Master schreiben, verwaiste Master entfernen, Register erzeugen. */
export async function einlesen({ wurzel = WURZEL, trocken = false } = {}) {
  const katalog = leseKatalog(wurzel);
  const eintraege = [];
  const rechte = [];
  for (const e of katalog) {
    if (trocken) continue;
    const m = await masterSchreiben(e, wurzel);
    eintraege.push({ ...e, breite: m.breite, hoehe: m.hoehe });
    rechte.push({ id: e.id, herkunft: e.herkunft, quelle: e.quelle, sha256_original: m.sha256, bytes_master: m.bytes });
  }
  if (trocken) return { anzahl: katalog.length, trocken: true };
  const ordner = join(wurzel, ZIELORDNER);
  const gueltig = new Set(katalog.map((e) => `${e.id}.webp`));
  for (const datei of readdirSync(ordner)) if (!gueltig.has(datei)) rmSync(join(ordner, datei));
  const ziel = join(wurzel, REGISTER);
  writeFileSync(ziel, registerQuelltext(readFileSync(ziel, 'utf8'), eintraege));
  return { anzahl: eintraege.length, rechte };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ergebnis = await einlesen({ trocken: process.argv.includes('--trocken') });
  if (ergebnis.rechte) {
    writeFileSync(join(WURZEL, '_werkstatt/social/motive-rechte.json'), JSON.stringify(ergebnis.rechte, null, 1) + '\n');
  }
  console.log(`${ergebnis.anzahl} Motive${ergebnis.trocken ? ' geprüft (trocken)' : ' eingelesen'}`);
}
