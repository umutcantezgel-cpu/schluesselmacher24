// onpage.test.mjs – Selbsttest der Onpage-Prüfung (FA-SEO-02). Kein Server nötig.
// Ausführen: node --test _werkstatt/ausbau/werkzeuge/onpage.test.mjs
import { test, before, after, describe } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { browserStarten } from './lib.mjs';
import {
  extrahiere, pruefeSeite, vorbereiten, bewerte, anzeige, exitCode, zielPruefen, PRUEFUNGEN,
  STRENG_PRUEFUNGEN, strengBefunde, strukturWerte, betragText, schalterFehler, markdown,
} from './onpage.mjs';

const URL_TEST = 'http://localhost:3000/testseite';
const BESCHREIBUNG = 'Schlüsseldienst in Wetzlar für Autoschlüssel, Zylinder und Schließanlagen. Termin oder Anfrage online, mit klaren Preisen und Hinweisen zu jedem Schritt.';

/** Vollständig korrekte Seite: jede Prüfung ok (Textmenge und Größe nur angezeigt). */
const GUT = `<!doctype html><html lang="de"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Schlüssel nachmachen in Wetzlar</title>
<meta name="description" content="${BESCHREIBUNG}">
<link rel="canonical" href="${URL_TEST}"><link rel="icon" href="/icon.png">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"LocalBusiness"}</script>
</head><body><header><nav><a href="/autoschluessel">Autoschlüssel nach Fahrzeug</a></nav></header>
<main><h1>Schlüssel nachmachen</h1><h2>Ablauf</h2><p>Ein Text über den Ablauf der Bestellung.</p>
<a href="/autoschluessel">Autoschlüssel nach Fahrzeug</a><img src="/a.png" alt="Schlüssel auf dem Tisch"></main>
<footer></footer></body></html>`;

const ctx = (ueber = {}) => ({
  url: URL_TEST,
  status: 200,
  htmlOk: true,
  xRobots: null,
  linkBefunde: [{ ziel: 'http://localhost:3000/autoschluessel', status: 200, klasse: 'ok', via: 'sitemap' }],
  eingehend: true,
  istStartseite: false,
  inSitemap: true,
  doppeltTitel: false,
  doppeltBeschr: false,
  bytes: 1000,
  ...ueber,
});

let browser;
let seite;
let kontext;

before(async () => {
  browser = await browserStarten();
  ({ kontext, seite } = await vorbereiten(browser));
});
after(async () => {
  await kontext?.close();
  await browser?.close();
});

/** Status einer Prüfung nach HTML-Text und Kontext. */
async function status(id, html, cx = {}) {
  const f = await extrahiere(seite, html, URL_TEST);
  const erg = pruefeSeite(f, ctx(cx), new Set()).ergebnisse.find((e) => e.id === id);
  return erg.status;
}
/** Ersetzt einen Ausschnitt der GUT-Seite. */
const aendern = (von, nach) => {
  assert.ok(GUT.includes(von), `Ausgangstext fehlt: ${von}`);
  return GUT.replace(von, nach);
};

test('Prüfungsliste ist vollständig und eindeutig', () => {
  const ids = PRUEFUNGEN.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const p of PRUEFUNGEN) assert.ok(p.quelle && p.quelle.length > 10, `Quelle fehlt bei ${p.id}`);
});

test('Gutes Beispiel ergibt keinen roten oder gelben Befund und Wert 100', async () => {
  const f = await extrahiere(seite, GUT, URL_TEST);
  const { ergebnisse, wert } = pruefeSeite(f, ctx(), new Set());
  const schlecht = ergebnisse.filter((e) => e.status === 'rot' || e.status === 'gelb');
  assert.deepEqual(schlecht, []);
  assert.equal(wert, 100);
  assert.equal(ergebnisse.find((e) => e.id === 'beschreibung_laenge').detail, `${[...BESCHREIBUNG].length} Zeichen`);
});

describe('Status', () => {
  test('404 ist rot', async () => {
    assert.equal(await status('status', GUT, { status: 404 }), 'rot');
  });
  test('kein HTML ist rot', async () => {
    assert.equal(await status('status', GUT, { htmlOk: false }), 'rot');
  });
  test('200 mit HTML ist ok', async () => {
    assert.equal(await status('status', GUT), 'ok');
  });
});

