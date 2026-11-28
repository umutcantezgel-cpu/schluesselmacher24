// pflichttests-lib.mjs – Bausteine der Pflichttests (FA-QA-01): Geräte, Kontexte, Schrittprotokoll, Formulare,
// Uploads mit echten Testdateien, Anmeldung und Prüfung im Admin.
// Anders als funktionsliste.mjs erreichen schreibende Anfragen an die EIGENE Seite den Server: Geprüft wird
// gegen einen Produktions-Build mit lokaler Datenbank über die Datenweiche (sicher.sh --pg), in der Zahlung,
// Mail, Versand und Dateiablage-Anbieter ohne Zugangsdaten bleiben (die Datenweiche leert sie). Anfragen an
// fremde Ursprünge bricht der Browser ab (außer Google-Schriften). Nur localhost (G1).
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { BASIS_URL, CHROMIUM, WERKSTATT, ordner } from './lib.mjs';

const require = createRequire(import.meta.url);

function playwrightLaden() {
  for (const ziel of [process.env.SM24_PLAYWRIGHT, 'playwright', '/opt/node-tools/node_modules/playwright'].filter(Boolean)) {
    try { return require(ziel); } catch { /* nächster Kandidat */ }
  }
  throw new Error('Playwright nicht gefunden (SM24_PLAYWRIGHT setzen)');
}
const pw = playwrightLaden();
export const { chromium, webkit, devices } = pw;

export const TESTDATEN = path.join(WERKSTATT, 'testdaten');
export const DATEI = {
  schein: path.join(TESTDATEN, 'testbild-fahrzeugschein-muster.jpg'),
  vorne: path.join(TESTDATEN, 'testbild-schluessel-vorderseite.jpg'),
  hinten: path.join(TESTDATEN, 'testbild-schluessel-rueckseite.jpg'),
  bart: path.join(TESTDATEN, 'testbild-schluessel-bart.jpg'),
  falschTxt: path.join(TESTDATEN, 'falsche-datei.txt'),
  falschGetarnt: path.join(TESTDATEN, 'falsche-datei-getarnt.jpg'),
};

/** Erkennbar erfundene Kundendaten (G4). Die Mailadresse liegt unter example.org (reserviert, nie zustellbar). */
export const KUNDE = {
  vorname: 'Erika',
  nachname: 'Mustermann',
  email: 'erika.mustermann@example.org',
  telefon: '0301234567',
  strasse: 'Musterstraße 1',
  plz: '35578',
  ort: 'Wetzlar',
  firma: 'Musterfirma Prüfung GmbH (erfunden)',
};

/**
 * Geräteprofile. Desktop wie im Auftrag 1.440 × 900; Telefon und Tablet aus den Profilen von Playwright, aber
 * immer mit Chromium (WebKit ist in dieser Umgebung nicht installiert, siehe webkitVerfuegbar()).
 */
