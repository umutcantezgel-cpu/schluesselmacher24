// Einwilligungsablauf von Google Analytics im Browser prüfen (A-170), bei 390 und 1440 px.
// Lokal: Build mit erfundener Mess-ID, z. B.
//   SM24_INDEXIERUNG=an _werkstatt/ausbau/werkzeuge/sicher.sh --json -- env NEXT_PUBLIC_GA_MEASUREMENT_ID=G-TEST1234 npm run build
//   _werkstatt/ausbau/werkzeuge/server.sh neu && node _werkstatt/ausbau/werkzeuge/livegang/einwilligung.cjs
// Produktion, nachdem der Inhaber seine Mess-ID gesetzt hat:
//   MESS_ID=G-… BASIS=https://www.schluesselmacher24.de node _werkstatt/ausbau/werkzeuge/livegang/einwilligung.cjs
// Jeder Abruf zu Google wird abgefangen und abgebrochen: Es entstehen keine Messdaten.
const { chromium } = require('playwright');
const fs = require('fs');
const BASIS = process.env.BASIS || 'http://localhost:3000';
const ORDNER = process.env.ORDNER || '/tmp/sm24-einwilligung';
fs.mkdirSync(ORDNER, { recursive: true });
const ID = process.env.MESS_ID || 'G-TEST1234';
const befunde = [];
const pruef = (ok, text) => { befunde.push(`${ok ? 'OK  ' : 'FEHL'} ${text}`); };

async function kontext(browser, breite) {
  const ctx = await browser.newContext({ viewport: { width: breite, height: breite < 768 ? 844 : 900 } });
  const google = [];
  await ctx.route(/googletagmanager\.com|google-analytics\.com|analytics\.google\.com/, (route) => {
    google.push(route.request().url());
    return route.abort();
  });
  await ctx.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  const page = await ctx.newPage();
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(String(e)));
  return { ctx, page, google, fehler };
}