describe('Titel', () => {
  test('fehlender Titel ist rot', async () => {
    assert.equal(await status('titel_einzeln', aendern('<title>Schlüssel nachmachen in Wetzlar</title>', '')), 'rot');
  });
  test('zwei Titel sind rot', async () => {
    assert.equal(await status('titel_einzeln', aendern('</head>', '<title>Zweiter</title></head>')), 'rot');
  });
  test('Titel über 580 px ist gelb', async () => {
    const lang = 'Schlüssel nachmachen in Wetzlar mit Termin, Preis, Anfrage und Lieferung nach Hause';
    assert.equal(await status('titel_laenge', aendern('Schlüssel nachmachen in Wetzlar', lang)), 'gelb');
  });
  test('Titel mit höchstens 60 Zeichen, aber über 580 px ist gelb (Breite zählt)', async () => {
    const breit = 'W'.repeat(52);
    assert.ok([...breit].length <= 60);
    assert.equal(await status('titel_laenge', aendern('Schlüssel nachmachen in Wetzlar', breit)), 'gelb');
  });
  test('Titel über 60 schmale Zeichen, aber unter 580 px ist ok (Breite zählt)', async () => {
    const schmal = 'i'.repeat(80);
    assert.ok([...schmal].length > 60);
    assert.equal(await status('titel_laenge', aendern('Schlüssel nachmachen in Wetzlar', schmal)), 'ok');
  });
  test('ohne Breitenmessung gilt der Rückfall von 60 Zeichen', () => {
    const titelLaenge = PRUEFUNGEN.find((p) => p.id === 'titel_laenge').pruefe;
    const ctxTest = ctx();
    assert.equal(titelLaenge({ titel: ['x'.repeat(61)], titelPx: [] }, ctxTest).status, 'gelb');
    assert.equal(titelLaenge({ titel: ['x'.repeat(60)], titelPx: [] }, ctxTest).status, 'ok');
  });
  test('leerer Titel ist rot', async () => {
    assert.equal(await status('titel_laenge', aendern('Schlüssel nachmachen in Wetzlar', '   ')), 'rot');
  });
  test('doppelter Titel auf anderer Seite ist gelb', async () => {
    assert.equal(await status('titel_eindeutig', GUT, { doppeltTitel: true }), 'gelb');
  });
});

describe('Beschreibung', () => {
  test('fehlende Beschreibung ist rot', async () => {
    const html = GUT.replace(/<meta name="description"[^>]*>/, '');
    assert.equal(await status('beschreibung_vorhanden', html), 'rot');
  });
  test('zu kurze Beschreibung ist gelb', async () => {
    const html = GUT.replace(BESCHREIBUNG, 'Kurz.');
    assert.equal(await status('beschreibung_laenge', html), 'gelb');
  });
  test('zu lange Beschreibung ist gelb', async () => {
    const html = GUT.replace(BESCHREIBUNG, BESCHREIBUNG + ' '.repeat(10) + 'x'.repeat(40));
    assert.equal(await status('beschreibung_laenge', html), 'gelb');
  });
  test('doppelte Beschreibung auf anderer Seite ist gelb', async () => {
    assert.equal(await status('beschreibung_eindeutig', GUT, { doppeltBeschr: true }), 'gelb');
  });
});

describe('Überschriften', () => {
  test('zwei h1 sind rot', async () => {
    assert.equal(await status('h1', aendern('<h2>Ablauf</h2>', '<h1>Zweite</h1>')), 'rot');
  });
  test('keine h1 ist rot', async () => {
    assert.equal(await status('h1', aendern('<h1>Schlüssel nachmachen</h1>', '')), 'rot');
  });
  test('Sprung von h1 auf h3 ist gelb', async () => {
    assert.equal(await status('ueberschriften', aendern('<h2>Ablauf</h2>', '<h3>Ablauf</h3>')), 'gelb');
  });
  test('h2 nach h1 ist ok', async () => {
    assert.equal(await status('ueberschriften', GUT), 'ok');
  });
});

describe('Sprache und Adresse', () => {
  test('lang="en" ist gelb', async () => {
    assert.equal(await status('lang', aendern('lang="de"', 'lang="en"')), 'gelb');
  });
  test('lang fehlt ist rot', async () => {
    assert.equal(await status('lang', aendern(' lang="de"', '')), 'rot');
  });
  test('lang="de-DE" ist ok', async () => {
    assert.equal(await status('lang', aendern('lang="de"', 'lang="de-DE"')), 'ok');
  });
  test('canonical fehlt ist gelb', async () => {
    assert.equal(await status('canonical', aendern(`<link rel="canonical" href="${URL_TEST}">`, '')), 'gelb');
  });
  test('canonical auf fremde Adresse ist rot', async () => {
    assert.equal(await status('canonical', aendern(URL_TEST, 'https://www.example.invalid/testseite')), 'rot');
  });
  test('canonical mit Anker auf die eigene Adresse ist ok', async () => {
    assert.equal(await status('canonical', aendern(URL_TEST, `${URL_TEST}#oben`)), 'ok');
  });
});

