#!/usr/bin/env node
// Generationen mit Bauzeitraum aus Wikidata (CC0) in den Fahrzeugkatalog übernehmen (Fahrzeugauswahl, A-047).
//
//   node scripts/fahrzeuge-wikidata-import.mjs --abruf      Abfragen einmal ausführen, Rohdaten nach daten/wikidata
//   node scripts/fahrzeuge-wikidata-import.mjs [--trocken] [--liste]
//
// Abruf: fünf SPARQL-Abfragen an den öffentlichen Wikidata-Endpunkt der Universität Freiburg (QLever,
// https://qlever.dev/api/wikidata; robots.txt ohne Sperre, Stand 5.12.2026). Der Endpunkt von Wikidata selbst
// sperrt automatische Abfragen per robots.txt (QUELLEN.md). Zwischen den Abfragen liegen 15 Sekunden. Die
// Rohdaten liegen in _werkstatt/ausbau/daten/wikidata (nicht im Repository).
//
// Übernahme: Je Pkw-Reihe des Katalogs die Wikidata-Modellreihe gleichen Namens („VW Golf“, „Mercedes-Benz
// C-Klasse“) und deren Teile (P179 „Teil der Serie“), dazu Automodelle, deren Name mit Marke und Reihe beginnt.
// Als Generation zählt nur, was die Bezeichnung als Generation ausweist: römische Zählung („Golf VII“),
// Buchstabe in einer Folge („Astra K“), Mk-Zählung, Fahrgestell- oder Typcode („A4 B8“, „Yaris (XP10)“,
// „Baureihe 205“, „E90“) oder das Wort Generation. Ausstattungen, Aufbauten, Rennwagen, Konzeptfahrzeuge und
// Marktvarianten („allroad“, „Variant“, „Rally2“, „(North American)“) fallen weg. Was nur über den Namen gefunden
// wurde, braucht einen weiteren Beleg (Vorgänger oder Nachfolger unter den Kandidaten, Generationswort, Jahr, Code in
// Klammern); römische Zählung allein nur mit Bauzeit oder in einer Folge („Bronco II“ ist ein eigenes Modell).
// Nachfolger mit dem Namen einer anderen Reihe derselben Marke gehören zu dieser. Bauzeiträume nur, wo Wikidata
// sie nennt (Startzeit, Produktionsbeginn, Gründung; Endzeit, Einstellung); sonst bleibt das Jahr offen (R4).
// Jede Generation trägt die Kennung ihres Wikidata-Eintrags als Quelle.
//
// Wiederholbar: Generationen mit Quelle Wikidata werden vor dem Einarbeiten entfernt und neu gebildet; von Hand
// gepflegte Generationen (andere Quelle) bleiben und gehen bei gleicher Bezeichnung vor.

import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { schluessel } from './fahrzeuge-import.mjs';

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROH_ORDNER = path.join(WURZEL, '_werkstatt/ausbau/daten/wikidata');
const ZIEL_DATEI = path.join(WURZEL, 'content/fahrzeugkatalog.json');
export const ENDPUNKT = 'https://qlever.dev/api/wikidata';
export const QUELLE_PRAEFIX = 'Wikidata';
/** Quellenvermerk einer Generation: Eintrag und Lizenz. */
export const quelleVon = (qid) => `${QUELLE_PRAEFIX} ${qid}, CC0 1.0 (Abruf 5.12.2026)`;

const KOPF_ABFRAGE = `PREFIX wd: <http://www.wikidata.org/entity/>
PREFIX wdt: <http://www.wikidata.org/prop/direct/>
PREFIX p: <http://www.wikidata.org/prop/>
PREFIX pq: <http://www.wikidata.org/prop/qualifier/>
PREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>
`;
/** Automodell (Q3231690) und Automodellreihe (Q59773381). */
const TYPEN = 'VALUES ?typ { wd:Q3231690 wd:Q59773381 } ?m wdt:P31 ?typ .';
export const ABFRAGEN = {
  a: `${KOPF_ABFRAGE}SELECT ?m ?typ ?de ?en WHERE { ${TYPEN} OPTIONAL { ?m rdfs:label ?de FILTER(LANG(?de)="de") } OPTIONAL { ?m rdfs:label ?en FILTER(LANG(?en)="en") } }`,
  b: `${KOPF_ABFRAGE}SELECT ?m ?prop ?o WHERE { ${TYPEN} VALUES ?prop { wdt:P1716 wdt:P176 wdt:P179 wdt:P155 wdt:P156 wdt:P31 } ?m ?prop ?o }`,
  c: `${KOPF_ABFRAGE}SELECT ?m ?prop ?d WHERE { ${TYPEN} VALUES ?prop { wdt:P580 wdt:P582 wdt:P571 wdt:P2669 wdt:P5204 wdt:P729 wdt:P730 wdt:P2754 wdt:P577 wdt:P576 } ?m ?prop ?d }`,
  d: `${KOPF_ABFRAGE}SELECT ?m ?prop ?q ?d WHERE { ${TYPEN} VALUES ?prop { p:P176 p:P1716 p:P31 p:P179 } ?m ?prop ?st . VALUES ?q { pq:P580 pq:P582 } ?st ?q ?d }`,
  e: `${KOPF_ABFRAGE}SELECT DISTINCT ?b ?de ?en WHERE { ${TYPEN} ?m wdt:P1716|wdt:P176 ?b . OPTIONAL { ?b rdfs:label ?de FILTER(LANG(?de)="de") } OPTIONAL { ?b rdfs:label ?en FILTER(LANG(?en)="en") } }`,
};

