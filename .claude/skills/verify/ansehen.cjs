// Browserblick für den Skill „verify“: jede Route bei 390 und 1440 px laden, Status, Konsolenfehler und
// seitliches Scrollen prüfen, ganzseitiges Bildschirmfoto ablegen. Gibt am Ende eine Zeile „verify-browser: …“ aus.
// Aufruf: BASIS=http://localhost:3000 ORDNER=/pfad node .claude/skills/verify/ansehen.cjs / /shop /ki-berater
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const BASIS = (process.env.BASIS || 'http://localhost:3000').replace(/\/$/, '');
const ORDNER = process.env.ORDNER || '/tmp/verify';
const ROUTEN = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];
const BREITEN = [390, 1440];

(async () => {
  fs.mkdirSync(ORDNER, { recursive: true });
  const browser = await chromium.launch();
  const maengel = [];
  for (const breite of BREITEN) {
    const ctx = await browser.newContext({
      viewport: { width: breite, height: breite < 800 ? 844 : 900 },
      isMobile: breite < 800,
      hasTouch: breite < 800,
      deviceScaleFactor: 1,
      locale: 'de-DE',
    });
    for (const route of ROUTEN) {
      const page = await ctx.newPage();
      const fehler = [];
      page.on('console', (m) => m.type() === 'error' && fehler.push(m.text().slice(0, 200)));
      page.on('pageerror', (e) => fehler.push(String(e).slice(0, 200)));
      const antwort = await page.goto(BASIS + route, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => e);
      const status = antwort && typeof antwort.status === 'function' ? antwort.status() : String(antwort).slice(0, 120);
      // Einblendungen beim Scrollen auslösen, dann zurück nach oben.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await page.waitForTimeout(400);
      const ueberlauf = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      const name = `${breite}${route.replace(/[^a-z0-9]+/gi, '-').replace(/-$/, '') || '-start'}.png`;
      await page.screenshot({ path: path.join(ORDNER, name), fullPage: true });
      const zeile = `${breite} ${route}: Status ${status}, Überlauf ${ueberlauf}px, Konsole ${fehler.length}`;
      console.log(zeile);
      fehler.forEach((f) => console.log(`   ${f}`));
      if (status !== 200 || ueberlauf > 0 || fehler.length) maengel.push(zeile);
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
  console.log(
    `verify-browser: ${ROUTEN.length * BREITEN.length} Ansichten, ${maengel.length} Mängel, Fotos in ${ORDNER}`,
  );
  process.exit(maengel.length ? 1 : 0);
})();