describe('Indexierung', () => {
  test('noindex im Meta-Tag ist rot', async () => {
    const html = aendern('</head>', '<meta name="robots" content="noindex, follow"></head>');
    assert.equal(await status('noindex', html), 'rot');
  });
  test('X-Robots-Tag none ist rot', async () => {
    assert.equal(await status('noindex', GUT, { xRobots: 'none' }), 'rot');
  });
  test('noindex auf einer Seite außerhalb der Sitemap ist nicht zutreffend', async () => {
    const html = aendern('</head>', '<meta name="robots" content="noindex"></head>');
    assert.equal(await status('noindex', html, { inSitemap: false }), 'nicht_zutreffend');
  });
  test('index, follow ist ok', async () => {
    const html = aendern('</head>', '<meta name="robots" content="index, follow"></head>');
    assert.equal(await status('noindex', html), 'ok');
  });
  test('Startseite ohne eingehenden Verweis ist nicht zutreffend', async () => {
    assert.equal(await status('eingehend', GUT, { istStartseite: true, eingehend: false }), 'nicht_zutreffend');
  });
  test('Seite ohne eingehenden Verweis ist gelb', async () => {
    assert.equal(await status('eingehend', GUT, { eingehend: false }), 'gelb');
  });
});

describe('Bilder und Links', () => {
  test('Bild ohne alt-Attribut ist gelb', async () => {
    assert.equal(await status('alt', aendern(' alt="Schlüssel auf dem Tisch"', '')), 'gelb');
  });
  test('leerer alt-Wert ist ok', async () => {
    assert.equal(await status('alt', aendern('alt="Schlüssel auf dem Tisch"', 'alt=""')), 'ok');
  });
  test('Zierbild mit role=presentation wird nicht bewertet', async () => {
    assert.equal(await status('alt', aendern('<img src="/a.png"', '<img role="presentation" src="/a.png"').replace(' alt="Schlüssel auf dem Tisch"', '')), 'nicht_zutreffend');
  });
  test('Verweis auf 404-Ziel ist rot', async () => {
    const cx = { linkBefunde: [{ ziel: 'http://localhost:3000/fehlt', status: 404, klasse: 'rot', via: 'abruf' }] };
    assert.equal(await status('interne_links', GUT, cx), 'rot');
  });
  test('Verweis auf Weiterleitung ist gelb', async () => {
    const cx = { linkBefunde: [{ ziel: 'http://localhost:3000/alt', status: 308, klasse: 'gelb', via: 'abruf' }] };
    assert.equal(await status('interne_links', GUT, cx), 'gelb');
  });
  test('ohne interne Verweise ist nicht zutreffend', async () => {
    assert.equal(await status('interne_links', GUT, { linkBefunde: [] }), 'nicht_zutreffend');
  });
  test('Ankertext „hier“ ist gelb', async () => {
    assert.equal(await status('ankertext', aendern('>Autoschlüssel nach Fahrzeug</a><img', '>hier</a><img')), 'gelb');
  });
  test('Verweis ohne Text ist gelb', async () => {
    assert.equal(await status('ankertext', aendern('>Autoschlüssel nach Fahrzeug</a><img', '></a><img')), 'gelb');
  });
  test('Verweis mit aria-label und Bild mit alt ist ok', async () => {
    const html = aendern('<a href="/autoschluessel">Autoschlüssel nach Fahrzeug</a>', '<a href="/autoschluessel" aria-label="Autoschlüssel"><img src="/b.png" alt="Schlüssel"></a>');
    assert.equal(await status('ankertext', html), 'ok');
  });
  test('Text „mehr“ mit sprechendem aria-label ist ok', async () => {
    const html = aendern('<a href="/autoschluessel">Autoschlüssel nach Fahrzeug</a>', '<a href="/autoschluessel" aria-label="Autoschlüssel nach Fahrzeug">mehr</a>');
    assert.equal(await status('ankertext', html), 'ok');
  });
  test('Verweis, dessen einziges Bild versteckt ist, hat keinen Namen (gelb)', async () => {
    const html = aendern('<a href="/autoschluessel">Autoschlüssel nach Fahrzeug</a>', '<a href="/autoschluessel"><span aria-hidden="true"><img src="/b.png" alt="Schlüssel"></span></a>');
    assert.equal(await status('ankertext', html), 'gelb');
  });
  test('Bild hinter aria-hidden-Container ohne alt zählt nicht als fehlend', async () => {
    const html = aendern('</main>', '<div aria-hidden="true"><img src="/c.png"></div></main>');
    assert.equal(await status('alt', html), 'ok');
  });
});

describe('Strukturdaten, Darstellung, Textmenge', () => {
  test('ungültiges JSON-LD ist rot', async () => {
    const html = aendern('{"@context":"https://schema.org","@type":"LocalBusiness"}', '{"@context":');
    assert.equal(await status('strukturdaten', html), 'rot');
  });
  test('ohne JSON-LD ist nicht zutreffend', async () => {
    const html = GUT.replace(/<script[\s\S]*?<\/script>/, '');
    assert.equal(await status('strukturdaten', html), 'nicht_zutreffend');
  });
  test('fehlende Viewport-Angabe ist rot', async () => {
    assert.equal(await status('viewport', GUT.replace(/<meta name="viewport"[^>]*>/, '')), 'rot');
  });
  test('Viewport ohne device-width ist gelb', async () => {
    assert.equal(await status('viewport', aendern('width=device-width, initial-scale=1', 'width=1024')), 'gelb');
  });
  test('fehlendes Favicon ist gelb', async () => {
    assert.equal(await status('favicon', aendern('<link rel="icon" href="/icon.png">', '')), 'gelb');
  });
  test('Textmenge wird nur angezeigt', async () => {
    assert.equal(await status('textmenge', GUT), 'nicht_bewertet');
  });
  test('Größe wird nur angezeigt', async () => {
    assert.equal(await status('html_groesse', GUT), 'nicht_bewertet');
  });
});

