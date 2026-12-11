// Livegang-Tiefenvergleich der Seiten, deren HTML nach Normalisierung der Deployment-Kennung nicht bytegleich ist (entstanden in LG19).
// Prüft je Seite getrennt: (1) Markup ohne <script>-Inhalte, (2) sichtbarer Text, (3) Menge der Skriptdateien (sortiert),
// (4) Zeilen der RSC-Nutzlast (self.__next_f) ohne Zeilennummern und mit neutralisierten Verweisen, als sortierte Mehrfachmenge.
// Aufruf: node _werkstatt/ausbau/werkzeuge/livegang/vergleich-tief.mjs <ordner Grundlinie> <ordner neu>
import { readFileSync, readdirSync, existsSync } from 'node:fs';

const [alt, neu] = process.argv.slice(2);
const norm = (h) => h.replace(/dpl_[A-Za-z0-9]+/g, 'DPL');
const ohneSkripte = (h) => h.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, '');
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const skripte = (h) => [...h.matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) => m[1]).sort();
function rscZeilen(h) {
  const teile = [...h.matchAll(/self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g)].map((m) => JSON.parse(`"${m[1]}"`));
  const gesamt = teile.join('');
  // Zeilen beginnen mit "<hex>:"; T-Zeilen (Text mit Länge) können Zeilenumbrüche enthalten, daher grob nach \n<hex>: trennen
  const zeilen = gesamt.split(/\n(?=[0-9a-f]+:)/);
  return zeilen
    .map((z) => z.trim().replace(/^[0-9a-f]+:/, '#:').replace(/\$(L|@|F|Q|W|K|B|D|T)?[0-9a-f]+\b/g, '$$$1#').replace(/\$[0-9a-f]+(?=[",\]])/g, '$#'))
    .sort();
}
const mehrDiff = (a, b) => {
  const m = new Map();
  a.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1));
  b.forEach((x) => m.set(x, (m.get(x) ?? 0) - 1));
  return [...m.entries()].filter(([, v]) => v !== 0);
};

const ergebnis = { seiten: 0, bytegleich: 0, markupGleich: 0, textGleich: 0, skripteGleich: 0, rscGleich: 0, abweichend: [] };
for (const f of readdirSync(`${neu}/html`).sort()) {
  if (!existsSync(`${alt}/html/${f}`)) continue;
  ergebnis.seiten += 1;
  const a = norm(readFileSync(`${alt}/html/${f}`, 'utf8'));
  const b = norm(readFileSync(`${neu}/html/${f}`, 'utf8'));
  if (a === b) { ergebnis.bytegleich += 1; ergebnis.markupGleich += 1; ergebnis.textGleich += 1; ergebnis.skripteGleich += 1; ergebnis.rscGleich += 1; continue; }
  const m = ohneSkripte(a) === ohneSkripte(b);
  const t = text(a) === text(b);
  const sA = skripte(a);
  const sB = skripte(b);
  const s = JSON.stringify(sA) === JSON.stringify(sB);
  const rA = rscZeilen(a);
  const rB = rscZeilen(b);
  const rd = mehrDiff(rA, rB);
  const r = rd.length === 0;
  if (m) ergebnis.markupGleich += 1;
  if (t) ergebnis.textGleich += 1;
  if (s) ergebnis.skripteGleich += 1;
  if (r) ergebnis.rscGleich += 1;
  if (!(m && t && s && r)) {
    ergebnis.abweichend.push({
      datei: f,
      markup: m, text: t, skripte: s, rsc: r,
      skripteNurAlt: sA.filter((x) => !sB.includes(x)), skripteNurNeu: sB.filter((x) => !sA.includes(x)),
      rscUnterschied: rd.slice(0, 6).map(([z, v]) => `${v > 0 ? 'nur alt' : 'nur neu'} ×${Math.abs(v)}: ${z.slice(0, 220)}`),
    });
  }
}
console.log(`Seiten ${ergebnis.seiten}: bytegleich ${ergebnis.bytegleich}; Markup ohne Skripte gleich ${ergebnis.markupGleich}; sichtbarer Text gleich ${ergebnis.textGleich}; Skriptdateien gleich ${ergebnis.skripteGleich}; RSC-Zeilen als Menge gleich ${ergebnis.rscGleich}`);
for (const x of ergebnis.abweichend) {
  console.log(`- ${x.datei}: Markup ${x.markup} · Text ${x.text} · Skripte ${x.skripte} · RSC ${x.rsc}`);
  if (x.skripteNurAlt.length || x.skripteNurNeu.length) console.log(`    Skripte nur alt ${JSON.stringify(x.skripteNurAlt)} · nur neu ${JSON.stringify(x.skripteNurNeu)}`);
  for (const z of x.rscUnterschied) console.log(`    ${z.replace(/\n/g, '⏎')}`);
}
