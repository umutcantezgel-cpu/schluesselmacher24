// Rundgang über acht Kernseiten bei 390 und 1440 px (A-129): Status, Weiterleitung, h1, Überlauf, kaputte Bilder,
// Konsolenfehler; dazu der Kaufweg PZ88 31/40 bis in den Warenkorb. Nur lesend, schickt nie etwas ab.
// Aufruf: BASIS=https://www.schluesselmacher24.de node seiten.cjs   (ohne BASIS: http://localhost:3000)
const { chromium } = require('playwright');
const BASIS = process.env.BASIS || 'http://localhost:3000';
const SEITEN = ['/', '/shop', '/artikel', '/bks-pz-88', '/artikel/abus-ec550', '/artikel/burg-waechter-key-safe-30-sb', '/artikel/bks-pz88-profilzylinder', '/ki-berater'];
(async () => {
  const b = await chromium.launch();
  for (const breite of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: breite, height: 900 } });
    for (const pfad of SEITEN) {
      const p = await ctx.newPage();
      const fehler = [];
      p.on('console', (m) => m.type() === 'error' && fehler.push(m.text().slice(0, 120)));
      p.on('pageerror', (e) => fehler.push(e.message.slice(0, 120)));
      const r = await p.goto(BASIS + pfad, { waitUntil: 'networkidle' });
      const info = await p.evaluate(() => ({
        url: location.pathname,
        ueberlauf: document.documentElement.scrollWidth > innerWidth + 1,
        kaputt: [...document.images].filter((i) => i.complete && i.naturalWidth === 0 && i.loading !== 'lazy').length,
        h1: document.querySelector('h1')?.textContent?.trim().slice(0, 50),
      }));
      console.log(breite, pfad, r.status(), '→', info.url, '| h1:', info.h1, '| überlauf', info.ueberlauf, '| kaputt', info.kaputt, '| fehler', fehler.length, fehler[0] || '');
      await p.close();
    }
    await ctx.close();
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