describe('Interne Ziele: HEAD zuerst', () => {
  test('HEAD wird verwendet; GET nur nach 405, sonst nicht', async () => {
    const aufrufe = [];
    const srv = http.createServer((req, res) => {
      aufrufe.push(`${req.method} ${req.url}`);
      if (req.url === '/ohneHEAD') { res.statusCode = req.method === 'HEAD' ? 405 : 200; return res.end('ok'); }
      if (req.url === '/fehlt') { res.statusCode = 404; return res.end(); }
      res.statusCode = 200;
      return res.end();
    });
    await new Promise((ok) => { srv.listen(0, '127.0.0.1', ok); });
    try {
      const basis = `http://127.0.0.1:${srv.address().port}`;
      const cache = new Map();
      const a = await zielPruefen(`${basis}/ohneHEAD`, new Set(), cache);
      assert.equal(a.status, 200);
      assert.equal(a.via, 'get-nach-405');
      const b = await zielPruefen(`${basis}/fehlt`, new Set(), cache);
      assert.equal(b.status, 404);
      assert.equal(b.klasse, 'rot');
      assert.deepEqual(aufrufe, ['HEAD /ohneHEAD', 'GET /ohneHEAD', 'HEAD /fehlt']);
    } finally {
      await new Promise((ok) => { srv.close(ok); });
    }
  });
});

describe('Wert und Abschalten', () => {
  test('Abgeschaltete Prüfung zählt nicht', async () => {
    const f = await extrahiere(seite, aendern('<h1>Schlüssel nachmachen</h1>', ''), URL_TEST);
    const ohne = pruefeSeite(f, ctx(), new Set(['h1'])).wert;
    const mit = pruefeSeite(f, ctx(), new Set()).wert;
    assert.equal(ohne > mit, true);
    assert.equal(pruefeSeite(f, ctx(), new Set(['h1'])).ergebnisse.find((e) => e.id === 'h1').status, 'aus');
  });
  test('Gelb zählt halb, rot gar nicht', () => {
    const e = [
      { gewicht: 2, status: 'ok' },
      { gewicht: 2, status: 'gelb' },
      { gewicht: 2, status: 'rot' },
      { gewicht: 0, status: 'nicht_bewertet' },
      { gewicht: 1, status: 'nicht_zutreffend' },
    ];
    assert.equal(bewerte(e), 50);
  });
  test('Nur nicht zutreffende Prüfungen ergeben 100', () => {
    assert.equal(bewerte([{ gewicht: 1, status: 'nicht_zutreffend' }]), 100);
  });
  test('Drei gelbe Befunde mit Gewicht 1 liegen unter der Grenze 95 (ungerundet)', () => {
    const gelb = new Set(['titel_laenge', 'beschreibung_laenge', 'alt']);
    const e = PRUEFUNGEN.map((p) => ({ gewicht: p.gewicht, status: gelb.has(p.id) ? 'gelb' : 'ok' }));
    const gesamt = PRUEFUNGEN.reduce((a, p) => a + p.gewicht, 0);
    const wert = bewerte(e);
    assert.ok(Math.abs(wert - (100 * (gesamt - 1.5)) / gesamt) < 1e-9);
    assert.ok(wert < 95, `Wert ${wert} muss unter 95 liegen`);
    assert.equal(anzeige(wert), 94.8);
  });
  test('Anzeige rundet ab, damit ein Wert unter der Grenze nie als Grenze erscheint', () => {
    assert.equal(anzeige(94.99), 94.9);
    assert.equal(anzeige(95), 95);
    assert.equal(anzeige(100), 100);
  });
  test('Rückgabewert: Seite unter Grenze oder roter seitenübergreifender Befund ergibt 1', () => {
    assert.equal(exitCode(1, []), 1);
    assert.equal(exitCode(0, [{ id: 'robots_erreichbar', stufe: 'rot' }]), 1);
    assert.equal(exitCode(0, [{ id: 'titel_doppelt', stufe: 'gelb' }]), 0);
    assert.equal(exitCode(0, []), 0);
  });
  test('404 ergibt Wert 0 für die Seite', async () => {
    const { wert } = pruefeSeite(null, ctx({ status: 404, htmlOk: false }), new Set());
    assert.equal(wert, 0);
  });
});