export const PROFILE = {
  desktop: { name: 'Chromium Desktop 1440 × 900', optionen: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
  iphone: { name: 'iPhone 13 (Profil, Chromium)', optionen: { ...devices['iPhone 13'] } },
  ipad: { name: 'iPad (gen 7) (Profil, Chromium)', optionen: { ...devices['iPad (gen 7)'] } },
  android: { name: 'Pixel 7 (Profil, Chromium)', optionen: { ...devices['Pixel 7'] } },
};
for (const p of Object.values(PROFILE)) delete p.optionen.defaultBrowserType;

export function webkitVerfuegbar() {
  try { return existsSync(webkit.executablePath()); } catch { return false; }
}

export async function browserStarten() {
  return chromium.launch({ executablePath: CHROMIUM, headless: true });
}

export const pause = (ms) => new Promise((r) => setTimeout(r, ms));

export async function warteBis(bedingung, ms = 8000, schritt = 200) {
  const ende = Date.now() + ms;
  while (Date.now() < ende) {
    try { if (await bedingung()) return true; } catch { /* noch nicht bereit */ }
    await pause(schritt);
  }
  return false;
}

/** „1.234,50 €“ → 123450 */
export function euroZuCent(text) {
  const m = /(-?\d{1,3}(?:\.\d{3})*,\d{2}|-?\d+,\d{2})\s*€/.exec(text ?? '');
  if (!m) return null;
  return Math.round(parseFloat(m[1].replace(/\./g, '').replace(',', '.')) * 100);
}
export const centText = (c) => (c === null || c === undefined ? '–' : `${(c / 100).toFixed(2).replace('.', ',')} €`);

// Zufälliger Beginn je Prozess, damit aufeinanderfolgende Läufe nicht dieselbe Absenderadresse teilen.
let ipZaehler = 10 + Math.floor(Math.random() * 480);
/**
 * Neuer Kontext je Gerät. Jeder Kontext bekommt eine eigene Absenderadresse aus den Dokumentationsnetzen
 * 198.51.100.0/24 und 203.0.113.0/24 (RFC 5737), wie ein eigener Kunde: Die Ratenbegrenzung des Servers (10 Vorgänge je 10 min
 * und Absender) bleibt wirksam und unverändert, sie trifft nur nicht alle Läufe gemeinsam.
 */
export async function kontextNeu(browser, profilId) {
  const profil = PROFILE[profilId];
  if (!profil) throw new Error(`unbekanntes Profil ${profilId}`);
  ipZaehler = ipZaehler >= 489 ? 10 : ipZaehler + 1;
  const ip = ipZaehler < 250 ? `198.51.100.${ipZaehler}` : `203.0.113.${ipZaehler - 240}`;
  const ctx = await browser.newContext({
    ...profil.optionen,
    locale: 'de-DE',
    timezoneId: 'Europe/Berlin',
    extraHTTPHeaders: { 'x-forwarded-for': ip },
  });
  ctx.setDefaultTimeout(12_000);
  const netz = { eigeneSchreibend: [], fremdAbgebrochen: [], fehler: [] };
  const basis = new URL(BASIS_URL).origin;
  await ctx.route('**/*', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== basis) {
      if (req.method() === 'GET' && /fonts\.(gstatic|googleapis)\.com$/.test(url.hostname)) return route.continue();
      netz.fremdAbgebrochen.push(`${req.method()} ${url.origin}${url.pathname}`);
      return route.abort();
    }
    if (!['GET', 'HEAD'].includes(req.method())) {
      netz.eigeneSchreibend.push({ methode: req.method(), pfad: url.pathname, action: req.headers()['next-action'] ? 'ja' : 'nein' });
    }
    return route.continue();
  });
  ctx.on('page', (p) => {
    p.on('pageerror', (e) => netz.fehler.push(`pageerror: ${String(e.message).slice(0, 200)}`));
    p.on('console', (m) => { if (m.type() === 'error') netz.fehler.push(`console: ${m.text().slice(0, 200)}`); });
    p.on('dialog', (d) => { d.accept().catch(() => {}); });
  });
  return { ctx, netz, ip, profil: profilId };
}

export async function laden(page, pfad, { timeout = 45000 } = {}) {
  const antwort = await page.goto(BASIS_URL + pfad, { waitUntil: 'networkidle', timeout });
  await page.evaluate(() => document.fonts?.ready).catch(() => {});
  return antwort;
}

export async function hauptText(page) {
  return page.evaluate(() => document.querySelector('main')?.innerText ?? document.body.innerText ?? '');
}

/* ---------- Protokoll eines Laufs ---------- */

export class Lauf {
  constructor({ id, titel, geraet, bilderOrdner }) {
    this.id = id;
    this.titel = titel;
    this.geraet = geraet;
    this.schritte = [];
    this.bilder = [];
    this.bilderOrdner = bilderOrdner;
    this.start = Date.now();
    this.vorgaenge = [];
    this.hinweise = [];
  }