/* ---------- Rohdaten lesen ------------------------------------------------ */

/** Kennung aus einem IRI („<http://www.wikidata.org/entity/Q247>“ → „Q247“, „…/prop/direct/P179“ → „P179“). */
export function kennungAus(wert) {
  const m = /([A-Z]\d+)>?$/.exec(wert ?? '');
  return m ? m[1] : '';
}

/** Text eines Literals im TSV der SPARQL-Antwort („"VW Golf VII"@de“ → „VW Golf VII“), sonst null. */
export function literal(wert) {
  const m = /^"((?:[^"\\]|\\.)*)"(?:@[\w-]+|\^\^.*)?$/.exec(wert ?? '');
  if (!m) return null;
  return m[1].replace(/\\(.)/g, (_, z) => ({ t: '\t', n: '\n', r: '\r' })[z] ?? z);
}

/** Jahr eines Datums („2012-01-01T00:00:00Z“, auch als Literal mit Datentyp); vor 1880 oder unlesbar: null. */
export function jahrAus(wert) {
  const m = /^"?(\d{4})-\d{2}-\d{2}/.exec(wert ?? '');
  if (!m) return null;
  const j = Number(m[1]);
  return j >= 1880 && j <= 2100 ? j : null;
}

function tsv(text) {
  return text
    .split('\n')
    .slice(1)
    .filter((z) => z.trim() !== '')
    .map((z) => z.split('\t'));
}

/** Startwerte vor Endwerten; je Seite gilt die erste Eigenschaft dieser Liste, die Werte trägt. */
export const START = ['P580', 'P5204', 'P2754', 'P571', 'P729', 'P577', 'P176/P580', 'P1716/P580', 'P31/P580', 'P179/P580'];
export const ENDE = ['P582', 'P2669', 'P730', 'P576', 'P176/P582', 'P1716/P582', 'P31/P582', 'P179/P582'];

/**
 * Wikidata-Daten aus den Antworten der Abfragen a bis e: Einträge mit Typen und Namen, Beziehungen, Jahre und
 * Namen der Marken.
 */
export function leseWikidata({ a, b, c, d, e }) {
  const eintraege = new Map();
  for (const [m, typ, de, en] of tsv(a)) {
    const q = kennungAus(m);
    const it = eintraege.get(q) ?? { q, typen: new Set(), de: null, en: null };
    it.typen.add(kennungAus(typ));
    it.de ??= literal(de);
    it.en ??= literal(en);
    eintraege.set(q, it);
  }
  const bez = new Map();
  for (const [m, prop, o] of tsv(b)) {
    const q = kennungAus(m);
    const r = bez.get(q) ?? {};
    (r[kennungAus(prop)] ??= new Set()).add(kennungAus(o));
    bez.set(q, r);
  }
  const jahre = new Map();
  const merke = (q, schl, j) => {
    if (j === null) return;
    const r = jahre.get(q) ?? {};
    (r[schl] ??= []).push(j);
    jahre.set(q, r);
  };
  for (const [m, prop, wert] of tsv(c)) merke(kennungAus(m), kennungAus(prop), jahrAus(wert));
  for (const [m, prop, qual, wert] of tsv(d)) merke(kennungAus(m), `${kennungAus(prop)}/${kennungAus(qual)}`, jahrAus(wert));
  const marken = new Map();
  for (const [bq, de, en] of tsv(e)) marken.set(kennungAus(bq), literal(de) ?? literal(en));
  return { eintraege, bez, jahre, marken };
}

/** Bauzeitraum eines Eintrags nach START und ENDE; ein Ende vor dem Beginn verwirft das Ende. */
export function bauzeitraum(jahreEintrag = {}) {
  const erste = (liste, f) => {
    for (const schl of liste) if (jahreEintrag[schl]?.length) return f(...jahreEintrag[schl]);
    return null;
  };
  const von = erste(START, Math.min);
  let bis = erste(ENDE, Math.max);
  if (von !== null && bis !== null && bis < von) bis = null;
  return { von, bis };
}

/* ---------- Generationen erkennen ---------------------------------------- */

/** Namen, unter denen Wikidata eine Marke im Modellnamen führt (Kurzformen, Schreibweisen ohne Akzent). */
export const MARKEN_IM_NAMEN = {
  Volkswagen: ['VW', 'Volkswagen'],
  'Mercedes-Benz': ['Mercedes-Benz', 'Mercedes'],
  Škoda: ['Škoda', 'Skoda'],
  Citroën: ['Citroën', 'Citroen'],
  MINI: ['MINI', 'Mini'],
  KGM: ['KGM', 'SsangYong'],
  GWM: ['GWM', 'Great Wall'],
  DS: ['DS', 'DS Automobiles'],
  SEAT: ['SEAT', 'Seat'],
};

