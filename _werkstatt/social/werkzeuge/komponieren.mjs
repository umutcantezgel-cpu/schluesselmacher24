// Setzt aus Gemini-Master (3:4) und Plan die fertigen Post-Bilder: Feed 1080×1350, Story 1080×1920,
// Google 1200×900, Karussell-Folien 1080×1350 und Karussell-PDF für LinkedIn.
//   node werkzeuge/komponieren.mjs [ID …]     (ohne ID: alle Plätze mit Master in eingang/)
// Master: eingang/<ID>.png|jpg|webp · Ausgabe: bilder/<ID>/ · Schrift und Logo aus vorlagen/.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const { chromium } = createRequire(import.meta.url)('playwright') // global installiert (NODE_PATH)
const SOCIAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const lies = (p) => JSON.parse(fs.readFileSync(path.join(SOCIAL, p), 'utf8'))
const plan = lies('plan/plan-2027-q1.json').posts
const fakten = lies('daten/marke.json').fakten
const V = pathToFileURL(path.join(SOCIAL, 'vorlagen')).href
const F = { dunkel: '#0B0F13', grau: '#424850', hell: '#C3C8CD', weiss: '#F6F7F9', rot: '#D0242B' }
const SERIE = {
  ratgeber: 'Ratgeber', lexikon: 'Lexikon', 'so-gehts': 'So geht’s', 'auto-wissen': 'Auto-Wissen', 'sicher-wochenende': 'Sicher ins Wochenende',
  'mythos-fakt': 'Gut zu wissen', leistung: 'Leistung', 'auto-leistung': 'Autoschlüssel', branche: 'Branchen', 'norm-erklaert': 'Norm erklärt',
  'system-erklaert': 'System erklärt', vertrauen: 'So arbeiten wir', region: 'Unsere Region', quiz: 'Quiz', saison: 'Saison',
  werkstatt: 'Aus der Werkstatt', 'gute-frage': 'Gute Frage', anlass: '',
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
// Weiche Trennstellen an den Fugen langer Fachwörter, damit Titel auch in schmalen Spalten umbrechen
// (General·haupt·schlüssel·anlage); ohne Umbruch bleiben sie unsichtbar.
const FUGEN = ['schlüssel', 'schloss', 'schlösser', 'anlagen', 'anlage', 'haupt', 'nachweis', 'verriegelung', 'kasten', 'sicherheit',
  'sicherung', 'schnittstelle', 'kontrolle', 'riegel', 'zusatz', 'rosette', 'seiten', 'klasse', 'fernbedienung', 'anleitung',
  'gehäuse', 'mechanische', 'schließende', 'konzept', 'konfigurator', 'vorrichtungen', 'anhänger']
const trenn = (s) => esc(s).replace(/[A-Za-zÄÖÜäöüß]{14,}/g, (w) =>
  FUGEN.reduce((r, f) => r.replace(new RegExp(`(?<=[a-zäöüß]{3})(?<!\\u00AD[a-zäöüß]{0,3})(${f})(?=\\u00AD|[a-zäöüß]{3}|$)`, 'gi'), '\u00AD$1'), w))
const serie = (p) => p.anlass || SERIE[p.serie] || SERIE[p.serie.split('-')[0]] || ''

const kopf = (b, h) => `<!doctype html><html lang="de"><head><meta charset="utf-8"><style>
@font-face{font-family:Saira;src:url(${V}/schriften/saira-latin.woff2) format("woff2");font-weight:100 900;font-stretch:50% 125%;unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212}
@font-face{font-family:Saira;src:url(${V}/schriften/saira-latin-ext.woff2) format("woff2");font-weight:100 900;font-stretch:50% 125%;unicode-range:U+0100-024F,U+1E00-1EFF}
@font-face{font-family:"DM Sans";src:url(${V}/schriften/dmsans-latin.woff2) format("woff2");font-weight:100 1000;unicode-range:U+0000-00FF,U+2000-206F,U+20AC,U+2122,U+2212}
@font-face{font-family:"DM Sans";src:url(${V}/schriften/dmsans-latin-ext.woff2) format("woff2");font-weight:100 1000;unicode-range:U+0100-024F,U+1E00-1EFF}
*{box-sizing:border-box;margin:0;padding:0;hyphens:manual}
html,body{width:${b}px;height:${h}px;overflow:hidden;background:${F.dunkel};color:${F.weiss};font-family:"DM Sans",sans-serif}
.foto{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.titel{font-family:Saira;font-stretch:68%;font-weight:700;line-height:.95;letter-spacing:-.005em;text-wrap:balance}
.kicker{font-weight:600;text-transform:uppercase;letter-spacing:.14em;color:${F.hell};display:flex;align-items:center;gap:18px}
.kicker:before{content:"";width:44px;height:5px;background:${F.rot}}
.marke{display:flex;align-items:center;gap:18px;font-weight:600;color:${F.weiss}}
.marke img{display:block}
.ki{position:absolute;font-size:20px;letter-spacing:.02em;color:${F.weiss};background:rgba(11,15,19,.72);padding:8px 14px;border-radius:3px}
</style></head><body>`

const scrim = { links: 'to right', rechts: 'to left', oben: 'to bottom', unten: 'to top' }
const fokus = { links: '70% 50%', rechts: '30% 50%', oben: '50% 75%', unten: '50% 25%' }
const markeHtml = (gr) => `<div class="marke" style="font-size:${gr * 0.3}px"><img src="${V}/logo-brand-dunkel.svg" width="${gr}" height="${gr}" alt="">Schlüssel Schmiede Wetzlar</div>`

function feed(p, bild, zaehler = '') {
  const z = p.textzone, quer = z === 'links' || z === 'rechts'
  const block = quer
    ? `left:${z === 'links' ? 72 : 1080 - 72 - 520}px;width:520px;top:0;bottom:0;justify-content:center`
    : `left:72px;right:72px;${z === 'oben' ? 'top' : 'bottom'}:96px`
  const ki = z === 'unten' ? 'top:40px;right:40px' : 'bottom:40px;right:40px'
  const stufen = quer ? '0%,rgba(11,15,19,.9) 34%,rgba(11,15,19,.55) 56%,rgba(11,15,19,0) 76%' : '0%,rgba(11,15,19,.85) 30%,rgba(11,15,19,.4) 50%,rgba(11,15,19,0) 66%'
  return kopf(1080, 1350) + `<img class="foto" src="${bild}" style="object-position:${fokus[z]}" alt="">
<div style="position:absolute;inset:0;background:linear-gradient(${scrim[z]},rgba(11,15,19,.92) ${stufen})"></div>
<div style="position:absolute;${block};display:flex;flex-direction:column;gap:30px">
 ${markeHtml(104)}
 ${serie(p) ? `<div class="kicker" style="font-size:24px">${esc(serie(p))}</div>` : ''}
 <div class="titel" style="font-size:${p.headline.length > 30 ? 92 : 108}px">${trenn(p.headline)}</div>
 <div style="font-size:34px;line-height:1.3;color:${F.hell};max-width:880px">${esc(p.unterzeile)}</div>
 ${zaehler ? `<div style="font-size:24px;color:${F.hell};letter-spacing:.1em">${zaehler}</div>` : ''}
</div><div class="ki" style="${ki}">${esc(fakten.ki_hinweis.wert)}</div></body></html>`
}

// Story 1080×1920: das ganze 3:4-Foto (1080×1440) liegt auf der ruhigen Seite gegenüber dem Text, darunter eine
// unscharfe, abgedunkelte Fassung als Grund. Text bleibt aus den Bedienzonen (oben 250 px, unten 300 px).
function story(p, bild) {
  const z = p.textzone, quer = z === 'links' || z === 'rechts'
  const oben = { oben: 480, unten: 0 }[z] ?? 240
  const block = quer
    ? `left:${z === 'links' ? 64 : 1080 - 64 - 500}px;width:500px;top:${oben}px;height:1440px;justify-content:center`
    : z === 'oben' ? 'left:80px;right:80px;top:260px' : 'left:80px;right:80px;bottom:300px'
  const stufen = quer ? '0%,rgba(11,15,19,.9) 34%,rgba(11,15,19,.55) 56%,rgba(11,15,19,0) 76%' : '0%,rgba(11,15,19,.75) 30%,rgba(11,15,19,0) 55%'
  // Weiche Bildkante zur Textseite hin, damit keine harte Linie durch den Titel läuft
  const maske = ';-webkit-mask-image:linear-gradient(to bottom,' + (quer ? 'transparent 0,#000 160px,#000 1280px,transparent 100%)'
    : z === 'oben' ? 'transparent 0,#000 320px)' : '#000 0,#000 1120px,transparent 100%)')
  return kopf(1080, 1920) + `<img class="foto" src="${bild}" style="filter:blur(40px) brightness(.45);transform:scale(1.15)" alt="">
<img src="${bild}" style="position:absolute;left:0;top:${oben}px;width:1080px;height:1440px;object-fit:cover${maske}" alt="">
<div style="position:absolute;inset:0;background:linear-gradient(${scrim[z]},rgba(11,15,19,.95) ${stufen})"></div>
<div style="position:absolute;${block};display:flex;flex-direction:column;gap:34px">
 ${markeHtml(quer ? 80 : 96)}
 ${serie(p) ? `<div class="kicker" style="font-size:28px">${esc(serie(p))}</div>` : ''}
 <div class="titel" style="font-size:${quer ? 84 : 104}px">${trenn(p.story_text)}</div>
</div><div class="ki" style="${z === 'oben' ? 'bottom:300px' : 'top:270px'};right:60px">${esc(fakten.ki_hinweis.wert)}</div></body></html>`
}

function google(p, bild) {
  return kopf(1200, 900) + `<img src="${bild}" style="position:absolute;left:0;top:0;width:690px;height:900px;object-fit:cover;object-position:${fokus[p.textzone]}" alt="">
<div class="ki" style="left:24px;bottom:24px">${esc(fakten.ki_hinweis.wert)}</div>
<div style="position:absolute;left:690px;right:0;top:0;bottom:0;padding:64px 56px;display:flex;flex-direction:column;justify-content:space-between;border-left:6px solid ${F.rot}">
 ${markeHtml(72)}
 <div style="display:flex;flex-direction:column;gap:26px">
  ${serie(p) ? `<div class="kicker" style="font-size:20px">${esc(serie(p))}</div>` : ''}
  <div class="titel" style="font-size:72px">${trenn(p.headline)}</div>
  <div style="font-size:26px;line-height:1.35;color:${F.hell}">${esc(p.unterzeile)}</div>
 </div>
 <div style="font-size:24px;line-height:1.5;color:${F.hell}">Telefon ${esc(fakten.telefon.wert)}<br>${esc(fakten.laden.wert)}</div>
</div></body></html>`
}

function folie(p, bild, s, i, n) {
  return kopf(1080, 1350) + `<img src="${bild}" style="position:absolute;left:0;top:0;width:1080px;height:460px;object-fit:cover;object-position:${fokus[p.textzone]}" alt="">
<div style="position:absolute;left:0;right:0;top:0;height:460px;background:linear-gradient(to bottom,rgba(11,15,19,0) 40%,${F.dunkel} 100%)"></div>
<div class="ki" style="top:32px;right:32px">${esc(fakten.ki_hinweis.wert)}</div>
<div style="position:absolute;left:80px;right:80px;top:500px;bottom:150px;display:flex;flex-direction:column;gap:40px">
 <div class="kicker" style="font-size:24px">${trenn(p.headline)}</div>
 <div class="titel" style="font-size:96px">${trenn(s.titel)}</div>
 <div style="font-size:42px;line-height:1.38;color:${F.weiss}">${esc(s.text)}</div>
</div>
<div style="position:absolute;left:80px;right:80px;bottom:60px;display:flex;justify-content:space-between;align-items:center">
 ${markeHtml(56)}<div style="font-size:26px;color:${F.hell};letter-spacing:.12em">${i} / ${n}</div>
</div></body></html>`
}

function abschluss(p, n) {
  const zeilen = [`Telefon ${fakten.telefon.wert}`, fakten.laden.wert, fakten.oeffnungszeiten_laden.wert, fakten.web_anzeige.wert]
  return kopf(1080, 1350) + `<div style="position:absolute;inset:0;padding:120px 80px;display:flex;flex-direction:column;justify-content:center;gap:56px;border-top:10px solid ${F.rot}">
 <img src="${V}/logo-brand-dunkel.svg" width="200" height="200" alt="">
 <div class="titel" style="font-size:110px">Fragen? Wir beraten Sie.</div>
 <div style="font-size:44px;line-height:1.55;color:${F.weiss}">${zeilen.map(esc).join('<br>')}</div>
 <div style="font-size:26px;color:${F.hell};letter-spacing:.12em">${n} / ${n}</div>
</div></body></html>`
}

const master = (id) => ['png', 'jpg', 'jpeg', 'webp'].map((e) => path.join(SOCIAL, 'eingang', `${id}.${e}`)).find((d) => fs.existsSync(d))

async function render(seite, html, b, h, ziel, art = 'jpeg') {
  const tmp = ziel.replace(/\.\w+$/, '.html')
  fs.writeFileSync(tmp, html)
  await seite.setViewportSize({ width: b, height: h })
  await seite.goto(pathToFileURL(tmp).href, { waitUntil: 'load' })
  await seite.evaluate(() => document.fonts.ready)
  // Lange Wörter oder Zeilen: Titel schrittweise verkleinern, bis er in seine Spalte und ins Bild passt.
  const klein = await seite.evaluate(() => {
    const raus = (el) => el.scrollWidth > el.clientWidth + 1 || [...el.parentElement.children].some((k) => {
      const r = k.getBoundingClientRect()
      return r.top < 0 || r.bottom > innerHeight
    })
    return [...document.querySelectorAll('.titel')].map((el) => {
      let gr = parseFloat(el.style.fontSize)
      while (raus(el) && gr > 44) el.style.fontSize = `${(gr -= 4)}px`
      return raus(el) ? -gr : gr
    })
  })
  if (klein.some((g) => g < 0)) console.warn(`WARNUNG ${path.basename(path.dirname(ziel))}/${path.basename(ziel)}: Titel passt auch mit 44 px nicht`)
  if (art === 'html') return tmp
  await seite.screenshot({ path: ziel, type: 'jpeg', quality: 90 })
  fs.unlinkSync(tmp)
}

const ids = process.argv.slice(2)
const auswahl = plan.filter((p) => (ids.length ? ids.includes(p.id) : true) && master(p.id))
const browser = await chromium.launch()
const seite = await browser.newPage({ deviceScaleFactor: 1 })
for (const p of auswahl) {
  const ziel = path.join(SOCIAL, 'bilder', p.id)
  fs.mkdirSync(ziel, { recursive: true })
  const bild = pathToFileURL(master(p.id)).href
  const karussell = p.format === 'karussell' && p.slides.length
  const n = karussell ? p.slides.length + 2 : 0
  await render(seite, feed(p, bild, karussell ? `1 / ${n}` : ''), 1080, 1350, path.join(ziel, 'feed.jpg'))
  await render(seite, story(p, bild), 1080, 1920, path.join(ziel, 'story.jpg'))
  await render(seite, google(p, bild), 1200, 900, path.join(ziel, 'google.jpg'))
  if (karussell) {
    const seiten = [feed(p, bild, `1 / ${n}`), ...p.slides.map((s, i) => folie(p, bild, s, i + 2, n)), abschluss(p, n)]
    for (const [i, html] of seiten.entries()) await render(seite, html, 1080, 1350, path.join(ziel, `folie-${i + 1}.jpg`))
    const bilderHtml = seiten.map((_, i) => `<img src="folie-${i + 1}.jpg" style="display:block;width:1080px;height:1350px;page-break-after:always">`).join('')
    const pdfHtml = path.join(ziel, 'pdf.html')
    fs.writeFileSync(pdfHtml, `<!doctype html><html><head><style>@page{size:1080px 1350px;margin:0}body{margin:0}</style></head><body>${bilderHtml}</body></html>`)
    await seite.goto(pathToFileURL(pdfHtml).href, { waitUntil: 'load' })
    await seite.pdf({ path: path.join(ziel, 'karussell.pdf'), width: '1080px', height: '1350px', printBackground: true })
    fs.unlinkSync(pdfHtml)
  }
  console.log(`${p.id}: ${karussell ? n + ' Folien + PDF, ' : ''}Feed, Story, Google`)
}
await browser.close()
console.log(`${auswahl.length} Posts gesetzt`)
