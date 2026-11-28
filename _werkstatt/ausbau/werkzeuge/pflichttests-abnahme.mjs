#!/usr/bin/env node
// pflichttests-abnahme.mjs – Tabelle des Abnahmebogens FA-QA-01 aus den Protokollen der Pflichttests.
// Aufruf: node _werkstatt/ausbau/werkzeuge/pflichttests-abnahme.mjs [--protokolle <ordner>] [--md <datei>]
// Liest protokolle/pflichttests/P-xx.json und gibt je Lauf eine Zeile aus: Stand, Datum, Geräte, Protokoll, Bild,
// Befunde. Ohne --md nur stdout. Schreibt nichts am Produkt. Exit: 0 fertig, 2 Bedienfehler.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { PROTOKOLLE, WERKSTATT, argumente } from './lib.mjs';

const args = argumente();
const ordner = typeof args.protokolle === 'string' ? path.resolve(args.protokolle) : path.join(PROTOKOLLE, 'pflichttests');
if (!existsSync(ordner)) { console.error(`Bedienfehler: ${ordner} fehlt`); process.exit(2); }
const zelle = (v) => String(v ?? '–').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const datum = (iso) => new Date(iso).toLocaleString('de-DE', { timeZone: 'Europe/Berlin', dateStyle: 'short', timeStyle: 'short' });

const dateien = readdirSync(ordner).filter((f) => /^P-\d{2}\.json$/.test(f)).sort();
const zeilen = [];
for (const f of dateien) {
  const p = JSON.parse(readFileSync(path.join(ordner, f), 'utf8'));
  const geraete = p.geraete.map((g) => `${g.geraet}: ${g.stand}`).join(', ');
  const schritte = p.ergebnisse.reduce((n, e) => n + e.schritte.length, 0);
  const ok = p.ergebnisse.reduce((n, e) => n + e.schritte.filter((s) => s.ergebnis === 'ok').length, 0);
  const befunde = p.ergebnisse.flatMap((e) => e.befunde.map((b) => `${e.geraet}: ${b}`));
  const rel = (x) => path.relative(path.join(WERKSTATT, 'berichte'), path.join(WERKSTATT, x));
  zeilen.push(`| ${p.lauf} | ${zelle(p.titel)} | ${p.stand} | ${datum(p.zeit)} | ${zelle(geraete)} | ${ok}/${schritte} | [${f}](${rel(path.join('protokolle', 'pflichttests', f))}) | ${p.kontaktbogen ? `[Bogen](${rel(p.kontaktbogen)})` : '–'} | ${zelle(befunde.join('; ').slice(0, 500)) || '–'} |`);
}
const md = [
  '| Lauf | Zeile des Inhabers | Stand | Datum | Geräte | Schritte ok | Protokoll | Bild | Befunde |',
  '|---|---|---|---|---|---|---|---|---|',
  ...zeilen,
].join('\n');
console.log(md);
if (typeof args.md === 'string') writeFileSync(path.resolve(args.md), `${md}\n`);