/** Marken, deren Generationen als Baureihencode ohne Reihennamen heißen („BMW E90“, „Mercedes-Benz W205“). */
export const BAUREIHEN_MARKEN = new Set(['BMW', 'Mercedes-Benz', 'Alpina']);

/** Typen, die kein Serienfahrzeug sind: Rennwagen-Modell, Konzeptfahrzeug, Prototyp, Rallyeauto, Rennwagen. */
export const KEINE_SERIE = new Set(['Q90834785', 'Q850270', 'Q1061524', 'Q2266284', 'Q673687', 'Q752392']);

/** Einzelne Renn- und Versuchsfahrzeuge, die Wikidata als Automodell führt (Jaguar XJ13, VW Scirocco GT24). */
export const KEIN_SERIENMODELL = new Set(['Q1280758', 'Q1796873']);

/** Wörter, die eine Ausstattung, einen Aufbau, ein Sportmodell oder einen anderen Markt bezeichnen. */
const KEINE_GENERATION =
  /\b(rally\d?|rallye|wrc|s\d{3,4}|r\d|gt\d+|concept|konzept|prototyp\w*|study|studie|north american|china|chinese|usa|us-version|indien|india|japan|sedan|limousine|kombi|variant|avant|touring|sportback|cabrio\w*|coupe|coupé|roadster|allroad|plus|sportsvan|van|pickup|pick-up|electric|elektro|e-tron|hybrid|gti|gtd|gte|opc|rs\s?\d*|amg|cup|racing|race|trophy|facelift|camping|cross|scout|stepway|verso|classic|country|playa|type r|z\d\d|zr\d|zl\d|grand sport|st|active|4tc|north america\w*|acura|r|r\d+|vr\d|v\d{1,2}|g\d0|gt)\b/i;

/**
 * Rest des Namens nach Marke und Reihe, wenn der Name damit beginnt („VW Golf VII“ mit Volkswagen/Golf → „VII“).
 * Vergleich ohne Groß- und Kleinschreibung, Akzente und Zeichen; null, wenn der Name nicht passt.
 */
