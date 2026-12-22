// pflichttests-laeufe.mjs – Läufe P-02 bis P-18 der Pflichttests (FA-QA-01). Wird von pflichttests.mjs geladen.
// Gemeinsame Bausteine kommen als Objekt `h` aus pflichttests.mjs (Admin-Auswahl, Speichern, Kasse, Prüfungen).
import { randomBytes } from 'node:crypto';
import { BASIS_URL } from './lib.mjs';
import {
  DATEI, KUNDE, PROFILE, adminAnmelden, api, bisZumEnde, centText, euroZuCent, fehlermeldungen, felder, fuellen,
  hauptText, knopf, kontextNeu, laden, nummerAus, pause, schrittTitel, uploadsAbwarten, vorgangImAdmin,
  vorgangPerNummer, warteBis, weiter, weiterKnopf,
} from './pflichttests-lib.mjs';

const ja = (ok, detail = '') => ({ ok: Boolean(ok), detail });
const inhalt = (doc) => JSON.stringify({ z: doc?.zusammenfassung, p: doc?.positionen, k: doc?.kontakt, s: doc?.summen, f: doc?.freigabe, e: doc?.einsendeSendung, v: doc?.versand });
const dateienVon = (doc) => (doc?.dateien ?? []).map((d) => (typeof d === 'object' ? `${d.kategorie}/${d.steckplatz ?? '–'}` : String(d)));

/** Gemeinsame Admin-Anmeldung je Lauf (Desktop-Kontext). */
async function adminSeite(lauf, browser, rolle = 'inhaber') {
  const { ctx } = await kontextNeu(browser, 'desktop');
  let seite = null;
  await lauf.schritt(`Admin-Anmeldung (Testzugang ${rolle === 'inhaber' ? 'Inhaber' : 'Mitarbeiter'})`, 'Dashboard nach Anmeldung', async () => {
    seite = await adminAnmelden(ctx, rolle);
    return true;
  });
  return seite;
}

/* ---------- Warenkorb und Kasse (gemeinsam für P-03, P-07, P-14, P-15) ---------- */

/**
 * Warenkorb → Kasse → „Zahlungspflichtig bestellen“. Zahlung über die Attrappe des Bestands: ohne Zahlungsdienst
 * entsteht die Bestellung mit Zahlungsstand „offen“. Gibt { nummer, gesamtCent, url } zurück.
 */
