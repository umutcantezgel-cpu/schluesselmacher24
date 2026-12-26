const { chromium } = require('playwright');
const S = [['start', '/'], ['zylinder', '/gleichschliessende-zylinder'], ['auto', '/autoschluessel'], ['bks', '/bks-pz-88'], ['einsenden', '/schluessel-einschicken'], ['check', '/sicherheitstechnik/sicherheitscheck'], ['anlage', '/schliessanlagen'], ['code', '/schluessel-nach-code']];
(async () => { const b = await chromium.launch(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'de-DE', reducedMotion: 'reduce' });
 for (const [n, u] of S) { const p = await c.newPage(); const r = await p.goto('https://www.schluesselmacher24.de' + u, { waitUntil: 'load', timeout: 40000 }).catch((e) => null); await p.waitForTimeout(2200);
  const k = p.getByRole('button', { name: /Nur notwendige|Ablehnen/i }).first(); if (await k.count()) await k.click({ timeout: 2000 }).catch(() => {});
  for (let y = 0; y < 2600; y += 450) { await p.evaluate((y) => scrollTo(0, y), y); await p.waitForTimeout(130); } await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(250);
  await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if (s.position === 'fixed') e.style.setProperty('display', 'none', 'important'); else if (s.position === 'sticky') e.style.setProperty('position', 'relative', 'important'); } });
  await p.screenshot({ path: `${__dirname}/s-${n}.jpg`, type: 'jpeg', quality: 90, clip: { x: 0, y: 0, width: 390, height: 2300 }, fullPage: true }); console.log(n, r && r.status(), p.url(), await p.title()); await p.close(); }
 await b.close(); })();
