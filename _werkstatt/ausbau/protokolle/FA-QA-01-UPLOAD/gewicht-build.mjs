// Skript-Gewicht je Route aus dem Build (ohne Server): .next/diagnostics/route-bundle-stats.json,
// je Route die Chunks der ersten Ladung, Summe roh und gzip (Stufe 9).
// Aufruf: node gewicht-build.mjs <projektordner> <ausgabe.json>
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const [projekt, ausgabe] = process.argv.slice(2);
const stats = JSON.parse(fs.readFileSync(path.join(projekt, '.next/diagnostics/route-bundle-stats.json'), 'utf8'));
const cache = new Map();
function groesse(datei) {
  if (!cache.has(datei)) {
    const b = fs.readFileSync(path.join(projekt, datei));
    cache.set(datei, { roh: b.length, gz: zlib.gzipSync(b, { level: 9 }).length });
  }
  return cache.get(datei);
}
const out = {};
for (const eintrag of stats) {
  let roh = 0;
  let gz = 0;
  for (const c of eintrag.firstLoadChunkPaths) {
    const g = groesse(c);
    roh += g.roh;
    gz += g.gz;
  }
  out[eintrag.route] = { chunks: eintrag.firstLoadChunkPaths.length, roh, gz, angegeben: eintrag.firstLoadUncompressedJsBytes };
}
fs.writeFileSync(ausgabe, JSON.stringify(out, null, 1));
console.log(`${Object.keys(out).length} Routen geschrieben nach ${ausgabe}`);
