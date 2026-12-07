// Livegang-Vergleich: Produktion nach dem Push gegen eine Grundlinie (beide mit http.mjs erhoben; entstanden in LG19).
// Aufruf: node _werkstatt/ausbau/werkzeuge/livegang/vergleich.mjs <ordner Grundlinie> <ordner neu>
// Vergleicht je Seite die Messwerte aus http.mjs, dazu Fehlerseite, Suchindex, Beispiele und das HTML jeder Seite
// nach Normalisierung der Deployment-Kennung (dpl_…). Gibt jede Abweichung aus.
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const [alt, neu] = process.argv.slice(2);
const A = JSON.parse(readFileSync(`${alt}/bericht.json`, 'utf8'));
const N = JSON.parse(readFileSync(`${neu}/bericht.json`, 'utf8'));
const FELDER = ['status', 'ort', 'xRobots', 'metaRobots', 'satz', 'platzhalter', 'registerIds', 'r18', 'startskript', 'ein', 'einWait', 'betraege', 'fehler'];
const zeilen = [];
const abw = (t) => zeilen.push(t);

console.log(`Grundlinie ${A.zeit} · neu ${N.zeit}`);
console.log(`Sitemap: alt ${JSON.stringify(A.sitemap)}, neu ${JSON.stringify(N.sitemap)}; Seiten alt ${A.seiten.length}, neu ${N.seiten.length}`);
if (JSON.stringify(A.sitemap) !== JSON.stringify(N.sitemap)) abw(`sitemap ${JSON.stringify(A.sitemap)} → ${JSON.stringify(N.sitemap)}`);

const an = new Map(A.seiten.map((s) => [s.pfad, s]));
const nn = new Map(N.seiten.map((s) => [s.pfad, s]));
for (const p of new Set([...an.keys(), ...nn.keys()])) {
  const a = an.get(p);
  const n = nn.get(p);
  if (!a || !n) { abw(`nur ${a ? 'alt' : 'neu'}: ${p}`); continue; }
  for (const f of FELDER) if (JSON.stringify(a[f]) !== JSON.stringify(n[f])) abw(`${p} ${f}: ${JSON.stringify(a[f])} → ${JSON.stringify(n[f])}`);
}
for (const f of FELDER) {
  if (JSON.stringify(A.fehlerseite?.[f]) !== JSON.stringify(N.fehlerseite?.[f])) abw(`Fehlerseite ${f}: ${JSON.stringify(A.fehlerseite?.[f])} → ${JSON.stringify(N.fehlerseite?.[f])}`);
}
for (const f of ['status', 'typ', 'xRobots', 'bytes']) {
  if (A.index?.[f] !== N.index?.[f]) abw(`Index ${f}: ${A.index?.[f]} → ${N.index?.[f]}`);
}
const idxGleich = readFileSync(`${alt}/index-daten.json`).equals(readFileSync(`${neu}/index-daten.json`));
if (!idxGleich) abw('Index: Inhalt (Bytes) verschieden');
const ab = new Map(A.beispiele.map((b) => [b.pfad, b]));
for (const b of N.beispiele) {
  const a = ab.get(b.pfad);
  if (!a) { abw(`Beispiel nur neu: ${b.pfad}`); continue; }
  for (const f of ['status', 'ort', 'xRobots', 'betraege']) if (a[f] !== b[f]) abw(`Beispiel ${b.pfad} ${f}: ${a[f]} → ${b[f]}`);
}
if (A.beispiele.length !== N.beispiele.length) abw(`Beispiele: ${A.beispiele.length} → ${N.beispiele.length}`);

// HTML nach Normalisierung der Deployment-Kennung
const norm = (h) => h.replace(/dpl_[A-Za-z0-9]+/g, 'DPL');
let gleich = 0;
const ungleich = [];
const dpl = { alt: new Set(), neu: new Set() };
const dateien = readdirSync(`${neu}/html`).sort();
for (const f of dateien) {
  const y0 = readFileSync(`${neu}/html/${f}`, 'utf8');
  (y0.match(/dpl_[A-Za-z0-9]+/g) ?? []).forEach((d) => dpl.neu.add(d));
  if (!existsSync(`${alt}/html/${f}`)) { ungleich.push(`${f}: fehlt in der Grundlinie`); continue; }
  const x0 = readFileSync(`${alt}/html/${f}`, 'utf8');
  (x0.match(/dpl_[A-Za-z0-9]+/g) ?? []).forEach((d) => dpl.alt.add(d));
  const x = norm(x0);
  const y = norm(y0);
  if (x === y) { gleich += 1; continue; }
  let i = 0;
  while (i < x.length && x[i] === y[i]) i += 1;
  ungleich.push(`${f} (Länge ${x.length} → ${y.length}) ab Zeichen ${i}: «${x.slice(Math.max(0, i - 80), i + 120)}» ⇄ «${y.slice(Math.max(0, i - 80), i + 120)}»`.replace(/\s+/g, ' '));
}
for (const f of readdirSync(`${alt}/html`)) if (!dateien.includes(f)) ungleich.push(`${f}: fehlt im neuen Lauf`);

console.log(`Deployment-Kennungen im HTML: alt ${[...dpl.alt].join(',')} · neu ${[...dpl.neu].join(',')}`);
console.log(`HTML nach Normalisierung gleich: ${gleich} von ${dateien.length}; ungleich: ${ungleich.length}`);
for (const u of ungleich) console.log(`  HTML ${u.slice(0, 700)}`);
console.log(`Abweichungen der Messwerte: ${zeilen.length}`);
for (const z of zeilen) console.log(`  ${z}`);