const banner = (page) => page.getByRole('region', { name: 'Statistik erlauben?' });
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch();
  for (const breite of [390, 1440]) {
    const tag = `${breite}`;
    // 1. Erster Besuch: Hinweis sichtbar, kein Google-Abruf.
    let { ctx, page, google, fehler } = await kontext(browser, breite);
    await page.goto(`${BASIS}/`, { waitUntil: 'networkidle' });
    await pause(1200);
    pruef(google.length === 0, `${tag} erster Besuch ohne Google-Abruf (${google.length})`);
    const sichtbar = await banner(page).isVisible();
    pruef(sichtbar, `${tag} Hinweis sichtbar`);
    await page.screenshot({ path: `${ORDNER}/${tag}-hinweis.png` });
    // Verdeckung: Liegen „Ablehnen“ und „Erlauben“ frei (oberstes Element am Mittelpunkt)?
    for (const name of ['Ablehnen', 'Erlauben']) {
      const knopf = banner(page).getByRole('button', { name });
      const frei = await knopf.evaluate((el) => {
        const r = el.getBoundingClientRect();
        const oben = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return el === oben || el.contains(oben);
      });
      pruef(frei, `${tag} Knopf „${name}“ frei bedienbar`);
    }
    const dl0 = await page.evaluate(() => (window.dataLayer || []).map((a) => Array.from(a)));
    pruef(dl0.length > 0 && dl0[0][0] === 'consent' && dl0[0][1] === 'default' && dl0[0][2].analytics_storage === 'denied',
      `${tag} Consent Mode Standard „denied“ als erster Befehl`);
    pruef(!dl0.some((a) => a[0] === 'config' || a[0] === 'event'), `${tag} vor Einwilligung kein config/event`);

    // 2. Ablehnen: Hinweis weg, kein Abruf, auch nach Neuladen.
    await banner(page).getByRole('button', { name: 'Ablehnen' }).click();
    await pause(800);
    pruef(!(await banner(page).isVisible().catch(() => false)), `${tag} Hinweis nach Ablehnen weg`);
    await page.reload({ waitUntil: 'networkidle' });
    await pause(800);
    pruef(!(await banner(page).isVisible().catch(() => false)), `${tag} Ablehnung bleibt nach Neuladen`);
    pruef(google.length === 0, `${tag} nach Ablehnen kein Google-Abruf (${google.length})`);
    const cookies0 = await ctx.cookies();
    pruef(cookies0.length === 0, `${tag} keine Cookies nach Ablehnen (${cookies0.map((c) => c.name).join(',')})`);
    pruef(fehler.length === 0, `${tag} keine Seitenfehler (${fehler.join(' | ')})`);
    await ctx.close();

    // 3. Erlauben: gtag.js wird angefragt (abgefangen), Seitenaufruf ohne Query, keine CSP-Verletzung.
    ({ ctx, page, google, fehler } = await kontext(browser, breite));
    await page.goto(`${BASIS}/?t=geheim123`, { waitUntil: 'networkidle' });
    await pause(800);
    await banner(page).getByRole('button', { name: 'Erlauben' }).click();
    await pause(1500);
    pruef(google.some((u) => u.includes(`/gtag/js?id=${ID}`)), `${tag} nach Erlauben gtag.js angefragt (${google.length})`);
    const dl1 = await page.evaluate(() => (window.dataLayer || []).map((a) => JSON.parse(JSON.stringify(Array.from(a)))));
    const update = dl1.find((a) => a[0] === 'consent' && a[1] === 'update');
    pruef(update && update[2].analytics_storage === 'granted', `${tag} Consent-Update „granted“`);
    const pv = dl1.filter((a) => a[0] === 'event' && a[1] === 'page_view');
    pruef(pv.length === 1 && !JSON.stringify(pv).includes('geheim123'), `${tag} ein Seitenaufruf ohne Query (${JSON.stringify(pv[0]?.[2] ?? null)})`);
    const cfg = dl1.find((a) => a[0] === 'config');
    pruef(cfg && cfg[2].send_page_view === false && !JSON.stringify(cfg).includes('geheim123'), `${tag} config ohne automatischen Seitenaufruf und ohne Query`);
    const csp = await page.evaluate(() => window.__csp);
    pruef(csp.length === 0, `${tag} keine CSP-Verletzung (${csp.join(' | ')})`);
    // Privater Pfad: Messung aus.
    const vorher = google.length;
    await page.goto(`${BASIS}/bestellung/SM24-TEST?t=geheim456`, { waitUntil: 'networkidle' });
    await pause(1000);
    const privat = await page.evaluate((id) => ({
      aus: window[`ga-disable-${id}`] === true,
      pv: (window.dataLayer || []).map((a) => JSON.stringify(Array.from(a))).filter((s) => s.includes('page_view')),
    }), ID);
    pruef(privat.aus && !privat.pv.some((s) => s.includes('geheim456') || s.includes('/bestellung')), `${tag} privater Pfad ohne Messung (aus=${privat.aus}, pv=${privat.pv.length})`);
    pruef(!google.slice(vorher).some((u) => u.includes('geheim456')), `${tag} kein Link-Schlüssel in Google-Abrufen`);
    await page.screenshot({ path: `${ORDNER}/${tag}-privat.png` });

    // 4. Widerruf über „Gespeicherte Daten löschen“: Einwilligung weg, _ga-Cookies gelöscht, Hinweis fragt neu.
    await ctx.addCookies([
      { name: '_ga', value: 'GA1.1.1.1', url: BASIS },
      { name: '_ga_TEST1234', value: 'GS1.1.1', url: BASIS },
    ]);
    await page.goto(`${BASIS}/rechtliches/cookie-einstellungen`, { waitUntil: 'networkidle' });
    await pause(800);
    await page.screenshot({ path: `${ORDNER}/${tag}-einstellungen.png`, fullPage: true });
    await page.getByRole('button', { name: /Gespeicherte Daten löschen/ }).click();
    await pause(1200);
    const rest = (await ctx.cookies()).map((c) => c.name).filter((n) => n.startsWith('_ga'));
    pruef(rest.length === 0, `${tag} Widerruf löscht _ga-Cookies (${rest.join(',')})`);
    const gespeichert = await page.evaluate(() => localStorage.getItem('sm24-cookie-einwilligung'));
    pruef(gespeichert === null, `${tag} Einwilligung nach Löschen entfernt`);
    await page.goto(`${BASIS}/`, { waitUntil: 'networkidle' });
    await pause(1000);
    pruef(await banner(page).isVisible(), `${tag} Hinweis fragt nach Widerruf erneut`);
    // Datenschutzerklärung nennt den Dienst, wenn er eingebunden ist.
    await page.goto(`${BASIS}/rechtliches/datenschutz`, { waitUntil: 'domcontentloaded' });
    const text = await page.locator('main').innerText();
    pruef(/Google Analytics/.test(text), `${tag} Datenschutzerklärung nennt Google Analytics`);
    pruef(fehler.length === 0, `${tag} keine Seitenfehler (${fehler.join(' | ')})`);
    await ctx.close();
  }
  await browser.close();
  const bericht = befunde.join('\n');
  fs.writeFileSync(`${ORDNER}/bericht.txt`, bericht + '\n');
  console.log(bericht);
  console.log(`\n${befunde.filter((b) => b.startsWith('FEHL')).length} Fehler von ${befunde.length}`);
})().catch((e) => { console.error(e); process.exit(1); });