  /** Ein geprüfter Schritt: Erwartung, Ergebnis, Dauer. fn liefert true/false oder { ok, detail }. */
  async schritt(name, erwartung, fn) {
    const t0 = Date.now();
    let ok = false;
    let detail = '';
    try {
      const r = await fn();
      if (typeof r === 'boolean') ok = r;
      else if (r && typeof r === 'object') { ok = r.ok !== false; detail = r.detail ?? ''; }
      else ok = true;
    } catch (e) {
      ok = false;
      detail = `Fehler: ${String(e.message ?? e).split('\n')[0].slice(0, 300)}`;
    }
    const eintrag = { nr: this.schritte.length + 1, name, erwartung, ergebnis: ok ? 'ok' : 'Befund', detail, dauer_ms: Date.now() - t0 };
    this.schritte.push(eintrag);
    console.error(`    ${ok ? '✓' : '✗'} ${this.id}/${this.geraet} ${name}${detail ? ` – ${String(detail).slice(0, 160)}` : ''}`);
    return ok;
  }

  /** Schritt, der nicht ausführbar ist (Grund), zählt nicht als Befund am Produkt. */
  nichtMoeglich(name, grund) {
    this.schritte.push({ nr: this.schritte.length + 1, name, erwartung: '–', ergebnis: 'nicht möglich', detail: grund, dauer_ms: 0 });
  }

  async bild(page, name, { ganz = false } = {}) {
    if (!this.bilderOrdner) return null;
    ordner(this.bilderOrdner);
    const datei = path.join(this.bilderOrdner, `${this.id}-${this.geraet}-${String(this.bilder.length + 1).padStart(2, '0')}-${name.toLowerCase().replace(/[^a-z0-9äöüß]+/g, '-').slice(0, 40)}.jpg`);
    await page.waitForTimeout(300);
    try {
      await page.screenshot({ path: datei, type: 'jpeg', quality: 62, fullPage: ganz, scale: 'css' });
      this.bilder.push(datei);
      return datei;
    } catch { return null; }
  }

  ergebnis() {
    const befunde = this.schritte.filter((s) => s.ergebnis === 'Befund');
    const nm = this.schritte.filter((s) => s.ergebnis === 'nicht möglich');
    let stand = 'bestanden';
    if (befunde.length) stand = 'Befund';
    else if (nm.length && nm.length === this.schritte.length) stand = 'nicht möglich';
    else if (nm.length) stand = 'teilweise';
    return {
      id: this.id,
      titel: this.titel,
      geraet: this.geraet,
      stand,
      schritte: this.schritte,
      befunde: befunde.map((b) => `${b.nr}. ${b.name}: ${b.detail}`),
      vorgaenge: this.vorgaenge,
      hinweise: this.hinweise,
      ...(this.rechte ? { rechte: this.rechte } : {}),
      ...(this.pflegeprobe ? { pflegeprobe: this.pflegeprobe } : {}),
      bilder: this.bilder.map((b) => path.relative(WERKSTATT, b)),
      dauer_ms: Date.now() - this.start,
    };
  }
}

/* ---------- Formulare ---------- */

/** Titel des laufenden Schritts aus der Ablauf-Hülle (data-schritt-titel), sonst erste sichtbare h2/h1. */
export async function schrittTitel(page) {
  return page.evaluate(() => {
    const s = document.querySelector('main [data-schritt-titel]')?.textContent?.replace(/\s+/g, ' ').trim();
    if (s) return s;
    const h = [...document.querySelectorAll('main h2, main h1')].find((e) => e.getBoundingClientRect().height > 0);
    return h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
  }).catch(() => '');
}

