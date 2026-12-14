#!/usr/bin/env node
/*
 * Prüfsummen für den KI-Berater (A-167): lädt jede Datei, die WebLLM für ein Modell abruft, einmal vom Anbieter
 * und schreibt sha256 und Größe. Dateien wie in WebLLM 0.2.89: mlc-chat-config.json, tokenizer.json,
 * tensor-cache.json, alle Gewichtsteile aus tensor-cache.json und die Programmbibliothek (WebAssembly).
 *
 *   node _werkstatt/ausbau/werkzeuge/modell-lock.mjs <ausgabe.json> <Modellkennung> [weitere …]
 *
 * Nur lesend, höchstens ein Abruf pro Sekunde (G1). Abrufe über curl, damit der Proxy der Umgebung gilt.
 * Ergebnis: { "<url>": { "sha256": "…", "size": n } } zum Einfügen in src/lib/berater/modell-lock.json.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const HF = 'https://huggingface.co/mlc-ai/';
const LIB = 'https://raw.githubusercontent.com/mlc-ai/binary-mlc-llm-libs/main/web-llm-models/v0_2_87/base/';
const pause = () => new Promise((r) => setTimeout(r, 1100));

function laden(url) {
  return new Promise((ok, fehler) => {
    const hash = createHash('sha256');
    const teile = [];
    let size = 0;
    const curl = spawn('curl', ['-sSL', '--fail', '--retry', '3', url]);
    curl.stdout.on('data', (b) => {
      hash.update(b);
      size += b.length;
      if (size < 4_000_000) teile.push(b);
    });
    curl.on('close', (code) =>
      code === 0 ? ok({ sha256: hash.digest('hex'), size, text: size < 4_000_000 ? Buffer.concat(teile).toString('utf8') : '' }) : fehler(new Error(`${url}: curl ${code}`)),
    );
  });
}

const [ausgabe, ...modelle] = process.argv.slice(2);
if (!ausgabe || !modelle.length) {
  console.error('Aufruf: modell-lock.mjs <ausgabe.json> <Modellkennung> …');
  process.exit(2);
}
const ergebnis = {};
for (const id of modelle) {
  const basis = `${HF}${id}/resolve/main/`;
  const urls = [`${basis}mlc-chat-config.json`, `${basis}tokenizer.json`, `${basis}tensor-cache.json`];
  const daten = {};
  for (const url of urls) {
    daten[url] = await laden(url);
    await pause();
  }
  const manifest = JSON.parse(daten[`${basis}tensor-cache.json`].text);
  const teile = [...new Set(manifest.records.map((r) => r.dataPath))];
  for (const teil of teile) {
    const url = `${basis}${teil}`;
    daten[url] = await laden(url);
    process.stderr.write(`${id} ${teil} ${daten[url].size}\n`);
    await pause();
  }
  const lib = `${LIB}${id.replace(/-MLC$/, '')}_cs1k-webgpu.wasm`;
  daten[lib] = await laden(lib);
  await pause();
  for (const [url, { sha256, size }] of Object.entries(daten)) ergebnis[url] = { sha256, size };
}
writeFileSync(ausgabe, JSON.stringify(ergebnis, null, 2) + '\n');
console.log(`${Object.keys(ergebnis).length} Dateien, ${Math.round(Object.values(ergebnis).reduce((n, d) => n + d.size, 0) / 1e6)} MB`);
