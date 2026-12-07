// Livegang-Prüfung der Produktion über HTTP, nur lesend, höchstens ein Abruf je Sekunde (entstanden in LG18, genutzt in LG19 und LG20).
// Aufruf: node _werkstatt/ausbau/werkzeuge/livegang/http.mjs <basis, Standard https://www.schluesselmacher24.de> <zielordner außerhalb des Repos>
// Je Seite (Sitemap + Zusatzseiten + Fehlerseite): Status, noindex, Satz zu KI-Symbolbildern, Startskript, R18-Spur, Register-IDs,
// data-ein, Platzhalter, sichtbare Beträge (Muster des Preis-Schnappschusses). Das HTML jeder Seite wird gespeichert (rund 60 MB).
// Dazu /suche/index-daten und Direktaufrufe aller Beispiel-Codelinien und -Artikel (müssen 404 liefern). Ausgabe: bericht.json, html/, index-daten.json.
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs';

const B = (process.argv[2] ?? 'https://www.schluesselmacher24.de').replace(/\/$/, '');
const ZIEL = process.argv[3];
mkdirSync(`${ZIEL}/html`, { recursive: true });
const SATZ = 'Abbildungen auf dieser Website sind teilweise mit KI erstellte Symbolbilder.';
const WEG_ALT = /(?!)/g; // Regel aus MA-71 entfällt mit A-112 (die vier Bilder bleiben)
const R18 = /sm24-r18-/gi;
const UA = 'Mozilla/5.0 (X11; Linux x86_64) Livegang-Pruefung';
const ZUSATZ = ['/warenkorb', '/kasse', '/suche', '/suche?q=Schl%C3%BCssel', '/suche?q=C214', '/suche?q=zylinder', '/schluessel-nach-code?code=C214'];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
let letzter = 0;

async function holen(url, { accept = 'text/html,*/*' } = {}) {
  const warten = letzter + 1050 - Date.now();
  if (warten > 0) await pause(warten);
  letzter = Date.now();
  const r = await fetch(url, { redirect: 'manual', headers: { 'user-agent': UA, accept } });
  return { status: r.status, kopf: Object.fromEntries(r.headers.entries()), puffer: Buffer.from(await r.arrayBuffer()) };
}

/** Beträge aus dem sichtbaren Text, wie src/lib/preis-schnappschuss-darstellung.test.tsx. */
export function betraege(html) {
  const text = html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;|&#xa0;|&#8239;|&#x202f;|&thinsp;/gi, ' ')
    .replace(/[   ]/g, ' ')
    .replace(/\s+/g, ' ');
  return [...text.matchAll(/(?<![\d.,])\d{1,3}(?:\.\d{3})*,\d{2} €/g)].map((m) => m[0]);
}

const dateiname = (pfad) => (pfad === '/' ? 'start' : pfad.slice(1).replace(/[^a-zA-Z0-9äöüß_-]+/g, '_')).slice(0, 120);