describe('--streng: strenge Befunde setzen den Exit auf 1 (reine Funktionen)', () => {
  const seiteMit = (id, status) => ({
    adresse: 'http://localhost:3000/a',
    ergebnisse: [{ id: 'h1', status: 'ok', detail: '' }, { id, status, detail: 'Grund' }],
  });
  test('die strengen Prüfungen sind genau h1, titel_einzeln, beschreibung_vorhanden und canonical', () => {
    assert.deepEqual(STRENG_PRUEFUNGEN, ['h1', 'titel_einzeln', 'beschreibung_vorhanden', 'canonical']);
  });
  test('zwei h1 (rot) ist ein strenger Befund und setzt den Exit auf 1', () => {
    const liste = strengBefunde([seiteMit('h1', 'rot')]);
    assert.deepEqual(liste, [{ adresse: 'http://localhost:3000/a', id: 'h1', detail: 'Grund' }]);
    assert.equal(exitCode(0, [], liste), 1);
  });
  for (const id of ['titel_einzeln', 'beschreibung_vorhanden', 'canonical']) {
    test(`rot in ${id} ist ein strenger Befund`, () => {
      assert.equal(strengBefunde([seiteMit(id, 'rot')]).length, 1);
    });
  }
  test('gelb oder rot in einer nicht strengen Prüfung ist kein strenger Befund', () => {
    assert.deepEqual(strengBefunde([seiteMit('titel_laenge', 'rot'), seiteMit('alt', 'gelb')]), []);
    assert.equal(exitCode(0, [], []), 0);
  });
  test('ohne strenge Befunde bleibt der Exit wie bisher', () => {
    assert.equal(exitCode(0, [{ id: 'titel_doppelt', stufe: 'gelb' }], []), 0);
    assert.equal(exitCode(1, [], []), 1);
  });
  test('echte Seite mit zwei h1 wird über die Prüfung erkannt', async () => {
    const f = await extrahiere(seite, aendern('<h2>Ablauf</h2>', '<h1>Zweite</h1>'), URL_TEST);
    const e = pruefeSeite(f, ctx(), new Set()).ergebnisse;
    assert.equal(strengBefunde([{ adresse: URL_TEST, ergebnisse: e }]).map((b) => b.id).join(), 'h1');
  });
});

