// Browserblick für den Skill „verify“: jede Route bei 390 und 1440 px laden, Status, Konsolenfehler, Konsolenwarnungen,
// seitliches Scrollen und Sichtprüfung (abgeschnittener Text, überlappende Bedienelemente) prüfen, ganzseitiges
// Bildschirmfoto ablegen. Gibt am Ende eine Zeile „verify-browser: …“ aus.
// Aufruf: BASIS=http://localhost:3000 ORDNER=/pfad node .claude/skills/verify/ansehen.cjs / /shop /ki-berater
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { sichtpruefung } = require('../../../_werkstatt/ausbau/werkzeuge/livegang/browser/sichtpruefung.cjs');

const BASIS = (process.env.BASIS || 'http://localhost:3000').replace(/\/$/, '');
const ORDNER = process.env.ORDNER || '/tmp/verify';
const ROUTEN = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];
const BREITEN = [390, 1440];
// Konsolenwarnungen, die kein Mangel sind. Jeder Eintrag begründet sich selbst; eine Pauschale gibt es nicht.
const WARNUNG_IGNORIERT = [];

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
      const warnungen = [];
      page.on('console', (m) => {
        if (m.type() === 'error') fehler.push(m.text().slice(0, 200));
        if (m.type() === 'warning' && !WARNUNG_IGNORIERT.some((muster) => muster.test(m.text()))) warnungen.push(m.text().slice(0, 200));
      });
      page.on('pageerror', (e) => fehler.push(String(e).slice(0, 200)));
      const antwort = await page.goto(BASIS + route, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => e);
      const status = antwort && typeof antwort.status === 'function' ? antwort.status() : String(antwort).slice(0, 120);
      // Einblendungen beim Scrollen auslösen, dann zurück nach oben. „instant“, weil das weiche Scrollen der Seite sonst
      // nicht nachkommt und lange Seiten unten nie angerollt werden.
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo({ top: y, behavior: 'instant' });
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
      const ueberlaufMessen = () =>
        page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      // Zweimal messen: direkt nach dem Durchrollen und nach 1500 ms, weil Einblendungen rund 1 s nachlaufen (vorher
      // zeigen Foto und Messung den leeren Zustand). Das Maximum zählt.
      const ueberlaufSofort = await ueberlaufMessen();
      await page.waitForTimeout(1500);
      const ueberlauf = Math.max(ueberlaufSofort, await ueberlaufMessen());
      const name = `${breite}${route.replace(/[^a-z0-9]+/gi, '-').replace(/-$/, '') || '-start'}.png`;
      // Das Foto kommt vor der Sichtprüfung: Die setzt wartende Einblendungen ans Ende und würde eine hängende verdecken.
      await page.screenshot({ path: path.join(ORDNER, name), fullPage: true });
      const { abgeschnitten, ueberlappung } = await sichtpruefung(page);
      const zeile = `${breite} ${route}: Status ${status}, Überlauf ${ueberlauf}px, Konsole ${fehler.length}, Warnung ${warnungen.length}, abg ${abgeschnitten.length}, überl ${ueberlappung.length}`;
      console.log(zeile);
      fehler.forEach((f) => console.log(`   ${f}`));
      warnungen.forEach((w) => console.log(`   Warnung: ${w}`));
      abgeschnitten.forEach((t) => console.log(`   abgeschnitten: ${t}`));
      ueberlappung.forEach((t) => console.log(`   überlappt: ${t}`));
      const mangel = status !== 200 || ueberlauf > 0 || fehler.length || warnungen.length || abgeschnitten.length || ueberlappung.length;
      if (mangel) maengel.push(zeile);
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