/** Läuft im Browser: beschreibt alle bedienbaren Eingabefelder in <main> und markiert sie mit data-pf-idx. */
function beschreibeFelder() {
  const main = document.querySelector('main') || document.body;
  const ergebnis = [];
  [...main.querySelectorAll('input, select, textarea')].forEach((el, i) => {
    const typ = (el.type || el.tagName.toLowerCase()).toLowerCase();
    if (['hidden', 'submit', 'button', 'reset', 'image'].includes(typ) || el.disabled) return;
    el.setAttribute('data-pf-idx', String(i));
    let label = '';
    if (el.labels && el.labels.length) label = [...el.labels].map((l) => l.textContent).join(' ');
    if (!label) label = el.getAttribute('aria-label') || '';
    if (!label && el.getAttribute('aria-labelledby')) {
      label = el.getAttribute('aria-labelledby').split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ');
    }
    if (!label) label = el.closest('label')?.textContent || '';
    let gruppe = el.closest('fieldset')?.querySelector('legend')?.textContent || '';
    if (!gruppe) gruppe = el.closest('[role="radiogroup"],[role="group"]')?.getAttribute('aria-label') || '';
    const r = el.getBoundingClientRect();
    const sichtbar = typ === 'file' || typ === 'radio' || typ === 'checkbox' ? true : r.width > 0 && r.height > 0;
    ergebnis.push({
      idx: i,
      tag: el.tagName,
      typ,
      name: el.name || '',
      id: el.id || '',
      label: label.replace(/\s+/g, ' ').trim(),
      gruppe: gruppe.replace(/\s+/g, ' ').trim(),
      wert: el.value ?? '',
      checked: !!el.checked,
      required: el.required || el.getAttribute('aria-required') === 'true' || /Pflichtangabe/.test(label),
      capture: el.hasAttribute('capture'),
      min: el.getAttribute('min'),
      sichtbar,
      optionen: el.tagName === 'SELECT' ? [...el.options].map((o) => ({ wert: o.value, text: o.textContent.trim(), disabled: o.disabled })) : null,
    });
  });
  return ergebnis;
}

export async function felder(page) {
  return page.evaluate(beschreibeFelder);
}

const FREIWILLIG = /freiwillig|optional/i;
const HONIGTOPF = /leer lassen/i;
const ZUSTIMMUNG = /zur Kenntnis|einverstanden|bestätig|akzeptier|Ich habe|Ich bin|Ich stimme|zustimm|Mir ist bekannt|gelesen|verstanden|berechtigt/i;

/** Standardwert je Feld (erfundene Testdaten). null = nicht füllen. */
export function standardWert(f) {
  const l = `${f.label}`;
  if (HONIGTOPF.test(l) || f.name === 'website') return null;
  if (FREIWILLIG.test(l)) return null;
  if (/suche|marke und modell|fahrgestell|\bFIN\b/i.test(l)) return null;
  if (f.typ === 'email' || /e-mail/i.test(l)) return KUNDE.email;
  if (f.typ === 'tel' || /telefon|mobil/i.test(l)) return KUNDE.telefon;
  if (/vorname/i.test(l)) return KUNDE.vorname;
  if (/nachname|^name\b|ihr name|ansprechpartner/i.test(l)) return /nachname/i.test(l) ? KUNDE.nachname : `${KUNDE.vorname} ${KUNDE.nachname}`;
  if (/firma|betrieb|unternehmen/i.test(l)) return KUNDE.firma;
  if (/straße|anschrift/i.test(l)) return KUNDE.strasse;
  if (/postleitzahl|^plz/i.test(l)) return KUNDE.plz;
  if (/^ort\b|stadt/i.test(l)) return KUNDE.ort;
  if (/^land\b/i.test(l)) return 'Deutschland';
  if (/baujahr|erstzulassung/i.test(l)) return '2018';
  if (f.typ === 'date') {
    const d = new Date(Date.now() + 21 * 86400000);
    return d.toISOString().slice(0, 10);
  }
  if (f.typ === 'number' || f.typ === 'range') return f.min && Number(f.min) > 0 ? f.min : '1';
  if (f.tag === 'TEXTAREA') return 'Erfundene Prüfangabe aus dem Pflichttest FA-QA-01. Bitte nicht bearbeiten.';
  if (f.typ === 'text' || f.typ === '' || f.typ === 'search') return 'Prüfangabe FA-QA-01';
  return null;
}

