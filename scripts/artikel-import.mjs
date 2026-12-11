#!/usr/bin/env node
// Standardartikel („Schließtechnik und Zubehör“, „Elektronische Zutrittslösungen“) aus einer Tabelle übernehmen
// (MA-47, MA-67, A-120). Gegenstück zu scripts/sortiment-import.mjs (Schlüssel nach Code).
//
//   node scripts/artikel-import.mjs [pfad-zur-csv] [--trocken] [--oeffentlich]
//                                   [--ziel=content/standard-articles.json] [--entwurf=<datei>]
//
// Liest eine CSV (UTF-8, Trennzeichen Semikolon oder Komma) mit einer Zeile je Artikel, bei Varianten einer Zeile
// je Variante. Spalten aus dem Datenmodell der Standardartikel (`StandardArticle` in src/lib/types.ts, Sammlung
// `standardArticles`, Feld für Feld wie im Backend unter Shop › Artikel):
//   Pflicht:     kategorie, name, hersteller, beschreibung, preis, versandklasse
//   freiwillig:  gruppe, variante, staffel, max_stueck, eigenschaften, lieferumfang, lieferzeit, verfuegbarkeit,
//                artikelnummer, bild_datei, quelle, gpsr_hersteller, gpsr_anschrift, gpsr_email, gpsr_website,
//                sicherheitshinweise
// Freiwillige Spalten dürfen in der Tabelle fehlen oder leer bleiben. Eine unbekannte Spalte bricht ab, damit
// kein Tippfehler in der Kopfzeile Angaben still verschluckt (eine Spalte „EK“ mit Einkaufspreisen etwa bricht ab).
// Ohne Pfad sucht das Skript _werkstatt/ausbau/daten/artikel.csv: Der Ordner kommt nie ins Repository (öffentlich,
// G13), dort liegen Liste und Fotos des Inhabers bis zur Freigabe. Vorlage mit zwei als Beispiel gekennzeichneten
// Zeilen, die nie übernommen werden: _werkstatt/ausbau/erhebung/boegen/ARTIKEL-vorlage.csv. Anleitung:
// docs/betrieb/shop-pflegen.md, Abschnitt 11 „Artikelliste schicken“.
//
// Jede Zeile wird geprüft, das Skript rät nichts (R4). Bei der kleinsten Unklarheit bricht es mit einer Liste ab
// und schreibt nichts:
//   - Kategorie: muss in content/kategorien.json stehen, selbst und mit allen übergeordneten Kategorien die Art
//     „artikel“ haben und im Shop sichtbar sein (Name, Adresse oder Kennung).
//   - Hersteller: muss in der Stammliste content/hersteller.json stehen und angeboten werden. Ein unbekannter
//     Hersteller wird als neuer Stammeintrag vorgeschlagen; anlegen muss ihn ein Mensch, danach erneut importieren.
//   - Preis in Euro mit Komma (etwa 49,90), Staffel „ab Stück:Preis“ (etwa 3:44,90|5:42,90), Höchstmenge 1 bis 999
//     (leer: 20 wie im Backend), Versandklasse zubehoer, zylinder oder code-schluessel (Backend „Versandklasse“;
//     sie entscheidet über Brief oder nur Paket, darum Pflicht), Verfügbarkeit lieferbar, auf-anfrage oder
//     nicht-lieferbar (leer: lieferbar).
//   - Eigenschaften und Variante als „Merkmal: Wert“, mehrere mit | getrennt.
//   - Keine Platzhalter in Texten ([…], TODO, XXX, „Platzhalter“, „lorem ipsum“, „(Beispiel)“).
//   - Keine doppelte Kennung, kein Konflikt mit einer Codelinie (gemeinsame Sammlung „Artikel“ im Backend) und kein
//     Überschreiben eines Beispiel-Eintrags.
//
// Varianten (MA-67): Das Datenmodell hat Varianten mit eigenem Preis (`merkmale`, `varianten`, Paket B28-SHOP-01).
// Zeilen mit demselben Wert in `gruppe` werden ein Artikel; jede Zeile ist eine Variante mit `variante` (etwa
// „Ausführung: DIN links|Oberfläche: Edelstahl matt“), eigenem `preis` und freiwillig `verfuegbarkeit` und
// `artikelnummer`. Die übrigen Angaben gelten für den ganzen Artikel: in der ersten Zeile der Gruppe, in weiteren
// leer oder genau gleich. Der Preis des Artikels ist der niedrigste Preis seiner Varianten (wie die Anleitung zum
// Backend es empfiehlt). Staffeln bei Varianten nimmt der Import nicht an: Im Backend gelten Mengenrabatte in
// Prozent für alle Varianten gemeinsam, eine eigene Staffel je Zeile ginge beim Übertrag in die Datenbank verloren.
//
// Drei Arten zu laufen:
//   --trocken      prüft nur und schreibt nichts.
//   (Standard)     Entwurf: prüft und schreibt die Artikel nach _werkstatt/ausbau/daten/artikel-entwurf.json
//                  (nie im Repository, nie auf der Seite). content/standard-articles.json bleibt unverändert, Kunden
//                  sehen nichts. Standardartikel kennen kein Feld „unsichtbar“; ein Eintrag in content/ wäre ohne
//                  Datenbank sofort öffentlich. Darum liegt der Entwurf außerhalb von content/.
//   --oeffentlich  NUR NACH FREIGABE DES INHABERS (Artikel, Preise, Texte und Fotos kommen nur von ihm; G9, R4).
//                  Schreibt die Artikel ohne `example` (example: false) in content/standard-articles.json, den Stand
//                  ohne Datenbank: Nach dem nächsten Deploy stehen sie im Shop und sind bestellbar. Vorhandene
//                  Einträge bleiben, ein Eintrag mit derselben Kennung wird ersetzt. Mit Datenbank legt der Seed
//                  (`npm run seed`) fehlende Artikel veröffentlicht an; schon angelegte Artikel pflegt das Team im
//                  Backend (der Seed ändert dort keine Preise).
// Fotos (Spalte bild_datei): Das Skript vermerkt nur den Dateinamen am Produktbild. Ohne Datenbank zeigt die Karte
// bis dahin eine ruhige Fläche ohne Foto; hochgeladen wird das Foto im Backend (docs/betrieb/bilder-pflegen.md).

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { leseStaffel, parseCsv, preisInCent, schluessel, slugify } from './sortiment-import.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const STANDARD_ORT = path.join(WURZEL, '_werkstatt/ausbau/daten/artikel.csv');
export const ZIEL_DATEI = path.join(WURZEL, 'content/standard-articles.json');
export const ENTWURF_DATEI = path.join(WURZEL, '_werkstatt/ausbau/daten/artikel-entwurf.json');
const HERSTELLER_DATEI = path.join(WURZEL, 'content/hersteller.json');
const KATEGORIEN_DATEI = path.join(WURZEL, 'content/kategorien.json');
const CODELINIEN_DATEI = path.join(WURZEL, 'content/code-lines.json');

