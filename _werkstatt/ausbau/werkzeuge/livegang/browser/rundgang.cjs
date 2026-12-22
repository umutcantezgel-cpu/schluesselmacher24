'use strict';
// Rundgang-Tor über alle Seitenarten (A-194 Ü3 „Prüftore“, Paket konsole).
// Je Routenvorlage aus src/app/(site) eine Vertreterseite, bei 390 und 1440 px: laden, Einwilligungshinweis ablehnen,
// langsam bis zum Ende scrollen, dann messen: Konsolenfehler und -warnungen, Hydrationsfehler, unbehandelte Seitenfehler,
// eigene fehlgeschlagene Anfragen (gleicher Ursprung), Statuscode der Seite (Platzhalter exakt 404, Ausnahmen nur in
// ABSICHTLICH_200 mit noindex) und CLS (Summe der größten Sitzung). Abgebrochene eigene Anfragen zählen als Hinweis, nicht
// als Befund, und werden ausgewiesen.
// Muster: cw-wt scripts/gates/cls.mjs und konsole.mjs, k-aqua tests/hydration.spec.ts; Schwelle CLS 0,1 aus lighthouse.mjs.
// Aufruf: node _werkstatt/ausbau/werkzeuge/livegang/browser/rundgang.cjs                         (BASIS: http://localhost:3000)
//         BASIS=https://www.schluesselmacher24.de node …/rundgang.cjs                            (nur lesend, 1 Seitenaufruf je Sekunde)
// Umgebung: BASIS, RUNDGANG_PARALLEL (nur lokal, Standard 3), SM24_PLAYWRIGHT, SM24_CHROMIUM.
// Exit: 0 grün · 1 Befund oder technischer Fehler · 2 Bedienfehler (Server oder Sitemap nicht erreichbar).
// Laufzeit: gemessen 559 s für 224 Seiten gegen localhost:3000 (drei parallel, 390 px gedrosselt; ungedrosselt vorher 519 s).
// Hydrationsfehler kommen bei React 19 als unbehandelte Fehler der Seite (pageerror) und zählen wie die Konsolenmuster.
const fs = require('fs');
const path = require('path');

const REPO = path.resolve(__dirname, '..', '..', '..', '..', '..');
const BASIS = (process.env.BASIS || 'http://localhost:3000').replace(/\/$/, '');
const ORIGIN = new URL(BASIS).origin;
const LOKAL = /^(localhost|127\.0\.0\.1)$/.test(new URL(BASIS).hostname);
const TAKT_MS = LOKAL ? 0 : 1000; // außerhalb von localhost höchstens ein Seitenaufruf je Sekunde
// Pause je Durchrollschritt, gemessen auf acht Seiten bei 390 px (Lauf gegen localhost:3000): bei 120 ms blieben auf /
// sieben Bilder unfertig, bei 400 ms einer, bei 800 ms ebenfalls einer; auf /shop bei 120 ms eines, bei 400 ms keines.
// Mehr als 400 ms brachten nichts, verlängerten aber die Laufzeit (auf / von 11 s auf 22 s je Durchrollen).
// Der 404-CLS hängt an der Drosselung, nicht an der Pause: Probe auf /pruefung-platzhalter, 390 px, gedrosselt 0,189 bei
// 120 und bei 400 ms, ungedrosselt 0 bei beiden (je drei Läufe, alle 404).
const DURCHROLL_PAUSE_MS = 400;
const PARALLEL = LOKAL ? Math.max(1, Number(process.env.RUNDGANG_PARALLEL) || 3) : 1;
const CLS_MAX = 0.1; // Vorgabe lighthouse.mjs (CLS höchstens 0,1)
const EINZEL = 0.01; // Einzelverschiebungen über 0,01 werden mit Element gelistet
// 390 px mit CPU-Drosselung 4× (CDP, vor dem Laden): Der CLS der Fehlerhülle der 404-Adressen entsteht unter Last. Probe der
// Gegenprüfung: gedrosselt 4 von 4 Läufen rot (CLS 0,187–0,189), ungedrosselt 0 von 4 (CLS 0). Ohne Drosselung hing der Befund
// vom Zufall des Laufs ab. 1440 px ungedrosselt.
const BREITEN = [
  { breite: 390, hoehe: 844, mobil: true, drossel: 4 },
  { breite: 1440, hoehe: 900, mobil: false },
];
/** Rückfall, nur wenn src/app/(site) nicht gelesen werden kann. */
const MINDEST = ['/', '/shop', '/bks-pz-88', '/ki-berater', '/rechtliches/datenschutz'];
// Keine Ignorierliste: Ein Lauf gegen localhost:3000 ohne Ausnahmen (Ergebnis: keine Konsolenmeldung außer den 404-Platzhaltern,
// die als Statuscode der Anfrage gemeldet werden) hat keinen Eintrag gebraucht. Ein neuer Eintrag braucht einen Beleg aus
// einem Lauf (Meldungstext und Seite) und gehört hierher, nicht in eine Pauschale.
/** Hydrationsmeldungen von React 18 und 19, auch minifiziert (react.dev/errors/418 u. a.). */
const HYDRATION = /hydrat|did not match|does not match|server-rendered html|react\.dev\/errors\/(418|419|422|423|425)\b/i;
/** Fremde Messdienste: Abrufe werden abgebrochen, damit die Prüfung keine Messdaten erzeugt (Muster einwilligung.cjs). */
const FREMD = /googletagmanager\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net/;
const EINWILLIGUNG = 'Statistik erlauben?';
/**
 * Vorlagen, deren Platzhalter absichtlich 200 statt 404 liefert, je Eintrag mit Beleg. Gilt nur, wenn die Antwort noindex trägt
 * (meta robots oder X-Robots-Tag, je Lauf geprüft); sonst bleibt es ein Befund. Wird als Hinweis ausgewiesen.
 */