/**
 * Setzt Vorgaben und füllt leere Pflichtfelder mit Standardwerten.
 * Vorgaben: Liste von Objekten
 *   { feld: /Label/, wert: 'Text' | RegExp (Option einer Auswahlliste) }
 *   { wahl: /Label der Option/, gruppe?: /Legende/ } – Radio oder Kästchen anschalten
 *   { aus: /Label/ } – Kästchen ausschalten
 *   { datei: /Label oder id/, pfade: [...] } – echte Datei hochladen (Galerie-Eingang)
 * Gibt die Zahl gesetzter Felder und eventuelle Fehler zurück.
 */
export async function fuellen(page, vorgaben = [], { standard = true, alleGruppen = false } = {}) {
  const fehler = [];
  let gesetzt = 0;
  let fs = await felder(page);
  const sel = (f) => page.locator(`[data-pf-idx="${f.idx}"]`);
  const klickeEingang = async (f) => {
    try { await sel(f).dispatchEvent('click'); } catch (e) { fehler.push(String(e.message).split('\n')[0]); }
    await pause(150);
  };
  for (const v of vorgaben) {
    try {
      if (v.wahl) {
        const f = fs.find((x) => (x.typ === 'radio' || x.typ === 'checkbox') && v.wahl.test(x.label) && (!v.gruppe || v.gruppe.test(x.gruppe) || v.gruppe.test(x.name)));
        if (!f) { if (!v.optional) fehler.push(`Option ${v.wahl} nicht gefunden`); continue; }
        if (!f.checked) { await klickeEingang(f); gesetzt += 1; }
      } else if (v.aus) {
        const f = fs.find((x) => x.typ === 'checkbox' && v.aus.test(x.label));
        if (f && f.checked) { await klickeEingang(f); gesetzt += 1; }
      } else if (v.datei) {
        const kandidaten = fs.filter((x) => x.typ === 'file' && !x.capture && (v.datei.test(x.id) || v.datei.test(x.label) || v.datei.test(x.name)));
        const f = kandidaten[v.nr ?? 0];
        if (!f) { if (!v.optional) fehler.push(`Upload ${v.datei} nicht gefunden`); continue; }
        await sel(f).setInputFiles(v.pfade);
        gesetzt += 1;
        await pause(300);
      } else if (v.feld) {
        const f = fs.find((x) => !['radio', 'checkbox', 'file'].includes(x.typ) && v.feld.test(x.label) && x.sichtbar);
        if (!f) { if (!v.optional) fehler.push(`Feld ${v.feld} nicht gefunden`); continue; }
        if (f.tag === 'SELECT') {
          const opt = v.wert instanceof RegExp ? f.optionen.find((o) => v.wert.test(o.text) && !o.disabled) : f.optionen.find((o) => o.wert === v.wert || o.text === v.wert);
          if (!opt) { fehler.push(`Option ${v.wert} in ${v.feld} nicht gefunden (${f.optionen.map((o) => o.text).slice(0, 8).join(', ')})`); continue; }
          await sel(f).selectOption(opt.wert);
        } else {
          await sel(f).fill(String(v.wert));
        }
        gesetzt += 1;
      }
    } catch (e) { fehler.push(String(e.message).split('\n')[0].slice(0, 200)); }
    fs = await felder(page);
  }
  if (!standard) return { gesetzt, fehler };
  fs = await felder(page);
  // Radiogruppen ohne Wahl: erste Option (nur Gruppen mit Namen)
  const gruppen = new Map();
  for (const f of fs) if (f.typ === 'radio' && f.name) gruppen.set(f.name, [...(gruppen.get(f.name) ?? []), f]);
  for (const mitglieder of gruppen.values()) {
    if (mitglieder.some((m) => m.checked)) continue;
    await klickeEingang(mitglieder[0]);
    gesetzt += 1;
  }
  if (alleGruppen) {
    const cb = new Map();
    for (const f of fs) if (f.typ === 'checkbox' && f.name && !ZUSTIMMUNG.test(f.label)) cb.set(f.name, [...(cb.get(f.name) ?? []), f]);
    for (const mitglieder of cb.values()) {
      if (mitglieder.some((m) => m.checked)) continue;
      await klickeEingang(mitglieder[0]);
      gesetzt += 1;
    }
  }
  fs = await felder(page);
  for (const f of fs) {
    try {
      if (f.typ === 'checkbox') {
        if (!f.checked && ZUSTIMMUNG.test(f.label) && !FREIWILLIG.test(f.label)) { await klickeEingang(f); gesetzt += 1; }
      } else if (f.tag === 'SELECT') {
        if (f.wert !== '' || FREIWILLIG.test(f.label)) continue;
        const i = f.optionen.findIndex((o, n) => n > 0 && o.wert !== '' && !o.disabled);
        if (i > 0) { await sel(f).selectOption({ index: i }); gesetzt += 1; }
      } else if (!['radio', 'file'].includes(f.typ) && f.wert === '' && f.sichtbar && (f.required || alleGruppen)) {
        const w = standardWert(f);
        if (w !== null) { await sel(f).fill(w); gesetzt += 1; }
      }
    } catch (e) { fehler.push(String(e.message).split('\n')[0].slice(0, 200)); }
  }
  return { gesetzt, fehler };
}