export const PFLICHT_SPALTEN = ['kategorie', 'name', 'hersteller', 'beschreibung', 'preis', 'versandklasse'];
export const FREIWILLIGE_SPALTEN = [
  'gruppe',
  'variante',
  'staffel',
  'max_stueck',
  'eigenschaften',
  'lieferumfang',
  'lieferzeit',
  'verfuegbarkeit',
  'artikelnummer',
  'bild_datei',
  'quelle',
  'gpsr_hersteller',
  'gpsr_anschrift',
  'gpsr_email',
  'gpsr_website',
  'sicherheitshinweise',
];
export const SPALTEN = [...PFLICHT_SPALTEN, ...FREIWILLIGE_SPALTEN];

/** Angaben, die für den ganzen Artikel gelten; in einer Gruppe in der ersten Zeile, sonst leer oder gleich. */
export const ARTIKEL_SPALTEN = [
  'kategorie',
  'name',
  'hersteller',
  'beschreibung',
  'versandklasse',
  'max_stueck',
  'eigenschaften',
  'lieferumfang',
  'lieferzeit',
  'bild_datei',
  'gpsr_hersteller',
  'gpsr_anschrift',
  'gpsr_email',
  'gpsr_website',
  'sicherheitshinweise',
];

/** Höchstmenge je Bestellung wie im Backend (Feld „Höchstmenge je Bestellung“: 1 bis 999, Vorgabe 20). */
export const HOECHSTMENGE = 999;
export const STANDARD_HOECHSTMENGE = 20;
/** Wie src/lib/varianten.ts (MERKMALE_MAX, VARIANTEN_MAX) und die Feldlängen im Backend. */
export const MERKMALE_MAX = 3;
export const VARIANTEN_MAX = 200;
export const MERKMAL_NAME_MAX = 40;
export const MERKMAL_WERT_MAX = 80;
export const ARTIKELNUMMER_MAX = 60;
/** Länge der Adresse wie beim Sortiment-Import. */
const ADRESSE_MAX = 80;
const ADRESSE_MUSTER = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Versandklassen (`ProductClass`), auch in der Schreibweise des Backends. */
const VERSANDKLASSEN = new Map([
  ['zubehoer', 'zubehoer'],
  ['zubehor', 'zubehoer'],
  ['zylinder', 'zylinder'],
  ['codeschluessel', 'code-schluessel'],
  ['codeschlussel', 'code-schluessel'],
]);
export const VERSANDKLASSEN_WERTE = ['zubehoer', 'zylinder', 'code-schluessel'];

/** Verfügbarkeit (`Verfuegbarkeit`), auch in der Schreibweise des Backends. */
const VERFUEGBARKEITEN = new Map([
  ['lieferbar', 'lieferbar'],
  ['aufanfrage', 'auf-anfrage'],
  ['nichtlieferbar', 'nicht-lieferbar'],
  ['derzeitnichtlieferbar', 'nicht-lieferbar'],
]);
export const VERFUEGBARKEIT_WERTE = ['lieferbar', 'auf-anfrage', 'nicht-lieferbar'];

/** Texte, die nach Platzhalter oder Muster aussehen (wie die Muster der Livegang-Prüfung, enger gefasst). */
const PLATZHALTER_MUSTER = [
  /\[[^\]\n]{1,60}\]/u,
  /(?<!\p{L})(?:TODO|XXX)(?!\p{L})/u,
  /lorem ipsum/iu,
  /(?<!\p{L})Platzhalter/iu,
  /\(Beispiel\)/iu,
];
const TEXT_SPALTEN = [
  'name',
  'beschreibung',
  'variante',
  'eigenschaften',
  'lieferumfang',
  'lieferzeit',
  'artikelnummer',
  'gpsr_hersteller',
  'gpsr_anschrift',
  'gpsr_email',
  'gpsr_website',
  'sicherheitshinweise',
];

/* ---------- Einlesen ---------------------------------------------------------------------- */