describe('Strukturdaten stehen sichtbar auf der Seite (R8)', () => {
  const preis = (json) => `<script type="application/ld+json">${json}</script>`;
  test('Betrag 12.50 steht als „12,50&nbsp;€“ (geschütztes Leerzeichen) und ist grün', async () => {
    const html = aendern('</head>', `${preis('{"@context":"https://schema.org","@type":"Offer","price":"12.50","priceCurrency":"EUR"}')}</head>`)
      .replace('<p>Ein Text über den Ablauf der Bestellung.</p>', '<p>Der Schlüssel kostet 12,50&nbsp;€ im Laden.</p>');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('Betrag 12.50 ohne Gegenstück auf der Seite ist gelb', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Offer","price":"12.50"}')}</head>`);
    assert.equal(await status('strukturdaten_sichtbar', html), 'gelb');
  });
  test('Betrag 1250 steht als „1.250,00 €“ und ist grün', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Offer","lowPrice":1250}')}</head>`)
      .replace('Ein Text über den Ablauf der Bestellung.', 'Ab 1.250,00 € inklusive Einbau.');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('Betrag 12 gilt als 12,00, wenn die Seite „12 €“ zeigt', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Offer","price":"12.00"}')}</head>`)
      .replace('Ein Text über den Ablauf der Bestellung.', 'Nur 12 € Grundgebühr.');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('Teil einer längeren Zahl zählt nicht: 112,50 ist kein Gegenstück zu 12,50', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Offer","price":"12.50"}')}</head>`)
      .replace('Ein Text über den Ablauf der Bestellung.', 'Kosten 112,50 € im Monat.');
    assert.equal(await status('strukturdaten_sichtbar', html), 'gelb');
  });
  test('Telefon +49 6441 … steht als 06441 … auf der Seite und ist grün', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Locksmith","telephone":"+4964418056279"}')}</head>`)
      .replace('Ein Text über den Ablauf der Bestellung.', 'Telefon 06441 8056279, rund um die Uhr.');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('Name ohne Unterschied zwischen Groß- und Kleinschreibung ist grün', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Organization","name":"SCHLÜSSELMACHER24"}')}</head>`)
      .replace('Ein Text über den Ablauf der Bestellung.', 'Willkommen bei Schlüsselmacher24.');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('unsichtbare Trennzeichen im Text (weicher Trennstrich, Wortverbinder) stören den Abgleich nicht', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Service","name":"Autoschlüssel für Mercedes-Benz Sprinter"}')}</head>`)
      .replace('Ein Text über den Ablauf der Bestellung.', 'Autoschlüssel für Mercedes-\u2060Benz Sprinter und Motorrad\u00adschlüssel.');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('ein Name, der nirgends steht, ist gelb und nennt den Wert', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Service","name":"Erfundene Leistung"}')}</head>`);
    const f = await extrahiere(seite, html, URL_TEST);
    const erg = pruefeSeite(f, ctx(), new Set()).ergebnisse.find((e) => e.id === 'strukturdaten_sichtbar');
    assert.equal(erg.status, 'gelb');
    assert.match(erg.detail, /name „Erfundene Leistung“/);
  });
  test('ohne Werte in den Strukturdaten ist nicht zutreffend', async () => {
    assert.equal(await status('strukturdaten_sichtbar', GUT), 'nicht_zutreffend');
  });
  test('die Prüfung ist nicht streng; nur der gelbe Befund zählt mit Gewicht 1', async () => {
    const p = PRUEFUNGEN.find((x) => x.id === 'strukturdaten_sichtbar');
    assert.equal(p.gewicht, 0);
    assert.equal(STRENG_PRUEFUNGEN.includes(p.id), false);
    const html = aendern('</head>', `${preis('{"@type":"Service","name":"Erfundene Leistung"}')}</head>`);
    const erg = pruefeSeite(await extrahiere(seite, html, URL_TEST), ctx(), new Set()).ergebnisse.find((e) => e.id === p.id);
    assert.equal(erg.status, 'gelb');
    assert.equal(erg.gewicht, 1);
  });
  test('betragText: deutsches Format mit zwei Nachkommastellen und Tausenderpunkt', () => {
    assert.equal(betragText(12.5), '12,50');
    assert.equal(betragText(1250), '1.250,00');
    assert.equal(betragText(0), '0,00');
    assert.equal(betragText(1234567.9), '1.234.567,90');
  });
  test('strukturWerte liest verschachtelte Knoten und überspringt ungültiges JSON', () => {
    const werte = strukturWerte([
      '{"@graph":[{"@type":"Service","name":"X","provider":{"@type":"Locksmith","name":"Y"}},{"@type":"Offer","price":"3.50"}]}',
      '{"name":',
    ]);
    assert.deepEqual(werte, [
      { feld: 'name', wert: 'X' },
      { feld: 'name', wert: 'Y' },
      { feld: 'price', wert: '3.50' },
    ]);
  });
});

describe('Titel: einziger Titel leer ist rot und streng', () => {
  test('titel_einzeln ist rot bei leerem Titel, zählt im Streng-Lauf und ergibt Exit 1', async () => {
    const html = aendern('Schlüssel nachmachen in Wetzlar', '   ');
    assert.equal(await status('titel_einzeln', html), 'rot');
    const e = pruefeSeite(await extrahiere(seite, html, URL_TEST), ctx(), new Set()).ergebnisse;
    const liste = strengBefunde([{ adresse: URL_TEST, ergebnisse: e }]);
    assert.ok(liste.some((b) => b.id === 'titel_einzeln'));
    assert.equal(exitCode(0, [], liste), 1);
  });
});

describe('--streng: canonical „fehlt“ zählt, die Normalwertung bleibt', () => {
  test('canonical fehlt ist im Streng-Lauf ein strenger Befund, sonst nicht', async () => {
    const html = aendern(`<link rel="canonical" href="${URL_TEST}">`, '');
    const e = pruefeSeite(await extrahiere(seite, html, URL_TEST), ctx(), new Set()).ergebnisse;
    const liste = strengBefunde([{ adresse: URL_TEST, ergebnisse: e }]);
    assert.deepEqual(liste, [{ adresse: URL_TEST, id: 'canonical', detail: 'fehlt' }]);
    assert.equal(exitCode(0, [], liste), 1);
    assert.equal(exitCode(0, [], []), 0);
  });
  test('gelb in einer Prüfung ohne Streng-Gelb bleibt kein strenger Befund', async () => {
    const html = aendern('<link rel="icon" href="/icon.png">', '');
    const e = pruefeSeite(await extrahiere(seite, html, URL_TEST), ctx(), new Set()).ergebnisse;
    assert.deepEqual(strengBefunde([{ adresse: URL_TEST, ergebnisse: e }]), []);
  });
});

describe('Bedienfehler vor jedem Abruf (Exit 2)', () => {
  const lauf = (...args) => spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'onpage.mjs'), ...args], { encoding: 'utf8' });
  test('--streng zusammen mit --aus einer strengen Prüfung ist Bedienfehler', () => {
    const r = lauf('--streng', '--aus', 'h1');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /--streng und --aus/);
  });
  test('--ausgabe ohne Ordner ist Bedienfehler', () => {
    const r = lauf('--ausgabe');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /--ausgabe braucht einen Wert/);
  });
});