/** Testdatei je Upload-Kennung (id des Galerie-Eingangs). null = Feld auslassen (Zusatzfotos). */
export function dateiFuer(id) {
  if (/detail|zusatz|weitere/i.test(id)) return null;
  if (/fahrzeugschein|zulassung|versicherung|nachweis|dokument|beleg|ausweis|rechnung/i.test(id)) return DATEI.schein;
  if (/vorder/i.test(id)) return DATEI.vorne;
  if (/rueck/i.test(id)) return DATEI.hinten;
  if (/spitze|bart|profil/i.test(id)) return DATEI.bart;
  return DATEI.vorne;
}

/** Lädt in jedes noch leere Upload-Feld (Galerie-Eingang) die passende Testdatei über den echten Upload-Weg. */
export async function standardUploads(page) {
  const leer = await page.evaluate(() => [...document.querySelectorAll('main input[type="file"]:not([capture])')]
    .filter((e) => !e.disabled && (e.parentElement?.querySelectorAll('li').length ?? 0) === 0)
    .map((e) => e.id).filter(Boolean));
  let n = 0;
  for (const id of leer) {
    const d = dateiFuer(id);
    if (!d) continue;
    await page.locator(`[id="${id}"]`).setInputFiles(d);
    n += 1;
    await pause(250);
  }
  return n;
}

/** Wartet, bis keine Datei mehr „Wird hochgeladen …“ zeigt. Gibt { fertig, gespeichert, fehler } zurück. */
export async function uploadsAbwarten(page, ms = 30000) {
  await warteBis(async () => (await page.getByText('Wird hochgeladen …').count()) === 0, ms, 300);
  const gespeichert = await page.locator('main').getByText('Gespeichert', { exact: true }).count();
  const fehler = await page.evaluate(() => [...document.querySelectorAll('main li .text-danger')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean));
  return { gespeichert, fehler };
}

export function weiterKnopf(page) {
  return page.locator('main').getByRole('button', { name: /^Weiter\b/ }).first();
}
export function zurueckKnopf(page) {
  return page.locator('main').getByRole('button', { name: /^Zurück\b/ }).first();
}