/**
 * Zeilen der Tabelle als Objekte mit Zeilennummer. Prüft die Kopfzeile: Pflichtspalten vorhanden, keine
 * unbekannte und keine doppelte Spalte. Ganz leere Zeilen (etwa am Ende eines Tabellen-Exports) entfallen.
 * @returns {{ zeilen: Array<Record<string, any>>, fehler: string[] }}
 */
export function leseArtikelTabelle(text) {
  const tabelle = parseCsv(String(text ?? ''));
  const [kopf, ...daten] = tabelle;
  if (!kopf) return { zeilen: [], fehler: ['Die Tabelle ist leer.'] };
  const namen = kopf.map((k) => k.trim().toLowerCase());
  const fehler = [];
  const fehlend = PFLICHT_SPALTEN.filter((spalte) => !namen.includes(spalte));
  if (fehlend.length) fehler.push(`Kopfzeile: Spalte(n) fehlen: ${fehlend.join(', ')}`);
  const unbekannt = namen.filter((name) => !SPALTEN.includes(name));
  if (unbekannt.length) {
    const genannt = unbekannt.map((n) => (n ? `„${n}“` : 'leere Überschrift'));
    fehler.push(`Kopfzeile: unbekannte Spalte(n): ${genannt.join(', ')}. Erlaubt sind: ${SPALTEN.join(', ')}`);
  }
  const doppelt = namen.filter((name, i) => namen.indexOf(name) !== i);
  if (doppelt.length) fehler.push(`Kopfzeile: Spalte(n) doppelt: ${[...new Set(doppelt)].join(', ')}`);
  if (fehler.length) return { zeilen: [], fehler };
  const zeilen = daten
    .map((werte, n) => {
      const f = Object.fromEntries(SPALTEN.map((spalte) => [spalte, '']));
      namen.forEach((name, i) => {
        f[name] = (werte[i] ?? '').trim();
      });
      return { nummer: n + 2, felderzahl: werte.length, erwartet: namen.length, leer: werte.every((w) => !w.trim()), ...f };
    })
    .filter((zeile) => !zeile.leer)
    .map((zeile) => {
      const ohne = { ...zeile };
      delete ohne.leer;
      return ohne;
    });
  return { zeilen, fehler: [] };
}

const BEISPIEL = /^beispiel/i;

/**
 * Ist die Zeile eine Beispielzeile der Vorlage? Nur wenn Name UND Hersteller mit „Beispiel“ beginnen; sie wird nie
 * übernommen. Eine echte Zeile mit übrig gebliebenen Beispielangaben bricht dagegen ab (`beispielReste`), damit nie
 * still eine echte Zeile entfällt oder ein Vorlagentext im Shop landet.
 */
export function istBeispielzeile(zeile) {
  return BEISPIEL.test(String(zeile.name ?? '').trim()) && BEISPIEL.test(String(zeile.hersteller ?? '').trim());
}

/** Spalten einer echten Zeile, in denen noch Angaben der Beispielzeilen stehen (Name, Hersteller, Gruppe, Quelle, Text). */
export function beispielReste(zeile) {
  return ['name', 'hersteller', 'gruppe', 'quelle', 'beschreibung'].filter((feld) => {
    const wert = String(zeile[feld] ?? '').trim();
    return feld === 'beschreibung' ? /^beispielzeile/i.test(wert) : BEISPIEL.test(wert);
  });
}

/* ---------- Werte ------------------------------------------------------------------------- */

/**
 * „Material: Edelstahl|Dornmaß: 55 mm“ → [{ name, wert }]; leer → []; Fehler als Text. Getrennt wird je Paar am
 * ersten Doppelpunkt, damit Werte wie „1:2“ möglich bleiben.
 */
export function lesePaare(text, { spalte, max, nameMax, wertMax } = {}) {
  const t = String(text ?? '').trim();
  if (!t) return [];
  const paare = [];
  for (const teil of t.split('|')) {
    const stelle = teil.indexOf(':');
    const name = stelle < 0 ? '' : teil.slice(0, stelle).trim();
    const wert = stelle < 0 ? '' : teil.slice(stelle + 1).trim();
    if (!name || !wert) return `${spalte}: „${teil.trim()}“ ist nicht im Format „Merkmal: Wert“, etwa „Material: Edelstahl“.`;
    if (nameMax && name.length > nameMax) return `${spalte}: „${name}“ ist zu lang (höchstens ${nameMax} Zeichen).`;
    if (wertMax && wert.length > wertMax) return `${spalte}: „${wert}“ ist zu lang (höchstens ${wertMax} Zeichen).`;
    if (paare.some((p) => schluessel(p.name) === schluessel(name))) return `${spalte}: „${name}“ steht doppelt.`;
    paare.push({ name, wert });
  }
  if (max && paare.length > max) return `${spalte}: höchstens ${max} Merkmale.`;
  return paare;
}

/** Versandklasse aus Kennung oder Backend-Bezeichnung; sonst `undefined`. */
export function versandklasseVon(text) {
  return VERSANDKLASSEN.get(schluessel(text));
}

/** Verfügbarkeit aus Kennung oder Backend-Bezeichnung; leer → lieferbar; sonst `undefined`. */
export function verfuegbarkeitVon(text) {
  if (!String(text ?? '').trim()) return 'lieferbar';
  return VERFUEGBARKEITEN.get(schluessel(text));
}

/** Platzhalter im Text? Gibt den Fund zurück, sonst `undefined`. */
export function platzhalterIn(text) {
  for (const muster of PLATZHALTER_MUSTER) {
    const treffer = muster.exec(String(text ?? ''));
    if (treffer) return treffer[0];
  }
  return undefined;
}