describe('Strukturdaten: versteckte Teile, Betrag ohne Cent, Telefon je Textknoten, Wertung', () => {
  const preis = (json) => `<script type="application/ld+json">${json}</script>`;
  const offer = preis('{"@type":"Offer","price":"49.90","priceCurrency":"EUR"}');
  test('<p hidden> zählt nicht als sichtbar', async () => {
    const html = aendern('</head>', `${offer}</head>`).replace('<main>', '<main><p hidden>Nur 49,90 €</p>');
    assert.equal(await status('strukturdaten_sichtbar', html), 'gelb');
  });
  test('sr-only und aria-hidden zählen nicht als sichtbar', async () => {
    const html = aendern('</head>', `${offer}</head>`).replace('<main>', '<main><p class="sr-only">Nur 49,90 €</p><p aria-hidden="true">Nur 49,90 €</p>');
    assert.equal(await status('strukturdaten_sichtbar', html), 'gelb');
  });
  test('geschlossene details bleiben sichtbar', async () => {
    const html = aendern('</head>', `${offer}</head>`).replace('<main>', '<main><details><summary>Preise</summary><p>Nur 49,90 €</p></details>');
    assert.equal(await status('strukturdaten_sichtbar', html), 'nicht_bewertet');
  });
  test('Betrag ohne Cent ohne Währung zählt nicht: „Garantie 5 Jahre“ ist kein Preis 5', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Offer","price":"5","priceCurrency":"EUR"}')}</head>`)
      .replace('<p>Ein Text über den Ablauf der Bestellung.</p>', '<p>Garantie 5 Jahre auf alle Schlüssel.</p>');
    assert.equal(await status('strukturdaten_sichtbar', html), 'gelb');
  });
  test('Telefon über zwei Textknoten zählt nicht', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Locksmith","telephone":"+4964418056279"}')}</head>`)
      .replace('<p>Ein Text über den Ablauf der Bestellung.</p>', '<p>06441</p><p>8056279</p>');
    assert.equal(await status('strukturdaten_sichtbar', html), 'gelb');
  });
  test('ein gelber Befund zählt mit Gewicht 1 in die Wertung', async () => {
    const html = aendern('</head>', `${preis('{"@type":"Service","name":"Erfundene Leistung"}')}</head>`);
    const { ergebnisse, wert } = pruefeSeite(await extrahiere(seite, html, URL_TEST), ctx(), new Set());
    assert.equal(ergebnisse.find((e) => e.id === 'strukturdaten_sichtbar').gewicht, 1);
    assert.ok(wert < 100 && wert > 95, `Wert ${wert}`);
  });
  test('eine saubere Seite mit Strukturdaten hat denselben Wert wie ohne sie', async () => {
    const basis = aendern('lang="de"', 'lang="en"');
    const ohne = pruefeSeite(await extrahiere(seite, basis, URL_TEST), ctx(), new Set());
    const mit = basis
      .replace('</head>', `${preis('{"@type":"Locksmith","name":"Schlüsselmacher24","telephone":"+4964418056279"}')}</head>`)
      .replace('<p>Ein Text über den Ablauf der Bestellung.</p>', '<p>Schlüsselmacher24 in Wetzlar, Telefon 06441 8056279.</p>');
    const mitWerte = pruefeSeite(await extrahiere(seite, mit, URL_TEST), ctx(), new Set());
    assert.equal(mitWerte.ergebnisse.find((e) => e.id === 'strukturdaten_sichtbar').status, 'nicht_bewertet');
    assert.equal(mitWerte.wert, ohne.wert);
  });
});

describe('Schalter: nur bekannte Schalter, Werte erlaubt; alles andere Exit 2', () => {
  const lauf = (...args) => spawnSync(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), 'onpage.mjs'), ...args], { encoding: 'utf8' });
  test('bekannte Schalter mit Werten sind kein Fehler', () => {
    assert.equal(schalterFehler(['--nur', '/p5-titel-leer', '--grenze', '95', '--aus', 'textmenge', '--ausgabe', '/tmp/x']), null);
    assert.equal(schalterFehler(['--streng']), null);
    assert.equal(schalterFehler(['--streng', '--nur', '/']), null);
    assert.equal(schalterFehler([]), null);
  });
  test('ein Wert, der mit einem Strich beginnt, gehört zum Schalter davor', () => {
    assert.equal(schalterFehler(['--grenze', '-5']), null);
  });
  test('unbekannter Schalter ist Fehler (--strneg)', () => {
    assert.match(schalterFehler(['--strneg']), /unbekannter Schalter --strneg/);
  });
  test('unbekannter Schalter vor einem bekannten ist Fehler', () => {
    assert.match(schalterFehler(['--strneg', '--nur', '/p5-titel-leer']), /unbekannter Schalter --strneg/);
  });
  test('einfacher Strich (-streng) ist Fehler', () => {
    assert.match(schalterFehler(['-streng']), /zwei Strichen/);
  });
  test('Gedanken- und Halbgeviertstrich statt -- sind Fehler', () => {
    assert.match(schalterFehler(['—streng']), /zwei Strichen/);
    assert.match(schalterFehler(['–nur', '/p5']), /zwei Strichen/);
  });
  test('Schalter ohne Wert nimmt kein folgendes Argument auf', () => {
    assert.match(schalterFehler(['--streng', '/p5-titel-leer']), /überzähliges Argument „\/p5-titel-leer“/);
  });
  test('überzähliges Positionsargument ist Fehler', () => {
    assert.match(schalterFehler(['--nur', '/x', 'extra']), /überzähliges Argument „extra“/);
  });
  test('leerer Schalter „--“ ist Fehler', () => {
    assert.match(schalterFehler(['--']), /unbekannter Schalter --/);
  });
  test('--strneg mit --nur startet keinen Lauf: Exit 2 mit Meldung', () => {
    const r = lauf('--strneg', '--nur', '/p5-titel-leer');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /unbekannter Schalter --strneg/);
  });
  test('-streng startet keinen Lauf: Exit 2', () => {
    const r = lauf('-streng');
    assert.equal(r.status, 2);
    assert.match(r.stderr, /zwei Strichen/);
  });
});