/** Klickt „Weiter“ und wartet auf einen neuen Schrittitel. Gibt den neuen Titel zurück (oder null). */
export async function weiter(page) {
  const vorher = await schrittTitel(page);
  const k = weiterKnopf(page);
  if ((await k.count()) === 0 || !(await k.isEnabled().catch(() => false))) return null;
  await k.click();
  const neu = await warteBis(async () => (await schrittTitel(page)) !== vorher, 6000, 150);
  return neu ? schrittTitel(page) : null;
}

/** Sichtbare Fehlermeldungen in <main> (role=alert, aria-invalid-Beschreibungen, Klasse text-danger). */
export async function fehlermeldungen(page) {
  return page.evaluate(() => {
    const t = new Set();
    for (const e of document.querySelectorAll('main [role="alert"], main [aria-live="assertive"], main .text-danger, main [id$="-fehler"], main [id$="-error"]')) {
      const s = e.textContent.replace(/\s+/g, ' ').trim();
      if (s && e.getBoundingClientRect().height > 0) t.add(s.slice(0, 160));
    }
    return [...t];
  }).catch(() => []);
}

/**
 * Schritt für Schritt bis zum Absenden. vorgabenJeSchritt: Funktion(titel) → Vorgaben.
 * Gibt die Schritte zurück; klickt NIE den Absendeknopf.
 */
export async function bisZumEnde(page, vorgabenJeSchritt, { maxSchritte = 20, alleGruppen = false, beiSchritt = null, dateienAuto = true } = {}) {
  const schritte = [];
  for (let n = 0; n < maxSchritte; n += 1) {
    const titel = await schrittTitel(page);
    const v = vorgabenJeSchritt(titel) ?? [];
    const r = await fuellen(page, v, { alleGruppen });
    if (dateienAuto) await standardUploads(page);
    const up = await uploadsAbwarten(page);
    if (beiSchritt) await beiSchritt(titel);
    const k = weiterKnopf(page);
    if ((await k.count()) === 0 || !(await k.isVisible().catch(() => false))) {
      schritte.push({ titel, aktion: 'ende', fehler: r.fehler });
      break;
    }
    let bereit = await k.isEnabled().catch(() => false);
    const neu = bereit ? await weiter(page) : null;
    if (!neu) {
      // zweiter Versuch: alle Gruppen und freiwillige Pflichtfelder
      await fuellen(page, [], { alleGruppen: true });
      await uploadsAbwarten(page);
      bereit = await k.isEnabled().catch(() => false);
      const neu2 = bereit ? await weiter(page) : null;
      if (!neu2) {
        schritte.push({ titel, aktion: 'gesperrt', fehler: [...r.fehler, ...(await fehlermeldungen(page))], uploads: up });
        break;
      }
    }
    schritte.push({ titel, aktion: 'weiter', gesetzt: r.gesetzt, fehler: r.fehler, uploads: up.gespeichert });
  }
  return schritte;
}

/** Erster sichtbarer, bedienbarer Knopf, dessen Text passt (ohne Schrittanzeige mit aria-current). */
export async function knopf(page, muster, { auchGesperrt = false } = {}) {
  const k = page.locator('main').getByRole('button', { name: muster });
  const n = await k.count();
  let gesperrt = null;
  for (let i = 0; i < n; i += 1) {
    const e = k.nth(i);
    if (!(await e.isVisible().catch(() => false))) continue;
    if (await e.getAttribute('aria-current').catch(() => null)) continue;
    if (await e.isEnabled().catch(() => false)) return e;
    gesperrt ??= e;
  }
  return auchGesperrt ? gesperrt : null;
}

/** Vorgangsnummer (SM24-…) aus dem Text der Seite. */
export function nummerAus(text, art = '[A-Z]{1,3}') {
  return (new RegExp(`SM24-${art}-\\d{4}-\\d{3,6}`).exec(text ?? '') ?? [])[0] ?? null;
}

/* ---------- Admin ---------- */