export function restNachReihe(name, marke, reihe) {
  if (!name) return null;
  const woerter = (t) => t.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').split(/[^a-z0-9]+/).filter(Boolean);
  const n = woerter(name);
  const r = woerter(reihe);
  for (const m of MARKEN_IM_NAMEN[marke] ?? [marke]) {
    const anfang = [...woerter(m), ...r];
    if (anfang.length && anfang.every((w, i) => n[i] === w)) {
      // Rest im ursprünglichen Wortlaut: so viele Wortanfänge überspringen, wie der Anfang Wörter hat.
      const teile = name.match(/[\p{L}\p{N}]+[^\p{L}\p{N}]*/gu) ?? [];
      let gezaehlt = 0;
      let i = 0;
      while (i < teile.length && gezaehlt < anfang.length) {
        gezaehlt += woerter(teile[i]).length;
        i += 1;
      }
      if (gezaehlt !== anfang.length) return null;
      // Schnitt hinter dem letzten Wort des Anfangs, damit eine Klammer beim Rest bleibt („Sprinter (2014)“ → „(2014)“).
      const anfangText = teile.slice(0, i).join('').replace(/[^\p{L}\p{N}]+$/u, '');
      return name.slice(anfangText.length).replace(/^[^\p{L}\p{N}(]+/u, '').trim();
    }
  }
  return null;
}

/** Römische Zählung bis IX; „X“ allein ist meist ein Modellname („Tiguan X“, „Aygo X“). */
const ROEMISCH = /^(I|II|III|IV|V|VI|VII|VIII|IX)$/;
const GENERATIONSWORT = /\b(generation|generación|génération|mk\s?[ivx\d]+|baureihe\s*\d+|typ\s+[\w-]+|type\s+[\w-]+)\b/i;

/**
 * Zeigt der Rest des Namens eine Generation? Römische Zählung, Mk-Zählung, Fahrgestell- oder Typcode
 * („B8“, „8V“, „XP10“, „W205“, „E90“), ein Buchstabe (nur mit `buchstabeErlaubt`, also in einer Folge
 * gleichartiger Namen; nicht I, V und X, die als Zählung oder Modellname gelten), Klammern mit Code,
 * Generationswort oder Jahr.
 */
export function istGenerationsRest(rest, buchstabeErlaubt = false) {
  if (!rest) return false;
  // Text außerhalb einer Klammer muss selbst eine Generation sein: „Picasso (1st generation)“ ist ein anderes Modell,
  // „(first generation) convertible“ ein Aufbau.
  const aussen = rest.replace(/\([^)]*\)/g, ' ').replace(/[\s,]+/g, ' ').trim();
  if (/\(/.test(rest) && aussen && !istGenerationsRest(aussen, buchstabeErlaubt)) return false;
  const kern = rest.replace(/^[(]|[)]$/g, '').trim();
  if (KEINE_GENERATION.test(kern)) return false;
  if (ROEMISCH.test(kern)) return true;
  if (GENERATIONSWORT.test(kern)) return true;
  if (/^(mk|mark)\s?([ivx]+|\d{1,2})$/i.test(kern)) return true;
  if (/^[A-Z]{1,3}\d{1,3}[A-Z]?$/.test(kern) || /^\d[A-Z]{1,2}$/.test(kern)) return true;
  if (/^(XP|AC|AE|E|F|G|W|C|B|T|J|U)\d{1,3}(?:,?\s.*)?$/.test(kern)) return true;
  if (/^’?\d{2}$/.test(kern) || /^(19|20)\d{2}(?:\s*[–-]\s*(?:(?:19|20)\d{2})?)?$/.test(kern)) return true;
  if (buchstabeErlaubt && /^[A-HJ-UWYZ]$/.test(kern)) return true;
  return false;
}

/**
 * Starke Generationsangabe: Mk-Zählung, Generationswort, Jahr, Code in Klammern („Prius (XW30)“) oder Ziffer mit
 * Buchstaben („A2 8Z“). Codes ohne Klammern („B8“, „S4“, „T16“, „06“) sehen aus wie Modellnamen („Delta S4“,
 * „208 T16“, „Seal 06“) und gelten nur mit weiterem Beleg; römische Zählung prüft generationenAusWikidata.
 */
export function istStarkeGeneration(rest) {
  const klammer = /^\(([^()]+)\)$/.exec((rest ?? '').trim());
  const kern = (klammer?.[1] ?? rest ?? '').trim();
  return (
    GENERATIONSWORT.test(kern)
    || /^(mk|mark)\s?([ivx]+|\d{1,2})$/i.test(kern)
    || /^(19|20)\d{2}(?:\s*[–-]\s*(?:(?:19|20)\d{2})?)?$/.test(kern)
    || (klammer !== null && /^[A-Z0-9][A-Z0-9-]{1,7}$/.test(kern) && /\d/.test(kern))
    || /^\d[A-Z]{1,2}$/.test(kern)
  );
}

/** Ganzer Name als Generation ohne Reihennamen: „Mercedes-Benz Baureihe 205“, „BMW E90“, „BMW F70“. */
export function istGenerationsName(name, marke) {
  if (!name) return false;
  for (const m of MARKEN_IM_NAMEN[marke] ?? [marke]) {
    if (!name.toLowerCase().startsWith(`${m.toLowerCase()} `)) continue;
    const rest = name.slice(m.length + 1).trim();
    if (/^Baureihe \d{3}$/.test(rest) || /^[A-Z]\d{2,3}$/.test(rest)) return true;
  }
  return false;
}

/** Ordnungszahlen in Generationsnamen (englisch und deutsch) → Zahl. */
const ORDNUNG = [
  ['first|1st|erst', 1], ['second|2nd|zweit', 2], ['third|3rd|dritt', 3], ['fourth|4th|viert', 4], ['fifth|5th|fünft', 5],
  ['sixth|6th|sechst', 6], ['seventh|7th|siebt', 7], ['eighth|8th|acht', 8], ['ninth|9th|neunt', 9], ['tenth|10th|zehnt', 10],
  ['eleventh|11th|elft', 11], ['twelfth|12th|zwölft', 12],
];

/**
 * Deutsche Schreibweise eines Generationsnamens: „3 Series (E46)“ → „3er (E46)“, „C-Class“ → „C-Klasse“,
 * „Mondeo 2nd generation“ und „Focus (vierte Generation)“ → „… 2. Generation“, „… 4. Generation“.
 */
export function deutscheBezeichnung(text) {
  let t = text.replace(/^(\d) Series\b/, '$1er').replace(/^([A-Z]{1,3})-Class\b/, '$1-Klasse');
  for (const [woerter, zahl] of ORDNUNG) {
    t = t.replace(new RegExp(`\\b(?:der\\s+)?(?:${woerter})(?:e[nr]?|e)?\\s+generation\\b`, 'i'), `${zahl}. Generation`);
  }
  return t;
}

/** Anzeigename einer Generation: Name ohne Marke („VW Golf VII“ → „Golf VII“), deutsch geschrieben. */
export function anzeigeName(name, marke) {
  for (const m of MARKEN_IM_NAMEN[marke] ?? [marke]) {
    if (name.toLowerCase().startsWith(`${m.toLowerCase()} `)) return deutscheBezeichnung(name.slice(m.length + 1).trim());
  }
  return deutscheBezeichnung(name);
}

/**
 * Namen einer Reihe für den Abgleich: der Name, seine Teile („SLK, SLC“) und die englische Form, unter der
 * Wikidata die Reihe oft führt („3er“ → „3 Series“, „C-Klasse“ → „C-Class“).
 */
export function reiheNamen(r) {
  const teile = [r.reihe, ...r.reihe.split(/\s*,\s*/)];
  const englisch = teile.flatMap((t) => {
    const er = /^(\d)er$/.exec(t);
    if (er) return [`${er[1]} Series`];
    const klasse = /^([A-Z]{1,3})-Klasse$/.exec(t);
    if (klasse) return [`${klasse[1]}-Class`];
    return [];
  });
  return [...teile, ...englisch].filter((n, i, a) => n && a.indexOf(n) === i);
}

/**
 * Generationen je Pkw-Reihe des Katalogs. Reine Funktion. Rückgabe: Kennung → Liste von
 * `{ bezeichnung, baujahrVon?, baujahrBis?, quelle }`, dazu die verworfenen Kandidaten mit Grund.
 */
export function generationenAusWikidata(katalog, { eintraege, bez, jahre }) {
  const name = (it) => it.de ?? it.en ?? null;
  const istSerie = (q) => {
    const typen = bez.get(q)?.P31 ?? eintraege.get(q)?.typen ?? new Set();
    return !KEIN_SERIENMODELL.has(q) && (typen.has('Q3231690') || typen.has('Q59773381')) && ![...typen].some((t) => KEINE_SERIE.has(t));
  };
  // Teile je Modellreihe (P179).
  const teile = new Map();
  for (const [q, r] of bez) for (const s of r.P179 ?? []) teile.set(s, [...(teile.get(s) ?? []), q]);
  // Namensindex: normierter Name → Einträge.
  const index = new Map();
  for (const it of eintraege.values()) {
    for (const n of [it.de, it.en]) {
      if (!n) continue;
      const k = schluessel(n);
      index.set(k, [...new Set([...(index.get(k) ?? []), it.q])]);
    }
  }
  const ergebnis = new Map();
  const verworfen = [];
  const jeMarke = new Map();
  for (const r of katalog) if ((r.klasse ?? 'pkw') === 'pkw') jeMarke.set(r.marke, [...(jeMarke.get(r.marke) ?? []), r]);
  for (const reihe of katalog) {
    if ((reihe.klasse ?? 'pkw') !== 'pkw' || !reihe.sichtbar) continue;
    const marke = reihe.marke;
    // Modellreihen dieses Namens in Wikidata.
    const serien = new Set();
    for (const rn of reiheNamen(reihe)) for (const m of MARKEN_IM_NAMEN[marke] ?? [marke]) for (const q of index.get(schluessel(`${m} ${rn}`)) ?? []) serien.add(q);
    const kandidaten = new Map();
    for (const s of serien) for (const q of teile.get(s) ?? []) kandidaten.set(q, 'P179');
    for (const it of eintraege.values()) {
      if (kandidaten.has(it.q) || serien.has(it.q)) continue;
      for (const rn of reiheNamen(reihe)) {
        if ([it.de, it.en].some((n) => restNachReihe(n, marke, rn))) kandidaten.set(it.q, 'Name');
      }
    }
    // Nachfolger (P156) und Vorgänger (P155) der Teile dieser Reihe, solange sie derselben Marke gehören und zu
    // keiner anderen Modellreihe zählen (P179); ob ihr Name eine Generation ist, prüft der nächste Schritt.
    // Vorgänger nur, wenn ihr Name den Reihennamen trägt („BMW 3er (E36)“): Sonst führte die Folge zu Modellen
    // vor der Reihe (Mercedes W123 und älter vor der E-Klasse).
    const markeVon = (q) => new Set([...(bez.get(q)?.P1716 ?? []), ...(bez.get(q)?.P176 ?? [])]);
    const andere = (jeMarke.get(marke) ?? []).filter((o) => o.id !== reihe.id).flatMap(reiheNamen);
    const traegtAndere = (x) => {
      const it = eintraege.get(x);
      return andere.some((rn) => [it.de, it.en].some((n) => restNachReihe(n, marke, rn) !== null));
    };
    const offen = [...kandidaten.keys()];
    while (offen.length) {
      const q = offen.pop();
      const eigene = markeVon(q);
      const traegtReihe = (x) => {
        const it = eintraege.get(x);
        return reiheNamen(reihe).some((rn) => [it.de, it.en].some((n) => restNachReihe(n, marke, rn) !== null));
      };
      const nachbarn = [...(bez.get(q)?.P156 ?? []), ...[...(bez.get(q)?.P155 ?? [])].filter((x) => eintraege.has(x) && traegtReihe(x))];
      for (const nachbar of nachbarn) {
        if (kandidaten.has(nachbar) || serien.has(nachbar) || !eintraege.has(nachbar)) continue;
        const reihenDesNachbarn = bez.get(nachbar)?.P179 ?? new Set();
        if ([...reihenDesNachbarn].some((s) => !serien.has(s))) continue;
        if (![...markeVon(nachbar)].some((m) => eigene.has(m))) continue;
        // Trägt der Nachbar den Namen einer anderen Reihe derselben Marke („BMW 6 Series (E63)“ nach dem 8er E31),
        // gehört er zu ihr.
        if (!traegtReihe(nachbar) && traegtAndere(nachbar)) continue;
        kandidaten.set(nachbar, 'Folge');
        offen.push(nachbar);
      }
    }
    // Einzelbuchstaben nur in einer Folge: mindestens zwei Kandidaten mit Buchstabenrest.
    /** Rest nach Marke und Reihe und der Name, aus dem er stammt (erst deutsch, dann englisch). */
    const restVon = (it) => {
      for (const n of [it.de, it.en]) for (const rn of reiheNamen(reihe)) {
        const r = restNachReihe(n, marke, rn);
        if (r !== null) return { rest: r, name: n };
      }
      return null;
    };
    const buchstaben = [...kandidaten.keys()].filter((q) => /^[A-HJ-UWYZ]$/.test(restVon(eintraege.get(q))?.rest ?? '')).length;
    // Römische Zählung in einer Folge („Octavia I“ bis „IV“); allein steht sie oft für ein eigenes Modell („Bronco II“).
    const roemische = [...kandidaten.keys()].filter((q) => ROEMISCH.test(restVon(eintraege.get(q))?.rest ?? '')).length;
    const liste = [];
    for (const [q, weg] of kandidaten) {
      const it = eintraege.get(q);
      const n = name(it);
      if (!n) continue;
      if (!istSerie(q)) {
        verworfen.push({ id: reihe.id, q, name: n, grund: 'kein Serienmodell' });
        continue;
      }
      // Name mit Generationsrest („VW Golf VII“) oder, bei Teilen der Reihe und Nachfolgern, ein Generationsname
      // ohne Reihennamen („Mercedes-Benz Baureihe 205“, „BMW E90“).
      const r = restVon(it);
      // Ganzer Generationsname nur als Teil der Reihe oder bei Marken mit Baureihencodes („BMW E90“, „W205“);
      // sonst führte die Folge zu Nachfolgemodellen („Ferrari F12“ nach dem 599 GTB). Reine Typnummern („Mercedes-Benz
      // 260“) liefen über viele Baureihen; ihnen ordnet die Folge keine ganzen Baureihennamen zu.
      const ganz = weg === 'P179' || (weg === 'Folge' && BAUREIHEN_MARKEN.has(marke) && !/^\d+$/.test(reihe.reihe)) ? [it.de, it.en].find((x) => istGenerationsName(x, marke)) : undefined;
      const anzeige = r && istGenerationsRest(r.rest, buchstaben >= 2) ? r.name : ganz;
      if (!anzeige) {
        verworfen.push({ id: reihe.id, q, name: n, grund: 'keine Generationsbezeichnung' });
        continue;
      }
      // Nur über den Namen gefunden: ohne starke Angabe braucht es einen Vorgänger oder Nachfolger unter den
      // Kandidaten; römische Zählung nur mit Bauzeit oder in einer Folge („Bronco II“ ist ein eigenes Modell).
      const verbunden = [...(bez.get(q)?.P155 ?? []), ...(bez.get(q)?.P156 ?? [])].some((x) => x !== q && kandidaten.has(x))
        || [...kandidaten.keys()].some((x) => x !== q && [...(bez.get(x)?.P155 ?? []), ...(bez.get(x)?.P156 ?? [])].includes(q));
      const mitJahr = bauzeitraum(jahre.get(q)).von !== null;
      const rest = r?.rest.trim() ?? '';
      const belegt = ROEMISCH.test(rest)
        ? mitJahr || roemische >= 2
        : istStarkeGeneration(rest) || (buchstaben >= 2 && /^[A-HJ-UWYZ]$/.test(rest));
      // Römische Zählung ohne Bauzeit und ohne Folge auch dann nicht, wenn Wikidata sie als Nachfolger führt.
      if ((weg === 'Name' && !verbunden && !belegt) || (weg !== 'P179' && ROEMISCH.test(rest) && !belegt)) {
        verworfen.push({ id: reihe.id, q, name: n, grund: 'ohne Beleg als Generation dieser Reihe' });
        continue;
      }
      const { von, bis } = bauzeitraum(jahre.get(q));
      liste.push({ bezeichnung: anzeigeName(anzeige, marke), ...(von ? { baujahrVon: von } : {}), ...(bis ? { baujahrBis: bis } : {}), quelle: quelleVon(q), q });
    }
    // Gleiche Bezeichnung: die mit Bauzeitraum, sonst die erste.
    const eindeutig = new Map();
    for (const g of liste) {
      const k = schluessel(g.bezeichnung);
      const alt = eindeutig.get(k);
      if (!alt || (!alt.baujahrVon && g.baujahrVon)) eindeutig.set(k, g);
    }
    if (eindeutig.size) ergebnis.set(reihe.id, ordneNachFolge([...eindeutig.values()], bez).map(ohneKennung));
  }
  return { generationen: ergebnis, verworfen };
}

/** Generation ohne die Wikidata-Kennung, die nur zum Ordnen dient (die Quelle nennt sie). */
function ohneKennung(g) {
  const kopie = { ...g };
  delete kopie.q;
  return kopie;
}

const sortierer = new Intl.Collator('de', { numeric: true, sensitivity: 'base' });
/**
 * Reihenfolge der Generationen: nach Baujahr; eine Generation ohne Baujahr steht hinter ihrem Vorgänger und vor
 * ihrem Nachfolger, soweit Wikidata die Folge nennt (P155, P156); sonst am Ende in Namensfolge.
 */
export function ordneNachFolge(liste, bez) {
  const imSatz = new Set(liste.map((g) => g.q));
  const schluesselVon = new Map(liste.map((g) => [g.q, g.baujahrVon ?? null]));
  const nach = (q) => [...(bez.get(q)?.P156 ?? [])].filter((x) => imSatz.has(x));
  const vor = (q) => [...(bez.get(q)?.P155 ?? [])].filter((x) => imSatz.has(x));
  for (let runde = 0; runde < liste.length; runde += 1) {
    let geaendert = false;
    for (const g of liste) {
      if (schluesselVon.get(g.q) !== null) continue;
      const v = [...vor(g.q), ...liste.filter((x) => nach(x.q).includes(g.q)).map((x) => x.q)].map((x) => schluesselVon.get(x)).find((x) => x !== null);
      const n = [...nach(g.q), ...liste.filter((x) => vor(x.q).includes(g.q)).map((x) => x.q)].map((x) => schluesselVon.get(x)).find((x) => x !== null);
      if (v !== undefined) schluesselVon.set(g.q, v + 0.5);
      else if (n !== undefined) schluesselVon.set(g.q, n - 0.5);
      else continue;
      geaendert = true;
    }
    if (!geaendert) break;
  }
  const roemisch = (t) => {
    const m = /\b(I|II|III|IV|V|VI|VII|VIII|IX)\b\s*$/.exec(t);
    return m ? ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'].indexOf(m[1]) + 1 : 0;
  };
  // Zählung im Namen („Civic 3. Generation“, „Golf IV“); tragen alle Generationen eine, gilt sie vor dem Baujahr.
  const zaehlung = (t) => Number(/\b(\d{1,2})\. Generation\b/.exec(t)?.[1] ?? 0) || roemisch(t);
  if (liste.every((g) => zaehlung(g.bezeichnung) > 0)) {
    return [...liste].sort((a, b) => zaehlung(a.bezeichnung) - zaehlung(b.bezeichnung) || sortierer.compare(a.bezeichnung, b.bezeichnung));
  }
  // Baureihencodes („Baureihe 202“ bis „206“, „3er (E30)“ bis „(F30)“, „Prius (XW11)“): tragen alle einen und fehlt
  // mindestens ein Baujahr, gilt die Folge der Codes (Buchstaben, dann Zahl), wie sie die Hersteller vergeben.
  const code = (t) => {
    const m = /\bBaureihe (\d{3})\b/.exec(t) ?? /\b([A-Z]{1,2})(\d{2,3})[A-Z]?\)?$/.exec(t);
    return m ? { b: m.length > 2 ? m[1] : '', z: Number(m[m.length - 1]) } : null;
  };
  // Mercedes-Benz („Baureihe 124“, „C124“, „W212“): der Buchstabe nennt den Aufbau, die Nummer die Baureihe; sie
  // zählt zuerst, sonst stünden „C124“ und „W207“ hinter allen Baureihen.
  const nurNummer = liste.some((g) => /\bBaureihe \d{3}\b/.test(g.bezeichnung));
  const familie = (c) => (nurNummer ? '' : c.b);
  if (liste.some((g) => g.baujahrVon === undefined) && liste.every((g) => code(g.bezeichnung))) {
    return [...liste].sort((a, b) => {
      const x = code(a.bezeichnung);
      const y = code(b.bezeichnung);
      return familie(x).localeCompare(familie(y)) || x.z - y.z || x.b.localeCompare(y.b) || sortierer.compare(a.bezeichnung, b.bezeichnung);
    });
  }
  // Ohne Baujahr zählt zur Reihenfolge ein Jahr im Namen („Sprinter (1995)“); als Angabe übernommen wird es nicht.
  const jahrImNamen = (t) => Number(/\((?:19|20)\d{2}/.exec(t)?.[0].slice(1) ?? 0) || null;
  const basis = (g) => schluesselVon.get(g.q) ?? jahrImNamen(g.bezeichnung);
  // Ohne Jahr und ohne Nachbarn in der Folge ordnet der Baureihencode ein: hinter den nächstkleineren Code derselben
  // Familie mit Rang („Corolla E140“ hinter „E110“), sonst vor den nächstgrößeren. Als Angabe übernommen wird nichts.
  const mitRang = liste.flatMap((g) => {
    const r = basis(g);
    const c = code(g.bezeichnung);
    return r !== null && c ? [{ r, c }] : [];
  });
  const rang = (g) => {
    const r = basis(g);
    if (r !== null) return r;
    const c = code(g.bezeichnung);
    if (c) {
      const gleich = mitRang.filter((x) => familie(x.c) === familie(c));
      const davor = gleich.filter((x) => x.c.z < c.z).sort((a, b) => b.c.z - a.c.z)[0];
      if (davor) return davor.r + 0.1 + c.z / 1e5;
      const danach = gleich.filter((x) => x.c.z > c.z).sort((a, b) => a.c.z - b.c.z)[0];
      if (danach) return danach.r - 0.4 + c.z / 1e5;
    }
    return 9999;
  };
  return [...liste].sort(
    (a, b) => rang(a) - rang(b) || roemisch(a.bezeichnung) - roemisch(b.bezeichnung) || sortierer.compare(a.bezeichnung, b.bezeichnung),
  );
}
/** Nach Baujahr, Generationen ohne Jahr am Ende in Namensfolge („Golf I“ vor „Golf II“). */
function sortiere(liste) {
  const roemisch = (t) => {
    const m = /\b(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)\b\s*$/.exec(t);
    return m ? ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'].indexOf(m[1]) + 1 : 0;
  };
  return liste.sort(
    (a, b) => (a.baujahrVon ?? 9999) - (b.baujahrVon ?? 9999) || roemisch(a.bezeichnung) - roemisch(b.bezeichnung) || sortierer.compare(a.bezeichnung, b.bezeichnung),
  );
}

/**
 * Arbeitet die Generationen ein: Wikidata-Generationen einer früheren Übernahme fallen weg, von Hand gepflegte
 * bleiben und gehen bei gleicher Bezeichnung vor.
 */
export function arbeiteGenerationenEin(katalog, generationen) {
  let reihen = 0;
  let anzahl = 0;
  const neu = katalog.map((r) => {
    const eigene = (r.generationen ?? []).filter((g) => !String(g.quelle ?? '').startsWith(QUELLE_PRAEFIX));
    const aus = generationen.get(r.id) ?? [];
    const belegt = new Set(eigene.map((g) => schluessel(g.bezeichnung)));
    const dazu = aus.filter((g) => !belegt.has(schluessel(g.bezeichnung)));
    // Nur Wikidata: die Folge aus ordneNachFolge bleibt; mit gepflegten Generationen nach Baujahr gemischt.
    const alle = eigene.length ? sortiere([...eigene.map((g) => ({ ...g })), ...dazu]) : dazu;
    if (dazu.length) {
      reihen += 1;
      anzahl += dazu.length;
    }
    const rest = { ...r };
    delete rest.generationen;
    return alle.length ? { ...rest, generationen: alle } : rest;
  });
  return { katalog: neu, reihen, anzahl };
}

/* ---------- Abruf und Lauf ------------------------------------------------ */

async function abruf() {
  mkdirSync(ROH_ORDNER, { recursive: true });
  for (const [name, abfrage] of Object.entries(ABFRAGEN)) {
    const antwort = await fetch(ENDPUNKT, {
      method: 'POST',
      headers: { Accept: 'text/tab-separated-values', 'Content-Type': 'application/x-www-form-urlencoded', 'User-Agent': 'sm24-fahrzeugdaten/1.0 (Datenpflege, einmaliger Abruf)' },
      body: new URLSearchParams({ query: abfrage }),
    });
    if (!antwort.ok) throw new Error(`Abfrage ${name}: HTTP ${antwort.status}`);
    const text = await antwort.text();
    writeFileSync(path.join(ROH_ORDNER, `${name}.tsv`), text, 'utf8');
    console.log(`Abfrage ${name}: ${text.split('\n').length - 2} Zeilen`);
    await new Promise((fertig) => setTimeout(fertig, 15000));
  }
}

function main(argumente) {
  const trocken = argumente.includes('--trocken');
  const liste = argumente.includes('--liste');
  const dateien = Object.fromEntries(Object.keys(ABFRAGEN).map((n) => [n, path.join(ROH_ORDNER, `${n}.tsv`)]));
  const fehlt = Object.values(dateien).filter((d) => !existsSync(d));
  if (fehlt.length) throw new Error(`Rohdaten fehlen (${fehlt.join(', ')}); zuerst mit --abruf holen`);
  const daten = leseWikidata(Object.fromEntries(Object.entries(dateien).map(([n, d]) => [n, readFileSync(d, 'utf8')])));
  const katalog = JSON.parse(readFileSync(ZIEL_DATEI, 'utf8'));
  const { generationen, verworfen } = generationenAusWikidata(katalog, daten);
  const { katalog: neu, reihen, anzahl } = arbeiteGenerationenEin(katalog, generationen);
  const mitJahr = [...generationen.values()].flat().filter((g) => g.baujahrVon).length;
  console.log(`Wikidata: ${daten.eintraege.size} Modelle; Generationen für ${reihen} Reihen, ${anzahl} Generationen (${mitJahr} mit Baujahr); verworfen ${verworfen.length} Kandidaten`);
  if (liste) {
    const byId = new Map(katalog.map((r) => [r.id, r]));
    for (const [id, gs] of generationen) {
      const r = byId.get(id);
      console.log(`  ${r.marke} ${r.reihe}: ${gs.map((g) => `${g.bezeichnung}${g.baujahrVon ? ` (${g.baujahrVon}–${g.baujahrBis ?? ''})` : ''}`).join(' · ')}`);
    }
  }
  if (trocken) return;
  const tmp = `${ZIEL_DATEI}.tmp-${process.pid}`;
  writeFileSync(tmp, `${JSON.stringify(neu, null, 2)}\n`, 'utf8');
  renameSync(tmp, ZIEL_DATEI);
  console.log(`Geschrieben: ${ZIEL_DATEI}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  if (process.argv.includes('--abruf')) await abruf();
  else main(process.argv.slice(2));
}