function webAdresseGueltig(wert) {
  try {
    const url = new URL(/^https?:\/\//i.test(wert) ? wert : `https://${wert}`);
    return (url.protocol === 'https:' || url.protocol === 'http:') && url.hostname.includes('.') && !/\s/.test(wert);
  } catch {
    return false;
  }
}

/* ---------- Prüfen und bauen -------------------------------------------------------------- */

function kategorieKette(kategorien, id) {
  const nachId = new Map(kategorien.map((k) => [k.id, k]));
  const kette = [];
  const gesehen = new Set();
  let aktuell = nachId.get(id);
  while (aktuell && !gesehen.has(aktuell.id)) {
    gesehen.add(aktuell.id);
    kette.unshift(aktuell);
    aktuell = aktuell.eltern ? nachId.get(aktuell.eltern) : undefined;
  }
  return kette;
}

/** Prüfungen, die nur die eine Zeile betreffen. Ergebnis: Fehler und gelesene Werte. */
function pruefeZeile(z) {
  const fehler = [];
  if (z.felderzahl !== z.erwartet) fehler.push(`${z.felderzahl} statt ${z.erwartet} Felder`);
  if (!z.preis) fehler.push('Pflichtfeld leer: preis');
  const preis = z.preis ? preisInCent(z.preis) : undefined;
  if (z.preis && preis === undefined) fehler.push(`Preis „${z.preis}“ hat kein gültiges Format (etwa 49,90)`);
  const verfuegbarkeit = verfuegbarkeitVon(z.verfuegbarkeit);
  if (verfuegbarkeit === undefined) fehler.push(`verfuegbarkeit „${z.verfuegbarkeit}“ ist keine von: ${VERFUEGBARKEIT_WERTE.join(', ')}`);
  if (z.artikelnummer.length > ARTIKELNUMMER_MAX) fehler.push(`artikelnummer ist zu lang (höchstens ${ARTIKELNUMMER_MAX} Zeichen)`);
  for (const spalte of TEXT_SPALTEN) {
    const fund = platzhalterIn(z[spalte]);
    if (fund) fehler.push(`${spalte} enthält einen Platzhalter („${fund}“); bitte den echten Wortlaut eintragen`);
  }
  let variante = [];
  if (z.variante && !z.gruppe) fehler.push('variante ist gefüllt, gruppe aber leer; Varianten gehören zu einer Gruppe');
  if (z.gruppe && !z.variante) fehler.push(`gruppe „${z.gruppe}“ ist gefüllt, variante aber leer (etwa „Ausführung: DIN links“)`);
  if (z.variante) {
    const ergebnis = lesePaare(z.variante, { spalte: 'variante', max: MERKMALE_MAX, nameMax: MERKMAL_NAME_MAX, wertMax: MERKMAL_WERT_MAX });
    if (typeof ergebnis === 'string') fehler.push(ergebnis);
    else variante = ergebnis;
  }
  if (z.gruppe && z.staffel) {
    fehler.push('staffel bei Varianten nicht möglich; Mengenrabatte für Varianten pflegt das Team im Backend (Prozent für alle Varianten)');
  }
  return { fehler, preis, verfuegbarkeit, variante };
}

/**
 * Angaben des ganzen Artikels aus den Zeilen einer Gruppe: je Spalte der eine gefüllte Wert. Weichen gefüllte
 * Werte voneinander ab, ist das ein Fehler.
 */
function artikelAngaben(zeilen, gruppe) {
  const fehler = [];
  const angaben = {};
  for (const spalte of ARTIKEL_SPALTEN) {
    const gefuellt = zeilen.filter((z) => z[spalte]);
    const werte = [...new Set(gefuellt.map((z) => z[spalte]))];
    if (werte.length > 1) {
      fehler.push(`Gruppe „${gruppe}“: ${spalte} weicht ab (Zeilen ${gefuellt.map((z) => z.nummer).join(', ')}); in weiteren Zeilen leer lassen oder genau gleich schreiben`);
    }
    angaben[spalte] = werte[0] ?? '';
  }
  return { angaben, fehler };
}

/**
 * Prüft alle Zeilen und baut die Standardartikel. Reine Funktion. Ergebnis: `artikel` (nur verwendbar, wenn
 * `fehler` leer ist), `fehler` in Klartext je Zeile oder Gruppe, `vorschlaege` für neue Hersteller-Stammeinträge
 * und die Zahl übersprungener Beispielzeilen.
 *
 * @param {Array<Record<string, any>>} zeilen
 * @param {{ hersteller?: Array<Record<string, any>>, kategorien?: Array<Record<string, any>>, codeLinien?: Array<Record<string, any>> }} [optionen]
 */
export function pruefeArtikel(zeilen, { hersteller = [], kategorien = [], codeLinien = [] } = {}) {
  const fehler = [];
  const vorschlaege = new Map();
  const artikel = [];
  const echte = zeilen.filter((z) => !istBeispielzeile(z));
  const beispielzeilen = zeilen.filter(istBeispielzeile).map((z) => z.nummer);
  const uebersprungen = beispielzeilen.length;
  // Eine Gruppe gehört ganz zu den Beispielen oder ganz zu den echten Zeilen; gemischt fiele still eine Variante weg.
  const beispielGruppen = new Set(zeilen.filter((z) => istBeispielzeile(z) && z.gruppe).map((z) => schluessel(z.gruppe)));
  for (const z of echte) {
    const reste = beispielReste(z);
    if (reste.length) {
      fehler.push(`Zeile ${z.nummer}: ${reste.join(', ')} enthält noch Angaben der Beispielzeilen; bitte durch eigene Angaben ersetzen (Beispielzeilen werden nur übergangen, wenn name und hersteller mit „Beispiel“ beginnen)`);
    } else if (z.gruppe && beispielGruppen.has(schluessel(z.gruppe))) {
      fehler.push(`Zeile ${z.nummer}: die gruppe „${z.gruppe}“ steht auch an einer Beispielzeile; bitte einen eigenen Gruppennamen wählen`);
    }
  }
  const codeKennungen = new Set(codeLinien.flatMap((l) => [l.id, l.slug]).filter(Boolean));

  // Gruppen in der Reihenfolge ihres ersten Auftretens; ohne `gruppe` ist jede Zeile ein eigener Artikel.
  const gruppen = new Map();
  const gelesen = new Map();
  for (const z of echte) {
    const ergebnis = pruefeZeile(z);
    gelesen.set(z, ergebnis);
    if (ergebnis.fehler.length) fehler.push(...ergebnis.fehler.map((text) => `Zeile ${z.nummer}: ${text}`));
    const key = z.gruppe ? `gruppe:${schluessel(z.gruppe)}` : `zeile:${z.nummer}`;
    if (!gruppen.has(key)) gruppen.set(key, []);
    gruppen.get(key).push(z);
  }

  const ids = new Map();
  for (const gruppenZeilen of gruppen.values()) {
    const erste = gruppenZeilen[0];
    const mitVarianten = Boolean(erste.gruppe);
    const vor = mitVarianten ? `Gruppe „${erste.gruppe}“ (Zeile ${gruppenZeilen.map((z) => z.nummer).join(', ')})` : `Zeile ${erste.nummer}`;
    const eigene = [];
    const { angaben, fehler: abweichungen } = artikelAngaben(gruppenZeilen, erste.gruppe);
    fehler.push(...abweichungen);
    const zeilenFehler = gruppenZeilen.some((z) => gelesen.get(z).fehler.length > 0);
    if (zeilenFehler || abweichungen.length) {
      // Zeilenfehler sind schon gemeldet; die Gruppe wird nicht gebaut, Hersteller und Kategorie trotzdem geprüft.
      eigene.push('');
    }

    const leer = PFLICHT_SPALTEN.filter((spalte) => spalte !== 'preis' && !angaben[spalte]);
    if (leer.length) eigene.push(`Pflichtfeld leer: ${leer.join(', ')}`);

    const versandklasse = angaben.versandklasse ? versandklasseVon(angaben.versandklasse) : undefined;
    if (angaben.versandklasse && !versandklasse) {
      eigene.push(`versandklasse „${angaben.versandklasse}“ ist keine von: ${VERSANDKLASSEN_WERTE.join(', ')}`);
    }

    const max = angaben.max_stueck ? (/^\d+$/.test(angaben.max_stueck) ? Number(angaben.max_stueck) : undefined) : STANDARD_HOECHSTMENGE;
    if (max === undefined || max < 1 || max > HOECHSTMENGE) {
      eigene.push(`max_stueck „${angaben.max_stueck}“ ist keine ganze Zahl von 1 bis ${HOECHSTMENGE}`);
    }

    let staffel = [];
    const preis = gelesen.get(erste).preis;
    if (!mitVarianten && preis !== undefined && max !== undefined && max >= 1 && max <= HOECHSTMENGE) {
      const ergebnis = leseStaffel(erste.staffel, preis, max);
      if (typeof ergebnis === 'string') eigene.push(ergebnis);
      else staffel = ergebnis;
    }

    const eigenschaften = lesePaare(angaben.eigenschaften, { spalte: 'eigenschaften' });
    if (typeof eigenschaften === 'string') eigene.push(eigenschaften);

    if (angaben.bild_datei && !/^[\p{L}\p{N}._\- ]+\.(?:jpe?g|png|webp|avif)$/iu.test(angaben.bild_datei)) {
      eigene.push(`bild_datei „${angaben.bild_datei}“ ist kein Dateiname eines Fotos (jpg, png, webp oder avif, ohne Ordner)`);
    }
    if (angaben.gpsr_email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(angaben.gpsr_email)) {
      eigene.push(`gpsr_email „${angaben.gpsr_email}“ ist keine E-Mail-Adresse`);
    }
    if (angaben.gpsr_website && !webAdresseGueltig(angaben.gpsr_website)) {
      eigene.push(`gpsr_website „${angaben.gpsr_website}“ ist keine Webadresse`);
    }

    let stamm;
    if (angaben.hersteller) {
      const treffer = hersteller.filter((h) => schluessel(h.name) === schluessel(angaben.hersteller));
      if (treffer.length === 1) {
        stamm = treffer[0];
        if (stamm.angeboten === false) eigene.push(`Hersteller „${stamm.name}“ steht in der Stammliste als nicht angeboten`);
      } else if (treffer.length > 1) eigene.push(`Hersteller „${angaben.hersteller}“ passt zu mehreren Stammeinträgen`);
      else {
        const id = slugify(angaben.hersteller);
        if (!vorschlaege.has(id)) {
          vorschlaege.set(id, {
            id,
            slug: id,
            name: angaben.hersteller,
            einsatz: '',
            angeboten: true,
            reihenfolge: (hersteller.length + vorschlaege.size + 1) * 10,
            zeilen: [],
          });
        }
        vorschlaege.get(id).zeilen.push(...gruppenZeilen.map((z) => z.nummer));
      }
    }

    let kategorie;
    if (angaben.kategorie) {
      const kTreffer = kategorien.filter((k) => [k.id, k.slug, k.name].some((wert) => schluessel(wert) === schluessel(angaben.kategorie)));
      if (kTreffer.length !== 1) {
        eigene.push(`Kategorie „${angaben.kategorie}“ ${kTreffer.length ? 'ist nicht eindeutig' : 'steht nicht in den Shop-Kategorien'}`);
      } else {
        const kette = kategorieKette(kategorien, kTreffer[0].id);
        if (!kette.every((k) => k.art === 'artikel')) {
          eigene.push(`Kategorie „${angaben.kategorie}“ ist keine Artikel-Kategorie (etwa „Schließtechnik und Zubehör“, „Panikschlösser“, „Türgarnituren“, „Sicherheitsbeschläge“, „Elektronische Zutrittslösungen“)`);
        } else if (!kette.every((k) => k.sichtbar)) {
          eigene.push(`Kategorie „${angaben.kategorie}“ ist im Shop verborgen; Artikel darin erschienen nirgends`);
        } else kategorie = kTreffer[0];
      }
    }

    // Varianten: gleiche Merkmale in gleicher Reihenfolge, jede Kombination einmal, eindeutige Kennung.
    // Erst wenn jede Zeile der Gruppe für sich stimmt; sonst folgten nur Folgefehler.
    let merkmale;
    const varianten = [];
    if (mitVarianten && !zeilenFehler) {
      if (gruppenZeilen.length > VARIANTEN_MAX) eigene.push(`höchstens ${VARIANTEN_MAX} Varianten je Artikel`);
      const namen = gelesen.get(erste).variante.map((p) => p.name);
      merkmale = namen.map((name) => ({ name, werte: [] }));
      const kombinationen = new Map();
      const variantenIds = new Map();
      for (const z of gruppenZeilen) {
        const { variante, preis: zeilenPreis, verfuegbarkeit } = gelesen.get(z);
        if (!variante.length) continue;
        const eigeneNamen = variante.map((p) => p.name);
        if (eigeneNamen.join('\u0000') !== namen.join('\u0000')) {
          eigene.push(`Zeile ${z.nummer}: Merkmale „${eigeneNamen.join(', ')}“ weichen von Zeile ${erste.nummer} ab („${namen.join(', ')}“); gleiche Merkmale in gleicher Reihenfolge`);
          continue;
        }
        const werte = variante.map((p) => p.wert);
        werte.forEach((wert, i) => {
          if (!merkmale[i].werte.includes(wert)) merkmale[i].werte.push(wert);
        });
        const kombi = werte.join('\u0000');
        if (kombinationen.has(kombi)) {
          eigene.push(`Zeile ${z.nummer}: die Variante „${werte.join(', ')}“ gibt es schon in Zeile ${kombinationen.get(kombi)}`);
          continue;
        }
        kombinationen.set(kombi, z.nummer);
        const vid = slugify(werte.join(' ')).slice(0, ADRESSE_MAX).replace(/-+$/, '');
        if (!vid) {
          eigene.push(`Zeile ${z.nummer}: aus der Variante „${werte.join(', ')}“ lässt sich keine Kennung bilden`);
          continue;
        }
        if (variantenIds.has(vid)) {
          eigene.push(`Zeile ${z.nummer}: die Variante ergibt dieselbe Kennung „${vid}“ wie Zeile ${variantenIds.get(vid)}; bitte die Werte deutlicher unterscheiden`);
          continue;
        }
        variantenIds.set(vid, z.nummer);
        if (zeilenPreis === undefined) continue;
        const v = { id: vid, werte, priceCents: zeilenPreis };
        if (z.artikelnummer) v.artikelnummer = z.artikelnummer;
        if (verfuegbarkeit && verfuegbarkeit !== 'lieferbar') v.availability = verfuegbarkeit;
        varianten.push(v);
      }
    }

    const meldungen = eigene.filter(Boolean);
    if (meldungen.length) fehler.push(...meldungen.map((text) => (text.startsWith('Zeile ') ? text : `${vor}: ${text}`)));
    if (eigene.length || !stamm || !kategorie || !versandklasse) continue;

    const name = angaben.name;
    const basis = schluessel(name).startsWith(schluessel(stamm.name)) ? name : `${stamm.name} ${name}`;
    const id = slugify(basis).slice(0, ADRESSE_MAX).replace(/-+$/, '');
    if (!ADRESSE_MUSTER.test(id)) {
      fehler.push(`${vor}: aus dem Namen „${name}“ lässt sich keine Adresse bilden`);
      continue;
    }
    if (ids.has(id)) {
      fehler.push(`${vor}: gleiche Kennung „${id}“ wie ${ids.get(id)} (Hersteller und Name doppelt; Ausführungen bitte als Varianten mit gruppe)`);
      continue;
    }
    if (codeKennungen.has(id)) {
      fehler.push(`${vor}: die Kennung „${id}“ hat schon eine Codelinie (Schlüssel nach Code); bitte den Namen anpassen`);
      continue;
    }
    ids.set(id, vor);

    const priceCents = mitVarianten ? Math.min(...varianten.map((v) => v.priceCents)) : preis;
    // Mit Varianten trägt der Artikel die beste Verfügbarkeit seiner Varianten: Ist keine lieferbar, steht er nicht
    // als „sofort lieferbar“ in Liste und Band (R4). Mindestens eine Variante auf Anfrage → auf Anfrage.
    const variantenVerfuegbarkeit = !mitVarianten || varianten.some((v) => !v.availability)
      ? undefined
      : varianten.some((v) => v.availability === 'auf-anfrage')
        ? 'auf-anfrage'
        : 'nicht-lieferbar';
    const gpsrFelder = {
      ...(angaben.gpsr_anschrift ? { manufacturerAddress: angaben.gpsr_anschrift } : {}),
      ...(angaben.gpsr_email ? { manufacturerEmail: angaben.gpsr_email } : {}),
      ...(angaben.gpsr_website ? { manufacturerWebsite: angaben.gpsr_website } : {}),
      ...(!mitVarianten && erste.artikelnummer ? { productId: erste.artikelnummer } : {}),
      ...(angaben.sicherheitshinweise ? { safetyNotes: angaben.sicherheitshinweise } : {}),
    };
    const mitGpsr = angaben.gpsr_hersteller || Object.keys(gpsrFelder).length > 0;
    const verfuegbarkeit = gelesen.get(erste).verfuegbarkeit;

    /** @type {Record<string, any>} */
    const eintrag = {
      id,
      slug: id,
      name,
      description: angaben.beschreibung,
      manufacturer: stamm.name,
      scope: angaben.lieferumfang,
      properties: eigenschaften.map((p) => ({ name: p.name, value: p.wert })),
      deliveryTime: angaben.lieferzeit,
      priceCents,
      ...(staffel.length ? { bulkPrices: staffel } : {}),
      maxQty: max,
      shippingClass: versandklasse,
      image: {
        motif: `Produktfoto ${name}`,
        ratio: '1/1',
        ...(angaben.bild_datei ? { note: `Bilddatei laut Tabelle: ${angaben.bild_datei}. Im Backend hochladen.` } : {}),
      },
      gallery: [],
      tags: [],
      seo: { title: '', description: '', internalLinks: [] },
      // Echter Artikel, kein Beispiel (A-046). Das Feld ist im Typ Pflicht.
      example: false,
      ...(mitGpsr ? { gpsr: { manufacturerName: angaben.gpsr_hersteller || stamm.name, ...gpsrFelder } } : {}),
      ...(!mitVarianten && verfuegbarkeit !== 'lieferbar' ? { availability: verfuegbarkeit } : {}),
      ...(variantenVerfuegbarkeit ? { availability: variantenVerfuegbarkeit } : {}),
      categoryId: kategorie.id,
      manufacturerId: stamm.id,
      ...(mitVarianten ? { merkmale, varianten } : {}),
    };
    artikel.push(eintrag);
  }

  for (const v of vorschlaege.values()) {
    fehler.push(`Hersteller „${v.name}“ (Zeile ${v.zeilen.join(', ')}) steht nicht in der Stammliste. Vorschlag für einen neuen Stammeintrag: ${v.name} (Adresse ${v.slug}).`);
  }
  return {
    artikel,
    fehler,
    vorschlaege: [...vorschlaege.values()].map((v) => {
      const eintrag = { ...v };
      delete eintrag.zeilen;
      return eintrag;
    }),
    uebersprungen,
    beispielzeilen,
  };
}

/**
 * Arbeitet geprüfte Artikel in den Bestand ein: gleiche Kennung (oder Adresse) wird ersetzt, neue werden
 * angehängt, alle anderen bleiben. Ein Beispiel-Eintrag wird nie überschrieben (Fehler).
 *
 * @param {Array<Record<string, any>>} bestand
 * @param {Array<Record<string, any>>} artikel
 */
export function arbeiteArtikelEin(bestand, artikel) {
  const fehler = [];
  const liste = [...bestand];
  const neu = [];
  const ersetzt = [];
  for (const eintrag of artikel) {
    const index = bestand.findIndex((b) => b.id === eintrag.id || b.slug === eintrag.slug);
    if (index < 0) {
      liste.push(eintrag);
      neu.push(eintrag.id);
      continue;
    }
    if (bestand[index].example) {
      fehler.push(`Kennung „${eintrag.id}“ gehört zu einem Beispiel im Bestand; bitte den Namen anpassen.`);
      continue;
    }
    liste[index] = eintrag;
    ersetzt.push(eintrag.id);
  }
  return { liste, neu, ersetzt, fehler };
}

/**
 * Der ganze Lauf ohne Dateizugriff: Text der Tabelle, Bestand, Stammliste, Kategorien und Codelinien → Ergebnis.
 *
 * @param {{ text: string, bestand?: Array<Record<string, any>>, hersteller?: Array<Record<string, any>>,
 *   kategorien?: Array<Record<string, any>>, codeLinien?: Array<Record<string, any>> }} eingabe
 */
export function importiere({ text, bestand = [], hersteller = [], kategorien = [], codeLinien = [] }) {
  const gelesen = leseArtikelTabelle(text);
  if (gelesen.fehler.length) {
    return { ok: false, artikel: [], fehler: gelesen.fehler, vorschlaege: [], uebersprungen: 0, beispielzeilen: [], liste: bestand, neu: [], ersetzt: [] };
  }
  const geprueft = pruefeArtikel(gelesen.zeilen, { hersteller, kategorien, codeLinien });
  if (geprueft.fehler.length) return { ok: false, ...geprueft, liste: bestand, neu: [], ersetzt: [] };
  const { liste, neu, ersetzt, fehler } = arbeiteArtikelEin(bestand, geprueft.artikel);
  if (fehler.length) return { ok: false, ...geprueft, fehler, liste: bestand, neu: [], ersetzt: [] };
  return { ok: true, ...geprueft, liste, neu, ersetzt };
}

/* ---------- Aufruf ------------------------------------------------------------------------ */

const SCHALTER = ['--trocken', '--oeffentlich'];
const SCHALTER_MIT_WERT = ['--ziel=', '--entwurf='];

function schreibeJson(datei, wert) {
  mkdirSync(path.dirname(datei), { recursive: true });
  const tmp = `${datei}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(wert, null, 2)}\n`, 'utf8');
  renameSync(tmp, datei);
}