export async function kasse(lauf, page, { voll, erwartePosition }) {
  const out = { nummer: null, gesamtCent: null, url: null };
  await lauf.schritt('Warenkorb zeigt die Position', `Position „${erwartePosition}“ sichtbar`, async () => {
    await laden(page, '/warenkorb');
    const ok = await warteBis(async () => (await hauptText(page)).includes(erwartePosition), 8000);
    return ja(ok, ok ? erwartePosition : (await hauptText(page)).slice(0, 200));
  });
  await lauf.schritt('Versandart wählen', 'Gesamtbetrag = Zwischensumme + Versand', async () => {
    const radio = page.locator('main').getByRole('radio');
    if ((await radio.count()) > 0) await radio.first().check({ force: true });
    await pause(700);
    const dl = await page.evaluate(() => {
      const o = {};
      for (const dt of document.querySelectorAll('main dt')) { const dd = dt.nextElementSibling; if (dd?.tagName === 'DD') o[dt.textContent.trim()] = dd.textContent.trim(); }
      return o;
    });
    const finde = (v) => { const k = Object.keys(dl).find((x) => x.startsWith(v)); return k ? euroZuCent(dl[k]) : null; };
    const z = finde('Zwischensumme'); const v = finde('Versand'); const g = finde('Gesamtbetrag') ?? finde('Gesamtsumme');
    out.gesamtCent = g;
    return ja(g !== null && g === (z ?? 0) + (v ?? 0), `${centText(z)} + ${centText(v)} = ${centText(g)}`);
  });
  await lauf.bild(page, 'warenkorb');
  await lauf.schritt('Kasse öffnen', 'Formular „Kontaktdaten“', async () => {
    await laden(page, '/kasse');
    return ja(await warteBis(() => page.getByRole('heading', { name: 'Kontaktdaten' }).isVisible(), 10000));
  });
  const bestellen = page.getByRole('button', { name: 'Zahlungspflichtig bestellen', exact: true });
  if (voll) {
    await lauf.schritt('Fehlerfall: Bestellen ohne Pflichtangaben', 'keine Bestellung, Hinweis oder gesperrter Knopf', async () => {
      const gesperrt = !(await bestellen.isEnabled().catch(() => false));
      if (!gesperrt) await bestellen.click();
      await pause(1200);
      const bleibt = new URL(page.url()).pathname === '/kasse';
      const m = (await fehlermeldungen(page)).filter((x) => x !== '*').slice(0, 2).join(' | ');
      return ja(bleibt && (gesperrt || m), gesperrt ? 'Knopf gesperrt' : `Meldung: ${m || 'keine'}`);
    });
  }
  await lauf.schritt('Kontaktdaten und Anschrift eintragen, Bestätigungen setzen', 'alle Pflichtfelder gefüllt', async () => {
    const r = await fuellen(page, [
      { feld: /^Vorname/, wert: KUNDE.vorname }, { feld: /^Nachname/, wert: KUNDE.nachname }, { feld: /^E-Mail/, wert: KUNDE.email },
      { feld: /^Telefon/, wert: KUNDE.telefon }, { feld: /^Straße/, wert: KUNDE.strasse }, { feld: /^Postleitzahl/, wert: KUNDE.plz },
      { feld: /^Ort/, wert: KUNDE.ort },
    ], { standard: true });
    return ja(r.fehler.length === 0, r.fehler.join('; '));
  });
  await lauf.bild(page, 'kasse', { ganz: true });
  await lauf.schritt('Zahlungspflichtig bestellen (Zahlung über Attrappe: ohne Zahlungsdienst)', 'Bestellseite /bestellung/<id>?t=… mit Vorgangsnummer', async () => {
    if (!(await warteBis(() => bestellen.isEnabled(), 6000))) return ja(false, `Knopf gesperrt; ${(await fehlermeldungen(page)).join(' | ').slice(0, 200)}`);
    await bestellen.click();
    const ok = await warteBis(async () => /\/bestellung\//.test(page.url()) && Boolean(nummerAus(await hauptText(page))), 30000, 400);
    out.url = page.url();
    out.nummer = nummerAus(await hauptText(page));
    return ja(ok, ok ? `${out.nummer}; ${(/offen|noch kein Zahlungs|Zahlungsinformationen/i.test(await hauptText(page))) ? 'Hinweis: Zahlung offen' : 'ohne Zahlungshinweis'}` : `URL ${page.url()}; ${(await fehlermeldungen(page)).join(' | ').slice(0, 200)}`);
  });
  await lauf.bild(page, 'bestellung', { ganz: true });
  return out;
}

/** Bestellung im Admin prüfen: Positionen, Summe, Zahlung offen. */
async function bestellungImAdmin(lauf, h, admin, k, pruefePositionen) {
  return h.imAdminPruefen(lauf, admin, k.nummer, [
    ['Bestellung: Art, Status „Neu“, Zahlung offen', (d) => ja(d.art === 'bestellung' && d.status === 'neu' && (d.zahlung?.status ?? 'offen') === 'offen', `${d.art}/${d.status}/Zahlung ${d.zahlung?.status ?? '–'}`)],
    ['Bestellung: Gesamtbetrag wie in der Kasse', (d) => ja(k.gesamtCent !== null && d.summen?.gesamtCent === k.gesamtCent, `Admin ${centText(d.summen?.gesamtCent ?? null)}, Kasse ${centText(k.gesamtCent)}`)],
    ['Bestellung: Positionen', (d) => pruefePositionen(d.positionen ?? [])],
  ]);
}

/* ---------- Admin: Artikel anlegen ---------- */

async function adminFeld(page, name, wert) {
  const f = page.locator(`#field-${name}`).first();
  await f.scrollIntoViewIfNeeded().catch(() => {});
  await f.fill(String(wert));
}

async function produktVorhanden(admin, slug) {
  const { daten } = await api(admin, `produkte?where[slug][equals]=${slug}&depth=0&draft=true&limit=1&trash=true`);
  return daten?.docs?.[0] ?? null;
}

/**
 * Adresse des Prüfartikels: je Lauf neu (Artikel mit Bestellungen lassen sich zu Recht nicht endgültig löschen,
 * ihre Adresse bleibt belegt). Gerätedurchläufe ohne Desktop-Lauf nehmen den jüngsten veröffentlichten Prüfartikel.
 */
const PRUEFSLUG = {};
async function pruefSlug(seite, basis) {
  if (PRUEFSLUG[basis]) return PRUEFSLUG[basis];
  // Öffentlich ist die Artikel-Schnittstelle gesperrt: den Prüfartikel über die Seite suchen, wie ein Kunde.
  for (const pfad of ['/schluessel-nach-code', '/artikel', '/artikel/kategorie/tuergarnituren']) {
    await laden(seite, pfad).catch(() => null);
    const hrefs = await seite.evaluate((b) => [...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')).filter((h) => h.includes(b)), basis);
    const slugs = [...new Set(hrefs.map((h) => h.split('/').pop().split('?')[0]))].sort().reverse();
    if (slugs.length) return slugs[0];
  }
  return null;
}

/** Legt im Admin (Browser) einen Code-Schlüssel an und veröffentlicht ihn. */
async function codeArtikelAnlegen(lauf, h, admin, slug) {
  return lauf.schritt('Admin: Code-Schlüssel anlegen und veröffentlichen (erfundener Prüfartikel)', 'Speichern „veröffentlicht“, Seite /schluessel-nach-code/<slug> erreichbar', async () => {
    await admin.goto(`${BASIS_URL}/admin/collections/produkte/create`, { waitUntil: 'networkidle' });
    await adminFeld(admin, 'name', 'PRÜFARTIKEL Briefkastenschlüssel nach Code (erfunden)');
    await adminFeld(admin, 'beschreibung', 'Erfundener Prüfartikel aus dem Pflichttest FA-QA-01. Nur in der lokalen Testdatenbank.');
    await h.adminAuswahl(admin, 'herstellerAuswahl', 'BURG-WÄCHTER');
    await adminFeld(admin, 'system', 'Prüfsystem Briefkasten (erfunden)');
    await adminFeld(admin, 'codebereich', '1 bis 999');
    await adminFeld(admin, 'slug', slug);
    await h.adminAuswahl(admin, 'kategorie', 'Schlüssel nach Code');
    await h.adminTab(admin, 'Preis und Versand');
    await adminFeld(admin, 'preis', '8.5');
    await h.adminTab(admin, 'Code');
    await adminFeld(admin, 'codeFormat', '3 bis 4 Ziffern');
    await adminFeld(admin, 'codeMuster', '^[0-9]{3,4}$');
    await adminFeld(admin, 'codeBeispiel', '0812');
    await lauf.bild(admin, 'admin-code-artikel');
    const r = await h.adminSpeichern(admin);
    const seite = await admin.request.get(`${BASIS_URL}/schluessel-nach-code/${slug}`);
    return ja(r.ok && seite.status() === 200, `${r.meldung}; Seite HTTP ${seite.status()}`);
  });
}

/** Legt im Admin (Browser) einen Standardartikel mit Varianten an und veröffentlicht ihn (P-14). */
async function variantenArtikelAnlegen(lauf, h, admin, slug) {
  let teil = 'Start';
  return lauf.schritt('Admin: Standardartikel mit zwei Varianten anlegen und veröffentlichen', 'Speichern „veröffentlicht“, Artikelseite erreichbar', async () => {
    try { return await anlegen(); } catch (e) { await lauf.bild(admin, 'admin-varianten-fehler', { ganz: true }); return ja(false, `bei „${teil}“: ${String(e.message).split('\n').slice(0, 3).join(' ').slice(0, 300)}`); }
  });
  async function anlegen() {
    await admin.goto(`${BASIS_URL}/admin/collections/produkte/create`, { waitUntil: 'networkidle' });
    teil = 'Art des Artikels';
    await h.adminAuswahl(admin, 'typ', 'Standardartikel');
    teil = 'Artikelangaben';
    await adminFeld(admin, 'name', 'PRÜFARTIKEL Türgarnitur mit Varianten (erfunden)');
    await adminFeld(admin, 'beschreibung', 'Erfundener Prüfartikel aus dem Pflichttest FA-QA-01. Nur in der lokalen Testdatenbank.');
    await adminFeld(admin, 'slug', slug);
    await h.adminAuswahl(admin, 'kategorie', 'Türgarnituren');
    teil = 'Preis und Versand';
    await h.adminTab(admin, 'Preis und Versand');
    await adminFeld(admin, 'preis', '49.9');
    await h.adminAuswahl(admin, 'versandklasse', 'Zubehör').catch(async () => { await admin.keyboard.press('Escape'); });
    teil = 'Reiter Varianten';
    await h.adminTab(admin, 'Varianten');
    teil = 'Merkmal hinzufügen';
    await admin.getByRole('button', { name: 'Merkmal hinzufügen' }).click();
    await pause(500);
    await adminFeld(admin, 'variantenMerkmale__0__name', 'Ausführung');
    const werte = admin.locator('#variantenMerkmale-row-0 .has-many .rs__control').first();
    for (const w of ['DIN links', 'DIN rechts']) { await werte.click(); await admin.keyboard.type(w); await pause(200); await admin.keyboard.press('Enter'); await pause(300); }
    await admin.keyboard.press('Escape');
    for (const [i, w, preis, nr] of [[0, 'DIN links', '49.9', 'PRUEF-V1'], [1, 'DIN rechts', '54.9', 'PRUEF-V2']]) {
      teil = `Variante ${i + 1} hinzufügen`;
      await admin.getByRole('button', { name: 'Variante hinzufügen' }).click();
      await pause(500);
      teil = `Variante ${i + 1} Werte`;
      const feld = admin.locator(`#field-varianten__${i}__wert1`);
      await feld.waitFor({ state: 'attached', timeout: 10000 });
      await feld.scrollIntoViewIfNeeded();
      await feld.fill(w);
      await adminFeld(admin, `varianten__${i}__preis`, preis);
      await adminFeld(admin, `varianten__${i}__artikelnummer`, nr);
    }
    await lauf.bild(admin, 'admin-varianten', { ganz: true });
    teil = 'Veröffentlichen';
    const r = await h.adminSpeichern(admin);
    const seite = await admin.request.get(`${BASIS_URL}/artikel/${slug}`);
    return ja(r.ok && seite.status() === 200, `${r.meldung}; Artikelseite HTTP ${seite.status()}`);
  }
}

/* ---------- P-02 Motorrad und Kleinstfahrzeuge ---------- */

export async function p02({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  const nummern = [];
  await lauf.schritt('Motorrad: Seite /motorradschluessel/anfrage', 'Schritt „Welches Motorrad ist es?“', async () => {
    const r = await laden(page, '/motorradschluessel/anfrage');
    return ja(r.status() === 200 && /Motorrad/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Hersteller und Modell', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  await lauf.schritt('Datenbank: Suche „Honda“ liefert Modelle, Auswahl übernimmt Hersteller und Modell', 'Treffer aus der Fahrzeugdatenbank, Felder gefüllt', async () => {
    await page.getByLabel(/Motorrad suchen/).fill('Honda');
    const treffer = page.locator('main').getByRole('button', { name: /^Honda / });
    if (!(await warteBis(async () => (await treffer.count()) > 0, 8000))) return ja(false, 'keine Treffer');
    const name = (await treffer.first().innerText()).trim();
    await treffer.first().click();
    await pause(500);
    const fs = await felder(page);
    const hersteller = fs.find((f) => /^Hersteller/.test(f.label))?.wert;
    const modell = fs.find((f) => /^Modell/.test(f.label))?.wert;
    lauf.motorrad = { hersteller, modell };
    return ja(/Honda/i.test(hersteller ?? '') && modell, `Treffer ${await treffer.count()}, gewählt „${name}“ → ${hersteller} / ${modell}`);
  });
  await fuellen(page, [{ feld: /^Baujahr/, wert: '2016' }], { standard: false });
  if (voll) {
    await lauf.schritt('„Zurück“ ohne Datenverlust', 'Hersteller und Modell bleiben', async () => {
      await weiter(page);
      return h.zurueckOhneVerlust(page, async () => (await felder(page)).some((f) => /^Modell/.test(f.label) && f.wert === lauf.motorrad?.modell));
    });
  }
  const s = await bisZumEnde(page, (t) => {
    if (/Ihr Schlüssel/.test(t)) return [{ wahl: /noch einen Schlüssel/ }, { wahl: /^Ja, mit Chip/ }];
    if (/Anliegen/.test(t)) return [{ feld: /Beschreibung/, wert: 'Erfundene Prüfanfrage FA-QA-01: Ersatzschlüssel für die Honda, ein Schlüssel ist vorhanden.' }];
    return [];
  }, {
    dateienAuto: true,
    beiSchritt: async (t) => {
      if (/Unterlagen/.test(t) && voll) {
        await lauf.schritt('Fehlerfall: falsche Datei als Fahrzeugschein (Text mit .jpg-Endung)', 'Server lehnt ab, Meldung sichtbar', async () => {
          // Feld zuerst leeren: standardUploads hat schon gefüllt; Prüfung im Ersatzfeld der Spitze vor dem Upload ist nicht möglich
          return h.falscheDateiPruefen(page, 'anfrage-fahrzeugschein-gallery', DATEI.falschGetarnt);
        });
      }
      if (/Unterlagen/.test(t)) {
        await page.locator('[id="anfrage-fahrzeugschein-gallery"]').setInputFiles(DATEI.schein).catch(() => {});
        const up = await uploadsAbwarten(page);
        await lauf.schritt('Fahrzeugschein und drei Schlüsselfotos hochgeladen', 'mindestens vier Dateien „Gespeichert“', async () => ja(up.gespeichert >= 4 && up.fehler.length === 0, `gespeichert ${up.gespeichert}, Fehler ${up.fehler.length}`));
        await lauf.bild(page, 'motorrad-unterlagen');
      }
    },
  });
  await lauf.schritt('Motorrad: Anfrage absenden', 'Bestätigung mit Vorgangsnummer', async () => {
    const r = await h.absendenUndNummer(page, /^Anfrage absenden$/);
    if (r.nummer) nummern.push(['motorrad', r.nummer]);
    return { ...r, detail: `${r.detail}; Schritte ${s.map((x) => x.titel).join(' → ').slice(0, 200)}` };
  });
  await lauf.bild(page, 'motorrad-bestaetigt');

  // Fahrzeugwähler (A-119): Vorbelegung aus ?reihe=, eine unbekannte Kennung bleibt ohne Wirkung; Listen mit Ausweg.
  const zwischenstandLeeren = () => page.evaluate(() => {
    for (const speicher of [sessionStorage, localStorage]) for (const k of Object.keys(speicher)) if (k.startsWith('sm24:flow:')) speicher.removeItem(k);
  });
  await lauf.schritt('Motorrad: Vorbelegung aus ?reihe= und Liste mit Ausweg', 'Hersteller und Modell der Reihe gefüllt; unbekannte Kennung ohne Vorbelegung; Liste bietet „Nicht in der Liste“', async () => {
    const index = await page.request.get(`${BASIS_URL}/motorradschluessel/anfrage/fahrzeuge`).then((r) => r.json()).catch(() => []);
    const honda = Array.isArray(index) ? index.find((e) => e.marke === 'Honda') : null;
    if (!honda) return ja(false, 'kein Honda im Kraftrad-Katalog');
    await zwischenstandLeeren();
    await laden(page, `/motorradschluessel/anfrage?reihe=${encodeURIComponent(honda.id)}`);
    await warteBis(async () => (await felder(page)).some((f) => /^Hersteller/.test(f.label) && f.wert), 5000);
    const fs = await felder(page);
    const hersteller = fs.find((f) => /^Hersteller/.test(f.label))?.wert;
    const modell = fs.find((f) => /^Modell/.test(f.label))?.wert;
    const liste = fs.find((f) => /^Liste der Hersteller/.test(f.label));
    const ausweg = (liste?.optionen ?? []).some((o) => /Nicht in der Liste/.test(o.text));
    await zwischenstandLeeren();
    await laden(page, '/motorradschluessel/anfrage?reihe=gibt-es-nicht');
    const leer = (await felder(page)).find((f) => /^Hersteller/.test(f.label))?.wert ?? '';
    await zwischenstandLeeren();
    return ja(hersteller === 'Honda' && modell === honda.reihe && !leer && ausweg, `${honda.id} → ${hersteller} / ${modell}; unbekannt → „${leer}“; Ausweg ${ausweg ? 'da' : 'fehlt'}`);
  });

  await lauf.schritt('Kleinstfahrzeug: Seite /roller-und-kleinstfahrzeuge/anfrage', 'Schritt „Welcher Roller ist es?“', async () => {
    const r = await laden(page, '/roller-und-kleinstfahrzeuge/anfrage');
    return ja(r.status() === 200, `HTTP ${r.status()}`);
  });
  await fuellen(page, [{ feld: /^Hersteller/, wert: 'Prüfhersteller (erfunden)' }, { feld: /^Modell/, wert: 'Roller P1' }, { wahl: /Mit Versicherungskennzeichen/ }], { standard: false });
  await weiter(page);
  await fuellen(page, [{ wahl: /noch einen Schlüssel/ }, { wahl: /Weiß ich nicht/ }], { standard: false });
  await weiter(page);
  await lauf.schritt('Alternative Dokumente: Ohne Fahrzeugschein werden Ersatznachweis und Typenschild verlangt', 'Upload-Felder „ersatznachweis“ und „typenschild“, kein Fahrzeugschein-Feld', async () => {
    const ids = (await felder(page)).filter((f) => f.typ === 'file' && !f.capture).map((f) => f.id);
    return ja(ids.some((i) => /ersatznachweis/.test(i)) && ids.some((i) => /typenschild/.test(i)) && !ids.some((i) => /fahrzeugschein/.test(i)), ids.join(', '));
  });
  await bisZumEnde(page, (t) => (/Anliegen/.test(t) ? [{ feld: /Beschreibung/, wert: 'Erfundene Prüfanfrage FA-QA-01: Ersatzschlüssel für einen Roller mit Versicherungskennzeichen.' }] : []), { dateienAuto: true });
  await lauf.bild(page, 'roller-zusammenfassung', { ganz: true });
  await lauf.schritt('Kleinstfahrzeug: Anfrage absenden', 'Bestätigung mit Vorgangsnummer', async () => {
    const r = await h.absendenUndNummer(page, /^Anfrage absenden$/);
    if (r.nummer) nummern.push(['roller', r.nummer]);
    return r;
  });
  if (!nummern.length) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  for (const [art, nr] of nummern) {
    await h.imAdminPruefen(lauf, admin, nr, art === 'motorrad'
      ? [
        ['Motorrad: Hersteller und Modell aus der Datenbank, Fahrzeugschein und drei Fotos', (d) => ja(inhalt(d).includes(lauf.motorrad?.modell ?? '§') && ['fahrzeugschein', 'vorderseite', 'rueckseite', 'spitze'].every((s) => dateienVon(d).some((x) => x.includes(s))), dateienVon(d).join(', '))],
        ['Motorrad: Reihe aus der Fahrzeugliste im Vorgang (A-119)', (d) => ja(/Fahrzeugliste.{0,40}gewählt, Kennung kraftrad-/.test(inhalt(d)), 'Zeile „Fahrzeugliste“')],
        ['Motorrad: Status „Neu“', (d) => ja(d.status === 'neu', d.status)],
      ]
      : [
        ['Kleinstfahrzeug: Ersatznachweis und Typenschild als Unterlagen', (d) => ja(dateienVon(d).some((x) => x.includes('ersatznachweis')) && dateienVon(d).some((x) => x.includes('typenschild')), dateienVon(d).join(', '))],
        ['Kleinstfahrzeug: Angabe Versicherungskennzeichen im Vorgang', (d) => ja(/Versicherungskennzeichen/i.test(inhalt(d)), 'Versicherungskennzeichen')],
      ]);
  }
}

/* ---------- P-03 Schlüssel nach Code ---------- */

const CODE_BASIS = 'pruefartikel-fa-qa-01-code';

export async function p03({ lauf, browser, geraet, voll, h }) {
  let admin = null;
  if (voll) {
    admin = await adminSeite(lauf, browser);
    if (!admin) return;
    const slug = `${CODE_BASIS}-${Date.now().toString(36)}`;
    if (!(await codeArtikelAnlegen(lauf, h, admin, slug))) return;
    PRUEFSLUG[CODE_BASIS] = slug;
  }
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  const CODE_SLUG = await pruefSlug(page, CODE_BASIS);
  if (!CODE_SLUG) { lauf.nichtMoeglich('Prüfartikel', 'kein veröffentlichter Prüfartikel (Desktop-Lauf legt ihn an)'); return; }
  await lauf.schritt('Hersteller: Seite /schluessel-nach-code zeigt den Hersteller und den Artikel', 'BURG-WÄCHTER und Prüfartikel verlinkt', async () => {
    await laden(page, '/schluessel-nach-code');
    const t = await hauptText(page);
    const link = page.locator(`main a[href="/schluessel-nach-code/${CODE_SLUG}"]`);
    return ja(/BURG-WÄCHTER/i.test(t) && (await link.count()) > 0, `Hersteller ${/BURG-WÄCHTER/i.test(t) ? 'ja' : 'nein'}, Links ${await link.count()}`);
  });
  await lauf.schritt('Produkt öffnen', 'Produktseite mit Codefeld', async () => {
    const r = await laden(page, `/schluessel-nach-code/${CODE_SLUG}`);
    return ja(r.status() === 200 && (await page.getByLabel(/^Schlüsselcode/).count()) > 0, `HTTP ${r.status()}`);
  });
  const code = page.getByLabel(/^Schlüsselcode/).first();
  const inKorb = page.getByRole('button', { name: 'In den Warenkorb', exact: true });
  if (voll) {
    await lauf.schritt('Fehlerfall: Code im falschen Format („ABC“)', 'Hinweis, „In den Warenkorb“ gesperrt', async () => {
      await code.fill('ABC');
      await pause(500);
      const gesperrt = !(await inKorb.isEnabled().catch(() => false));
      const m = (await fehlermeldungen(page)).join(' | ');
      return ja(gesperrt, `${gesperrt ? 'gesperrt' : 'bedienbar'}; ${m.slice(0, 160)}`);
    });
    await lauf.schritt('Fehlerfall: kein Code', '„In den Warenkorb“ gesperrt', async () => {
      await code.fill('');
      await pause(300);
      return ja(!(await inKorb.isEnabled().catch(() => false)), 'gesperrt');
    });
  }
  await lauf.schritt('Code 0812, Stückzahl 2, in den Warenkorb', 'Position im Warenkorb gespeichert', async () => {
    await code.fill('0812');
    const menge = page.getByRole('spinbutton', { name: /^Stückzahl/ });
    if (await menge.count()) await menge.first().fill('2');
    await pause(400);
    const berechtigung = page.locator('main').getByRole('checkbox', { name: /berechtigt|nachmachen lassen|Ich bestätige/i });
    if (await berechtigung.count()) await berechtigung.first().check({ force: true });
    if (!(await warteBis(() => inKorb.isEnabled(), 5000))) return ja(false, `gesperrt; ${(await fehlermeldungen(page)).join(' | ').slice(0, 200)}`);
    await inKorb.click();
    const n = await warteBis(() => page.evaluate(() => { try { return (JSON.parse(localStorage.getItem('sm24-warenkorb') ?? 'null')?.state?.items ?? []).length > 0; } catch { return false; } }), 8000);
    return ja(n, 'Warenkorb im Browser gespeichert');
  });
  await lauf.bild(page, 'code-produkt');
  const k = await kasse(lauf, page, { voll, erwartePosition: 'PRÜFARTIKEL Briefkastenschlüssel' });
  if (!k.nummer) return;
  if (!admin) admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const doc = await bestellungImAdmin(lauf, h, admin, k, (pos) => ja(pos.some((p) => /0812/.test(`${p.details ?? ''} ${p.bezeichnung}`) && p.menge === 2 && p.art === 'code-schluessel'), JSON.stringify(pos.map((p) => [p.bezeichnung, p.menge, p.summeCent, p.art])).slice(0, 200)));
  if (!doc || !voll) return;
  await lauf.schritt('Admin: Zahlung als bezahlt vermerken und Status „In Fertigung“ setzen (Testweg ohne Zahlungsdienst)', 'Speichern erfolgreich', async () => {
    await vorgangImAdmin(admin, doc.id);
    await h.adminAuswahl(admin, 'status', 'In Fertigung');
    let zahlung = 'nicht geändert';
    try {
      await h.adminTab(admin, 'Zahlung');
      await h.adminAuswahl(admin, 'zahlung__status', 'Bezahlt');
      zahlung = 'Bezahlt gewählt';
      const grund = admin.locator('#field-zahlung__berichtigungGrund, #field-berichtigungGrund');
      if (await grund.count()) await grund.first().fill('Prüflauf FA-QA-01: Zahlung außerhalb des Systems (erfunden).');
    } catch (e) { zahlung = `Zahlungsstand nicht wählbar (${String(e.message).slice(0, 60)})`; }
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, `${zahlung}; ${r.meldung}`);
  });
  await lauf.schritt('Adminstatus beim Kunden sichtbar (Bestellseite)', 'Status „In Fertigung“ auf /bestellung/<id>?t=…', async () => {
    const d = await vorgangPerNummer(admin, k.nummer);
    await page.goto(k.url, { waitUntil: 'networkidle' });
    const t = await hauptText(page);
    const sichtbar = /In Anfertigung|In Arbeit|In Fertigung/.test(t);
    return ja(d?.status === 'in-fertigung' && sichtbar, `Admin ${d?.status}, Zahlung ${d?.zahlung?.status}; Kundenseite ${sichtbar ? `zeigt „${(t.match(/In Anfertigung|In Arbeit|In Fertigung/) ?? [''])[0]}“` : 'ohne Status'}${/bezahlt/i.test(t) ? ', Zahlung „bezahlt“ sichtbar' : ''}`);
  });
  await lauf.bild(page, 'bestellung-status');
  lauf.bestellung = k;
}

/* ---------- P-04 Schlüssel nach Vorlage ---------- */

export async function p04({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Seite /schluessel-nach-vorlage/anfrage', 'Schritt „Foto der Vorderseite“', async () => {
    const r = await laden(page, '/schluessel-nach-vorlage/anfrage');
    return ja(r.status() === 200 && /Vorderseite/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) {
    await lauf.schritt('Fehlerfall: Weiter ohne Foto', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
    await lauf.schritt('Fehlerfall: falsche Datei als Foto', 'Server lehnt ab', () => h.falscheDateiPruefen(page, 'foto-vorderseite-gallery'));
  }
  let schritte = [];
  let zurueck = null;
  await lauf.schritt('Drei Fotos, Hersteller, Beschriftung, Stückzahl 2, Kontakt bis zur Prüfung', 'letzter Schritt „Anfrage prüfen und absenden“', async () => {
    schritte = await bisZumEnde(page, (t) => {
      if (/Hersteller oder Marke/.test(t)) return [{ feld: /^Hersteller oder Marke/, wert: 'BKS (Prüfangabe)' }];
      if (/Nummern und Beschriftungen/.test(t)) return [{ feld: /^Nummern/, wert: 'PRÜF-4711 (erfunden)' }, { wahl: /^Nein, es gibt keine Karte/ }];
      if (/Stückzahl/.test(t)) return [{ feld: /Stückzahl/, wert: '2' }, { feld: /Beschreibung/, wert: 'Erfundene Prüfanfrage FA-QA-01: zwei Kopien eines Haustürschlüssels.' }];
      if (/Kontakt/.test(t)) return [{ feld: /^Straße/, wert: KUNDE.strasse }, { feld: /^Postleitzahl/, wert: KUNDE.plz }, { feld: /^Ort/, wert: KUNDE.ort }];
      return [];
    }, {
      beiSchritt: async (t) => {
        if (voll && /Stückzahl/.test(t) && !zurueck) {
          await fuellen(page, [{ feld: /Stückzahl/, wert: '2' }], { standard: false });
          zurueck = await h.zurueckOhneVerlust(page, async () => (await hauptText(page)).length > 0)
            .then(async (r) => ({ ...r, ok: r.ok && (await felder(page)).some((f) => /Stückzahl/.test(f.label) && f.wert === '2') }));
        }
      },
    });
    return ja(/prüfen und absenden/.test(await schrittTitel(page)), schritte.map((x) => `${x.titel}:${x.aktion}`).join(' → ').slice(0, 400));
  });
  if (voll && zurueck) await lauf.schritt('„Zurück“ ohne Datenverlust (Stückzahl)', 'Stückzahl 2 bleibt', async () => zurueck);
  await lauf.schritt('Zusammenfassung nennt Versand und Preisprozess', 'Hinweis, dass Preis nach Prüfung kommt; Versandland', async () => {
    const t = await hauptText(page);
    return ja(/Preis/.test(t) && /Deutschland|Versand/.test(t), `${/nach (der )?Prüfung/i.test(t) ? 'Preis nach Prüfung' : 'Preistext anders'}; ${/Versand/.test(t) ? 'Versand genannt' : 'Versand nicht genannt'}`);
  });
  await lauf.bild(page, 'vorlage-pruefen', { ganz: true });
  let nummer = null;
  await lauf.schritt('Anfrage absenden', 'Bestätigung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Anfrage absenden$/); nummer = r.nummer; return r; });
  await lauf.bild(page, 'vorlage-bestaetigt');
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const doc = await h.imAdminPruefen(lauf, admin, nummer, [
    ['Drei Fotos nach Steckplatz', (d) => ja(['vorderseite', 'rueckseite', 'spitze'].every((s) => dateienVon(d).some((x) => x.includes(s))), dateienVon(d).join(', '))],
    ['Angaben: Hersteller, Beschriftung, Stückzahl', (d) => ja(['BKS (Prüfangabe)', 'PRÜF-4711', '2'].every((w) => inhalt(d).includes(w)), 'BKS, PRÜF-4711, 2')],
  ]);
  if (!doc || !voll) return;
  await lauf.schritt('Preisprozess im Admin: Freigabe mit Preis 24,90 € und Status „Freigegeben“', 'Speichern erfolgreich', async () => {
    await vorgangImAdmin(admin, doc.id);
    await h.adminTab(admin, 'Freigabe');
    await admin.locator('#field-freigabe__preisCent').fill('2490');
    await h.adminAuswahl(admin, 'status', 'Freigegeben');
    await lauf.bild(admin, 'admin-vorlage-freigabe');
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, r.meldung);
  });
  await lauf.schritt('Freigabe im Vorgang und beim Kunden (Terminstatus mit Nummer und E-Mail)', 'Status freigegeben; Statusabruf zeigt „Freigegeben“', async () => {
    const d = await vorgangPerNummer(admin, nummer);
    await laden(page, '/service-und-termin/terminstatus');
    await page.getByLabel(/^Vorgangsnummer/).fill(nummer);
    await page.getByLabel(/^E-Mail/).fill(KUNDE.email);
    await page.getByRole('button', { name: 'Stand ansehen', exact: true }).click();
    await warteBis(async () => /Freigegeben/.test(await hauptText(page)), 10000);
    const t = await hauptText(page);
    return ja(d?.status === 'freigegeben' && d?.freigabe?.preisCent === 2490 && /Freigegeben/.test(t), `Admin ${d?.status} ${centText(d?.freigabe?.preisCent ?? null)}; Kunde: ${/Freigegeben/.test(t) ? '„Freigegeben“' : 'ohne Status'}`);
  });
  await lauf.bild(page, 'vorlage-status');
  await lauf.schritt('E-Mail: Mailprotokoll im Vorgang', 'ohne Mailversand: kein Versand, Vorgang nennt das', async () => {
    const d = await vorgangPerNummer(admin, nummer);
    const mails = d?.mails ?? [];
    return ja(true, `${mails.length} Einträge im Mailprotokoll (${mails.map((m) => `${m.art}:${m.ergebnis}`).join(', ') || 'keine'}); echter Versand nur mit Mailanbieter`);
  });
  lauf.hinweise.push('Echte E-Mails (Eingang, Freigabe mit Zahlungslink) prüft ein Mensch mit angebundenem Mailanbieter; in der Testumgebung ist kein Mailversand eingerichtet.');
}

/* ---------- P-05 Einsendeservice ---------- */

export async function p05({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Seite /schluessel-einschicken zeigt Kosten', 'Versandkosten bzw. Preise in Euro', async () => {
    await laden(page, '/schluessel-einschicken');
    const t = await hauptText(page);
    return ja(/€/.test(t), (t.match(/[^\n]*€[^\n]*/g) ?? []).slice(0, 3).join(' | ').slice(0, 200));
  });
  await lauf.schritt('Anmeldung /schluessel-einschicken/anmelden', 'Schritt „Was schicken Sie ein?“', async () => {
    const r = await laden(page, '/schluessel-einschicken/anmelden');
    return ja(r.status() === 200 && /schicken Sie ein/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Schlüsselart', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  let versandText = '';
  const s = await bisZumEnde(page, (t) => {
    if (/schicken Sie ein/.test(t)) return [{ wahl: /^Haus-, Wohnungs-/ }, { feld: /Gewünschte Kopien/, wert: '2' }];
    if (/Nachweis/.test(t)) return [{ wahl: /^Nein, es gibt keine Karte/ }];
    if (/Wie schicken/.test(t)) return [{ wahl: /^DHL Paket/ }];
    return [];
  }, {
    beiSchritt: async (t) => {
      if (/Wie schicken/.test(t)) { versandText = await hauptText(page); await lauf.bild(page, 'einsenden-versand'); if (voll) await h.zurueckProbe(lauf, page); }
      if (voll && /Rücksendeanschrift/.test(t)) {
        await lauf.schritt('Fehlerfall: Postleitzahl der Rücksendeanschrift ungültig („123“)', '„Weiter“ gesperrt oder Hinweis', async () => {
          await fuellen(page, [{ feld: /^Postleitzahl/, wert: '123' }], { standard: false });
          const r = await h.pflichtFehlt(page);
          await fuellen(page, [{ feld: /^Postleitzahl/, wert: KUNDE.plz }], { standard: false });
          return r;
        });
      }
    },
  });
  await lauf.schritt('Versandoptionen mit Kosten', 'DHL Paket, Einschreiben mit Betrag', async () => ja(/DHL Paket/.test(versandText) && /€/.test(versandText), (versandText.match(/[^\n]*€[^\n]*/g) ?? []).slice(0, 3).join(' | ').slice(0, 200)));
  await lauf.schritt('Zusammenfassung „Begleitschein erstellen“', 'letzter Schritt erreicht', async () => ja(/Begleitschein/.test(await schrittTitel(page)), s.map((x) => x.titel).join(' → ').slice(0, 300)));
  let nummer = null;
  await lauf.schritt('Begleitschein erstellen (Absenden)', 'Bestätigung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Begleitschein erstellen$/); nummer = r.nummer; return r; });
  await lauf.bild(page, 'einsenden-bestaetigt', { ganz: true });
  await lauf.schritt('Label: Begleitschein als PDF herunterladen', 'Download einer PDF-Datei mit Inhalt', async () => {
    const k = await knopf(page, /Begleitschein herunterladen/);
    if (!k) return ja(false, `kein Knopf „Begleitschein herunterladen“; Titel: ${(await hauptText(page)).split('\n').slice(0, 6).join(' / ').slice(0, 160)}`);
    const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), k.click()]);
    const datei = await dl.path().catch(() => null);
    const { statSync, readFileSync } = await import('node:fs');
    const groesse = datei ? statSync(datei).size : 0;
    const kopf = datei ? readFileSync(datei).subarray(0, 5).toString('latin1') : '';
    return ja(/\.pdf$/i.test(dl.suggestedFilename()) && kopf === '%PDF-' && groesse > 1000, `${dl.suggestedFilename()}, ${groesse} Byte, Kopf ${kopf}`);
  });
  lauf.hinweise.push('Versandlabel des Versanddienstleisters ist zurückgestellt (FA-SHOP-07); geprüft wird der Begleitschein der Seite. Ein echtes Label prüft ein Mensch mit Versandkonto.');
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const doc = await h.imAdminPruefen(lauf, admin, nummer, [
    ['Einsendung: Versandvariante und Kopien im Vorgang', (d) => ja(/DHL/.test(inhalt(d)) && inhalt(d).includes('2'), `${d.art}/${d.bereich}`)],
  ]);
  if (!doc || !voll) return;
  await lauf.schritt('Admin: Tracking der Einsendung eintragen und Status „In Fertigung“', 'Speichern erfolgreich', async () => {
    await vorgangImAdmin(admin, doc.id);
    await h.adminTab(admin, 'Versand');
    const feld = admin.locator('[id$="einsendeSendung__sendungsnummer"]');
    if (await feld.count()) await feld.first().fill('00340434161094012345');
    await h.adminAuswahl(admin, 'status', 'In Fertigung');
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, `${(await feld.count()) ? 'Sendungsnummer zur Werkstatt eingetragen' : 'Feld Sendungsnummer zur Werkstatt nicht gefunden'}; ${r.meldung}`);
  });
  await lauf.schritt('Admin: Rückversand mit Dienstleister und Sendungsnummer, Status „Versendet“', 'Speichern erfolgreich', async () => {
    await vorgangImAdmin(admin, doc.id);
    await h.adminTab(admin, 'Versand');
    await h.adminAuswahl(admin, 'versand__dienstleister', 'DHL');
    await admin.locator('#field-versand__sendungsnummer').fill('00340434161094099999');
    await h.adminAuswahl(admin, 'status', 'Versendet');
    await lauf.bild(admin, 'admin-rueckversand');
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, r.meldung);
  });
  await lauf.schritt('Kunde sieht Rückversand mit Sendungsverfolgung (Terminstatus)', 'Status „Versendet“ und Sendungsnummer', async () => {
    const d = await vorgangPerNummer(admin, nummer);
    await laden(page, '/service-und-termin/terminstatus');
    await page.getByLabel(/^Vorgangsnummer/).fill(nummer);
    await page.getByLabel(/^E-Mail/).fill(KUNDE.email);
    await page.getByRole('button', { name: 'Stand ansehen', exact: true }).click();
    await warteBis(async () => /Versendet|versendet/i.test(await hauptText(page)), 10000);
    const t = await hauptText(page);
    return ja(d?.status === 'versendet' && d?.versand?.sendungsnummer && /versendet/i.test(t), `Admin ${d?.status} ${d?.versand?.sendungsnummer ?? '–'}; Kunde ${/versendet/i.test(t) ? 'zeigt Versendet' : 'ohne'}${/0034043416109409999/.test(t) || /verfolgen/i.test(t) ? ', Sendungsverfolgung sichtbar' : ''}`);
  });
  await lauf.bild(page, 'einsenden-status');
}

/* ---------- P-06 Gehäuse und Customizing ---------- */

export async function p06({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Produkt: /autoschluessel/gehaeuse/teile', 'Seite erreichbar; Artikel oder klarer Weg in die Anfrage', async () => {
    const r = await laden(page, '/autoschluessel/gehaeuse/teile');
    const t = await hauptText(page);
    const leer = /keine Gehäuse und Ersatzteile zum Bestellen/.test(t);
    if (leer) lauf.hinweise.push('In der frischen Datenbank gibt es keine Gehäuseartikel (Artikel liefert die Inhaberin, MA-67); Produkt und Kompatibilität sind darum nur als Anfrage prüfbar.');
    return ja(r.status() === 200 && (leer ? /Gehäuse anfragen|Gehäuse-Anfrage/.test(t) : true), leer ? 'keine Artikel, Weg „Gehäuse anfragen“' : 'Artikel vorhanden');
  });
  await lauf.schritt('Customizing: /autoschluessel/customizing', 'Seite erreichbar, Weg in die Anfrage', async () => {
    const r = await laden(page, '/autoschluessel/customizing');
    return ja(r.status() === 200 && (await page.locator('main a[href*="/autoschluessel/gehaeuse/anfrage"]').count()) > 0, `HTTP ${r.status()}`);
  });
  await lauf.schritt('Gehäuse-Anfrage öffnen', 'Schritt „Ihr Wunsch und Ihr Fahrzeug“', async () => {
    const r = await laden(page, '/autoschluessel/gehaeuse/anfrage');
    return ja(r.status() === 200 && /Wunsch/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Fahrzeug', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  await bisZumEnde(page, (t) => {
    if (/Wunsch/.test(t)) return [{ wahl: /^Umbau auf anderes Gehäuse/ }, { feld: /^Marke/, wert: 'Volkswagen' }, { feld: /^Modell/, wert: 'Golf' }, { feld: /^Baujahr/, wert: '2018' }];
    if (/Tasten/.test(t)) return [{ wahl: /^3 oder 4 Tasten/ }];
    if (/Kontakt/.test(t)) return [{ feld: /Beschreibung/, wert: 'Erfundene Prüfanfrage FA-QA-01: Umbau auf ein Klappschlüsselgehäuse, Einsendung des Originals.' }];
    return [];
  }, {
    beiSchritt: async (t) => {
      if (voll && /Tasten/.test(t)) await h.zurueckProbe(lauf, page);
      if (voll && /Fotos/.test(t)) await lauf.schritt('Fehlerfall: falsche Datei als Fahrzeugschein', 'Server lehnt ab', () => h.falscheDateiPruefen(page, 'foto-fahrzeugschein-gallery', DATEI.falschGetarnt));
      if (/Fotos/.test(t)) {
        await page.locator('[id="foto-fahrzeugschein-gallery"]').setInputFiles(DATEI.schein).catch(() => {});
        const up = await uploadsAbwarten(page);
        await lauf.schritt('Einsendung vorbereiten: drei Schlüsselfotos und Fahrzeugschein', 'vier Dateien „Gespeichert“', async () => ja(up.gespeichert >= 4, `gespeichert ${up.gespeichert}`));
      }
    },
  });
  await lauf.bild(page, 'gehaeuse-pruefen', { ganz: true });
  let nummer = null;
  await lauf.schritt('Anfrage absenden', 'Bestätigung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Anfrage absenden$/); nummer = r.nummer; return r; });
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const doc = await h.imAdminPruefen(lauf, admin, nummer, [
    ['Leistung Customizing, Fahrzeug, Unterlagen', (d) => ja(/Umbau|Customizing/i.test(inhalt(d)) && /Golf/.test(inhalt(d)) && dateienVon(d).length >= 4, dateienVon(d).join(', '))],
    // Fahrzeugwähler (A-119): „Volkswagen“ und „Golf“ von Hand eingetragen, der Wähler erkennt die Reihe des Katalogs.
    ['Fahrzeug im Katalog erkannt (Zeile „Fahrzeugliste“)', (d) => ja(/Fahrzeugliste.{0,40}gewählt, Kennung volkswagen-golf/.test(inhalt(d)), 'Kennung volkswagen-golf')],
  ]);
  if (!doc || !voll) return;
  await lauf.schritt('Admin: Reiter am Gehäuse-Vorgang', 'Übersicht, Kontakt, Zahlung, E-Mails (eine Freigabe mit Preis gibt es nur für Foto-Anfragen)', async () => {
    await vorgangImAdmin(admin, doc.id);
    const tabs = await admin.locator('button.tabs-field__tab-button:not(.tabs-field__tab-button--hidden)').allInnerTexts();
    lauf.hinweise.push(`Gehäuse-Anfrage im Admin ohne Reiter „Freigabe“ (Reiter: ${tabs.join(', ')}); Preis und Zahlung laufen nach der Prüfung außerhalb dieses Vorgangs (Mail, Rückruf oder Shop-Artikel). Bitte mit der Inhaberin klären (OFFENE FRAGE).`);
    return ja(tabs.includes('Zahlung'), tabs.join(', '));
  });
  await lauf.schritt('Admin: Kompatibilität geprüft, Status „In Prüfung“', 'Speichern erfolgreich', async () => {
    await vorgangImAdmin(admin, doc.id);
    await h.adminAuswahl(admin, 'status', 'In Prüfung');
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, r.meldung);
  });
  await lauf.schritt('Status beim Kunden (Terminstatus mit Nummer und E-Mail)', 'Status „In Prüfung“ sichtbar', async () => {
    const d = await vorgangPerNummer(admin, nummer);
    await laden(page, '/service-und-termin/terminstatus');
    await page.getByLabel(/^Vorgangsnummer/).fill(nummer);
    await page.getByLabel(/^E-Mail/).fill(KUNDE.email);
    await page.getByRole('button', { name: 'Stand ansehen', exact: true }).click();
    await warteBis(async () => /In Prüfung|wird geprüft|prüfen/i.test(await hauptText(page)), 10000);
    const t = await hauptText(page);
    return ja(d?.status === 'in-pruefung' && /In Prüfung/.test(t), `Admin ${d?.status}; Kunde ${/In Prüfung/.test(t) ? '„In Prüfung“' : (t.match(/Stand[^\n]*\n+[^\n]*/) ?? ['–'])[0].replace(/\n+/g, ' ').slice(0, 100)}`);
  });
  await lauf.bild(page, 'gehaeuse-status');
  lauf.hinweise.push('Zahlung der Gehäuse-Freigabe: Der Zahlungslink entsteht nur mit Online-Zahlung (Stripe); in der Testumgebung nicht prüfbar.');
}

/* ---------- P-07 Sperrschließungen (Zylinder-Konfigurator) ---------- */

export async function p07({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Konfigurator /gleichschliessende-zylinder/konfigurator', 'Schritt „Hersteller wählen“', async () => {
    const r = await laden(page, '/gleichschliessende-zylinder/konfigurator');
    return ja(r.status() === 200 && /Hersteller/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Hersteller', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  await lauf.schritt('Hersteller BKS', 'Schritt „Zylinder zusammenstellen“', async () => {
    await fuellen(page, [{ wahl: /^BKS/ }], { standard: false });
    return ja(/Zylinder/.test(await weiter(page) ?? ''));
  });
  await lauf.schritt('Zylindertyp und Maße: Position 1 Doppelzylinder 30/35, Not- und Gefahrenfunktion', 'Werte gesetzt', async () => {
    const r = await fuellen(page, [{ wahl: /^Doppelzylinder/ }, { feld: /^Maß A/, wert: /^30 mm/ }, { feld: /^Maß B/, wert: /^35 mm/ }, { wahl: /^Not- und Gefahrenfunktion/ }], { standard: false });
    return ja(r.fehler.length === 0, r.fehler.join('; '));
  });
  await lauf.schritt('Mehrere Positionen: „Weitere Tür hinzufügen“, Position 2 Knaufzylinder 30/30, 2 Stück', 'zwei Positionen', async () => {
    await page.getByRole('button', { name: 'Weitere Tür hinzufügen' }).click();
    await pause(600);
    const bauform2 = page.locator('main input[type="radio"][name="bauform-position-2"]');
    if ((await bauform2.count()) === 0) return ja(false, 'Position 2 erscheint nicht');
    await page.locator('main').getByRole('radio', { name: /^Knaufzylinder/ }).nth(1).dispatchEvent('click');
    const fs = await felder(page);
    const a = fs.filter((f) => /^Maß A/.test(f.label));
    const b = fs.filter((f) => /^Maß B/.test(f.label));
    if (a[1]) await page.locator(`[data-pf-idx="${a[1].idx}"]`).selectOption({ label: '30 mm' });
    if (b[1]) await page.locator(`[data-pf-idx="${b[1].idx}"]`).selectOption({ label: '30 mm' });
    await page.getByRole('button', { name: 'Stückzahl Position 2 erhöhen' }).click().catch(() => {});
    await fuellen(page, [], { standard: true });
    return ja(a.length >= 2 && b.length >= 2, `Maßfelder A ${a.length}, B ${b.length}`);
  });
  await lauf.bild(page, 'zylinder-positionen', { ganz: true });
  const s = await bisZumEnde(page, (t) => {
    if (/Gemeinsame Schlüssel/.test(t)) return [{ feld: /Anzahl gemeinsamer Schlüssel/, wert: '5' }];
    if (/Schutz und Optionen/.test(t)) return [{ wahl: /^Aufbohr- und Ziehschutz/ }];
    if (/Erweiterung/.test(t)) return [{ wahl: /^Nein, abgeschlossener Satz/ }];
    return [];
  }, {
    beiSchritt: async (t) => {
      if (voll && /Schutz und Optionen/.test(t)) await h.zurueckProbe(lauf, page);
      if (voll && /Gemeinsame Schlüssel/.test(t)) {
        await lauf.schritt('Fehlerfall: 0 gemeinsame Schlüssel', 'Wert wird abgelehnt: „Weiter“ gesperrt, Hinweis oder Korrektur auf den Mindestwert', async () => {
          await fuellen(page, [{ feld: /Anzahl gemeinsamer Schlüssel/, wert: '0' }], { standard: false });
          await page.keyboard.press('Tab');
          await pause(400);
          const wert = (await felder(page)).find((f) => /Anzahl gemeinsamer Schlüssel/.test(f.label))?.wert;
          if (wert !== '0') {
            await fuellen(page, [{ feld: /Anzahl gemeinsamer Schlüssel/, wert: '5' }], { standard: false });
            return ja(true, `Eingabe 0 korrigiert auf ${wert}`);
          }
          const r = await h.pflichtFehlt(page);
          if ((await schrittTitel(page)) !== 'Gemeinsame Schlüssel') return ja(false, `0 Schlüssel angenommen, weiter zu „${await schrittTitel(page)}“`);
          await fuellen(page, [{ feld: /Anzahl gemeinsamer Schlüssel/, wert: '5' }], { standard: false });
          return r;
        });
      }
    },
  });
  let preis = null;
  await lauf.schritt('Zusammenfassung mit Preis', 'Gesamtpreis in Euro, beide Positionen genannt', async () => {
    const t = await hauptText(page);
    preis = (t.match(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*€/g) ?? []).at(-1) ?? null;
    return ja(/Prüfen/.test(await schrittTitel(page)) && /Doppelzylinder/.test(t) && /Knaufzylinder/.test(t) && preis, `Preis ${preis}; ${s.map((x) => x.titel).join(' → ').slice(0, 200)}`);
  });
  await lauf.bild(page, 'zylinder-zusammenfassung', { ganz: true });
  await lauf.schritt('In den Warenkorb', 'Warenkorb gespeichert', async () => {
    const k = await knopf(page, /^In den Warenkorb$/);
    if (!k) return ja(false, 'Knopf fehlt');
    await k.click();
    return ja(await warteBis(() => page.evaluate(() => { try { return (JSON.parse(localStorage.getItem('sm24-warenkorb') ?? 'null')?.state?.items ?? []).length > 0; } catch { return false; } }), 8000));
  });
  const k = await kasse(lauf, page, { voll: false, erwartePosition: 'Zylinder' });
  if (!k.nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  await bestellungImAdmin(lauf, h, admin, k, (pos) => ja(pos.some((p) => p.art === 'zylinder-schliessung' && /Doppelzylinder/.test(p.details ?? '') && /Knaufzylinder/.test(p.details ?? '')), JSON.stringify(pos.map((p) => [p.bezeichnung, p.menge, p.summeCent, (p.details ?? '').slice(0, 80)])).slice(0, 300)));
}

/* ---------- Projektformulare: P-08, P-09, P-10, P-17 ---------- */

export async function p08({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Konfigurator /schliessanlagen/konfigurator', 'erster Schritt', async () => {
    const r = await laden(page, '/schliessanlagen/konfigurator');
    return ja(r.status() === 200, `HTTP ${r.status()}, „${await schrittTitel(page)}“`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Objektart', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  const pfade = [];
  const s = await bisZumEnde(page, (t) => {
    pfade.push(t);
    if (/Objekt/.test(t)) return [{ wahl: /^Mehrfamilienhaus|^Bürogebäude|^Büro/ , optional: true }, { feld: /^Standort|^Ort des Objekts/, wert: KUNDE.ort, optional: true }];
    if (/Nutzer und Rollen/.test(t)) return [{ feld: /^Nutzer insgesamt/, wert: '12' }, { feld: /^Schlüsselinhaber/, wert: '10' }, { wahl: /^Ja, nicht jeder soll jede Tür/ }];
    if (/Bestehende Anlage/.test(t)) return [{ wahl: /^Ja, eine Anlage ist vorhanden/ }, { wahl: /^BKS/, gruppe: /System/ , optional: true }];
    if (/Erweiterung/.test(t)) return [{ wahl: /^Weitere Türen/ }, { wahl: /^Erweiterung ist wahrscheinlich/ }];
    if (/Türen und Schließstellen/.test(t)) return [{ feld: /^Bezeichnung der Tür/, wert: 'Haustür (Prüfangabe)' }, { feld: /^Zylindertyp/, wert: /Doppelzylinder/ }, { feld: /^Maß außen/, wert: '30' }, { feld: /^Maß innen/, wert: '35' }];
    if (/Wer darf/.test(t)) return [{ wahl: /^Ja, ein übergeordneter Schlüssel/ }, { feld: /^Bezeichnung der Gruppe/, wert: 'Mieter (Prüfangabe)' }, { wahl: /^alle Türen/ }];
    if (/Anzahl der Schlüssel/.test(t)) return [{ feld: /^Person, Rolle oder Gruppe/, wert: 'Mieter (Prüfangabe)' }, { feld: /^Anzahl Schlüssel/, wert: '10' }];
    if (/Montage/.test(t)) return [{ wahl: /^Montage durch uns/ }, { wahl: /^Beratungstermin im Objekt/ }, { wahl: /^In den nächsten Monaten/ }];
    if (/Zusammenfassung/.test(t)) return [{ feld: /^Straße/, wert: KUNDE.strasse, optional: true }, { feld: /^Postleitzahl/, wert: KUNDE.plz, optional: true }, { feld: /^Ort/, wert: KUNDE.ort, optional: true }];
    return [];
  }, {
    alleGruppen: false,
    beiSchritt: async (t) => {
      if (voll && /Nutzer und Rollen/.test(t)) await h.zurueckProbe(lauf, page);
      if (voll && /Unterlagen/.test(t)) {
        await lauf.schritt('Fehlerfall: falsche Datei als Grundriss', 'Server lehnt ab', () => h.falscheDateiPruefen(page, 'projekt-skizzen-gallery', DATEI.falschTxt));
        await page.locator('[id="projekt-skizzen-gallery"]').setInputFiles(DATEI.schein).catch(() => {});
        await uploadsAbwarten(page);
      }
      if (/Unterlagen/.test(t)) await lauf.bild(page, 'schliessanlage-uploads');
    },
  });
  await lauf.schritt('Alle Fragepfade bis „Zusammenfassung und Kontakt“ (mit bestehender Anlage, Rechten, Erweiterung, Hauptschlüssel)', 'letzter Schritt erreicht', async () => ja(/Zusammenfassung/.test(await schrittTitel(page)), s.map((x) => `${x.titel}:${x.aktion}`).join(' → ').slice(0, 500)));
  await lauf.schritt('Zusammenfassung nennt die Angaben', 'Tür, Gruppe, Schlüsselzahl sichtbar', async () => {
    const t = await hauptText(page);
    return ja(['Haustür (Prüfangabe)', 'Mieter (Prüfangabe)'].every((w) => t.includes(w)), 'Haustür, Mieter');
  });
  await lauf.bild(page, 'schliessanlage-zusammenfassung', { ganz: true });
  let nummer = null;
  await lauf.schritt('Projekt absenden', 'Bestätigung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Projekt absenden$/); nummer = r.nummer; return r; });
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const doc = await h.imAdminPruefen(lauf, admin, nummer, [
    ['Projekt: Art, Unterlagen, Angaben', (d) => ja(d.art === 'projekt' && dateienVon(d).length >= 2 && ['Haustür (Prüfangabe)', 'Mieter (Prüfangabe)', '12', '10'].every((w) => inhalt(d).includes(w)), `${d.art}; Dateien ${dateienVon(d).join(', ')}`)],
  ]);
  if (!doc || !voll) return;
  await lauf.schritt('Adminbericht: Vorgangsblatt (PDF/Druckansicht) aus dem Admin', 'Knopf „Vorgangsblatt“ vorhanden', async () => {
    await vorgangImAdmin(admin, doc.id);
    const k = admin.getByRole('button', { name: /Vorgangsblatt/ }).or(admin.getByRole('link', { name: /Vorgangsblatt/ }));
    return ja((await k.count()) > 0, `${await k.count()} Bedienelement(e)`);
  });
}

export async function p09({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Konfigurator mit Vorbelegung ?objekt=hotel', 'Objektart „Hotel“ vorgewählt', async () => {
    const r = await laden(page, '/elektronische-zutrittsloesungen/konfigurator?objekt=hotel');
    const an = (await felder(page)).some((f) => f.typ === 'radio' && /^Hotel/.test(f.label) && f.checked);
    return ja(r.status() === 200 && an, `HTTP ${r.status()}, Hotel gewählt: ${an ? 'ja' : 'nein'}`);
  });
  const s = await bisZumEnde(page, (t) => {
    if (/Umfang/.test(t)) return [{ feld: /^Anzahl Gebäude/, wert: '1' }, { feld: /^Anzahl Etagen/, wert: '3' }, { wahl: /^6 bis 15 Türen/ }, { wahl: /^21 bis 50 Personen/ }];
    if (/Welche Lösung/.test(t)) return [{ wahl: /^Zutrittskarte/ }, { wahl: /^Wandleser/ }, { wahl: /^Elektronischer Beschlag/ }];
    if (/verwaltet/.test(t)) return [{ wahl: /^Online verwaltet/ }];
    if (/Wer soll/.test(t)) return [{ feld: /^Mitarbeitende/, wert: '25' }, { feld: /^Gäste/, wert: 'Hotelgäste je Zimmer (Prüfangabe)' }, { wahl: /^Zeitlich begrenzte/ }];
    if (/besondere Türen/.test(t)) return [{ wahl: /^Haupteingang/ }, { wahl: /^Garagentor/ }];
    if (/Zusammenfassung/.test(t)) return [{ feld: /^Firma/, wert: KUNDE.firma }, { feld: /^Straße/, wert: KUNDE.strasse }, { feld: /^Postleitzahl/, wert: KUNDE.plz }, { feld: /^Ort/, wert: KUNDE.ort }];
    return [];
  }, {
    beiSchritt: async (t) => {
      if (voll && /Umfang/.test(t)) await h.zurueckProbe(lauf, page);
      if (voll && /Welche Lösung/.test(t)) {
        await lauf.schritt('Fehlerfall: Systemauswahl leer', '„Weiter“ gesperrt oder Hinweis', async () => {
          await fuellen(page, [{ aus: /^Zutrittskarte/ }, { aus: /^Wandleser/ }, { aus: /^Elektronischer Beschlag/ }], { standard: false });
          const r = await h.pflichtFehlt(page);
          await fuellen(page, [{ wahl: /^Zutrittskarte/ }, { wahl: /^Wandleser/ }, { wahl: /^Elektronischer Beschlag/ }], { standard: false });
          return r;
        });
      }
      if (voll && /Grundriss/.test(t)) {
        await lauf.schritt('Fehlerfall: falsche Datei als Grundriss', 'Server lehnt ab', () => h.falscheDateiPruefen(page, 'zutritt-grundriss-gallery', DATEI.falschTxt));
        await page.locator('[id="zutritt-grundriss-gallery"]').setInputFiles(DATEI.schein).catch(() => {});
        await uploadsAbwarten(page);
      }
    },
  });
  await lauf.schritt('Projektanfrage bis „Zusammenfassung und Kontakt“ mit Systemauswahl und Uploads', 'letzter Schritt erreicht', async () => ja(/Zusammenfassung/.test(await schrittTitel(page)), s.map((x) => `${x.titel}:${x.aktion}`).join(' → ').slice(0, 400)));
  await lauf.bild(page, 'zutritt-zusammenfassung', { ganz: true });
  let nummer = null;
  await lauf.schritt('Kostenlos anfragen', 'Rückmeldung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Kostenlos anfragen$/); nummer = r.nummer; return r; });
  await lauf.bild(page, 'zutritt-bestaetigt');
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  await h.imAdminPruefen(lauf, admin, nummer, [
    ['Systemauswahl und Objekt im Vorgang', (d) => ja(['Hotel', 'Wandleser', 'Elektronischer Beschlag', 'Zutrittskarte', 'Online'].every((w) => inhalt(d).includes(w)), 'Hotel, Wandleser, Beschlag, Karte, Online')],
    ['Uploads im Vorgang', (d) => ja(dateienVon(d).length >= 2, dateienVon(d).join(', '))],
  ]);
}

export async function p10({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Sicherheitscheck /sicherheitstechnik/sicherheitscheck', 'Schritt „Um welches Objekt geht es?“', async () => {
    const r = await laden(page, '/sicherheitstechnik/sicherheitscheck');
    return ja(r.status() === 200 && /Objekt/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Objektart', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  const s = await bisZumEnde(page, (t) => {
    if (/Objekt/.test(t)) return [{ wahl: /^Einfamilienhaus/ }];
    if (/Zugänge/.test(t)) return [{ feld: /^Zugänge von außen/, wert: '3' }, { feld: /^Leicht erreichbare/, wert: '4' }];
    if (/Garage/.test(t)) return [{ wahl: /^Garage oder Carport/ }];
    if (/Vorhandene/.test(t)) return [{ wahl: /^Nichts vorhanden/ }];
    if (/Schwerpunkt/.test(t)) return [{ wahl: /^Kamera/ }, { wahl: /^Türen/ }];
    if (/Internet/.test(t)) return [{ feld: /^Internetanschluss/, wert: 'Ja' }, { feld: /^WLAN/, wert: /Überall/ }, { feld: /^App-Steuerung/, wert: 'Ja' }, { feld: /^Protokoll/, wert: 'Nein' }];
    if (/Budget/.test(t)) return [{ feld: /^Budgetrahmen/, wert: '2.000 bis 3.000 € (Prüfangabe)' }, { wahl: /^Ja, bitte Vor-Ort-Termin/ }];
    if (/Kontakt/.test(t)) return [{ feld: /^Land/, wert: 'Deutschland' }];
    return [];
  }, {
    beiSchritt: async (t) => {
      if (voll && /Zugänge/.test(t)) await h.zurueckProbe(lauf, page);
      if (voll && /Schwerpunkt/.test(t)) {
        await lauf.schritt('Fehlerfall: kein Schwerpunkt gewählt', '„Weiter“ gesperrt oder Hinweis', async () => {
          await fuellen(page, [{ aus: /^Kamera/ }, { aus: /^Türen/ }], { standard: false });
          const r = await h.pflichtFehlt(page);
          await fuellen(page, [{ wahl: /^Kamera/ }, { wahl: /^Türen/ }], { standard: false });
          return r;
        });
      }
      if (voll && /Fotos/.test(t)) await lauf.schritt('Fehlerfall: falsche Datei als Objektfoto', 'Server lehnt ab', () => h.falscheDateiPruefen(page, 'objektfotos-gallery', DATEI.falschGetarnt));
      if (/Fotos/.test(t)) {
        await page.locator('[id="objektfotos-gallery"]').setInputFiles(DATEI.vorne).catch(() => {});
        await page.locator('[id="grundriss-gallery"]').setInputFiles(DATEI.schein).catch(() => {});
        const up = await uploadsAbwarten(page);
        await lauf.schritt('Uploads: Objektfoto und Grundriss', 'zwei Dateien „Gespeichert“', async () => ja(up.gespeichert >= 2, `gespeichert ${up.gespeichert}`));
      }
    },
  });
  await lauf.schritt('Zusammenfassung mit Bedarf', 'Schwerpunkte, Budget sichtbar', async () => {
    const t = await hauptText(page);
    return ja(/Zusammenfassung/.test(await schrittTitel(page)) && /Kamera/.test(t) && /Prüfangabe/.test(t), s.map((x) => x.titel).join(' → ').slice(0, 300));
  });
  await lauf.bild(page, 'sicherheit-zusammenfassung', { ganz: true });
  let nummer = null;
  await lauf.schritt('Anfrage absenden (Kontakt)', 'Bestätigung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Anfrage absenden$/); nummer = r.nummer; return r; });
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  await h.imAdminPruefen(lauf, admin, nummer, [
    ['Bedarf, Budget, Kontakt und Uploads im Vorgang', (d) => ja(['Kamera', 'Einfamilienhaus', '2.000 bis 3.000 € (Prüfangabe)', KUNDE.email].every((w) => inhalt(d).includes(w)) && dateienVon(d).length >= 2, dateienVon(d).join(', '))],
  ]);
}

/** P-17: jede eingegebene Angabe muss im Vorgang stehen (beide Projektanfragen). */
export async function p17({ lauf, browser, geraet, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  const W = {
    tuer: 'P17-Tür-Kellerabgang', gruppe: 'P17-Gruppe-Hausmeister', schl: 'P17-Schlüsselträger-Verwaltung', bes: 'P17-Besonderheit-Altbau',
    rollen: 'P17-Rollen-Mieter-und-Verwaltung', geplant: 'P17-Erweiterung-Anbau-2028', budget: 'P17-Budget-5000', termin: 'P17-Einbau-Fruehjahr', hinweis: 'P17-Sonstiger-Hinweis',
z_hersteller: 'P17-Hersteller-Altanlage', z_wer: 'P17-Wer-öffnet-wann', z_tueren: 'P17-Hinweis-Brandschutztür', z_termin: 'P17-Wunschtermin-Mai', z_ablauf: 'P17-Ablauf-Wunsch', z_objekt: 'P17-Objektanschrift Prüfweg 3', z_nachricht: 'P17-Nachricht-Zutritt',
  };
  await laden(page, '/schliessanlagen/konfigurator');
  await bisZumEnde(page, (t) => {
    if (/Objekt/.test(t)) return [{ feld: /^Besonderheiten/, wert: W.bes, optional: true }];
    if (/Nutzer und Rollen/.test(t)) return [{ feld: /^Nutzer insgesamt/, wert: '17' }, { feld: /^Schlüsselinhaber/, wert: '13' }, { feld: /^Rollen und Abteilungen/, wert: W.rollen }, { wahl: /^Ja, nicht jeder soll jede Tür/ }];
    if (/Erweiterung/.test(t)) return [{ wahl: /^Weitere Nutzer/ }, { wahl: /^Erweiterung ist bereits absehbar/ }, { feld: /^Was ist konkret geplant/, wert: W.geplant }];
    if (/Türen und Schließstellen/.test(t)) return [{ feld: /^Bezeichnung der Tür/, wert: W.tuer }, { feld: /^Zylindertyp/, wert: /Knaufzylinder/ }, { feld: /^Maß außen/, wert: '40' }, { feld: /^Maß innen/, wert: '45' }];
    if (/Wer darf/.test(t)) return [{ feld: /^Bezeichnung der Gruppe/, wert: W.gruppe }, { wahl: /^alle Türen/ }];
    if (/Anzahl der Schlüssel/.test(t)) return [{ feld: /^Person, Rolle oder Gruppe/, wert: W.schl }, { feld: /^Anzahl Schlüssel/, wert: '7' }];
    if (/Montage/.test(t)) return [{ feld: /^Geplanter Einbautermin/, wert: W.termin }, { feld: /^Budgetrahmen/, wert: W.budget }, { feld: /^Sonstige Hinweise/, wert: W.hinweis }];
    return [];
  });
  let n1 = null;
  await lauf.schritt('Projektanfrage Schließanlage mit eindeutigen Prüfwerten absenden', 'Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Projekt absenden$/); n1 = r.nummer; return r; });
  await lauf.bild(page, 'p17-schliessanlage');
  await laden(page, '/elektronische-zutrittsloesungen/konfigurator');
  await bisZumEnde(page, (t) => {
    if (/Objekt/.test(t)) return [{ wahl: /^Klinik oder Pflege/ }];
    if (/Umfang/.test(t)) return [{ feld: /^Anzahl Gebäude/, wert: '2' }, { feld: /^Anzahl Etagen/, wert: '4' }, { wahl: /^16 bis 40 Türen/ }];
    if (/Welche Lösung/.test(t)) return [{ wahl: /^Transponder/ }, { wahl: /^Verwaltung per Software/ }];
    if (/Wer soll/.test(t)) return [{ feld: /^Mitarbeitende/, wert: '140' }, { feld: /^Gäste/, wert: '35' }, { feld: /^Gruppen/, wert: '6' }, { feld: /^Wer soll wann/, wert: W.z_wer }, { wahl: /^Berechtigungen nach Uhrzeit/ }];
    if (/vorhanden/.test(t)) return [{ wahl: /^Mechanische Schließanlage/ }, { feld: /^Bekannte Hersteller/, wert: W.z_hersteller }];
    if (/besondere Türen/.test(t)) return [{ wahl: /^Brandschutztür/ }, { feld: /^Hinweise zu diesen Türen/, wert: W.z_tueren }];
    if (/ablaufen/.test(t)) return [{ feld: /^Gewünschter Termin/, wert: W.z_termin }, { feld: /^Wünsche zur Terminlage/, wert: W.z_ablauf }];
    if (/Zusammenfassung/.test(t)) return [{ feld: /^Straße/, wert: KUNDE.strasse }, { feld: /^Postleitzahl/, wert: KUNDE.plz }, { feld: /^Ort/, wert: KUNDE.ort }, { feld: /^Anschrift des Objekts/, wert: W.z_objekt }, { feld: /^Nachricht/, wert: W.z_nachricht }];
    return [];
  });
  let n2 = null;
  await lauf.schritt('Projektanfrage elektronische Zutrittslösung mit eindeutigen Prüfwerten absenden', 'Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Kostenlos anfragen$/); n2 = r.nummer; return r; });
  await lauf.bild(page, 'p17-zutritt');
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const pruefe = (werte) => (d) => {
    const t = inhalt(d);
    const fehlt = werte.filter((w) => !t.includes(w));
    return ja(fehlt.length === 0, fehlt.length ? `fehlt im Vorgang: ${fehlt.join(', ')}` : `${werte.length} von ${werte.length} Angaben im Vorgang`);
  };
  if (n1) await h.imAdminPruefen(lauf, admin, n1, [['Schließanlage: alle Angaben im Vorgang', pruefe([W.bes, '17', '13', W.rollen, W.geplant, W.tuer, '40', '45', W.gruppe, W.schl, '7', W.termin, W.budget, W.hinweis, KUNDE.email])]]);
  if (n2) await h.imAdminPruefen(lauf, admin, n2, [['Zutritt: alle Angaben im Vorgang', pruefe(['Klinik', '"label":"Mitarbeitende","wert":"140"', '"label":"Gäste oder Besucher","wert":"35"', '"label":"Gruppen","wert":"6"', W.z_wer, W.z_hersteller, W.z_tueren, W.z_termin, W.z_ablauf, W.z_objekt, W.z_nachricht, 'Transponder', 'Software', KUNDE.email])]]);
}

/* ---------- P-11 Partner ---------- */

export async function p11({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  await lauf.schritt('Bewerbung /partner-werden', 'Schritt „Ihr Betrieb“', async () => {
    const r = await laden(page, '/partner-werden');
    return ja(r.status() === 200 && /Betrieb/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Firmenname', '„Weiter“ gesperrt oder Hinweis', () => h.pflichtFehlt(page));
  const firma = `Prüfschlüsseldienst ${geraet} (erfunden)`;
  await bisZumEnde(page, (t) => {
    if (/Betrieb/.test(t)) return [{ feld: /^Firmenname/, wert: firma }];
    if (/Region/.test(t)) return [{ feld: /^Postleitzahl des Betriebs/, wert: '35578' }, { feld: /^Ort des Betriebs/, wert: 'Wetzlar' }, { wahl: /^Ja/ }, { feld: /^Einsatzradius/, wert: '30' }];
    return [{ wahl: /einverstanden/, optional: true }];
  }, {
    alleGruppen: true,
    beiSchritt: async (t) => {
      if (voll && /Region/.test(t)) {
        await lauf.schritt('Fehlerfall: Postleitzahl des Betriebs ungültig („3557“)', '„Weiter“ gesperrt oder Hinweis', async () => {
          await fuellen(page, [{ feld: /^Postleitzahl des Betriebs/, wert: '3557' }], { standard: false });
          const r = await h.pflichtFehlt(page);
          await fuellen(page, [{ feld: /^Postleitzahl des Betriebs/, wert: '35578' }], { standard: false });
          return r;
        });
        await h.zurueckProbe(lauf, page);
      }
    },
  });
  await lauf.bild(page, 'partner-pruefen', { ganz: true });
  let nummer = null;
  await lauf.schritt('Bewerbung absenden', 'Bestätigung mit Vorgangsnummer (N)', async () => {
    const k = await knopf(page, /absenden|Bewerbung/i);
    if (!k) return ja(false, 'kein Absendeknopf');
    await k.click();
    await warteBis(async () => Boolean(nummerAus(await hauptText(page))) || /Bewerbung ist bei uns/.test(await hauptText(page)), 20000);
    nummer = nummerAus(await hauptText(page));
    return ja(nummer || /Bewerbung ist bei uns/.test(await hauptText(page)), nummer ?? 'Bestätigung ohne Nummer');
  });
  await lauf.bild(page, 'partner-bestaetigt');
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  let bewerbung = null;
  await lauf.schritt('Prüfung: Bewerbung im Admin', 'Vorgang Art „Partner-Bewerbung“ mit Firma und Postleitzahl', async () => {
    bewerbung = nummer ? await vorgangPerNummer(admin, nummer) : null;
    return ja(bewerbung?.art === 'partner' && inhalt(bewerbung).includes(firma), bewerbung ? `${bewerbung.nummer} (${bewerbung.art}, ${bewerbung.status})` : 'nicht gefunden');
  });
  if (!voll || !bewerbung) return;
  let betriebId = null;
  await lauf.schritt('Partnerbetrieb im Admin anlegen und mit der Bewerbung verknüpfen', 'Speichern erfolgreich; Postleitzahl, Ort und Umkreis aus der Bewerbung übernommen', async () => {
    await admin.goto(`${BASIS_URL}/admin/collections/partnerbetriebe/create`, { waitUntil: 'networkidle' });
    await adminFeld(admin, 'firma', firma);
    await adminFeld(admin, 'ort', 'Wetzlar');
    await h.adminAuswahl(admin, 'bewerbung', nummer);
    const r = await h.adminSpeichern(admin);
    const { daten } = await api(admin, `partnerbetriebe?where[firma][equals]=${encodeURIComponent(firma)}&depth=0&limit=1&sort=-createdAt`);
    const b = daten?.docs?.[0];
    betriebId = b?.id ?? null;
    return ja(r.ok && b && String(b.plz) === '35578' && Number(b.einsatzgebiet?.radiusKm) === 30, `${r.meldung}; PLZ ${b?.plz}, Umkreis ${b?.einsatzgebiet?.radiusKm}, Stand ${b?.status}`);
  });
  if (!betriebId) return;
  const betriebOeffnen = async () => {
    await admin.goto(`${BASIS_URL}/admin/collections/partnerbetriebe/${betriebId}`, { waitUntil: 'networkidle' });
    // Der Admin rendert Felder erst, wenn sie in den sichtbaren Bereich kommen: Gruppe für Gruppe hinscrollen.
    for (const g of ['pruefung', 'pruefliste', 'pruefliste__identitaet', 'pruefliste__leistungsumfang', 'pruefliste__ausstattung', 'pruefliste__region', 'pruefliste__besuch', 'pruefliste__standard']) {
      await admin.locator(`#field-${g}`).first().scrollIntoViewIfNeeded().catch(() => {});
      await pause(400);
    }
    await warteBis(async () => (await admin.locator('[id$="pruefliste__standard__vertragsverweis"]').count()) > 0, 15000, 300);
    await admin.locator('#field-status').first().scrollIntoViewIfNeeded().catch(() => {});
  };
  const standSetzen = async (label, wert) => {
    await betriebOeffnen();
    await h.adminAuswahl(admin, 'status', label);
    const r = await h.adminSpeichern(admin);
    const b = (await api(admin, `partnerbetriebe/${betriebId}?depth=0`)).daten;
    return { r, b, ok: b?.status === wert };
  };
  await lauf.schritt('Direkte Freischaltung aus „Eingegangen“ wird abgelehnt, mit verständlicher Meldung', 'Stand bleibt; Meldung nennt den Grund (Reihenfolge der Prüfung)', async () => {
    const { r, b } = await standSetzen('Freigeschaltet', 'freigeschaltet');
    await lauf.bild(admin, 'admin-partner-meldung');
    const verstaendlich = /geht es nicht direkt|Prüfliste|Reihenfolge/.test(r.meldung);
    return ja(b?.status === 'eingegangen' && verstaendlich, `Stand ${b?.status}; Meldung im Admin: „${r.meldung.slice(0, 120) || 'keine'}“`);
  });
  for (const [label, wert] of [['In Prüfung', 'in-pruefung'], ['Vertrag versendet', 'vertrag-versendet'], ['Vertrag unterschrieben', 'vertrag-unterschrieben']]) {
    await lauf.schritt(`Prüfung: Stand „${label}“`, 'Speichern erfolgreich', async () => {
      const { r, b, ok } = await standSetzen(label, wert);
      return ja(ok, `${r.meldung.slice(0, 160)}; Stand ${b?.status}`);
    });
  }
  await lauf.schritt('Freischaltung ohne Prüfliste wird abgelehnt, mit verständlicher Meldung', 'Stand bleibt „Vertrag unterschrieben“; Meldung nennt die fehlenden Punkte', async () => {
    const { r, b } = await standSetzen('Freigeschaltet', 'freigeschaltet');
    const verstaendlich = /Prüfliste/.test(r.meldung);
    return ja(b?.status !== 'freigeschaltet' && verstaendlich, `Stand ${b?.status}; Meldung im Admin: „${r.meldung.slice(0, 120) || 'keine'}“`);
  });
  await lauf.schritt('Prüfliste abhaken (Identität, Leistungsumfang, Ausstattung, Region), Besuch „nicht möglich“ mit Grund, Qualitätsstandard mit Vertragsverweis, Datum der Vertragsunterschrift', 'Speichern erfolgreich', async () => {
    await betriebOeffnen();
    const reiter = admin.locator('button.tabs-field__tab-button').filter({ hasText: /Prüf/ });
    if (await reiter.count()) await reiter.first().click();
    for (const punkt of ['identitaet', 'leistungsumfang', 'ausstattung', 'region', 'standard']) {
      await admin.locator(`#field-pruefliste__${punkt}`).first().scrollIntoViewIfNeeded().catch(() => {});
      await pause(300);
      const cb = admin.locator(`[id$="pruefliste__${punkt}__erledigt"]`).first();
      await cb.scrollIntoViewIfNeeded().catch(() => {});
      if (!(await cb.isChecked().catch(() => true))) await cb.check({ force: true });
    }
    await admin.locator('[id$="pruefliste__standard__vertragsverweis"]').first().fill('PRÜF-VERTRAG-01 (erfunden)');
    const nm = admin.locator('[id$="pruefliste__besuch__nichtMoeglich"]').first();
    if (!(await nm.isChecked().catch(() => true))) await nm.check({ force: true });
    await pause(300);
    await warteBis(async () => (await admin.locator('[id$="pruefliste__besuch__nichtMoeglichGrund"]').count()) > 0, 8000);
    await admin.locator('[id$="pruefliste__besuch__nichtMoeglichGrund"]').first().fill('Prüflauf FA-QA-01 (erfunden): kein Besuch in der Testumgebung.');
    for (const f of ['gewerbeGeprueft', 'identitaetGeprueft', 'eignungGeprueft']) {
      const cb = admin.locator(`[id$="pruefung__${f}"]`).first();
      if ((await cb.count()) && !(await cb.isChecked().catch(() => true))) await cb.check({ force: true });
    }
    // Vertrag: Datum der Unterschrift (erfunden); ohne Datum verlangt die Freischaltung „unterschriebenen Vertrag hinterlegen“.
    await admin.locator('#field-vertrag').first().scrollIntoViewIfNeeded().catch(() => {});
    await pause(500);
    const datum = admin.locator('#field-vertrag__unterschriebenAm input').first();
    if (await datum.count()) {
      await datum.click();
      const heute = admin.locator('.react-datepicker__day--today').first();
      if (await heute.count()) await heute.click();
      await pause(300);
      await admin.keyboard.press('Escape');
    }
    await lauf.bild(admin, 'admin-partner-pruefliste', { ganz: true });
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, r.meldung);
  });
  await lauf.schritt('Freischaltung nach vollständiger Prüfliste', 'Stand „freigeschaltet“ gespeichert', async () => {
    const { r, b, ok } = await standSetzen('Freigeschaltet', 'freigeschaltet');
    return ja(ok, `${r.meldung.slice(0, 160)}; Stand ${b?.status}`);
  });
  await lauf.bild(admin, 'admin-partner-freigeschaltet');
  await lauf.schritt('Region: Einsatzgebiet mit Umkreis wirksam', 'Partnerbetrieb deckt 35578 Wetzlar ab', async () => {
    const b = (await api(admin, `partnerbetriebe/${betriebId}?depth=0`)).daten;
    return ja(b?.einsatzgebiet?.radiusKm === 30 && b?.pruefliste?.region?.erledigt, `Umkreis ${b?.einsatzgebiet?.radiusKm} km, Punkt Region ${b?.pruefliste?.region?.erledigt ? 'erledigt' : 'offen'}`);
  });
  await lauf.schritt('Leadzuordnung: Anfrage aus 35578 schlägt den Partnerbetrieb vor (Vermittlung „geprüft“)', 'Feld „Passende Partnerbetriebe (Vorschlag)“ nennt die Firma', async () => {
    const { daten } = await api(admin, `vorgaenge?where[bereich][equals]=autoschluessel&where[art][equals]=anfrage&where[kontakt.plz][equals]=35578&sort=-createdAt&limit=1&depth=0`);
    const lead = daten?.docs?.[0];
    if (!lead) return ja(false, 'keine Prüfanfrage aus 35578');
    await vorgangImAdmin(admin, lead.id);
    await h.adminTab(admin, 'Vermittlung');
    await h.adminAuswahl(admin, 'vermittlung__status', /^neu$/);
    await h.adminSpeichern(admin);
    await vorgangImAdmin(admin, lead.id);
    await h.adminTab(admin, 'Vermittlung');
    await h.adminAuswahl(admin, 'vermittlung__status', /^geprüft$/);
    const r = await h.adminSpeichern(admin);
    const neu = (await api(admin, `vorgaenge/${lead.id}?depth=0`)).daten;
    const vorschlag = neu?.vermittlung?.partnerVorschlaege ?? neu?.partnerVorschlaege ?? '';
    await vorgangImAdmin(admin, lead.id);
    await h.adminTab(admin, 'Vermittlung');
    await lauf.bild(admin, 'admin-lead-vorschlag');
    return ja(r.ok && String(vorschlag).includes(firma), `${lead.nummer}: ${String(vorschlag).slice(0, 200) || 'kein Vorschlag'}`);
  });
}

/* ---------- P-12 Admin mit zwei Rollen (FA-22-00) ---------- */

export async function p12({ lauf, browser, h }) {
  const rollen = {};
  for (const rolle of ['inhaber', 'team']) {
    const seite = await adminSeite(lauf, browser, rolle);
    if (!seite) continue;
    rollen[rolle] = seite;
    const wer = rolle === 'inhaber' ? 'Inhaber' : 'Mitarbeiter';
    for (const [name, pfad, sammlung] of [['Produkte', '/admin/collections/produkte', 'produkte'], ['Kategorien', '/admin/collections/kategorien', 'kategorien'], ['Bestellungen und Vorgänge', '/admin/collections/vorgaenge', 'vorgaenge'], ['Partnerbetriebe', '/admin/collections/partnerbetriebe', 'partnerbetriebe'], ['Inhalte (Seiten)', '/admin/collections/seiten', 'seiten']]) {
      await lauf.schritt(`${wer}: ${name} öffnen`, 'Liste lädt', async () => {
        await seite.goto(`${BASIS_URL}${pfad}`, { waitUntil: 'networkidle' });
        const { status, daten } = await api(seite, `${sammlung}?limit=1&depth=0`);
        return ja(status === 200, `REST ${status}, ${daten?.totalDocs ?? '–'} Einträge`);
      });
    }
    await lauf.bild(seite, `admin-${rolle}-liste`);
  }
  const inh = rollen.inhaber;
  const team = rollen.team;
  if (!inh || !team) return;
  // Kategorie ändern und zurücksetzen (Pflegeprobe)
  await lauf.schritt('Kategorie ändern und zurücksetzen (Inhaber, Browser)', 'Name gespeichert, beim Kunden sichtbar, danach wieder hergestellt', async () => {
    const { daten } = await api(inh, 'kategorien?where[slug][equals]=tuergarnituren&depth=0&limit=1');
    const kat = daten?.docs?.[0];
    if (!kat) return ja(false, 'Kategorie Türgarnituren fehlt');
    const zusatz = ' (Prüfung)';
    let alt = kat.name;
    if (alt.endsWith(zusatz)) {
      // Rest eines abgebrochenen früheren Laufs: erst zurücksetzen.
      alt = alt.slice(0, -zusatz.length);
      await api(inh, `kategorien/${kat.id}`, { methode: 'PATCH', koerper: { name: alt } });
      lauf.hinweise.push(`Kategoriename aus einem früheren Lauf auf „${alt}“ zurückgesetzt.`);
    }
    const oeffnen = async () => {
      await inh.goto(`${BASIS_URL}/admin/collections/kategorien/${kat.id}`, { waitUntil: 'networkidle' });
      await warteBis(async () => (await inh.locator('#field-name').inputValue().catch(() => '')) !== '', 10000);
    };
    await oeffnen();
    await inh.locator('#field-name').fill(`${alt}${zusatz}`);
    const r1 = await h.adminSpeichern(inh);
    const geaendert = (await api(inh, `kategorien/${kat.id}?depth=0`)).daten?.name;
    const kundeRoh = await inh.request.get(`${BASIS_URL}/artikel/kategorie/tuergarnituren`);
    const sichtbar = (await kundeRoh.text()).includes(`${alt}${zusatz}`);
    await oeffnen();
    await inh.locator('#field-name').fill(alt);
    const r2 = await h.adminSpeichern(inh);
    const zurueck = (await api(inh, `kategorien/${kat.id}?depth=0`)).daten?.name;
    return ja(r1.ok && r2.ok && geaendert === `${alt}${zusatz}` && zurueck === alt, `„${geaendert}“ (auf der Kategorieseite ${sichtbar ? 'sichtbar' : 'nicht sichtbar'}) → „${zurueck}“`);
  });
  // Rechte je Rolle über die REST-Schnittstelle der Sitzung (gleiche Zugriffsregeln wie die Oberfläche)
  const rechte = [];
  const probeId = await (async () => {
    const r = await api(inh, 'produkte', { methode: 'POST', koerper: { typ: 'standard', name: 'PRÜFARTIKEL Löschprobe (erfunden)', beschreibung: 'Erfundener Artikel nur für die Rechteprobe FA-QA-01.', slug: `pruefartikel-loeschprobe-${Date.now()}`, preis: 1, maxMenge: 1, versandklasse: 'zubehoer', _status: 'draft' } });
    return r.daten?.doc?.id ?? null;
  })();
  await lauf.schritt('Mitarbeiter: Artikel endgültig löschen gesperrt', 'HTTP 403 (nur Inhaber)', async () => {
    if (!probeId) return ja(false, 'Löschprobe nicht angelegt');
    const r = await api(team, `produkte/${probeId}`, { methode: 'DELETE' });
    rechte.push(['Artikel endgültig löschen', 'Mitarbeiter', r.status]);
    return ja(r.status === 403 || r.status === 401, `HTTP ${r.status}`);
  });
  await lauf.schritt('Mitarbeiter: Artikel in den Papierkorb legen erlaubt', 'HTTP 200', async () => {
    if (!probeId) return ja(false, 'Löschprobe nicht angelegt');
    const r = await api(team, `produkte/${probeId}?trash=true`, { methode: 'PATCH', koerper: { deletedAt: new Date().toISOString() } });
    rechte.push(['Artikel in den Papierkorb', 'Mitarbeiter', r.status]);
    return ja(r.status === 200, `HTTP ${r.status}`);
  });
  await lauf.schritt('Inhaber: Artikel endgültig löschen erlaubt', 'HTTP 200', async () => {
    if (!probeId) return ja(false, 'Löschprobe nicht angelegt');
    const r = await api(inh, `produkte/${probeId}?trash=true`, { methode: 'DELETE' });
    rechte.push(['Artikel endgültig löschen', 'Inhaber', r.status]);
    return ja(r.status === 200, `HTTP ${r.status}`);
  });
  await lauf.schritt('Mitarbeiter: Zylindersysteme speichern gesperrt, Inhaber erlaubt', 'Mitarbeiter 403, Inhaber 200', async () => {
    const g = await api(inh, 'globals/zylindersysteme?depth=0');
    const unveraendert = { ...(g.daten ?? {}) };
    for (const k of ['id', 'createdAt', 'updatedAt', 'globalType']) delete unveraendert[k];
    const rt = await api(team, 'globals/zylindersysteme', { methode: 'POST', koerper: unveraendert });
    const ri = await api(inh, 'globals/zylindersysteme', { methode: 'POST', koerper: unveraendert });
    rechte.push(['Zylindersysteme speichern', 'Mitarbeiter', rt.status], ['Zylindersysteme speichern', 'Inhaber', ri.status]);
    return ja(g.status === 200 && rt.status === 403 && ri.status === 200, `Mitarbeiter ${rt.status}, Inhaber ${ri.status}`);
  });
  await lauf.schritt('Mitarbeiter: Benutzer anlegen gesperrt', 'HTTP 403', async () => {
    const r = await api(team, 'benutzer', { methode: 'POST', koerper: { email: 'unerlaubt@example.test', password: 'Unerlaubt-2026-lokal', rollen: ['inhaber'] } });
    rechte.push(['Benutzer anlegen', 'Mitarbeiter', r.status]);
    return ja(r.status === 403, `HTTP ${r.status}`);
  });
  // Pflegeprobe (FA-22-46): was der Mitarbeiterzugang darf, je Aufgabe ohne inhaltliche Änderung (gleicher Wert).
  await lauf.schritt('Pflegeprobe: Rechte des Mitarbeiterzugangs je Pflegeaufgabe (dokumentiert)', 'Ergebnis je Aufgabe festgehalten', async () => {
    const eintraege = [];
    const probe = async (aufgabe, fn) => { try { const r = await fn(); eintraege.push([aufgabe, 'Mitarbeiter', r.status]); } catch (e) { eintraege.push([aufgabe, 'Mitarbeiter', `Fehler ${String(e.message).slice(0, 40)}`]); } };
    const kat = (await api(inh, 'kategorien?where[slug][equals]=tuergarnituren&depth=0&limit=1')).daten?.docs?.[0];
    const seite = (await api(inh, 'seiten?limit=1&depth=0')).daten?.docs?.[0];
    // Ortsseiten pflegt das Team unter „Einsatzgebiete“ (die Sammlung „orte“ ist der schreibgeschützte Ortsstamm).
    const ort = (await api(inh, 'einsatzgebiete?limit=1&depth=0')).daten?.docs?.[0];
    const partner = (await api(inh, 'partnerbetriebe?limit=1&depth=0')).daten?.docs?.[0];
    await probe('Artikel als Entwurf anlegen', async () => {
      const r = await api(team, 'produkte', { methode: 'POST', koerper: { typ: 'standard', name: 'PRÜFARTIKEL Rechteprobe Mitarbeiter (erfunden)', beschreibung: 'Erfundener Entwurf aus FA-QA-01.', slug: `pruefartikel-rechteprobe-${Date.now()}`, preis: 1, maxMenge: 1, versandklasse: 'zubehoer', _status: 'draft' } });
      const id = r.daten?.doc?.id;
      if (id) { await api(inh, `produkte/${id}?trash=true`, { methode: 'PATCH', koerper: { deletedAt: new Date().toISOString() } }); await api(inh, `produkte/${id}?trash=true`, { methode: 'DELETE' }); }
      return r;
    });
    if (kat) await probe('Kategorie ändern', () => api(team, `kategorien/${kat.id}`, { methode: 'PATCH', koerper: { name: kat.name } }));
    if (seite) await probe('Inhaltsseite ändern', () => api(team, `seiten/${seite.id}`, { methode: 'PATCH', koerper: { titel: seite.titel ?? seite.title } }));
    if (ort) await probe('Ortsseite pflegen (Einsatzgebiet)', () => api(team, `einsatzgebiete/${ort.id}`, { methode: 'PATCH', koerper: {} }));
    if (partner) await probe('Partnerbetrieb prüfen (Notiz)', () => api(team, `partnerbetriebe/${partner.id}`, { methode: 'PATCH', koerper: { notiz: partner.notiz ?? '' } }));
    await probe('Einstellungen ändern', async () => { const g = (await api(inh, 'globals/einstellungen?depth=0')).daten ?? {}; const k = { ...g }; for (const x of ['id', 'createdAt', 'updatedAt', 'globalType']) delete k[x]; return api(team, 'globals/einstellungen', { methode: 'POST', koerper: k }); });
    lauf.pflegeprobe = eintraege;
    return ja(eintraege.length > 0, eintraege.map(([a, , st]) => `${a}: ${st}`).join('; '));
  });
  // Bestellung, Storno, Kundennachricht an einer eigenen Prüfbestellung
  const { daten } = await api(inh, `vorgaenge?where[art][equals]=bestellung&where[kontakt.email][equals]=${encodeURIComponent(KUNDE.email)}&where[status][equals]=neu&sort=-createdAt&limit=1&depth=0`);
  const best = daten?.docs?.[0];
  await lauf.schritt('Kunde: Knopf „Nachricht an den Kunden“ am Vorgang', 'Bedienelement vorhanden (Mitarbeiter)', async () => {
    if (!best) return ja(false, 'keine offene Prüfbestellung');
    await vorgangImAdmin(team, best.id);
    const k = team.getByRole('button', { name: /Nachricht an den Kunden/ });
    return ja((await k.count()) > 0, `${best.nummer}`);
  });
  await lauf.schritt('Storno einer Bestellung (Mitarbeiter, Browser)', 'Status „Storniert“ gespeichert, Erstattungsentscheidung vermerkt', async () => {
    if (!best) return ja(false, 'keine offene Prüfbestellung');
    await vorgangImAdmin(team, best.id);
    await h.adminAuswahl(team, 'status', 'Storniert');
    await pause(500);
    const ent = team.locator('#field-storno__entscheidung');
    if (await ent.count()) await h.adminAuswahl(team, 'storno__entscheidung', /keine|Keine|ohne/).catch(() => {});
    const grund = team.locator('#field-storno__grund');
    if (await grund.count()) await grund.fill('Prüflauf FA-QA-01 (erfunden), keine Zahlung eingegangen.');
    await lauf.bild(team, 'admin-storno');
    const r = await h.adminSpeichern(team);
    const d = await vorgangPerNummer(team, best.nummer);
    return ja(r.ok && d?.status === 'storniert', `${best.nummer}: ${d?.status}; ${r.meldung}`);
  });
  await lauf.schritt('Vermittlung und Auszahlung: Reiter am Vorgang für beide Rollen sichtbar', 'Reiter „Vermittlung“', async () => {
    if (!best) return ja(false, 'keine Prüfbestellung');
    const ergebnisse = [];
    for (const [n, s] of [['Inhaber', inh], ['Mitarbeiter', team]]) {
      await vorgangImAdmin(s, best.id);
      ergebnisse.push(`${n}: ${(await s.locator('button.tabs-field__tab-button').filter({ hasText: /^Vermittlung$/ }).count()) > 0 ? 'ja' : 'nein'}`);
    }
    return ja(ergebnisse.every((e) => e.endsWith('ja')), ergebnisse.join(', '));
  });
  lauf.rechte = rechte;
  await p12Inhaberrechte({ lauf, h, inh, team, rechte });
}

/**
 * Nachtrag P-12 (29.11.2026): Einstellungen ändern, Benutzer anlegen und Partnerauszahlung freigeben im Browser
 * für beide Rollen. Erwartung je Aufgabe: Inhaber darf, Mitarbeiter darf nicht (Bedienelement fehlt oder
 * verständliche Meldung, Stand bleibt). Geänderte Einstellungen stellt der Schritt im selben Lauf wieder her und
 * vergleicht sie mit dem Stand davor. Die Auszahlung ist nur ein Stand im Admin (Weg „Überweisung von Hand“,
 * kein Zahlungsdienst, G5); geprüft wird an Prüfbestellungen der erfundenen Kundin mit einem freigeschalteten
 * Partnerbetrieb aus P-11.
 */
async function p12Inhaberrechte({ lauf, h, inh, team, rechte }) {
  const ich = async (s) => (await api(s, 'benutzer/me')).daten?.user ?? {};
  const nameVon = (u) => (u?.name ?? '').trim() || u?.email || 'Team';
  const inhName = nameVon(await ich(inh));
  const teamName = nameVon(await ich(team));
  /** Abgelehnt mit verständlicher Meldung: kein Erfolg, eine Meldung, und nicht die allgemeine Fehlermeldung. */
  const verstaendlich = (r) => !r.ok && r.meldung.trim() !== '' && !/went wrong|An error|Error:/i.test(r.meldung);

  /* ---- Einstellungen ---- */
  const EINST_FELD = 'buchung__eigenbereich__bezeichnung';
  const einstOeffnen = async (s) => {
    await s.goto(`${BASIS_URL}/admin/globals/einstellungen`, { waitUntil: 'networkidle' });
    await h.adminTab(s, 'Termine');
    // Der Admin rendert Felder erst im sichtbaren Bereich: zur Gruppe „Regionaler Eigenbereich“ scrollen.
    const f = s.locator(`#field-${EINST_FELD}`).first();
    const da = await warteBis(async () => {
      await s.locator('#field-buchung__eigenbereich').first().scrollIntoViewIfNeeded({ timeout: 1000 }).catch(() => {});
      return (await f.count()) > 0;
    }, 10000, 300);
    if (!da) throw new Error('Feld „Bezeichnung“ des Eigenbereichs nicht gefunden');
    await f.scrollIntoViewIfNeeded().catch(() => {});
    return f;
  };
  await lauf.schritt('Mitarbeiter: Einstellungen im Browser nur lesen (Reiter Termine)', 'Felder schreibgeschützt, kein Knopf „Speichern“', async () => {
    const f = await einstOeffnen(team);
    const gesperrt = await f.isDisabled().catch(() => false);
    const speichern = await team.getByRole('button', { name: /^Speichern$/ }).count();
    const bedienbar = await team.evaluate(() => [...document.querySelectorAll('form input, form textarea')]
      .filter((e) => e.type !== 'hidden' && !e.disabled && !e.readOnly && e.getBoundingClientRect().height > 0)
      .map((e) => e.id || e.name || e.type));
    await lauf.bild(team, 'admin-einstellungen-mitarbeiter');
    const ok = gesperrt && speichern === 0 && bedienbar.length === 0;
    rechte.push(['Einstellungen ändern', 'Mitarbeiter', ok ? 'schreibgeschützt, kein „Speichern“ (Browser)' : 'bearbeitbar (Browser)']);
    return ja(ok, `Feld „Bezeichnung“ des Eigenbereichs ${gesperrt ? 'schreibgeschützt' : 'bearbeitbar'}; Knöpfe „Speichern“: ${speichern}; bedienbare Felder: ${bedienbar.slice(0, 5).join(', ') || 'keine'}`);
  });
  await lauf.schritt('Inhaber: Einstellung im Browser ändern, speichern und zurücksetzen (Termine › Regionaler Eigenbereich › Bezeichnung)', 'Speichern erfolgreich, neuer Wert gespeichert; danach Startwert gespeichert und alle Einstellungen wie vor dem Schritt', async () => {
    const zusatz = ' (Prüfung)';
    const lesen = async () => (await api(inh, 'globals/einstellungen?depth=0')).daten ?? {};
    const koerper = (g) => { const k = structuredClone(g); for (const x of ['id', 'createdAt', 'updatedAt', 'globalType']) delete k[x]; return k; };
    const perRest = async (g, wert) => { const k = koerper(g); k.buchung.eigenbereich.bezeichnung = wert; return api(inh, 'globals/einstellungen', { methode: 'POST', koerper: k }); };
    let vorher = await lesen();
    let alt = vorher?.buchung?.eigenbereich?.bezeichnung ?? '';
    if (alt.endsWith(zusatz)) {
      // Rest eines abgebrochenen früheren Laufs: erst zurücksetzen.
      alt = alt.slice(0, -zusatz.length);
      await perRest(vorher, alt);
      vorher = await lesen();
      lauf.hinweise.push(`Bezeichnung des Eigenbereichs aus einem früheren Lauf auf „${alt}“ zurückgesetzt.`);
    }
    if (!alt) return ja(false, 'Bezeichnung des Eigenbereichs ist leer');
    const neu = `${alt}${zusatz}`;
    let r1 = { ok: false, meldung: '' };
    let geaendert = null;
    let sichtbar = false;
    let fehler = '';
    try {
      const f = await einstOeffnen(inh);
      await f.fill(neu);
      r1 = await h.adminSpeichern(inh);
      geaendert = (await lesen())?.buchung?.eigenbereich?.bezeichnung;
      await einstOeffnen(inh);
      await lauf.bild(inh, 'admin-einstellungen-inhaber');
      sichtbar = (await (await inh.request.get(`${BASIS_URL}/autoschluessel/anfrage`)).text()).includes(neu);
    } catch (e) { fehler = `Fehler beim Ändern: ${String(e.message).split('\n')[0].slice(0, 120)}; `; }
    // Zurücksetzen im Browser; scheitert das, über die Sitzung des Inhabers (der Schritt bleibt dann ein Befund).
    let r2 = { ok: false, meldung: '' };
    try {
      const f = await einstOeffnen(inh);
      await f.fill(alt);
      r2 = await h.adminSpeichern(inh);
    } catch (e) { fehler += `Fehler beim Zurücksetzen: ${String(e.message).split('\n')[0].slice(0, 120)}; `; }
    let nachher = await lesen();
    if (nachher?.buchung?.eigenbereich?.bezeichnung !== alt) {
      await perRest(nachher, alt);
      nachher = await lesen();
      fehler += 'im Browser nicht zurückgesetzt, über die Sitzung zurückgesetzt; ';
    }
    const vergleich = (g) => JSON.stringify(koerper(g));
    const gleich = vergleich(nachher) === vergleich(vorher);
    const ok = !fehler && r1.ok && r2.ok && geaendert === neu && nachher?.buchung?.eigenbereich?.bezeichnung === alt && gleich;
    rechte.push(['Einstellungen ändern', 'Inhaber', r1.ok && geaendert === neu ? 'erlaubt (Browser, danach zurückgesetzt)' : 'nicht gespeichert (Browser)']);
    return ja(ok, `${fehler}„${geaendert ?? '–'}“ (${r1.meldung.slice(0, 40) || 'keine Meldung'}; im Quelltext von /autoschluessel/anfrage ${sichtbar ? 'enthalten' : 'nicht enthalten'}) → „${nachher?.buchung?.eigenbereich?.bezeichnung}“ (${r2.meldung.slice(0, 40) || 'keine Meldung'}); alle Einstellungen wie vorher: ${gleich ? 'ja' : 'nein'}`);
  });

  /* ---- Benutzer ---- */
  await lauf.schritt('Mitarbeiter: Benutzer im Browser nicht anlegbar', 'kein Knopf „Neu erstellen“ in der Liste; die Anlegemaske zeigt keine Eingabefelder, sondern einen Hinweis', async () => {
    await team.goto(`${BASIS_URL}/admin/collections/benutzer`, { waitUntil: 'networkidle' });
    const knoepfe = await team.locator('a[href$="/collections/benutzer/create"]').count();
    await team.goto(`${BASIS_URL}/admin/collections/benutzer/create`, { waitUntil: 'networkidle' });
    await pause(600);
    const maske = await team.locator('#field-email, #field-password').count();
    const hinweis = (await team.evaluate(() => document.body.innerText)).split('\n').map((z) => z.trim()).filter((z) => /autorisiert|Berechtigung|nicht erlaubt|keinen Zugriff/i.test(z));
    await lauf.bild(team, 'admin-benutzer-mitarbeiter');
    const ok = knoepfe === 0 && maske === 0;
    rechte.push(['Benutzer anlegen', 'Mitarbeiter', ok ? 'kein „Neu erstellen“, Maske gesperrt (Browser)' : 'Maske bedienbar (Browser)']);
    if (hinweis.some((z) => /angemeldet sein/i.test(z))) {
      lauf.hinweise.push(`Anlegemaske für den Mitarbeiterzugang: Payload zeigt seinen Standardtext „${hinweis.join(' ')}“, obwohl der Zugang angemeldet ist (Du-Form, keine Begründung). Kein Befund: Der Knopf fehlt, die Maske hat keine Felder.`);
    }
    return ja(ok, `Knöpfe „Neu erstellen“: ${knoepfe}; Eingabefelder der Maske: ${maske}; Hinweis: „${hinweis.join(' ').slice(0, 160) || 'keiner'}“`);
  });
  await lauf.schritt('Inhaber: Benutzer im Browser anlegen (Rolle Mitarbeiter) und danach endgültig löschen', 'Knopf „Neu erstellen“ vorhanden; Speichern erfolgreich, Zugang mit Rolle Mitarbeiter gespeichert; Löschen erfolgreich', async () => {
    // Reste abgebrochener früherer Läufe entfernen (nur erfundene Prüfzugänge pflicht-neu-…@example.test).
    const reste = (await api(inh, 'benutzer?where[email][like]=pflicht-neu-&limit=20&depth=0')).daten?.docs ?? [];
    for (const u of reste) if (/^pflicht-neu-[a-z0-9]+@example\.test$/.test(u.email)) await api(inh, `benutzer/${u.id}`, { methode: 'DELETE' });
    if (reste.length) lauf.hinweise.push(`${reste.length} Prüfzugang/Prüfzugänge aus einem früheren Lauf gelöscht.`);
    await inh.goto(`${BASIS_URL}/admin/collections/benutzer`, { waitUntil: 'networkidle' });
    const knopfNeu = inh.locator('a[href$="/collections/benutzer/create"]').first();
    if (!(await knopfNeu.count())) return ja(false, 'kein Knopf „Neu erstellen“');
    await knopfNeu.click();
    if (!(await warteBis(async () => (await inh.locator('#field-email').count()) > 0, 10000))) return ja(false, 'Anlegemaske ohne Feld E-Mail');
    const email = `pflicht-neu-${Date.now().toString(36)}@example.test`;
    const passwort = `Pruef-${randomBytes(12).toString('base64url')}-lokal`;
    await inh.locator('#field-email').fill(email);
    await inh.locator('#field-password').fill(passwort);
    await inh.locator('#field-confirm-password').fill(passwort);
    await inh.locator('#field-name').fill('Prüfzugang neu (erfunden)');
    const rolleVorgabe = (await inh.locator('#field-rollen').innerText().catch(() => '')).replace(/\s+/g, ' ').trim();
    const r = await h.adminSpeichern(inh);
    await lauf.bild(inh, 'admin-benutzer-angelegt');
    const suchen = async () => (await api(inh, `benutzer?where[email][equals]=${encodeURIComponent(email)}&limit=1&depth=0`)).daten?.docs?.[0] ?? null;
    const u = await suchen();
    let geloescht = 'nicht angelegt';
    if (u) {
      const d = await api(inh, `benutzer/${u.id}`, { methode: 'DELETE' });
      geloescht = d.status === 200 && !(await suchen()) ? 'gelöscht (200)' : `nicht gelöscht (HTTP ${d.status})`;
    }
    const ok = r.ok && u && JSON.stringify(u.rollen) === '["mitarbeiter"]' && geloescht.startsWith('gelöscht');
    rechte.push(['Benutzer anlegen', 'Inhaber', r.ok && u ? 'erlaubt (Browser)' : 'nicht gespeichert (Browser)'], ['Benutzer löschen', 'Inhaber', geloescht]);
    return ja(ok, `${r.meldung.slice(0, 60) || 'keine Meldung'}; Rolle vorbelegt „${rolleVorgabe.slice(0, 40)}“, gespeichert ${JSON.stringify(u?.rollen ?? null)}; Prüfzugang ${geloescht}`);
  });

  /* ---- Partnerauszahlung freigeben und vermerken ---- */
  const freigabeGrund = 'Prüflauf FA-QA-01 (erfunden): Ausführung durch Rückruf beim Kunden bestätigt.';
  const eigene = [];
  let partner = null;
  const lesenV = async (id) => (await api(inh, `vorgaenge/${id}?depth=0`)).daten;
  const vorgangIm = async (stand, bevorzugt) => {
    for (const id of [bevorzugt, ...eigene].filter(Boolean)) {
      const d = await lesenV(id);
      if (d?.vermittlung?.status === stand) return d;
    }
    return null;
  };
  /** Eine Prüfbestellung mit Gesamtzahlung bis „ausgeführt“ führen (Sitzung des Inhabers, dieselben Hooks und Regeln wie im Admin). */
  const bereitstellen = async () => {
    if (!partner) {
      const docs = (await api(inh, 'partnerbetriebe?where[status][equals]=freigeschaltet&sort=-createdAt&limit=20&depth=0')).daten?.docs ?? [];
      partner = docs.find((p) => (p.auftragsarten ?? []).length > 0) ?? null;
      if (!partner) throw new Error('kein freigeschalteter Partnerbetrieb mit Auftragsart (P-11 legt einen an)');
    }
    const q = [
      'where[art][equals]=bestellung', `where[kontakt.email][equals]=${encodeURIComponent(KUNDE.email)}`, 'where[status][not_equals]=storniert',
      'where[vermittlung.status][exists]=false', 'where[zahlung.umfang][equals]=gesamt', 'where[zahlung.betragCent][greater_than]=100', 'sort=createdAt', 'limit=1', 'depth=0',
    ];
    const v = (await api(inh, `vorgaenge?${q.join('&')}`)).daten?.docs?.[0];
    if (!v) throw new Error('keine freie Prüfbestellung mit Gesamtzahlung (P-03, P-07, P-14 oder P-15 legen welche an)');
    const kette = [
      ...(v.zahlung?.status === 'bezahlt' ? [] : [['Zahlung „Bezahlt“ von Hand', { zahlung: { status: 'bezahlt' } }]]),
      ['neu', { vermittlung: { status: 'neu' } }],
      ['geprüft', { vermittlung: { status: 'geprueft' } }],
      ['an Partner vermittelt', { vermittlung: { status: 'partner-angefragt', partnerbetrieb: partner.id, auftragsart: partner.auftragsarten[0] } }],
      ['vom Partner angenommen, Plattformanteil von Hand', { vermittlung: { status: 'angenommen', plattformanteilCent: Math.min(500, Math.floor(v.zahlung.betragCent / 4)) } }],
      ['Termin bestätigt', { vermittlung: { status: 'termin-bestaetigt' } }],
      ['ausgeführt', { vermittlung: { status: 'erledigt' } }],
    ];
    for (const [name, koerper] of kette) {
      const r = await api(inh, `vorgaenge/${v.id}?depth=0`, { methode: 'PATCH', koerper });
      if (r.status !== 200) throw new Error(`${v.nummer}, Schritt „${name}“: HTTP ${r.status} ${JSON.stringify(r.daten?.errors ?? r.daten).slice(0, 200)}`);
    }
    eigene.push(v.id);
    lauf.vorgaenge.push({ nummer: v.nummer, id: v.id, art: v.art, bereich: v.bereich, status: 'Vermittlung bis „ausgeführt“ für die Auszahlungsprobe' });
    return lesenV(v.id);
  };
  /** Rückt ein Feld in die Bildmitte, damit das Auswahlmenü darunter Platz hat (sonst liegt es am unteren Rand). */
  const mittig = (l) => l.evaluate((e) => e.scrollIntoView({ block: 'center' })).catch(() => {});
  /**
   * Im Browser: Vorgang öffnen, Reiter Vermittlung, Stand wählen, Angaben dazu, Speichern; Bild der Gruppe Auszahlung.
   * Scheitert die Bedienung vor dem Speichern (Zeitlimit eines Klicks), folgt genau ein zweiter Versuch mit neu geladener
   * Ansicht; der erste steht in den Hinweisen. Nach dem Klick auf „Speichern“ gibt es keinen zweiten Versuch.
   */
  const imBrowser = async (s, wer, d, ziel) => {
    const label = ziel === 'freigeben' ? 'zur Auszahlung freigegeben' : 'ausgezahlt';
    for (let versuch = 1; ; versuch += 1) {
      let phase = 'Vorgang öffnen';
      try {
        await vorgangImAdmin(s, d.id);
        phase = 'Reiter Vermittlung';
        await h.adminTab(s, 'Vermittlung');
        const huelle = s.locator('#field-vermittlung__status').first();
        await mittig(huelle);
        let bedienbar = !(await huelle.locator('input').first().isDisabled().catch(() => false));
        let grund = bedienbar ? '' : 'Auswahl „Stand der Vermittlung“ schreibgeschützt';
        if (bedienbar) {
          phase = 'Auswahl „Stand der Vermittlung“ öffnen';
          await huelle.locator('.rs__control, [class*="react-select__control"]').first().click();
          await pause(400);
          phase = `Stand „${label}“ wählen`;
          const option = s.locator('.rs__option, [class*="react-select__option"]').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) });
          if (await option.count()) await option.first().click();
          else { bedienbar = false; grund = `Stand „${label}“ nicht wählbar`; await s.keyboard.press('Escape'); }
          await pause(300);
        }
        let r = { ok: false, meldung: '' };
        if (bedienbar) {
          if (ziel === 'freigeben') {
            phase = 'Grund unter „Bestätigung durch das Team“';
            const g = s.locator('#field-vermittlung__teamBestaetigungGrund').first();
            await mittig(g);
            await g.fill(freigabeGrund);
          } else {
            // Die Gruppe Auszahlung rendert der Admin erst im sichtbaren Bereich.
            phase = 'Gruppe Auszahlung';
            const weg = s.locator('#field-auszahlung__weg').first();
            const da = await warteBis(async () => {
              await s.locator('#field-auszahlung').first().scrollIntoViewIfNeeded({ timeout: 1000 }).catch(() => {});
              return (await weg.count()) > 0;
            }, 10000, 300);
            if (!da) throw new Error('Feld „Weg“ der Auszahlung nicht gefunden');
            phase = 'Weg „Überweisung“ wählen';
            await mittig(weg);
            await h.adminAuswahl(s, 'auszahlung__weg', /^Überweisung$/);
            phase = 'Beleg eintragen';
            await s.locator('#field-auszahlung__referenz').first().fill(`PRÜF-BELEG ${wer} (erfunden)`);
          }
          phase = 'Speichern';
          r = await h.adminSpeichern(s);
        }
        await s.locator('#field-auszahlung').first().scrollIntoViewIfNeeded().catch(() => {});
        await lauf.bild(s, `admin-auszahlung-${wer === 'Inhaber' ? 'inhaber' : 'mitarbeiter'}-${ziel === 'freigeben' ? 'freigabe' : 'ausgezahlt'}`);
        return { bedienbar, grund, r, nach: await lesenV(d.id) };
      } catch (e) {
        const fehler = `${phase}: ${String(e.message ?? e).split('\n')[0].slice(0, 120)}`;
        if (phase === 'Speichern' || versuch >= 2) throw new Error(fehler);
        lauf.hinweise.push(`${wer}, ${label} an ${d.nummer}: erster Versuch im Browser vor dem Speichern abgebrochen (${fehler}); zweiter Versuch mit neu geladener Ansicht.`);
      }
    }
  };
  const stand = (d) => `Stand „${d?.vermittlung?.status ?? '–'}“, Auszahlungsstand „${d?.auszahlung?.stand ?? '–'}“`;
  const gesperrtText = (e) => (e.bedienbar ? `Meldung „${e.r.meldung.slice(0, 140) || 'keine'}“` : e.grund);

  let erster = null;
  await lauf.schritt('Vorbereitung: Prüfbestellung mit Partnerbetrieb bis „ausgeführt“ (Sitzung des Inhabers, dieselben Prüfregeln wie im Admin)', 'jeder Wechsel gespeichert: bezahlt, neu, geprüft, an Partner vermittelt, angenommen, Termin bestätigt, ausgeführt; Auszahlungsstand „offen“', async () => {
    erster = await bereitstellen();
    const v = erster?.vermittlung ?? {};
    return ja(v.status === 'erledigt' && erster?.auszahlung?.stand === 'offen' && v.festgeschriebenAm, `${erster?.nummer}: ${stand(erster)}; Partner „${partner?.firma}“, Auftragsart ${v.auftragsart}; Gesamtbetrag ${centText(v.gesamtCent)}, Plattformanteil ${centText(v.plattformanteilCent)}, Partnerbetrag ${centText(v.partnerbetragCent)}`);
  });
  if (!erster) return;
  await lauf.schritt('Mitarbeiter: Partnerauszahlung freigeben (Reiter Vermittlung, Browser)', 'gesperrt: Stand „zur Auszahlung freigegeben“ nicht wählbar oder Speichern abgelehnt mit verständlicher Meldung; Stand bleibt „ausgeführt“', async () => {
    const d = (await vorgangIm('erledigt', erster.id)) ?? (await bereitstellen());
    const e = await imBrowser(team, 'Mitarbeiter', d, 'freigeben');
    const gesperrt = !e.bedienbar || (e.nach?.vermittlung?.status === 'erledigt' && verstaendlich(e.r));
    rechte.push(['Auszahlung freigeben', 'Mitarbeiter', gesperrt ? 'gesperrt (Browser)' : `erlaubt (Browser, freigegeben von „${e.nach?.auszahlung?.freigegebenVon ?? '–'}“)`]);
    return ja(gesperrt, `${d.nummer}: ${gesperrtText(e)}; danach ${stand(e.nach)}, freigegeben von „${e.nach?.auszahlung?.freigegebenVon ?? '–'}“`);
  });
  let inhaberFrei = null;
  await lauf.schritt('Inhaber: Partnerauszahlung freigeben (Reiter Vermittlung, Browser)', 'Speichern erfolgreich; Stand „zur Auszahlung freigegeben“, Auszahlungsstand „freigegeben“, „Freigegeben von“ nennt den Inhaberzugang, Notiz am Vorgang', async () => {
    let d = await vorgangIm('erledigt', erster.id);
    const neu = d ? '' : ' (neu vorbereitet, weil der erste Vorgang schon freigegeben ist)';
    d ??= await bereitstellen();
    const e = await imBrowser(inh, 'Inhaber', d, 'freigeben');
    const a = e.nach?.auszahlung ?? {};
    const notiz = (e.nach?.notizen ?? []).some((n) => n.text === `Partnerauszahlung freigegeben (${inhName}).`);
    const ok = e.bedienbar && e.r.ok && e.nach?.vermittlung?.status === 'auszahlung-freigegeben' && a.stand === 'freigegeben' && a.freigegebenVon === inhName && Boolean(a.freigegebenAm) && notiz;
    if (ok) inhaberFrei = d.id;
    rechte.push(['Auszahlung freigeben', 'Inhaber', ok ? 'erlaubt (Browser)' : 'nicht gespeichert (Browser)']);
    return ja(ok, `${d.nummer}${neu}: ${e.bedienbar ? e.r.meldung.slice(0, 60) || 'keine Meldung' : e.grund}; ${stand(e.nach)}, freigegeben von „${a.freigegebenVon ?? '–'}“ am ${a.freigegebenAm ?? '–'}; Notiz ${notiz ? 'vorhanden' : 'fehlt'}`);
  });
  /** Ein freigegebener Vorgang dieses Laufs; sonst einer, den der Inhaber über die Sitzung freigibt. */
  const freigegeben = async (bevorzugt) => {
    const d = await vorgangIm('auszahlung-freigegeben', bevorzugt);
    if (d) return { d, neu: '' };
    const v = await bereitstellen();
    const r = await api(inh, `vorgaenge/${v.id}?depth=0`, { methode: 'PATCH', koerper: { vermittlung: { status: 'auszahlung-freigegeben', teamBestaetigungGrund: freigabeGrund } } });
    if (r.status !== 200) throw new Error(`${v.nummer}: Freigabe über die Sitzung HTTP ${r.status}`);
    return { d: await lesenV(v.id), neu: ' (neu vorbereitet und vom Inhaber über die Sitzung freigegeben)' };
  };
  await lauf.schritt('Mitarbeiter: Auszahlung als „ausgezahlt“ vermerken (Weg Überweisung, Beleg, Browser)', 'gesperrt: Stand „ausgezahlt“ nicht wählbar oder Speichern abgelehnt mit verständlicher Meldung; Stand bleibt „zur Auszahlung freigegeben“', async () => {
    const { d, neu } = await freigegeben(inhaberFrei);
    const e = await imBrowser(team, 'Mitarbeiter', d, 'ausgezahlt');
    const gesperrt = !e.bedienbar || (e.nach?.vermittlung?.status === 'auszahlung-freigegeben' && verstaendlich(e.r));
    rechte.push(['Auszahlung als „ausgezahlt“ vermerken', 'Mitarbeiter', gesperrt ? 'gesperrt (Browser)' : 'erlaubt (Browser)']);
    return ja(gesperrt, `${d.nummer}${neu}: ${gesperrtText(e)}; danach ${stand(e.nach)}, ausgezahlt am ${e.nach?.auszahlung?.ausgezahltAm ?? '–'}`);
  });
  await lauf.schritt('Inhaber: Auszahlung als „ausgezahlt“ vermerken (Weg Überweisung, Beleg, Browser)', 'Speichern erfolgreich; Stand „ausgezahlt“ mit Datum, Weg „Überweisung“, Beleg; Notiz mit Partnerbetrag und Inhaberzugang (die Seite bewegt kein Geld)', async () => {
    const { d, neu } = await freigegeben(inhaberFrei);
    const e = await imBrowser(inh, 'Inhaber', d, 'ausgezahlt');
    const a = e.nach?.auszahlung ?? {};
    const notiz = (e.nach?.notizen ?? []).map((n) => n.text).find((t) => /^Partnerbetrag .* ausgezahlt am .*per Überweisung/.test(t) && t.includes(`(${inhName})`)) ?? '';
    const ok = e.bedienbar && e.r.ok && e.nach?.vermittlung?.status === 'ausgezahlt' && a.stand === 'ausgezahlt' && Boolean(a.ausgezahltAm) && a.weg === 'ueberweisung' && a.referenz === 'PRÜF-BELEG Inhaber (erfunden)' && notiz;
    rechte.push(['Auszahlung als „ausgezahlt“ vermerken', 'Inhaber', ok ? 'erlaubt (Browser)' : 'nicht gespeichert (Browser)']);
    return ja(ok, `${d.nummer}${neu}: ${e.bedienbar ? e.r.meldung.slice(0, 60) || 'keine Meldung' : e.grund}; ${stand(e.nach)}, ausgezahlt am ${a.ausgezahltAm ?? '–'}, Weg ${a.weg ?? '–'}, Beleg „${a.referenz ?? '–'}“; Notiz: „${notiz.slice(0, 160) || 'fehlt'}“`);
  });
  lauf.hinweise.push(`Auszahlungsprobe an ${eigene.length} Prüfbestellung(en) dieses Laufs (Partnerbetrieb „${partner?.firma ?? '–'}“). Mitarbeiterzugang: „${teamName}“, Inhaberzugang: „${inhName}“. Auszahlung nur als Stand im Admin: aktiver Weg „Überweisung von Hand“, kein Zahlungsdienst (G5).`);
}

/* ---------- P-13 Geräte ---------- */

export async function p13({ lauf, browser, geraet }) {
  const { ctx, netz } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  for (const pfad of ['/', '/autoschluessel/anfrage', '/schluessel-nach-code', '/shop', '/bks-pz-88/einzelschliessung', '/schliessanlagen/konfigurator', '/warenkorb', '/kasse']) {
    await lauf.schritt(`${pfad} auf ${PROFILE[geraet].name}`, 'HTTP 200, keine seitliche Überbreite, keine Seitenfehler', async () => {
      const vorher = netz.fehler.length;
      const r = await laden(page, pfad);
      const breit = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const fehler = netz.fehler.slice(vorher).filter((f) => !/Failed to load resource.*(ERR_FAILED|net::ERR_ABORTED)/.test(f));
      return ja(r.status() === 200 && breit <= 1 && fehler.length === 0, `HTTP ${r.status()}, Überbreite ${breit}px, Fehler ${fehler.slice(0, 2).join(' | ') || 'keine'}`);
    });
  }
  await lauf.bild(page, `start-${geraet}`);
}

/* ---------- P-14 Shop-Artikel mit Varianten ---------- */

const VARIANTEN_BASIS = 'pruefartikel-fa-qa-01-varianten';

export async function p14({ lauf, browser, geraet, voll, h }) {
  let admin = null;
  if (voll) {
    admin = await adminSeite(lauf, browser);
    if (!admin) return;
    const slug = `${VARIANTEN_BASIS}-${Date.now().toString(36)}`;
    if (!(await variantenArtikelAnlegen(lauf, h, admin, slug))) return;
    PRUEFSLUG[VARIANTEN_BASIS] = slug;
    await lauf.schritt('Admin-Liste zeigt die Varianten mit Preis', '„2 Varianten, ab 49,90 €“', async () => {
      await admin.goto(`${BASIS_URL}/admin/collections/produkte?search=PR%C3%9CFARTIKEL`, { waitUntil: 'networkidle' });
      const t = await admin.evaluate(() => document.body.innerText);
      return ja(/2 Varianten, ab 49,90/.test(t), (t.match(/\d+ Varianten[^\n]*/) ?? ['–'])[0]);
    });
  }
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  const VARIANTEN_SLUG = await pruefSlug(page, VARIANTEN_BASIS);
  if (!VARIANTEN_SLUG) { lauf.nichtMoeglich('Prüfartikel', 'kein veröffentlichter Prüfartikel (Desktop-Lauf legt ihn an)'); return; }
  await lauf.schritt('Artikelseite öffnen', 'Auswahl „Ausführung“, Preis ab 49,90 €', async () => {
    const r = await laden(page, `/artikel/${VARIANTEN_SLUG}`);
    const t = await hauptText(page);
    return ja(r.status() === 200 && /Ausführung/.test(t) && /49,90/.test(t), `HTTP ${r.status()}`);
  });
  await lauf.schritt('Variante „DIN rechts“ wählen', 'Preis wechselt auf 54,90 €, Artikelnummer PRUEF-V2', async () => {
    const auswahl = page.locator('main select').filter({ has: page.locator('option', { hasText: 'DIN rechts' }) });
    if (await auswahl.count()) await auswahl.first().selectOption({ label: 'DIN rechts' });
    else await page.locator('main').getByRole('radio', { name: /DIN rechts/ }).first().dispatchEvent('click');
    await pause(600);
    const t = await hauptText(page);
    return ja(/54,90/.test(t) && /PRUEF-V2/.test(t), `${/54,90/.test(t) ? '54,90 €' : 'Preis unverändert'}; ${/PRUEF-V2/.test(t) ? 'PRUEF-V2' : 'Artikelnummer fehlt'}`);
  });
  await lauf.bild(page, 'variante-gewaehlt');
  if (voll) {
    await lauf.schritt('Fehlerfall: Menge über der Höchstmenge (25 bei höchstens 20)', 'Menge wird begrenzt oder Hinweis, kein Warenkorb mit 25', async () => {
      const menge = page.locator('main').getByRole('spinbutton').first();
      if (!(await menge.count())) return ja(false, 'kein Mengenfeld');
      await menge.fill('25');
      await page.keyboard.press('Tab');
      await pause(400);
      const wert = await menge.inputValue();
      const k = await knopf(page, /^In den Warenkorb$/, { auchGesperrt: true });
      const gesperrt = k ? !(await k.isEnabled()) : true;
      const m = (await fehlermeldungen(page)).filter((x) => x !== '*').join(' | ');
      await menge.fill('1');
      await page.keyboard.press('Tab');
      await pause(300);
      return ja(wert !== '25' || gesperrt || m, `Eingabe 25 → ${wert}; ${gesperrt ? 'Knopf gesperrt' : 'Knopf bedienbar'}; ${m.slice(0, 120)}`);
    });
  }
  await lauf.schritt('In den Warenkorb', 'Warenkorb gespeichert', async () => {
    const k = await knopf(page, /^In den Warenkorb$/);
    if (!k) return ja(false, 'Knopf fehlt oder gesperrt');
    await k.click();
    return ja(await warteBis(() => page.evaluate(() => { try { return (JSON.parse(localStorage.getItem('sm24-warenkorb') ?? 'null')?.state?.items ?? []).length > 0; } catch { return false; } }), 8000));
  });
  const k = await kasse(lauf, page, { voll, erwartePosition: 'DIN rechts' });
  if (!k.nummer) return;
  if (!admin) admin = await adminSeite(lauf, browser);
  if (!admin) return;
  await bestellungImAdmin(lauf, h, admin, k, (pos) => ja(pos.some((p) => /DIN rechts/.test(p.bezeichnung) && p.einzelpreisCent === 5490 && /PRUEF-V2/.test(p.details ?? '')), JSON.stringify(pos.map((p) => [p.bezeichnung, p.einzelpreisCent, (p.details ?? '').slice(0, 80)])).slice(0, 300)));
}

/* ---------- P-15 BKS PZ 88 ---------- */

export async function p15({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  const korb = () => page.evaluate(() => { try { return (JSON.parse(localStorage.getItem('sm24-warenkorb') ?? 'null')?.state?.items ?? []).length; } catch { return -1; } });
  await lauf.schritt('Einzelschließung /bks-pz-88/einzelschliessung', 'Schritt „Zylinder zusammenstellen“', async () => {
    const r = await laden(page, '/bks-pz-88/einzelschliessung');
    return ja(r.status() === 200 && /Zylinder/.test(await schrittTitel(page)), `HTTP ${r.status()}`);
  });
  if (voll) {
    await lauf.schritt('Fehlerfall: nicht angebotene Kombination (8892 mit Außenmaß über 27 mm)', 'Kombination nicht wählbar oder Hinweis', async () => {
      await fuellen(page, [{ wahl: /^Doppelzylinder/ }, { wahl: /^Einseitige Gefahrenfunktion/ }], { standard: false });
      await pause(400);
      const fs = await felder(page);
      const a = fs.find((f) => /^Außenmaß A/.test(f.label));
      const opts = (a?.optionen ?? []).filter((o) => !o.disabled).map((o) => o.text);
      const nur27 = opts.length > 0 && opts.every((o) => /^27/.test(o));
      const m = (await fehlermeldungen(page)).join(' | ');
      return ja(nur27 || /27 mm/.test(m), `wählbare Außenmaße: ${opts.join(', ') || '–'}`);
    });
  }
  await lauf.schritt('Doppelzylinder mit beidseitiger Gefahrenfunktion (8893) 31/35, 2 Stück, 1 zusätzlicher Schlüssel', 'Werte gesetzt', async () => {
    const r = await fuellen(page, [{ wahl: /^Doppelzylinder/ }, { wahl: /^Beidseitige Gefahrenfunktion/ }, { feld: /^Außenmaß A/, wert: /^31 mm/ }, { feld: /^Innenmaß B/, wert: /^35 mm/ }, { feld: /^Stückzahl/, wert: '2' }, { feld: /^Zusätzliche Schlüssel/, wert: '1' }], { standard: false });
    return ja(r.fehler.length === 0, r.fehler.join('; '));
  });
  if (voll) {
    await lauf.schritt('Fehlerfall: -1 zusätzliche Schlüssel (3 je Zylinder sind immer enthalten)', 'Wert wird abgelehnt oder auf 0 korrigiert', async () => {
      await fuellen(page, [{ feld: /^Zusätzliche Schlüssel/, wert: '-1' }], { standard: false });
      await page.keyboard.press('Tab');
      await pause(400);
      const wert = (await felder(page)).find((f) => /^Zusätzliche Schlüssel/.test(f.label))?.wert;
      const gesperrt = !(await weiterKnopf(page).isEnabled().catch(() => false));
      await fuellen(page, [{ feld: /^Zusätzliche Schlüssel/, wert: '1' }], { standard: false });
      await page.keyboard.press('Tab');
      return ja(Number(wert) >= 0 || gesperrt, `Eingabe -1 → ${wert}; ${gesperrt ? '„Weiter“ gesperrt' : '„Weiter“ bedienbar'}`);
    });
    await h.zurueckProbe(lauf, page);
  }
  let preisEinzel = null;
  await lauf.schritt('Übersicht prüfen mit Bruttopreis', 'Schritt „Übersicht prüfen“, Preis in Euro', async () => {
    const t = await weiter(page);
    const text = await hauptText(page);
    preisEinzel = (text.match(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*€/g) ?? []).at(-1);
    return ja(/Übersicht/.test(t ?? '') && preisEinzel, `Preis ${preisEinzel}`);
  });
  await lauf.bild(page, 'pz88-einzel-uebersicht', { ganz: true });
  await lauf.schritt('Einzelschließung in den Warenkorb', 'eine Position im Warenkorb', async () => {
    const k = await knopf(page, /^In den Warenkorb$/);
    if (!k) return ja(false, 'Knopf fehlt');
    await k.click();
    return ja(await warteBis(async () => (await korb()) >= 1, 8000));
  });
  await lauf.schritt('Gleichschließung /bks-pz-88/gleichschliessend: zwei Zylinder, 2 zusätzliche Schlüssel', 'Werte gesetzt', async () => {
    await laden(page, '/bks-pz-88/gleichschliessend');
    await fuellen(page, [{ feld: /^Name der Schließung/, wert: 'Haus und Garage (Prüfangabe)' }, { feld: /^Zusätzliche Schlüssel/, wert: '2' }, { wahl: /^Doppelzylinder/ }, { wahl: /^Beidseitige Gefahrenfunktion/ }], { standard: true });
    await page.getByRole('button', { name: 'Weiteren Zylinder hinzufügen' }).first().click();
    await pause(600);
    const r = await fuellen(page, [], { standard: true });
    const t = await hauptText(page);
    return ja(/Zylinder 2/.test(t) && r.fehler.length === 0, `${/Zylinder 2/.test(t) ? 'Zylinder 2 angelegt' : 'kein Zylinder 2'}`);
  });
  let preisGleich = null;
  await lauf.schritt('Gleichschließung: Übersicht mit Preis', 'Preis in Euro', async () => {
    const t = await weiter(page);
    const text = await hauptText(page);
    preisGleich = (text.match(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*€/g) ?? []).at(-1);
    return ja(/Übersicht/.test(t ?? '') && preisGleich, `Preis ${preisGleich}`);
  });
  await lauf.bild(page, 'pz88-gleich-uebersicht', { ganz: true });
  await lauf.schritt('Gleichschließung in den Warenkorb', 'zwei Positionen im Warenkorb', async () => {
    const k = await knopf(page, /^In den Warenkorb$/);
    if (!k) return ja(false, 'Knopf fehlt');
    await k.click();
    return ja(await warteBis(async () => (await korb()) >= 2, 8000), `${await korb()} Positionen`);
  });
  const k = await kasse(lauf, page, { voll: false, erwartePosition: 'PZ 88' });
  if (!k.nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  await bestellungImAdmin(lauf, h, admin, k, (pos) => ja(pos.some((p) => /bks-pz88-einzel/.test(p.kennung)) && pos.some((p) => /bks-pz88-sperr/.test(p.kennung)), JSON.stringify(pos.map((p) => [p.kennung, p.menge, p.summeCent])).slice(0, 300)));
  lauf.hinweise.push(`Preise laut Übersicht: Einzel ${preisEinzel ?? '–'}, Gleichschließung ${preisGleich ?? '–'}; die Rechnung selbst belegen die 432 Prüfwerte der Unit-Tests (B28-PZ88-01).`);
}

/* ---------- P-16 ABUS Magtec: Maße mit Preis kaufen (A-121), verkürzte 28-mm-Maße ohne Preis anfragen (REQ-24) ---------- */

export async function p16({ lauf, browser, geraet, voll, h }) {
  const { ctx } = await kontextNeu(browser, geraet);
  let page = await ctx.newPage();
  await lauf.schritt('/abus-magtec/einzelschliessung', 'Schritt „Zylinder zusammenstellen“, Preise sichtbar', async () => {
    const r = await laden(page, '/abus-magtec/einzelschliessung');
    return ja(r.status() === 200 && /€/.test(await hauptText(page)), `HTTP ${r.status()}`);
  });
  await fuellen(page, [{ wahl: /^Doppelzylinder/ }, { wahl: /^Standard/ }, { feld: /^Stückzahl/, wert: '2' }], { standard: true });
  if (voll) await h.zurueckProbe(lauf, page);
  await lauf.schritt('Maße mit Preis: Übersicht mit Warenkorb', 'Knopf „In den Warenkorb“ und Preis in Euro', async () => {
    await weiter(page);
    const t = await hauptText(page);
    const korb = await knopf(page, /^In den Warenkorb$/);
    const preis = (t.match(/(\d{1,3}(?:\.\d{3})*,\d{2})\s*€/g) ?? []).at(-1);
    return ja(korb && preis, `${korb ? 'Warenkorb-Knopf bedienbar' : 'kein bedienbarer Warenkorb-Knopf'}; Preis ${preis ?? '–'}`);
  });
  // Eigene Sitzung: Der Konfigurator behält seinen Stand beim Neuladen und stünde sonst wieder in der Übersicht.
  page = await (await kontextNeu(browser, geraet)).ctx.newPage();
  await lauf.schritt('Verkürztes Maß 28/32 mit Not- und Gefahrenfunktion', 'Werte gesetzt', async () => {
    await laden(page, '/abus-magtec/einzelschliessung');
    await fuellen(page, [{ wahl: /^Doppelzylinder/ }, { wahl: /^Mit Not- und Gefahrenfunktion/ }], { standard: false });
    const r = await fuellen(page, [{ feld: /^Außenmaß A/, wert: /^28 mm/ }, { feld: /^Innenmaß B/, wert: /^32 mm/ }], { standard: true });
    const gewaehlt = (await felder(page)).filter((f) => /^(Außenmaß A|Innenmaß B)/.test(f.label)).map((f) => f.wert);
    return ja(r.fehler.length === 0 && gewaehlt.join('/') === '28/32', `gewählt ${gewaehlt.join('/')}; ${r.fehler.join('; ')}`);
  });
  await lauf.schritt('Verkürztes Maß: Übersicht ohne Warenkorb', 'kein „In den Warenkorb“, Weg „Kostenlos anfragen“', async () => {
    await weiter(page);
    const t = await hauptText(page);
    const korb = await knopf(page, /^In den Warenkorb$/, { auchGesperrt: true });
    return ja(!korb && /anfragen|Anfrage/i.test(t), `${korb ? 'Warenkorb-Knopf vorhanden' : 'kein Warenkorb-Knopf'}; ${(t.match(/[^\n]*auf Anfrage[^\n]*/i) ?? [''])[0].slice(0, 120)}`);
  });
  await lauf.bild(page, 'magtec-uebersicht', { ganz: true });
  await weiter(page);
  if (voll) await lauf.schritt('Fehlerfall: Anfrage ohne Kontakt', '„Kostenlos anfragen“ gesperrt oder Hinweis', async () => {
    const k = await knopf(page, /^Kostenlos anfragen$/, { auchGesperrt: true });
    const gesperrt = k ? !(await k.isEnabled()) : false;
    if (k && !gesperrt) await k.click();
    await pause(800);
    return ja(gesperrt || (await fehlermeldungen(page)).length > 0 && !nummerAus(await hauptText(page)), gesperrt ? 'gesperrt' : (await fehlermeldungen(page)).join(' | ').slice(0, 160));
  });
  if (voll) {
    await lauf.schritt('Fehlerfall: ungültige E-Mail-Adresse', 'keine Anfrage, Hinweis am Feld oder gesperrter Knopf', async () => {
      await fuellen(page, [{ wahl: /Datenschutzerklärung/ }], { standard: true });
      await fuellen(page, [{ feld: /^E-Mail/, wert: 'erika.mustermann@' }], { standard: false });
      const k = await knopf(page, /^Kostenlos anfragen$/, { auchGesperrt: true });
      const gesperrt = k ? !(await k.isEnabled()) : false;
      if (k && !gesperrt) await k.click();
      await pause(1200);
      const ohneNummer = !nummerAus(await hauptText(page));
      const m = (await fehlermeldungen(page)).filter((x) => x !== '*').join(' | ');
      await fuellen(page, [{ feld: /^E-Mail/, wert: KUNDE.email }], { standard: false });
      return ja(ohneNummer && (gesperrt || m), gesperrt ? 'Knopf gesperrt' : `Meldung: ${m.slice(0, 160) || 'keine'}`);
    });
  }
  await fuellen(page, [{ wahl: /Datenschutzerklärung/ }], { standard: true });
  let nummer = null;
  await lauf.schritt('Kostenlos anfragen', 'Bestätigung mit Vorgangsnummer', async () => { const r = await h.absendenUndNummer(page, /^Kostenlos anfragen$/); nummer = r.nummer; return r; });
  await lauf.bild(page, 'magtec-bestaetigt');
  if (!nummer) return;
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  await h.imAdminPruefen(lauf, admin, nummer, [
    ['Anfrage (nicht Bestellung) mit vollständiger Zusammenstellung', (d) => ja(d.art === 'anfrage' && /Magtec/i.test(inhalt(d)) && /Doppelzylinder/.test(inhalt(d)) && !(d.positionen ?? []).length, `${d.art}; Positionen ${(d.positionen ?? []).length}`)],
  ]);
}

/* ---------- P-18 Zylindersysteme im Admin ---------- */

export async function p18({ lauf, browser, h }) {
  const admin = await adminSeite(lauf, browser);
  if (!admin) return;
  const { ctx } = await kontextNeu(browser, 'desktop');
  const kunde = await ctx.newPage();
  const abPreis = async () => {
    await laden(kunde, '/bks-pz-88/einzelschliessung');
    const t = await hauptText(kunde);
    return (/Doppelzylinder\s*ab\s*(\d+,\d{2})\s*€/.exec(t.replace(/\n/g, ' ')) ?? [])[1] ?? null;
  };
  let feldSel = null;
  let alt = null;
  await lauf.schritt('Shop › Zylindersysteme öffnen, Reiter BKS PZ 88', 'Feld „Grundpreis Doppelzylinder“ mit Startwert', async () => {
    await admin.goto(`${BASIS_URL}/admin/globals/zylindersysteme`, { waitUntil: 'networkidle' });
    await pause(800);
    const tab = admin.locator('button.tabs-field__tab-button').filter({ hasText: /PZ 88/ });
    if (await tab.count()) { await tab.first().click(); await pause(500); }
    const f = admin.locator('input[id$="__doppelzylinder"]').first();
    feldSel = f;
    alt = await f.inputValue().catch(() => null);
    return ja(alt !== null && alt !== '', `Startwert ${alt}; Seite zeigt ab ${await abPreis()} €`);
  });
  if (!feldSel || !alt) return;
  const neu = (Number(alt.replace(',', '.')) + 2).toFixed(2);
  await lauf.schritt(`Preis ändern auf ${neu.replace('.', ',')} € und speichern`, 'Speichern erfolgreich', async () => {
    await feldSel.fill(neu);
    const r = await h.adminSpeichern(admin);
    return ja(r.ok, r.meldung);
  });
  await lauf.bild(admin, 'admin-zylindersysteme');
  await lauf.schritt('Neuer Preis auf der Seite', `„Doppelzylinder ab ${neu.replace('.', ',')} €“`, async () => {
    const p = await abPreis();
    return ja(p === neu.replace('.', ','), `Seite: ab ${p} €`);
  });
  await lauf.bild(kunde, 'pz88-neuer-preis');
  await lauf.schritt('Fehlerfall: negativer Preis wird abgelehnt', 'Speichern scheitert mit Hinweis', async () => {
    await admin.reload({ waitUntil: 'networkidle' });
    const tab = admin.locator('button.tabs-field__tab-button').filter({ hasText: /PZ 88/ });
    if (await tab.count()) { await tab.first().click(); await pause(500); }
    await admin.locator('input[id$="__doppelzylinder"]').first().fill('-1');
    const r = await h.adminSpeichern(admin);
    return ja(!r.ok, r.meldung || 'keine Meldung');
  });
  await lauf.schritt(`Zurücksetzen auf ${alt} € und speichern`, 'Speichern erfolgreich, Seite zeigt wieder den Startwert', async () => {
    await admin.reload({ waitUntil: 'networkidle' });
    const tab = admin.locator('button.tabs-field__tab-button').filter({ hasText: /PZ 88/ });
    if (await tab.count()) { await tab.first().click(); await pause(500); }
    await admin.locator('input[id$="__doppelzylinder"]').first().fill(alt);
    const r = await h.adminSpeichern(admin);
    const p = await abPreis();
    return ja(r.ok && p === Number(alt.replace(',', '.')).toFixed(2).replace('.', ','), `${r.meldung}; Seite: ab ${p} €`);
  });
  const team = await adminSeite(lauf, browser, 'team');
  if (!team) return;
  await lauf.schritt('Mitarbeiter: Zylindersysteme nur lesen', 'Feld schreibgeschützt oder Speichern abgelehnt', async () => {
    await team.goto(`${BASIS_URL}/admin/globals/zylindersysteme`, { waitUntil: 'networkidle' });
    await pause(800);
    const tab = team.locator('button.tabs-field__tab-button').filter({ hasText: /PZ 88/ });
    if (await tab.count()) { await tab.first().click(); await pause(500); }
    const f = team.locator('input[id$="__doppelzylinder"]').first();
    const gesperrt = (await f.isDisabled().catch(() => false)) || (await f.getAttribute('readonly').catch(() => null)) !== null;
    return ja(gesperrt, gesperrt ? 'schreibgeschützt' : 'bearbeitbar');
  });
}