const ABSICHTLICH_200 = [
  {
    vorlage: '/auftrag-bestaetigen/[id]',
    grund: 'unbekannter Vorgang und falscher oder benutzter Schlüssel sollen gleich aussehen (page.tsx, robots index: false)',
  },
  {
    vorlage: '/konto/vorgang/[nummer]',
    grund: 'ohne Anmeldung sieht jede Nummer gleich aus: Weiterleitung auf /konto, ohne Datenbank der Hinweis „nicht erreichbar“ (page.tsx, robots index: false)',
  },
];
const CHROMIUM = process.env.SM24_CHROMIUM || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';

function playwrightLaden() {
  for (const ziel of [process.env.SM24_PLAYWRIGHT, 'playwright', '/opt/node22/lib/node_modules/playwright'].filter(Boolean)) {
    try { return require(ziel).chromium; } catch { /* nächster Kandidat */ }
  }
  throw new Error('Playwright nicht gefunden (SM24_PLAYWRIGHT setzen oder NODE_PATH=/opt/node22/lib/node_modules)');
}

let naechsterStart = 0;
/** Taktgeber: reiht Seitenaufrufe außerhalb von localhost auf einen Abstand von einer Sekunde. */
async function takt() {
  if (!TAKT_MS) return;
  const jetzt = Date.now();
  const start = Math.max(jetzt, naechsterStart);
  naechsterStart = start + TAKT_MS;
  if (start > jetzt) await new Promise((r) => setTimeout(r, start - jetzt));
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const istDynamisch = (s) => s.startsWith('[');
const istRest = (s) => /^\[(\[)?\.\.\./.test(s);

/** Eine Routenvorlage: Muster der Adresse, Platzhalter-Adresse, Rang (statische Teile zuerst, dann Einzel- vor Rest-Platzhalter). */
function vorlageAus(segmente) {
  const teile = segmente.map((s) => {
    if (/^\[\[\.\.\..+\]\]$/.test(s)) return { re: '(?:/.*)?', ph: '' };
    if (/^\[\.\.\..+\]$/.test(s)) return { re: '/.+', ph: '/pruefung/platzhalter' };
    if (/^\[.+\]$/.test(s)) return { re: '/[^/]+', ph: '/pruefung-platzhalter' };
    return { re: `/${escapeRe(s)}`, ph: `/${s}` };
  });
  const statisch = segmente.filter((s) => !istDynamisch(s)).length;
  return {
    vorlage: segmente.length ? `/${segmente.join('/')}` : '/',
    dynamisch: segmente.some(istDynamisch),
    regex: new RegExp(`^${teile.map((t) => t.re).join('')}/?$`),
    platzhalter: teile.map((t) => t.ph).join('') || '/',
    rang: statisch * 2 + (segmente.some(istRest) ? 0 : 1),
  };
}

/** Routenvorlagen aus src/app/(site): Gruppen (…) zählen nicht zur Adresse, private (_…) und Parallel-Slots (@…) entfallen. */
function vorlagenLesen() {
  const segmentlisten = [];
  const gehe = (ordner, segmente) => {
    for (const e of fs.readdirSync(ordner, { withFileTypes: true })) {
      if (e.isDirectory()) {
        if (/^[_@]/.test(e.name)) continue;
        gehe(path.join(ordner, e.name), /^\(.*\)$/.test(e.name) ? segmente : [...segmente, e.name]);
      } else if (/^page\.(tsx|ts|jsx|js)$/.test(e.name)) {
        segmentlisten.push(segmente);
      }
    }
  };
  gehe(path.join(REPO, 'src', 'app', '(site)'), []);
  return segmentlisten.map(vorlageAus);
}

/** Je Vorlage eine Adresse: feste Seiten sich selbst, dynamische die Sitemap-Adresse mit dem höchsten Rang, sonst Platzhalter. */
function ansichtenBauen(vorlagen, sitemap) {
  const bester = (p) => vorlagen.filter((v) => v.regex.test(p)).reduce((a, v) => (!a || v.rang > a.rang ? v : a), null);
  const zuordnung = new Map(sitemap.map((p) => [p, bester(p)]));
  return vorlagen.map((v) => {
    if (!v.dynamisch) return { pfad: v.vorlage, vorlage: v.vorlage, platzhalter: false };
    const treffer = sitemap.find((p) => zuordnung.get(p) === v);
    return treffer
      ? { pfad: treffer, vorlage: v.vorlage, platzhalter: false }
      : { pfad: v.platzhalter, vorlage: v.vorlage, platzhalter: true };
  });
}

/** Größte Sitzung der Layoutverschiebungen (Lücke 1 s, höchstens 5 s), wie web-vitals und cls.mjs. */
function groessteSitzung(verschiebungen) {
  let best = 0, cur = 0, start = -1, last = -1;
  for (const s of verschiebungen.filter((x) => !x.eingabe)) {
    if (start < 0 || s.t - last > 1000 || s.t - start > 5000) { cur = 0; start = s.t; }
    cur += s.v;
    last = s.t;
    best = Math.max(best, cur);
  }
  return best;
}

/** Läuft in der Seite, bevor sie Skripte hat: keine äußeren Namen verwenden. */
function beobachten() {
  window.__rundgang = [];
  const name = (n) => {
    if (!n || !n.tagName) return '?';
    const cls = typeof n.className === 'string' ? n.className.trim().split(/\s+/).slice(0, 2).join('.') : '';
    return n.tagName.toLowerCase() + (n.id ? `#${n.id}` : '') + (cls ? `.${cls}` : '');
  };
  new PerformanceObserver((liste) => {
    for (const e of liste.getEntries()) {
      window.__rundgang.push({
        t: Math.round(e.startTime),
        v: e.value,
        eingabe: e.hadRecentInput,
        y: Math.round(window.scrollY),
        quelle: (e.sources || []).slice(0, 3).map((s) => `${name(s.node)} ${Math.round(s.previousRect.y)}→${Math.round(s.currentRect.y)} h${Math.round(s.previousRect.height)}→${Math.round(s.currentRect.height)}`),
      });
    }
  }).observe({ type: 'layout-shift', buffered: true });
}

async function messen(browser, a, g) {
  const ctx = await browser.newContext({
    viewport: { width: g.breite, height: g.hoehe },
    isMobile: g.mobil,
    hasTouch: g.mobil,
    deviceScaleFactor: 1,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
  });
  await ctx.route(FREMD, (r) => r.abort());
  const seite = await ctx.newPage();
  if (g.drossel) {
    const cdp = await ctx.newCDPSession(seite);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: g.drossel });
  }
  const b = { konsole: [], hydration: [], laufzeit: [], anfragen: [], hinweise: [] };
  seite.on('console', (m) => {
    const text = m.text();
    const typ = m.type();
    if (typ !== 'error' && typ !== 'warning') return;
    const quelle = m.location()?.url ?? '';
    const eigene = !quelle || quelle.startsWith(ORIGIN);
    if (!eigene && /ERR_|Failed to load resource/.test(text)) { b.hinweise.push(`fremde Quelle: ${text.slice(0, 120)}`); return; }
    if (eigene && /Failed to load resource/.test(text)) return; // steht als Statuscode der Anfrage unter „anfragen“
    (HYDRATION.test(text) ? b.hydration : b.konsole).push(`${typ}: ${text.slice(0, 200)}`);
  });
  // React 19 meldet Hydrationsfehler als unbehandelten Fehler der Seite (reportError), nicht über die Konsole.
  seite.on('pageerror', (e) => {
    const text = String(e.message);
    if (HYDRATION.test(text)) b.hydration.push(text.slice(0, 200));
    else b.laufzeit.push(`Seitenfehler: ${text.slice(0, 200)}`);
  });
  seite.on('requestfailed', (r) => {
    const grund = r.failure()?.errorText ?? '';
    if (!r.url().startsWith(ORIGIN)) return;
    const pfad = r.url().replace(ORIGIN, '');
    // Abgebrochene eigene Anfragen (Seite verlassen, Abbruch durch Skript) sind kein Befund, werden aber ausgewiesen.
    if (/ERR_ABORTED|NS_BINDING_ABORTED/.test(grund)) b.hinweise.push(`abgebrochene Anfrage ${pfad} (${grund})`);
    else b.anfragen.push(`${pfad} (${grund})`);
  });
  seite.on('response', (res) => {
    const u = res.url();
    if (u.startsWith(ORIGIN) && !res.request().isNavigationRequest() && res.status() >= 400) {
      b.anfragen.push(`HTTP ${res.status()} ${u.replace(ORIGIN, '')}`);
    }
  });
  await seite.addInitScript(beobachten);

  let verschiebungen = [];
  let status = 0;
  let noindex = false;
  try {
    await takt();
    const antwort = await seite.goto(BASIS + a.pfad, { waitUntil: 'load', timeout: 30000 });
    status = antwort?.status() ?? 0;
    const robots = await seite.evaluate(() => [...document.querySelectorAll('meta[name="robots"]')].map((m) => m.content));
    noindex = [...robots, antwort?.headers()['x-robots-tag'] ?? ''].join(',').split(',').some((w) => /^\s*(noindex|none)\s*$/i.test(w));
    await seite.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    const ablehnen = seite.getByRole('region', { name: EINWILLIGUNG }).getByRole('button', { name: 'Ablehnen', exact: true });
    if (await ablehnen.isVisible().catch(() => false)) await ablehnen.click().catch(() => {});
    // Schritt 80 % der Fensterhöhe: die 20 % Überlappung lassen keinen Abschnitt zwischen zwei Fenstern liegen.
    await seite.evaluate(async (pause) => {
      const schritt = Math.round(innerHeight * 0.8);
      for (let y = 0; y < document.documentElement.scrollHeight; y += schritt) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, pause));
      }
      scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 300));
    }, DURCHROLL_PAUSE_MS);
    await seite.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    verschiebungen = await seite.evaluate(() => window.__rundgang || []);
  } catch (e) {
    b.laufzeit.push(`Seite lädt nicht: ${String(e.message).split('\n')[0].slice(0, 160)}`);
  } finally {
    await ctx.close();
  }
  // Statuscode: eine Platzhalter-Adresse muss genau 404 liefern (Vorlage ohne Sitemap-Adresse), ein Soft-404 mit 200 ist
  // ein Befund, außer die Vorlage steht in ABSICHTLICH_200 und trägt noindex. Jede andere Seite darf keinen Fehlerstatus
  // liefern. Ein Ladefehler steht schon unter „Seite lädt nicht“.
  const absicht = a.platzhalter && status === 200 ? ABSICHTLICH_200.find((e) => e.vorlage === a.vorlage) : undefined;
  if (absicht && noindex) b.hinweise.push(`Platzhalter antwortet absichtlich 200 mit noindex: ${absicht.grund}`);
  else if (absicht) b.laufzeit.push('Platzhalter antwortet 200 ohne noindex (ABSICHTLICH_200 verlangt noindex)');
  else if (a.platzhalter && status && status !== 404) b.laufzeit.push(`Platzhalter antwortet ${status} statt 404`);
  else if (!a.platzhalter && status >= 400) b.laufzeit.push(`Statuscode ${status}`);
  const cls = groessteSitzung(verschiebungen);
  const einzel = verschiebungen.filter((s) => !s.eingabe && s.v > EINZEL);
  const rot = cls > CLS_MAX || b.konsole.length + b.hydration.length + b.laufzeit.length + b.anfragen.length > 0;
  return { ...a, breite: g.breite, status, cls, einzel, ...b, rot };
}