function main(argumente) {
  const unbekannt = argumente.filter((a) => a.startsWith('-') && !SCHALTER.includes(a) && !SCHALTER_MIT_WERT.some((s) => a.startsWith(s)));
  if (unbekannt.length) {
    console.error(`Unbekannte(r) Schalter: ${unbekannt.join(', ')}. Erlaubt: ${[...SCHALTER, '--ziel=<datei>', '--entwurf=<datei>'].join(', ')}. Nichts geändert.`);
    return 1;
  }
  const trocken = argumente.includes('--trocken');
  const oeffentlich = argumente.includes('--oeffentlich');
  const wert = (vorne) => argumente.find((a) => a.startsWith(vorne))?.slice(vorne.length);
  const ziel = wert('--ziel=') ? path.resolve(wert('--ziel=')) : ZIEL_DATEI;
  const entwurf = wert('--entwurf=') ? path.resolve(wert('--entwurf=')) : ENTWURF_DATEI;
  const angegeben = argumente.filter((a) => !a.startsWith('-'));
  if (angegeben.length > 1) {
    console.error(`Bitte nur eine Tabelle angeben (gefunden: ${angegeben.join(', ')}). Nichts geändert.`);
    return 1;
  }
  const datei = angegeben[0] ? path.resolve(angegeben[0]) : STANDARD_ORT;
  if (!existsSync(datei)) {
    console.log(`Keine Tabelle gefunden (${datei}). Nichts geändert.`);
    return 0;
  }
  const ergebnis = importiere({
    text: readFileSync(datei, 'utf8'),
    // Fehlt die Datei, gilt auf der Seite der Startbestand aus Beispielen; übernommen wird davon nichts.
    bestand: existsSync(ziel) ? JSON.parse(readFileSync(ziel, 'utf8')) : [],
    hersteller: JSON.parse(readFileSync(HERSTELLER_DATEI, 'utf8')),
    kategorien: JSON.parse(readFileSync(KATEGORIEN_DATEI, 'utf8')),
    codeLinien: existsSync(CODELINIEN_DATEI) ? JSON.parse(readFileSync(CODELINIEN_DATEI, 'utf8')) : [],
  });
  if (!ergebnis.ok) {
    console.error(`Abgebrochen, nichts geschrieben. ${ergebnis.fehler.length} Punkt(e) zu klären:`);
    for (const text of ergebnis.fehler) console.error(`  ${text}`);
    if (ergebnis.vorschlaege.length) {
      console.error('Vorschlag für content/hersteller.json (Einsatztext ergänzen, nur was belegt ist):');
      console.error(JSON.stringify(ergebnis.vorschlaege, null, 2));
    }
    return 1;
  }
  const mitVarianten = ergebnis.artikel.filter((a) => a.varianten?.length).length;
  console.log(
    `Geprüft: ${ergebnis.artikel.length} Artikel (davon ${mitVarianten} mit Varianten) aus ${datei}; `
      + `Beispielzeilen übersprungen: ${ergebnis.uebersprungen}`
      + `${ergebnis.beispielzeilen?.length ? ` (Zeile ${ergebnis.beispielzeilen.join(', ')})` : ''}. `
      + `Neu: ${ergebnis.neu.length}, ersetzt: ${ergebnis.ersetzt.length}.`,
  );
  if (ergebnis.ersetzt.length) {
    console.log(
      `Hinweis: ${ergebnis.ersetzt.length} Artikel ersetzt (${ergebnis.ersetzt.join(', ')}). Das gilt für den Stand ohne `
        + 'Datenbank. Läuft der Shop mit Datenbank, legt der Seed nur neue Artikel an; geänderte Preise oder '
        + 'Verfügbarkeit bestehender Artikel bitte im Backend pflegen.',
    );
  }
  if (trocken) {
    console.log('Nur geprüft (--trocken). Nichts geschrieben.');
    return 0;
  }
  if (ergebnis.artikel.length === 0) return 0;
  if (!oeffentlich) {
    schreibeJson(entwurf, {
      hinweis:
        'Entwurf aus scripts/artikel-import.mjs. Nicht auf der Seite. Veröffentlichen nur nach Freigabe des Inhabers: '
        + 'dieselbe Tabelle mit --oeffentlich übernehmen.',
      tabelle: path.relative(WURZEL, datei),
      erstellt: new Date().toISOString(),
      neu: ergebnis.neu,
      ersetzt: ergebnis.ersetzt,
      artikel: ergebnis.artikel,
    });
    console.log(`Entwurf geschrieben: ${entwurf}. Auf der Seite ändert sich nichts.`);
    console.log('Nach Freigabe des Inhabers: dieselbe Tabelle mit --oeffentlich übernehmen.');
    return 0;
  }
  schreibeJson(ziel, ergebnis.liste);
  console.log(`Veröffentlicht: ${ziel}. Ohne Datenbank stehen die Artikel nach dem nächsten Deploy im Shop.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