describe('Betrag mit vorangestellter Währung (R8)', () => {
  const preis49 = `<script type="application/ld+json">{"@type":"Offer","price":"49"}</script>`;
  const mit = (text) => aendern('</head>', `${preis49}</head>`)
    .replace('<p>Ein Text über den Ablauf der Bestellung.</p>', `<p>${text}</p>`);
  test('„Preis: € 49“ ist das Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Preis: € 49')), 'nicht_bewertet');
  });
  test('„EUR 49“ ist das Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Nur EUR 49 pro Schlüssel')), 'nicht_bewertet');
  });
  test('„Euro 49“ ist das Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Ab Euro 49 im Shop')), 'nicht_bewertet');
  });
  test('nachgestellte Währung „49 €“ zählt weiter', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Ab 49 € im Shop')), 'nicht_bewertet');
  });
  test('„€ 149“ ist kein Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Preis: € 149')), 'gelb');
  });
  test('„Garantie 49 Jahre“ ohne Währung ist kein Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Garantie 49 Jahre')), 'gelb');
  });
  test('„€ 49“ und „49 Euro“ sind Gegenstücke zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Ab € 49 im Shop')), 'nicht_bewertet');
    assert.equal(await status('strukturdaten_sichtbar', mit('Nur 49 Euro pro Schlüssel')), 'nicht_bewertet');
  });
  test('„Unser Monteur 49 Jahre“ ist kein Gegenstück zu 49 (Währungswort „eur“ im Wortinneren)', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Unser Monteur 49 Jahre')), 'gelb');
  });
  test('„Friseur 49“ ist kein Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Friseur 49')), 'gelb');
  });
  test('„Installateur 49 mal“ ist kein Gegenstück zu 49', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('Installateur 49 mal')), 'gelb');
  });
});

describe('Verstecktes per CSS zählt nicht als sichtbar', () => {
  const preis = (json) => `<script type="application/ld+json">${json}</script>`;
  const offer = preis('{"@type":"Offer","price":"49.90","priceCurrency":"EUR"}');
  const mit = (zusatz) => aendern('</head>', `${offer}</head>`).replace('<main>', `<main>${zusatz}`);
  test('class="hidden" ohne Gegenklasse zählt nicht', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('<p class="hidden">Nur 49,90 €</p>')), 'gelb');
  });
  test('style="display:none" zählt nicht', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('<p style="display:none">Nur 49,90 €</p>')), 'gelb');
  });
  test('style mit Großschreibung und Leerzeichen („DISPLAY : None“) zählt nicht', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('<p style="DISPLAY : None">Nur 49,90 €</p>')), 'gelb');
  });
  test('style="visibility: hidden" zählt nicht', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('<p style="color:red; visibility: hidden">Nur 49,90 €</p>')), 'gelb');
  });
  test('class="hidden md:block" ist sichtbar (responsive Gegenklasse)', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('<p class="hidden md:block">Nur 49,90 €</p>')), 'nicht_bewertet');
  });
  test('style="display:block" bleibt sichtbar', async () => {
    assert.equal(await status('strukturdaten_sichtbar', mit('<p style="display:block">Nur 49,90 €</p>')), 'nicht_bewertet');
  });
});

describe('Bericht: Belegzeile nennt den tatsächlichen Protokollpfad', () => {
  const leer = {
    zeit: '2026-12-21T00:00:00Z', basis: 'http://localhost:3000', grenze: 95, aus: [], nur: null, streng: false,
    strengListe: [], seiten: [], uebergreifend: [],
    zusammenfassung: { seiten: 0, median: null, unterGrenze: 0, rot: 0, gelb: 0, haeufig: [] },
  };
  test('mit --ausgabe: Protokoll im selben Ordner wie der Bericht, relativ', () => {
    const ordner = path.join('/tmp', 'r3-onpage-test');
    const text = markdown({ ...leer, protokoll: path.join(ordner, 'onpage.json'), bericht: path.join(ordner, 'FA-SEO-02-onpage.md') });
    assert.match(text, /^Belege: onpage\.json \(alle Werte/m);
  });
  test('ohne --ausgabe: Protokoll neben berichte/ liegt unter ../protokolle', () => {
    const werkstatt = path.join('/tmp', 'ausbau');
    const text = markdown({
      ...leer,
      protokoll: path.join(werkstatt, 'protokolle', 'onpage.json'),
      bericht: path.join(werkstatt, 'berichte', 'FA-SEO-02-onpage.md'),
    });
    assert.match(text, /^Belege: \.\.\/protokolle\/onpage\.json \(alle Werte/m);
  });
});