const fmt = (x) => x.toFixed(3).replace('.', ',');

function ausgabe(r) {
  const flag = r.rot ? 'ROT ' : r.einzel.length ? 'gelb' : r.hinweise.length ? 'hinw' : 'ok  ';
  const adresse = r.platzhalter ? ` [Platzhalter ${r.pfad}]` : r.pfad !== r.vorlage ? ` [${r.pfad}]` : '';
  const details = [
    ...r.laufzeit,
    ...r.konsole.map((x) => `Konsole ${x}`),
    ...r.hydration.map((x) => `Hydration ${x}`),
    ...r.anfragen.map((x) => `Anfrage ${x}`),
    ...r.einzel.map((s) => `Verschiebung ${fmt(s.v)} t${s.t} y${s.y} ${s.quelle.join(' | ')}`),
    ...r.hinweise.map((x) => `Hinweis ${x}`),
  ];
  return [`${flag} ${String(r.breite).padStart(4)} CLS ${fmt(r.cls)} ${r.vorlage}${adresse}`, ...details.slice(0, 10).map((d) => `       ${d}`)].join('\n');
}

async function main() {
  const t0 = Date.now();
  let sitemap;
  try {
    await takt();
    const antwort = await fetch(`${BASIS}/sitemap.xml`, { signal: AbortSignal.timeout(20000) });
    const text = antwort.ok ? await antwort.text() : '';
    sitemap = [...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeURI(new URL(m[1].trim(), BASIS).pathname));
    if (!antwort.ok) console.log(`Hinweis: Sitemap antwortet ${antwort.status}; alle dynamischen Vorlagen mit Platzhalter.`);
  } catch (e) {
    console.error(`BASIS nicht erreichbar (${BASIS}): ${e.message}`);
    return 2;
  }
  let ansichten;
  try {
    const vorlagen = vorlagenLesen();
    ansichten = ansichtenBauen(vorlagen, sitemap);
  } catch (e) {
    console.log(`Hinweis: Routenvorlagen nicht lesbar (${e.message}), Rückfall auf die Mindestliste.`);
    ansichten = MINDEST.map((p) => ({ pfad: p, vorlage: p, platzhalter: false }));
  }
  if (!ansichten.length) { console.error('Keine Routenvorlagen gefunden.'); return 2; }

  const chromium = playwrightLaden();
  const browser = await chromium.launch({ executablePath: CHROMIUM, headless: true });
  const ergebnisse = [];
  try {
    const jobs = ansichten.flatMap((a) => BREITEN.map((g) => ({ a, g })));
    const arbeiter = async () => {
      for (let j = jobs.shift(); j; j = jobs.shift()) {
        const r = await messen(browser, j.a, j.g);
        ergebnisse.push(r);
        if (r.rot || r.einzel.length || r.hinweise.length) console.log(ausgabe(r));
      }
    };
    await Promise.all(Array.from({ length: PARALLEL }, arbeiter));
  } finally {
    await browser.close();
  }

  const summe = (k) => ergebnisse.reduce((n, r) => n + r[k].length, 0);
  const worst = ergebnisse.reduce((a, r) => (r.cls > a.cls ? r : a), { cls: 0 });
  const platz = [...new Set(ergebnisse.filter((r) => r.platzhalter).map((r) => r.vorlage))];
  const rot = ergebnisse.filter((r) => r.rot).length;
  const einzel = ergebnisse.reduce((n, r) => n + r.einzel.length, 0);
  const toteEintraege = ABSICHTLICH_200.filter((e) => !ergebnisse.some((r) => r.platzhalter && r.vorlage === e.vorlage && r.status === 200));
  for (const e of toteEintraege) {
    const grund = ansichten.some((a) => a.vorlage === e.vorlage) ? 'ihr Platzhalter liefert keine 200' : 'die Vorlage kam im Lauf nicht vor';
    console.log(`Hinweis: toter Eintrag in ABSICHTLICH_200: ${e.vorlage} (${grund}), bitte prüfen oder entfernen`);
  }
  if (platz.length) console.log(`nicht abgedeckt (keine Adresse in der Sitemap, nur Platzhalter): ${platz.length} Vorlagen: ${platz.join(', ')}`);
  console.log(
    `\nRundgang ${rot ? 'ROT' : 'GRÜN'} · ${ansichten.length} Routenvorlagen × 390/1440 (${ergebnisse.length} Seiten, ` +
      `${platz.length} Vorlagen mit Platzhalter) · größter CLS ${fmt(worst.cls)}${worst.pfad ? ` (${worst.pfad} ${worst.breite})` : ''} · ` +
      `Einzelverschiebungen > 0,01: ${einzel} · Konsole ${summe('konsole')} · Hydration ${summe('hydration')} · ` +
      `eigene Anfragen ${summe('anfragen')} · Seiten-, Lade- und Statusfehler ${summe('laufzeit')} · Hinweise ${summe('hinweise') + toteEintraege.length} · ` +
      `ROT-Seiten ${rot} · Laufzeit ${((Date.now() - t0) / 1000).toFixed(0)} s · ${new Date().toISOString().slice(0, 16)}Z`,
  );
  return rot ? 1 : 0;
}

main().then((code) => { process.exitCode = code; }, (e) => {
  console.error(`Rundgang technisch abgebrochen: ${e.stack || e.message}`);
  process.exitCode = 1;
});