function seiteLesen(pfad, r) {
  const html = r.puffer.toString('utf8');
  writeFileSync(`${ZIEL}/html/${dateiname(pfad)}.html`, html);
  const meta = [...html.matchAll(/<meta[^>]+name="robots"[^>]*>/g)].map((m) => (m[0].match(/content="([^"]*)"/) ?? [])[1] ?? '?');
  return {
    pfad,
    status: r.status,
    ort: r.kopf.location ?? null,
    xRobots: r.kopf['x-robots-tag'] ?? null,
    metaRobots: meta,
    satz: html.includes(SATZ),
    platzhalter: [...new Set([...html.matchAll(/data-bild-id="([^"]+)"/g)].map((m) => m[1]))].sort(),
    registerIds: [...new Set([...html.matchAll(/sm24-([a-z]+\d+[a-z]?)-/gi)].map((m) => m[1].toUpperCase()))].sort(),
    wegAlt: [...new Set((html.match(WEG_ALT) ?? []).map((t) => t.slice(5, -1).toUpperCase()))].sort(),
    r18: (html.match(R18) ?? []).length,
    startskript: /setAttribute\(\\?"data-bewegung/.test(html),
    ein: (html.match(/\sdata-ein="/g) ?? []).length,
    einWait: (html.match(/\sdata-ein="wait"/g) ?? []).length,
    betraege: betraege(html),
    bytes: r.puffer.length,
  };
}

const bericht = { basis: B, zeit: new Date().toISOString(), seiten: [], fehlerseite: null, index: null, beispiele: [] };
const sm = await holen(`${B}/sitemap.xml`, { accept: 'application/xml' });
const locs = [...sm.puffer.toString('utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
const pfade = [...new Set(locs.map((u) => new URL(u).pathname))].sort();
bericht.sitemap = { status: sm.status, pfade: pfade.length };
for (const pfad of [...pfade, ...ZUSATZ]) {
  try {
    bericht.seiten.push(seiteLesen(pfad, await holen(`${B}${pfad}`)));
  } catch (e) {
    bericht.seiten.push({ pfad, fehler: String(e).slice(0, 200) });
  }
}
bericht.fehlerseite = seiteLesen('/lg18-nach-gibt-es-nicht', await holen(`${B}/lg18-nach-gibt-es-nicht`));

// Suchindex
{
  const r = await holen(`${B}/suche/index-daten`, { accept: 'application/json' });
  writeFileSync(`${ZIEL}/index-daten.json`, r.puffer);
  bericht.index = { status: r.status, typ: r.kopf['content-type'] ?? null, xRobots: r.kopf['x-robots-tag'] ?? null, bytes: r.puffer.length };
}

// Beispiele per Direktaufruf: alle Codelinien (example=true) und alle Beispielartikel
const codeLines = JSON.parse(readFileSync(new URL('../../../../content/code-lines.json', import.meta.url), 'utf8'));
const artikel = ['beispiel-schluesselkasten', 'beispiel-schluesselsafe-zahlencode', 'beispiel-schluesselkappen-set', 'beispiel-schluesselanhaenger-adressfeld', 'beispiel-zylinder-pflegespray', 'beispiel-briefkastenschloss', 'beispiel-fenstergriff-abschliessbar', 'beispiel-moebelschloss'];
const ziele = [
  ...(Array.isArray(codeLines) ? codeLines : codeLines.docs ?? []).map((c) => ({ art: 'codelinie', example: c.example === true, pfad: `/schluessel-nach-code/${c.slug}` })),
  ...artikel.map((slug) => ({ art: 'artikel', example: true, pfad: `/artikel/${slug}` })),
];
for (const z of ziele) {
  try {
    const r = await holen(`${B}${z.pfad}`);
    const html = r.puffer.toString('utf8');
    bericht.beispiele.push({ ...z, status: r.status, ort: r.kopf.location ?? null, xRobots: r.kopf['x-robots-tag'] ?? null, betraege: betraege(html).length });
  } catch (e) {
    bericht.beispiele.push({ ...z, fehler: String(e).slice(0, 200) });
  }
}

writeFileSync(`${ZIEL}/bericht.json`, JSON.stringify(bericht, null, 1));
const s = bericht.seiten;
const ok = (x) => x.status === 200;
console.log(`Seiten ${s.length} (Sitemap ${pfade.length} + ${ZUSATZ.length}): nicht200=${s.filter((x) => !ok(x)).length} ohneSatz=${s.filter((x) => !x.satz).length} ohneStartskript=${s.filter((x) => !x.startskript).length} r18=${s.filter((x) => x.r18).length} ohneNoindex=${s.filter((x) => !/noindex/.test(x.xRobots ?? '') || !(x.metaRobots ?? []).some((m) => /noindex/.test(m))).length}`);
console.log(`data-ein ${s.reduce((a, x) => a + (x.ein ?? 0), 0)} (wait ${s.reduce((a, x) => a + (x.einWait ?? 0), 0)}) auf ${s.filter((x) => x.ein).length} Seiten`);
const ids = [...new Set(s.flatMap((x) => x.registerIds ?? []))].sort();
console.log(`Register-IDs (${ids.length}): ${ids.join(' ')}`);
for (const x of s.filter((x) => (x.wegAlt ?? []).length)) console.log(`  alteRegel ${x.pfad}: ${x.wegAlt.join(',')}`);
console.log(`Seiten mit Beträgen: ${s.filter((x) => (x.betraege ?? []).length).length}, Beträge gesamt ${s.reduce((a, x) => a + (x.betraege ?? []).length, 0)}`);
console.log(`Fehlerseite ${bericht.fehlerseite.status} satz=${bericht.fehlerseite.satz} start=${bericht.fehlerseite.startskript}`);
console.log(`Index ${JSON.stringify(bericht.index)}`);
const bs = bericht.beispiele;
console.log(`Beispiele ${bs.length}: Status ${JSON.stringify(bs.reduce((m, x) => ((m[x.status ?? 'fehler'] = (m[x.status ?? 'fehler'] ?? 0) + 1), m), {}))}`);
for (const x of bs.filter((x) => x.status !== 404)) console.log(`  ! ${x.pfad} ${x.status ?? x.fehler} ${x.ort ?? ''}`);
