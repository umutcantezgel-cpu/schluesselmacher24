// Kaufweg BKS PZ88 mit Zusatzschlüsseln (A-129, E-01) bei 390 und 1440 px: 31/40 VS mit 2 Zusatzschlüsseln und eine
// zweite Position ohne Zusatz, dann Warenkorb und Kassenübersicht. Erwartet nach der Liste vom 11.12.2026 (mit
// Gefahrenfunktion): 27,90 € + 2 × 7,90 € = 43,70 €, Warenkorb 71,60 €, Kasse mit „+ 2 Zusatzschlüssel je Stück“. Die Gefahrenfunktion ist immer
// dabei (REQ-23, Text statt Auswahl). Der Hinweis „3 Schlüssel je Zylinder sind im Preis enthalten“ (E-01) wird ausgegeben.
// Füllt kein Formular aus, schickt nie etwas ab. Aufruf: BASIS=… node kaufweg-pz88.cjs
const { chromium } = require('playwright');
const BASIS = process.env.BASIS || 'http://localhost:3000';
const preisJeStueck = (text) => (text.match(/([\d.]+,\d{2}\s?€)\s*je Stück/) || [])[1];
const inklusive = (text) => (text.match(/(\d+) Schlüssel je Zylinder sind im Preis enthalten/) || [])[1];
(async () => {
  const b = await chromium.launch();
  for (const breite of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: breite, height: 900 } });
    const p = await ctx.newPage();
    const fehler = [];
    p.on('console', (m) => m.type() === 'error' && fehler.push(m.text().slice(0, 140)));
    p.on('pageerror', (e) => fehler.push(e.message.slice(0, 140)));
    await p.goto(BASIS + '/bks-pz-88?groesse=31-31', { waitUntil: 'networkidle' });
    const text31 = await p.locator('main').innerText();
    console.log(breite, '31/31', preisJeStueck(text31), '| Gefahrenfunktion immer dabei:', text31.includes('Gefahrenfunktion: beidseitig, immer dabei'));
    await p.goto(BASIS + '/bks-pz-88?groesse=31-40', { waitUntil: 'networkidle' });
    const feld = p.getByLabel('3. Zusatzschlüssel');
    console.log(breite, 'Optionen', (await feld.locator('option').allInnerTexts()).length, '| E-01 inklusive:', inklusive(await p.locator('main').innerText()));
    await feld.selectOption('2');
    await p.waitForTimeout(300);
    console.log(breite, '31/40 + 2 Zusatzschlüssel', preisJeStueck(await p.locator('main').innerText()));
    await p.getByRole('button', { name: /In den Warenkorb/ }).first().click();
    await p.waitForTimeout(800);
    await feld.selectOption('0');
    await p.waitForTimeout(200);
    await p.getByRole('button', { name: /In den Warenkorb/ }).first().click();
    await p.waitForTimeout(800);
    await p.goto(BASIS + '/warenkorb', { waitUntil: 'networkidle' });
    const korb = await p.locator('main').innerText();
    console.log(breite, 'Warenkorb', (korb.match(/\d+ Zusatzschlüssel je Stück[^\n]*/) || [''])[0], '|', (korb.match(/Zwischensumme[^\n]*\n?[^\n]*/) || [''])[0].replace(/\n/g, ' '));
    const ueber = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
    await p.goto(BASIS + '/kasse', { waitUntil: 'networkidle' });
    const kasse = await p.locator('main').innerText();
    console.log(breite, 'Kasse', (kasse.match(/BKS PZ88[^\n]*(\n[^\n]*){0,2}/g) || []).map((s) => s.replace(/\n/g, ' ')).join(' || ').slice(0, 400));
    console.log(breite, 'überlauf', ueber, '| fehler', fehler.length, fehler[0] || '');
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