export const ADMIN = {
  inhaber: { email: process.env.SM24_ADMIN_EMAIL ?? '', passwort: process.env.SM24_ADMIN_PASSWORT ?? '' },
  team: { email: process.env.SM24_TEAM_EMAIL ?? '', passwort: process.env.SM24_TEAM_PASSWORT ?? '' },
};

/** Meldet im Browser am Admin an (Formular unter /admin/login). Gibt die Seite zurück. */
export async function adminAnmelden(ctx, rolle = 'inhaber') {
  const z = ADMIN[rolle];
  if (!z?.email || !z?.passwort) throw new Error(`Testzugang ${rolle} fehlt (SM24_ADMIN_* / SM24_TEAM_* setzen)`);
  const page = await ctx.newPage();
  await page.goto(`${BASIS_URL}/admin/login`, { waitUntil: 'networkidle' });
  await page.locator('input[name="email"], input#field-email').first().fill(z.email);
  await page.locator('input[name="password"], input#field-password').first().fill(z.passwort);
  await page.getByRole('button', { name: /Anmelden|Login/i }).first().click();
  const ok = await warteBis(async () => !/\/admin\/login/.test(page.url()) && (await page.locator('nav, .dashboard, [class*="dashboard"]').count()) > 0, 20000, 300);
  if (!ok) throw new Error(`Anmeldung ${rolle} fehlgeschlagen (${page.url()})`);
  return page;
}

/**
 * REST mit der Sitzung des angemeldeten Admin-Browsers. Läuft als fetch IN der Seite: Das Anmelde-Cookie ist
 * im Produktionsbuild „Secure“ und erreicht nur den Browser selbst, nicht page.request.
 */
export async function api(page, pfad, { methode = 'GET', koerper } = {}) {
  return page.evaluate(async ({ url, methode, koerper }) => {
    const r = await fetch(url, {
      method: methode,
      credentials: 'include',
      headers: koerper ? { 'Content-Type': 'application/json' } : {},
      body: koerper ? JSON.stringify(koerper) : undefined,
    });
    let daten = null;
    try { daten = await r.json(); } catch { /* kein JSON */ }
    return { status: r.status, daten };
  }, { url: `${BASIS_URL}/api/${pfad}`, methode, koerper });
}

export async function vorgangPerNummer(page, nummer) {
  const { daten } = await api(page, `vorgaenge?where[nummer][equals]=${encodeURIComponent(nummer)}&depth=1&limit=1`);
  return daten?.docs?.[0] ?? null;
}

/** Neuester Vorgang mit der Prüf-Mailadresse und optional Bereich/Art. */
export async function neuesterVorgang(page, { email = KUNDE.email, seit, bereich, art } = {}) {
  const q = [`where[kontakt.email][equals]=${encodeURIComponent(email)}`, 'sort=-createdAt', 'limit=5', 'depth=1'];
  if (bereich) q.push(`where[bereich][equals]=${bereich}`);
  if (art) q.push(`where[art][equals]=${art}`);
  if (seit) q.push(`where[createdAt][greater_than]=${encodeURIComponent(seit)}`);
  const { daten } = await api(page, `vorgaenge?${q.join('&')}`);
  return daten?.docs?.[0] ?? null;
}

/** Öffnet den Vorgang in der Bearbeitungsansicht und gibt den sichtbaren Text zurück. */
export async function vorgangImAdmin(page, id) {
  await page.goto(`${BASIS_URL}/admin/collections/vorgaenge/${id}`, { waitUntil: 'networkidle' });
  await warteBis(async () => (await page.locator('input#field-nummer, [id*="field-nummer"]').count()) > 0, 15000, 300);
  await pause(600);
  return page.evaluate(() => document.body.innerText);
}

/** Alle Werte (Felder und Zusammenfassung) eines Vorgangs als flacher Text für Vergleiche. */
export function vorgangText(doc) {
  return JSON.stringify(doc ?? {});
}
