#!/usr/bin/env node
// pflichttests.mjs – Pflichttests des Inhabers (FA-QA-01, Arbeitsanweisung vom 11.11.2026, Abschnitt 27) und die
// Nachtragsläufe vom 28.11.2026: P-01 bis P-18 als Browserläufe vom ersten Klick des Kunden bis zum Vorgang im Admin.
//
// Aufruf (Produktions-Build mit lokaler Datenbank über die Datenweiche, Server auf Port 3000):
//   sicher.sh --json --als-root -- env SM24_ADMIN_EMAIL=… SM24_ADMIN_PASSWORT=… SM24_TEAM_EMAIL=… SM24_TEAM_PASSWORT=… \
//     SM24_PFLICHT_DB=postgres://…@127.0.0.1:5433/<db> SM24_PFLICHT_KOPIE=<Ordner des Builds> \
//     node _werkstatt/ausbau/werkzeuge/pflichttests.mjs [--nur P-01,P-03] [--geraete desktop,iphone,ipad,android]
//     [--bilder <ordner>] [--protokolle <ordner>] [--kontaktboegen <ordner>] [--ohne-kontaktbogen] [--nur-kontaktbogen]
//
// - Schreibende Anfragen an die eigene Seite erreichen den lokalen Server (Vorgänge entstehen in der lokalen
//   Datenbank); Zahlung, Mail, Versand bleiben ohne Zugangsdaten (Attrappen nach G5). Fremde Ursprünge bricht
//   der Browser ab. Testdaten sind erfunden (Erika Mustermann, example.org), Dateien aus _werkstatt/ausbau/testdaten.
// - Admin-Zugänge nur aus Umgebungsvariablen (erfundene Testzugänge, Anlage: pflicht-zugaenge.ts).
// - SM24_PFLICHT_DB und SM24_PFLICHT_KOPIE braucht nur die Mail-Attrappe der Autoschlüssel-Freigabe (pflicht-link.ts).
// - Je Lauf: protokolle/pflichttests/P-xx.json (Schritte, Erwartung, Ergebnis, Dauer je Gerät), Bilder unter
//   bilder/arbeit/FA-QA-01 (nicht committet) und ein Kontaktbogen bilder/abschluss/FA-QA-01/P-xx-kontaktbogen.jpg (committet).
// - Ein Schritt, der am Produkt scheitert, ist ein Befund (G8); das Werkzeug lockert keine Erwartung.
// Exit: 0 Lauf fertig (auch mit Befunden), 2 Bedienfehler, 1 technischer Fehler.
import { spawnSync } from 'node:child_process';
import { chmodSync, copyFileSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BASIS_URL, PROTOKOLLE, REPO, WERKSTATT, argumente, ordner } from './lib.mjs';
import {
  DATEI, KUNDE, Lauf, PROFILE, adminAnmelden, api, bisZumEnde, browserStarten, centText, euroZuCent, fehlermeldungen,
  felder, fuellen, hauptText, knopf, kontextNeu, laden, neuesterVorgang, nummerAus, pause, schrittTitel,
  standardUploads, uploadsAbwarten, vorgangImAdmin, vorgangPerNummer, warteBis, webkitVerfuegbar, weiter,
  weiterKnopf, zurueckKnopf,
} from './pflichttests-lib.mjs';
import * as L from './pflichttests-laeufe.mjs';

const HIER = path.dirname(fileURLToPath(import.meta.url));
const KUNDENGERAETE = ['desktop', 'iphone', 'ipad', 'android'];
const LAUF_ZEITLIMIT_MS = 8 * 60_000;

/* ---------- Hilfen für Läufe ---------- */

/** Prüft ein Ergebnis und liefert { ok, detail }. */
const ja = (ok, detail = '') => ({ ok: Boolean(ok), detail });

/** Text des Vorgangs (Zusammenfassung, Positionen, Kontakt) für Inhaltsprüfungen. */
function vorgangsInhalt(doc) {
  return JSON.stringify({ z: doc?.zusammenfassung, p: doc?.positionen, k: doc?.kontakt, f: doc?.terminfreigabe, t: doc?.termin, zahl: doc?.zahlung, s: doc?.summen });
}

/** Dateien eines Vorgangs als Liste „kategorie/steckplatz“. */
function dateienVon(doc) {
  return (doc?.dateien ?? []).map((d) => (typeof d === 'object' ? `${d.kategorie}/${d.steckplatz ?? '–'}` : String(d)));
}

/** Wählt in einem Payload-Auswahlfeld (react-select) eine Option über ihren sichtbaren Text. */
async function adminAuswahl(page, feld, optionText) {
  const huelle = page.locator(`#field-${feld}`).first();
  await huelle.scrollIntoViewIfNeeded().catch(() => {});
  await huelle.locator('.react-select__control, [class*="react-select__control"], .rs__control').first().click();
  const option = page.locator('.react-select__option, [class*="react-select__option"], .rs__option').filter({ hasText: optionText }).first();
  await option.waitFor({ state: 'visible', timeout: 6000 });
  await option.click();
  await pause(300);
}

/** Speichert im Admin und gibt { ok, meldung } zurück (Toast „erfolgreich“ oder Fehlermeldung, auch am Feld). */
async function adminSpeichern(page) {
  const knopfSpeichern = page.getByRole('button', { name: /^(Speichern|Änderungen veröffentlichen|Veröffentlichen)$/ }).first();
  await knopfSpeichern.click();
  let meldung = '';
  const ok = await warteBis(async () => {
    const t = await page.locator('.toast-success, .toast-error, .payload-toast-item, [data-sonner-toast], .Toastify__toast').allInnerTexts().catch(() => []);
    if (t.join('').trim()) meldung = t.join(' | ');
    return /erfolgreich|gespeichert|veröffentlicht/i.test(meldung) || /fehl|error|ungültig|nicht|went wrong/i.test(meldung);
  }, 15000, 300);
  const feldFehler = await page.locator('.field-error, .tooltip--error, [class*="field-error"]').allInnerTexts().catch(() => []);
  const alles = [meldung, ...feldFehler.filter(Boolean)].join(' | ').replace(/\s+/g, ' ').slice(0, 400);
  return { ok: ok && /erfolgreich|gespeichert|veröffentlicht/i.test(meldung) && !/fehl|error|ungültig|nicht möglich|konnte nicht|nicht korrekt/i.test(meldung), meldung: alles };
}

async function adminTab(page, name) {
  const t = page.locator('button.tabs-field__tab-button, [class*="tabs-field__tab-button"]').filter({ hasText: new RegExp(`^\\s*${name}\\s*$`) }).first();
  await t.click();
  await pause(500);
}

/**
 * Mail-Attrappe der Autoschlüssel-Freigabe: bildet über pflicht-link.ts in der Testumgebung den persönlichen
 * Link, den sonst die Freigabe-Mail trägt. Gibt den Pfad zurück oder wirft mit Grund.
 */
function linkAusTestumgebung(vorgangId) {
  const db = process.env.SM24_PFLICHT_DB;
  const kopie = process.env.SM24_PFLICHT_KOPIE ?? REPO;
  if (!db) throw new Error('SM24_PFLICHT_DB fehlt (Mail-Attrappe der Freigabe nicht möglich)');
  const sicher = path.join(HIER, 'sicher.sh');
  const skript = '_werkstatt/ausbau/werkzeuge/pflicht-link.ts';
  // Läuft der Server aus einer Kopie des Stands, braucht die Kopie das Skript (die Kopie liegt außerhalb des Repos).
  if (path.resolve(kopie) !== path.resolve(REPO)) {
    const ziel = path.join(kopie, skript);
    ordner(path.dirname(ziel));
    copyFileSync(path.join(HIER, 'pflicht-link.ts'), ziel);
    chmodSync(ziel, 0o644);
  }
  const befehl = `cd ${JSON.stringify(kopie)} && env DATABASE_URL=${JSON.stringify(db)} DATABASE_URL_UNPOOLED=${JSON.stringify(db)} PFLICHT_VORGANG=${Number(vorgangId)} npx payload run ${skript}`;
  const r = spawnSync(sicher, ['--pg', '--', 'bash', '-c', befehl], { encoding: 'utf8', timeout: 180_000 });
  const zeile = (r.stdout ?? '').split('\n').find((z) => z.startsWith('PFLICHT-LINK '));
  if (!zeile) throw new Error(`Link nicht gebildet: ${(r.stderr ?? '').split('\n').filter((z) => /PFLICHT|Error|error/.test(z)).slice(0, 3).join(' | ').slice(0, 300)}`);
  return zeile.slice('PFLICHT-LINK '.length).trim();
}

/** Absenden über den Knopf und auf die Bestätigung mit Vorgangsnummer warten. */
async function absendenUndNummer(page, muster, art) {
  const k = await knopf(page, muster);
  if (!k) return { ok: false, detail: `Absendeknopf ${muster} nicht bedienbar`, nummer: null };
  await k.click();
  let nummer = null;
  await warteBis(async () => {
    nummer = nummerAus(await hauptText(page), art);
    return Boolean(nummer) || (await fehlermeldungen(page)).some((m) => /nicht möglich|Bitte|Fehler/.test(m));
  }, 30000, 400);
  const fehler = nummer ? [] : await fehlermeldungen(page);
  return { ok: Boolean(nummer), detail: nummer ? `Vorgangsnummer ${nummer}` : `keine Vorgangsnummer; Meldungen: ${fehler.join(' | ').slice(0, 300)}`, nummer };
}

/** Prüft „Zurück“ ohne Datenverlust: zurück, Wert lesen, wieder vor. */
async function zurueckOhneVerlust(page, pruefeWert) {
  const titel = await schrittTitel(page);
  const z = zurueckKnopf(page);
  if ((await z.count()) === 0) return ja(false, 'kein Knopf „Zurück“');
  await z.click();
  await warteBis(async () => (await schrittTitel(page)) !== titel, 5000, 150);
  const vorher = await schrittTitel(page);
  const erhalten = await pruefeWert();
  const wieder = await weiter(page);
  return ja(erhalten && wieder === titel, `zurück zu „${vorher}“, Wert erhalten: ${erhalten ? 'ja' : 'nein'}, wieder vor zu „${wieder ?? '–'}“`);
}

/**
 * „Zurück“ ohne Datenverlust im laufenden Schritt: Eingaben merken, „Weiter“, „Zurück“, Eingaben vergleichen.
 * Danach steht der Ablauf wieder auf demselben Schritt.
 */
async function zurueckProbe(lauf, page) {
  const titel = await schrittTitel(page);
  const lesen = async () => (await felder(page)).filter((f) => f.typ !== 'file' && f.name !== 'website').map((f) => `${f.label.slice(0, 40)}=${f.typ === 'radio' || f.typ === 'checkbox' ? (f.checked ? 'an' : 'aus') : f.wert}`);
  const vorher = await lesen();
  return lauf.schritt(`„Zurück“ ohne Datenverlust („${titel}“)`, 'nach „Weiter“ und „Zurück“ sind alle Eingaben des Schritts unverändert', async () => {
    const neu = await weiter(page);
    if (!neu) return ja(false, '„Weiter“ nicht möglich');
    const z = zurueckKnopf(page);
    if ((await z.count()) === 0) return ja(false, `kein „Zurück“ in „${neu}“`);
    await z.click();
    await warteBis(async () => (await schrittTitel(page)) === titel, 6000, 150);
    const nachher = await lesen();
    const abweichend = vorher.filter((v, i) => v !== nachher[i]);
    return ja((await schrittTitel(page)) === titel && abweichend.length === 0 && vorher.length === nachher.length,
      abweichend.length ? `abweichend: ${abweichend.slice(0, 3).join('; ')}` : `${vorher.length} Eingaben unverändert (über „${neu}“ und zurück)`);
  });
}

/** Fehlerfall Upload: falsche Datei in ein Upload-Feld, Erwartung: sichtbarer Fehler, nichts „Gespeichert“. */
async function falscheDateiPruefen(page, eingangId, datei = DATEI.falschTxt) {
  const vorher = await page.locator('main').getByText('Gespeichert', { exact: true }).count();
  await page.locator(`[id="${eingangId}"]`).setInputFiles(datei);
  const up = await uploadsAbwarten(page, 15000);
  const lokal = await fehlermeldungen(page);
  const abgelehnt = up.fehler.length > 0 || lokal.some((m) => /Datei|Format|Bild|PDF|nicht/i.test(m));
  const ok = abgelehnt && up.gespeichert === vorher;
  // Entfernen, damit der Lauf sauber weitergeht
  const entfernen = page.locator('main').getByRole('button', { name: new RegExp(`${path.basename(datei).replace(/[.]/g, '\\.')} entfernen`) });
  for (let i = (await entfernen.count()) - 1; i >= 0; i -= 1) await entfernen.nth(i).click().catch(() => {});
  await pause(300);
  return ja(ok, `Meldung: ${(up.fehler[0] ?? lokal[0] ?? 'keine').replace(/Erneut versuchen/g, '').slice(0, 160)}`);
}

/** Fehlerfall Pflichtangabe: „Weiter“ ohne die Angabe; erwartet gesperrten Knopf oder Hinweis, Schritt bleibt. */
async function pflichtFehlt(page) {
  const titel = await schrittTitel(page);
  const k = weiterKnopf(page);
  const gesperrt = !(await k.isEnabled().catch(() => false));
  if (!gesperrt) await k.click().catch(() => {});
  await pause(600);
  const bleibt = (await schrittTitel(page)) === titel;
  const meldung = (await fehlermeldungen(page)).filter((m) => m !== '*').slice(0, 2).join(' | ');
  return ja(bleibt && (gesperrt || meldung.length > 0), `${gesperrt ? '„Weiter“ gesperrt' : `Meldung: ${meldung || 'keine'}`}, Schritt bleibt: ${bleibt ? 'ja' : 'nein'}`);
}

/** Admin-Prüfung eines Vorgangs im angemeldeten Browser: Bearbeitungsansicht öffnen, Werte prüfen, Bild. */
async function imAdminPruefen(lauf, adminSeite, nummer, erwartungen) {
  let doc = null;
  await lauf.schritt('Admin: Vorgang in der Liste der Vorgänge vorhanden', `Vorgang ${nummer} im Admin`, async () => {
    doc = await vorgangPerNummer(adminSeite, nummer);
    return ja(doc, doc ? `id ${doc.id}, Status ${doc.status}, Art ${doc.art}, Bereich ${doc.bereich}` : 'nicht gefunden');
  });
  if (!doc) return null;
  lauf.vorgaenge.push({ nummer, id: doc.id, art: doc.art, bereich: doc.bereich, status: doc.status });
  await lauf.schritt('Admin: Bearbeitungsansicht zeigt den Vorgang', 'Vorgangsnummer in der Ansicht', async () => {
    const t = await vorgangImAdmin(adminSeite, doc.id);
    return ja(t.includes(nummer), nummer);
  });
  await lauf.bild(adminSeite, `admin-${nummer}`);
  for (const [name, fn] of erwartungen) {
    await lauf.schritt(`Admin: ${name}`, name, async () => fn(doc));
  }
  return doc;
}

/* ---------- P-01 Fahrzeuganfrage: Anfrage, Freigabe, Buchung mit Anzahlung ---------- */

async function p01({ lauf, browser, geraet, voll }) {
  const { ctx } = await kontextNeu(browser, geraet);
  const page = await ctx.newPage();
  const seit = new Date(Date.now() - 1000).toISOString();
  await lauf.schritt('Seite /autoschluessel/anfrage öffnen', 'Schritt 1 „Welches Fahrzeug haben Sie?“, Hinweis „Kostenlose Anfrage“', async () => {
    const r = await laden(page, '/autoschluessel/anfrage');
    const t = await schrittTitel(page);
    const text = await hauptText(page);
    return ja(r.status() === 200 && /Welches Fahrzeug/.test(t) && /Kostenlose Anfrage/i.test(text), `HTTP ${r.status()}, „${t}“`);
  });
  if (voll) await lauf.schritt('Fehlerfall: Weiter ohne Marke', '„Weiter“ gesperrt oder Hinweis, Schritt bleibt', () => pflichtFehlt(page));
  await lauf.schritt('Marke aus der Datenbank wählen (Volkswagen)', 'Option Volkswagen in der Markenliste, Schritt Modell', async () => {
    const r = await fuellen(page, [{ wahl: /^Volkswagen/ }], { standard: false });
    const t = await weiter(page);
    return ja(r.fehler.length === 0 && /Modell/.test(t ?? ''), `nächster Schritt „${t}“`);
  });
  await lauf.schritt('Modell wählen (Golf)', 'Golf in der Modellliste, Schritt Baujahr', async () => {
    const r = await fuellen(page, [{ wahl: /^Golf/ }], { standard: false });
    const t = await weiter(page);
    return ja(r.fehler.length === 0 && /Baujahr/.test(t ?? ''), `nächster Schritt „${t}“`);
  });
  await lauf.schritt('Baujahr 2018 eintragen', 'Auswahl 2018', async () => {
    const r = await fuellen(page, [{ feld: /^Jahr/, wert: '2018' }], { standard: false });
    return ja(r.fehler.length === 0, r.fehler.join('; '));
  });
  if (voll) {
    await lauf.schritt('„Zurück“ ohne Datenverlust (Fahrzeugdaten → Baujahr → weiter)', '2018 bleibt eingetragen', async () => {
      await weiter(page);
      return zurueckOhneVerlust(page, async () => {
        const fs = await felder(page);
        return fs.some((f) => f.typ === 'select-one' && f.wert === '2018');
      });
    });
    await lauf.bild(page, 'baujahr');
  }
  const s = await bisZumEnde(page, (t) => {
    if (/Welche Schlüsselart/.test(t)) return [{ wahl: /^Funkschlüssel/ }];
    if (/Wie viele funktionierende/.test(t)) return [{ wahl: /^Ein funktionierender/ }];
    if (/Was sollen wir/.test(t)) return [{ wahl: /^Zweitschlüssel/, optional: true }];
    if (/Fotos Ihres Schlüssels/.test(t)) return [];
    if (/Wie erreichen/.test(t)) return [{ feld: /Ihr Anliegen/, wert: 'Erfundene Prüfanfrage FA-QA-01: Zweitschlüssel für den Golf, ein Funkschlüssel ist vorhanden.' }];
    return [];
  }, {
    dateienAuto: false,
    beiSchritt: async (t) => {
      if (/Fotos Ihres Schlüssels/.test(t)) {
        if (voll) {
          await lauf.schritt('Fehlerfall: falsche Datei als Schlüsselfoto (Textdatei)', 'Server lehnt ab, Meldung sichtbar, nichts gespeichert', () => falscheDateiPruefen(page, 'schluessel-vorderseite-gallery'));
        }
        await lauf.schritt('Drei Schlüsselfotos hochladen (Vorderseite, Rückseite, Spitze)', 'drei Dateien „Gespeichert“', async () => {
          await page.locator('[id="foto-schluessel-vorderseite-gallery"]').setInputFiles(DATEI.vorne);
          await page.locator('[id="foto-schluessel-rueckseite-gallery"]').setInputFiles(DATEI.hinten);
          await page.locator('[id="foto-schluessel-spitze-gallery"]').setInputFiles(DATEI.bart);
          const up = await uploadsAbwarten(page);
          return ja(up.gespeichert >= 3 && up.fehler.length === 0, `gespeichert ${up.gespeichert}, Fehler ${up.fehler.length}`);
        });
        await lauf.bild(page, 'fotos');
      }
      if (/Zulassungsbescheinigung/.test(t)) {
        await lauf.schritt('Fahrzeugschein hochladen und Berechtigung bestätigen', 'Datei „Gespeichert“, Kästchen Berechtigung an', async () => {
          await page.locator('[id="fahrzeugschein-gallery"]').setInputFiles(DATEI.schein);
          const up = await uploadsAbwarten(page);
          await fuellen(page, [{ wahl: /berechtigt/ }], { standard: false });
          const an = (await felder(page)).some((f) => f.typ === 'checkbox' && /berechtigt/.test(f.label) && f.checked);
          return ja(up.gespeichert >= 1 && an, `gespeichert ${up.gespeichert}, Berechtigung ${an ? 'an' : 'aus'}`);
        });
      }
      if (/Wie erreichen/.test(t) && voll) {
        await lauf.schritt('Fehlerfall: ungültige E-Mail-Adresse', 'Hinweis am Feld, kein Weiter', async () => {
          const r = await fuellen(page, [{ feld: /E-Mail/, wert: 'erika.mustermann@' }], { standard: false });
          const ergebnis = await pflichtFehlt(page);
          await fuellen(page, [{ feld: /E-Mail/, wert: KUNDE.email }], { standard: false });
          return ja(ergebnis.ok && r.fehler.length === 0, ergebnis.detail);
        });
      }
    },
  });
  await lauf.schritt('Bis zur Zusammenfassung „Kostenlos und unverbindlich anfragen“', 'letzter Schritt erreicht, ohne Termin und Zahlung', async () => {
    const t = await schrittTitel(page);
    const text = await hauptText(page);
    const ohneZahlung = !/Zahlungspflichtig|Anzahlung jetzt/i.test(text);
    return ja(/Kostenlos und unverbindlich/.test(t) && ohneZahlung && /Volkswagen Golf/.test(text) && /2018/.test(text),
      `Schritte: ${s.map((x) => `${x.titel}:${x.aktion}`).join(' → ').slice(0, 400)}`);
  });
  await lauf.schritt('Preis zur Orientierung sichtbar', 'Betrag in Euro unter „Preis zur Orientierung“', async () => {
    await warteBis(async () => euroZuCent((await hauptText(page)).split(/PREIS ZUR ORIENTIERUNG/i)[1] ?? '') !== null, 8000);
    const teil = (await hauptText(page)).split(/PREIS ZUR ORIENTIERUNG/i)[1] ?? '';
    return ja(euroZuCent(teil) !== null, centText(euroZuCent(teil)));
  });
  await lauf.bild(page, 'zusammenfassung', { ganz: true });
  let nummer = null;
  await lauf.schritt('Kostenlos anfragen (Absenden)', 'Bestätigung mit Vorgangsnummer SM24-A-…', async () => {
    const r = await absendenUndNummer(page, /^Kostenlos anfragen$/);
    nummer = r.nummer;
    return r;
  });
  await lauf.bild(page, 'bestaetigung');
  if (!nummer) return;

  // Admin
  const { ctx: actx } = await kontextNeu(browser, 'desktop');
  let admin;
  await lauf.schritt('Admin-Anmeldung (Testzugang Inhaber)', 'Dashboard nach Anmeldung', async () => { admin = await adminAnmelden(actx, 'inhaber'); return true; });
  if (!admin) return;
  const doc = await imAdminPruefen(lauf, admin, nummer, [
    ['Status „Neu“, Art Anfrage, Bereich Autoschlüssel', (d) => ja(d.status === 'neu' && d.art === 'anfrage' && d.bereich === 'autoschluessel', `${d.status}/${d.art}/${d.bereich}`)],
    ['Unterlagen: drei Schlüsselfotos und Fahrzeugschein zugeordnet', (d) => {
      const l = dateienVon(d);
      return ja(['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze', 'fahrzeugschein'].every((s) => l.some((x) => x.endsWith(`/${s}`))), l.join(', '));
    }],
    ['Angaben: Marke, Modell, Baujahr, Text, Kontakt', (d) => {
      const t = vorgangsInhalt(d);
      return ja(['Volkswagen', 'Golf', '2018', 'Erfundene Prüfanfrage FA-QA-01', KUNDE.email].every((w) => t.includes(w)), 'Volkswagen, Golf, 2018, Text, E-Mail');
    }],
  ]);
  if (!doc || !voll) return;

  await lauf.schritt('Admin: Terminbuchung freigeben (Gesamtpreis 349,00 €, Anzahlung Standard, Status „Freigegeben“)', 'Speichern erfolgreich', async () => {
    await vorgangImAdmin(admin, doc.id);
    await adminTab(admin, 'Terminbuchung freigeben');
    await admin.locator('#field-terminfreigabe__gesamtpreisCent').fill('34900');
    const anz = await admin.locator('#field-terminfreigabe__anzahlungCent').inputValue();
    await adminAuswahl(admin, 'terminfreigabe__restZahlarten', 'Bar').catch(() => {});
    await adminAuswahl(admin, 'status', 'Freigegeben');
    await lauf.bild(admin, 'admin-freigabe');
    const r = await adminSpeichern(admin);
    return ja(r.ok, `Anzahlung vorbelegt: ${anz || 'leer'}; ${r.meldung}`);
  });
  let frei = null;
  await lauf.schritt('Admin: Freigabe gespeichert', 'Status freigegeben, Gesamtpreis 34900 Cent, Anzahlung 4990 Cent', async () => {
    frei = await vorgangPerNummer(admin, nummer);
    const f = frei?.terminfreigabe ?? {};
    return ja(frei?.status === 'freigegeben' && f.gesamtpreisCent === 34900 && f.anzahlungCent === 4990, `Status ${frei?.status}, gesamt ${f.gesamtpreisCent}, Anzahlung ${f.anzahlungCent}, freigegeben am ${f.freigegebenAm ?? '–'}`);
  });
  let link = null;
  await lauf.schritt('Persönlicher Link aus der Mail-Attrappe der Testumgebung', 'Link /autoschluessel/termin-buchen/<id>?t=…', async () => {
    link = linkAusTestumgebung(doc.id);
    return ja(/^\/autoschluessel\/termin-buchen\/\d+\?t=/.test(link), link.replace(/t=.*/, 't=…'));
  });
  lauf.hinweise.push('Ohne angebundenen Mailversand bildet die Freigabe im Admin keinen Link. Der Lauf bildet ihn wie die Freigabe-Mail über pflicht-link.ts (Mail-Attrappe); die echte Mail prüft ein Mensch.');
  if (!link) return;
  await lauf.schritt('Falscher Link-Schlüssel', 'HTTP 404', async () => {
    const r = await laden(page, link.replace(/t=[^&]+/, 't=falsch'));
    return ja(r.status() === 404, `HTTP ${r.status()}`);
  });
  await lauf.schritt('Buchungsseite mit persönlichem Link', 'Gesamtpreis 349,00 €, Anzahlung 49,90 €, Rest 299,10 €', async () => {
    const r = await laden(page, link);
    const text = await hauptText(page);
    return ja(r.status() === 200 && /349,00\s*€/.test(text) && /49,90\s*€/.test(text) && /299,10\s*€/.test(text), `HTTP ${r.status()}; ${/Termin verbindlich buchen/.test(text) ? 'Titel ok' : 'Titel fehlt'}`);
  });
  await lauf.bild(page, 'buchung', { ganz: true });
  await lauf.schritt('Fehlerfall: Buchen ohne Termin und Zustimmungen', 'Knopf gesperrt oder Hinweis, keine Buchung', async () => {
    const k = await knopf(page, /Zahlungspflichtig buchen/, { auchGesperrt: true });
    if (!k) return ja(false, 'Knopf fehlt');
    const gesperrt = !(await k.isEnabled());
    if (!gesperrt) await k.click();
    await pause(800);
    const m = (await fehlermeldungen(page)).join(' | ');
    return ja(gesperrt || m.length > 0, gesperrt ? 'gesperrt' : m.slice(0, 200));
  });
  await lauf.schritt('Termin wählen', 'ein freier Termin ist auswählbar', async () => {
    await warteBis(async () => (await page.getByText('Freie Termine werden geladen').count()) === 0, 10000);
    const zeit = page.locator('main').getByRole('radio', { name: /\d{1,2}[:.]\d{2}/ }).or(page.locator('main').getByRole('button', { name: /\d{1,2}[:.]\d{2}/ }));
    const tag = page.locator('main').getByRole('button', { name: /\d{1,2}\.\d{1,2}\.|Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag/ });
    if ((await zeit.count()) === 0 && (await tag.count()) > 0) { await tag.first().click(); await pause(600); }
    const n = await zeit.count();
    if (n === 0) return ja(false, 'keine Uhrzeit wählbar');
    await zeit.first().click({ force: true });
    await pause(500);
    return ja(true, `${n} Zeiten, gewählt: ${(await zeit.first().innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 60)}`);
  });
  await lauf.schritt('Zustimmungen setzen (Anzahlung, AGB/Widerruf, vorzeitiger Beginn)', 'drei Kästchen an', async () => {
    await fuellen(page, [{ wahl: /Anzahlung/ }, { wahl: /AGB/ }, { wahl: /vor Ablauf der Widerrufsfrist/ }], { standard: false });
    const an = (await felder(page)).filter((f) => f.typ === 'checkbox' && f.checked).length;
    return ja(an >= 3, `${an} an`);
  });
  let termin = null;
  await lauf.schritt('Zahlungspflichtig buchen (Zahlung über Attrappe: kein Zahlungsdienst)', 'Bestätigung mit Terminnummer, Zahlung offen', async () => {
    const r = await absendenUndNummer(page, /Zahlungspflichtig buchen/, 'T');
    termin = r.nummer;
    const text = await hauptText(page);
    return ja(r.ok && termin !== nummer, `${r.detail}; ${/Zahlungsdienst|noch nicht eingerichtet|offen/i.test(text) ? 'Hinweis Zahlung offen' : 'ohne Zahlungshinweis'}`);
  });
  await lauf.bild(page, 'termin-bestaetigt', { ganz: true });
  if (!termin) return;
  await imAdminPruefen(lauf, admin, termin, [
    ['Termin mit Datum, Anzahlung 4990 Cent, Zahlung offen', (d) => {
      const z = d.zahlung ?? {};
      return ja(d.art === 'termin' && (d.termin?.datum || d.termin?.zeitpunkt) && z.betragCent === 4990 && z.status === 'offen', `Art ${d.art}, Termin ${JSON.stringify(d.termin ?? {}).slice(0, 80)}, Zahlung ${z.umfang}/${z.betragCent}/${z.status}`);
    }],
    ['Unterlagen aus der Anfrage am Termin', (d) => ja(dateienVon(d).length >= 4 || /Datei/.test(vorgangsInhalt(d)), dateienVon(d).join(', ') || 'keine')],
  ]);
  await lauf.schritt('Admin: Anfrage nennt den gebuchten Termin', `terminfreigabe.terminNummer = ${termin}`, async () => {
    const a = await vorgangPerNummer(admin, nummer);
    return ja(a?.terminfreigabe?.terminNummer === termin, a?.terminfreigabe?.terminNummer ?? '–');
  });
  void seit;
}

/* ---------- Läufe ---------- */

/** Gemeinsame Bausteine für die Läufe in pflichttests-laeufe.mjs. */
const H = { adminAuswahl, adminSpeichern, adminTab, absendenUndNummer, zurueckOhneVerlust, zurueckProbe, falscheDateiPruefen, pflichtFehlt, imAdminPruefen };
const mitH = (fn) => (a) => fn({ ...a, h: H });
const NUR_DESKTOP = ['desktop'];

const LAEUFE = [
  { id: 'P-01', titel: 'Fahrzeuganfrage: Marke, Modell, Baujahr, Fahrzeugschein, drei Fotos, Text, Anzahlung, Termin, Bestätigung, Admin (seit 28.11.: Anfrage, Freigabe, Buchung)', geraete: KUNDENGERAETE, lauf: p01 },
  { id: 'P-02', titel: 'Motorrad und Kleinstfahrzeuge: Datenbank, alternative Dokumente, Fotos, Anfrage, Admin', geraete: KUNDENGERAETE, lauf: mitH(L.p02) },
  { id: 'P-03', titel: 'Schlüssel nach Code: Hersteller, Produkt, Code, Warenkorb, Zahlung, Bestätigung, Adminstatus', geraete: KUNDENGERAETE, lauf: mitH(L.p03) },
  { id: 'P-04', titel: 'Schlüssel nach Vorlage: drei Fotos, Anfrage, Preisprozess, Versandoption, E-Mail', geraete: KUNDENGERAETE, lauf: mitH(L.p04) },
  { id: 'P-05', titel: 'Einsendeservice: Label, Kosten, Tracking, Admin, Rückversand', geraete: KUNDENGERAETE, lauf: mitH(L.p05) },
  { id: 'P-06', titel: 'Gehäuse und Customizing: Produkt, Kompatibilität, Einsendung, Zahlung, Status', geraete: KUNDENGERAETE, lauf: mitH(L.p06) },
  { id: 'P-07', titel: 'Sperrschließungen: Hersteller, Zylindertyp, Maße, Optionen, mehrere Positionen, Preis', geraete: KUNDENGERAETE, lauf: mitH(L.p07) },
  { id: 'P-08', titel: 'Schließanlagen: alle Fragepfade, Uploads, Zusammenfassung, Adminbericht', geraete: KUNDENGERAETE, lauf: mitH(L.p08) },
  { id: 'P-09', titel: 'Elektronischer Zutritt: Projektanfrage, Systemauswahl, Uploads, Rückmeldung', geraete: KUNDENGERAETE, lauf: mitH(L.p09) },
  { id: 'P-10', titel: 'Sicherheitstechnik: Bedarf, Uploads, Zusammenfassung, Kontakt', geraete: KUNDENGERAETE, lauf: mitH(L.p10) },
  { id: 'P-11', titel: 'Partner: Bewerbung, Prüfung, Freischaltung, Region, Leadzuordnung', geraete: KUNDENGERAETE, lauf: mitH(L.p11) },
  { id: 'P-12', titel: 'Admin: Produkte, Kategorien, Bestellung, Storno, Kunde, Partner, Inhalte, Einstellungen, Benutzer, Auszahlungsfreigabe (zwei Rollen, FA-22-00, FA-27-13)', geraete: NUR_DESKTOP, lauf: mitH(L.p12), bogen: 12 },
  { id: 'P-13', titel: 'Geräte: iPhone, iPad, Android, Desktop, Safari, Chrome', geraete: KUNDENGERAETE, lauf: mitH(L.p13) },
  { id: 'P-14', titel: 'Shop-Artikel mit Varianten: im Admin anlegen, veröffentlichen, Variante wählen, bestellen, Vorgang zeigt die Variante', geraete: KUNDENGERAETE, lauf: mitH(L.p14) },
  { id: 'P-15', titel: 'BKS PZ 88: Einzel- und Sperrschließung bis zur Kasse', geraete: KUNDENGERAETE, lauf: mitH(L.p15) },
  { id: 'P-16', titel: 'ABUS Magtec: Maße mit Preis über den Warenkorb, verkürzte Maße als Anfrage', geraete: KUNDENGERAETE, lauf: mitH(L.p16) },
  { id: 'P-17', titel: 'Projektanfrage Schließanlage und elektronische Zutrittslösung: alle Angaben im Vorgang', geraete: NUR_DESKTOP, lauf: mitH(L.p17) },
  { id: 'P-18', titel: 'Admin: Preise unter Shop › Zylindersysteme ändern, auf der Seite wiederfinden, zurücksetzen', geraete: NUR_DESKTOP, lauf: mitH(L.p18) },
];

/* ---------- Ablauf ---------- */

const bedienfehler = (t) => { console.error(`Bedienfehler: ${t}`); process.exit(2); };

async function mitZeitlimit(promise, ms) {
  let timer;
  const zeit = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error(`Zeitlimit ${ms / 1000} s überschritten`)), ms); });
  try { return await Promise.race([promise, zeit]); } finally { clearTimeout(timer); }
}

/**
 * Bilder des Kontaktbogens: je Lauf die entscheidenden Zustände, Desktop höchstens vier (oder `bogen` des Laufs,
 * etwa P-12 mit den Rechten beider Rollen), je weiterem Gerät eines (Bestätigung). Alle Bilder bleiben im
 * Arbeitsordner (nicht committet).
 */
const KERN = ['bestaetig', 'bestellung', 'termin-bestaetigt', 'admin-sm24', 'freigabe', 'buchung', 'zusammenfassung', 'varianten', 'status', 'fehler', 'meldung'];
function kernbilder(bilder, desktop = 4) {
  const nachGeraet = new Map();
  for (const b of bilder) {
    const g = (/^P-\d{2}-([a-z]+)-/.exec(path.basename(b)) ?? [])[1] ?? 'desktop';
    nachGeraet.set(g, [...(nachGeraet.get(g) ?? []), b]);
  }
  const rang = (b) => { const i = KERN.findIndex((k) => path.basename(b).includes(k)); return i < 0 ? KERN.length : i; };
  const auswahl = [];
  for (const [g, liste] of nachGeraet) {
    const n = g === 'desktop' ? desktop : 1;
    const gewaehlt = [...liste].sort((a, b) => rang(a) - rang(b)).slice(0, n);
    auswahl.push(...liste.filter((b) => gewaehlt.includes(b)));
  }
  return auswahl;
}

function kontaktbogen(id, alleBilder, ziel, desktop = 4) {
  const bilder = kernbilder(alleBilder, desktop);
  if (bilder.length === 0) return null;
  const tmpJson = path.join(path.dirname(bilder[0]), `${id}-kontaktbogen.json`);
  const r = spawnSync(process.execPath, [path.join(HIER, 'kontaktbogen.mjs'), '--bilder', bilder.join(','), '--ziel', ziel, '--spalten', '4', '--titel', `${id} · FA-QA-01 Pflichttest`, '--json', tmpJson], { encoding: 'utf8', timeout: 120_000 });
  return r.status === 0 ? ziel : null;
}

async function main() {
  const args = argumente();
  for (const k of ['nur', 'geraete', 'bilder', 'protokolle', 'kontaktboegen']) if (args[k] === true) bedienfehler(`--${k} braucht einen Wert`);
  const nur = typeof args.nur === 'string' ? args.nur.split(',').map((s) => s.trim().toUpperCase()) : LAEUFE.map((l) => l.id);
  const unbekannt = nur.filter((n) => !LAEUFE.some((l) => l.id === n));
  if (unbekannt.length) bedienfehler(`unbekannter Lauf: ${unbekannt.join(', ')}`);
  const geraeteWahl = typeof args.geraete === 'string' ? args.geraete.split(',').map((s) => s.trim()) : null;
  if (geraeteWahl?.some((g) => !PROFILE[g])) bedienfehler(`unbekanntes Gerät in ${args.geraete} (desktop, iphone, ipad, android)`);
  const bilderOrdner = typeof args.bilder === 'string' ? path.resolve(args.bilder) : path.join(WERKSTATT, 'bilder', 'arbeit', 'FA-QA-01');
  const protokollOrdner = typeof args.protokolle === 'string' ? path.resolve(args.protokolle) : path.join(PROTOKOLLE, 'pflichttests');
  // Kontaktbögen werden committet: unter bilder/abschluss (protokolle/**/*.jpg ist in .gitignore ausgenommen).
  const bogenOrdner = typeof args.kontaktboegen === 'string' ? path.resolve(args.kontaktboegen) : path.join(WERKSTATT, 'bilder', 'abschluss', 'FA-QA-01');
  ordner(bilderOrdner);
  ordner(protokollOrdner);
  ordner(bogenOrdner);
  if (args['nur-kontaktbogen']) {
    for (const l of LAEUFE.filter((x) => nur.includes(x.id))) {
      const laufBilder = path.join(bilderOrdner, l.id);
      const bilder = (() => { try { return readdirSync(laufBilder).filter((f) => f.endsWith('.jpg')).sort().map((f) => path.join(laufBilder, f)); } catch { return []; } })();
      const bogen = kontaktbogen(l.id, bilder, path.join(bogenOrdner, `${l.id}-kontaktbogen.jpg`), l.bogen);
      const pd = path.join(protokollOrdner, `${l.id}.json`);
      if (bogen && existsSync(pd)) {
        const prot = JSON.parse(readFileSync(pd, 'utf8'));
        prot.kontaktbogen = path.relative(WERKSTATT, bogen);
        writeFileSync(pd, `${JSON.stringify(prot, null, 2)}\n`);
      }
      console.log(`${l.id}: ${bogen ? path.relative(WERKSTATT, bogen) : 'kein Bild'} (${kernbilder(bilder, l.bogen).length} von ${bilder.length} Bildern)`);
    }
    return;
  }
  try {
    const r = await fetch(`${BASIS_URL}/`, { signal: AbortSignal.timeout(8000) });
    if (r.status >= 500) throw new Error(`HTTP ${r.status}`);
  } catch (e) { console.error(`Technischer Fehler: Server ${BASIS_URL} antwortet nicht (${e.message})`); process.exit(1); }

  const webkit = webkitVerfuegbar();
  const gesamt = [];
  for (const l of LAEUFE.filter((x) => nur.includes(x.id))) {
    const geraete = (geraeteWahl ?? l.geraete).filter((g) => l.geraete.includes(g));
    const laufBilder = path.join(bilderOrdner, l.id);
    rmSync(laufBilder, { recursive: true, force: true });
    const ergebnisse = [];
    for (const g of geraete) {
      console.error(`▶ ${l.id} auf ${g}`);
      const lauf = new Lauf({ id: l.id, titel: l.titel, geraet: g, bilderOrdner: laufBilder });
      const browser = await browserStarten();
      try {
        await mitZeitlimit(l.lauf({ lauf, browser, geraet: g, voll: g === 'desktop' }), LAUF_ZEITLIMIT_MS);
      } catch (e) {
        lauf.schritte.push({ nr: lauf.schritte.length + 1, name: 'Ablauf', erwartung: 'Lauf ohne Abbruch', ergebnis: 'Befund', detail: `Abbruch: ${String(e.message ?? e).split('\n')[0].slice(0, 300)}`, dauer_ms: 0 });
      } finally {
        await browser.close().catch(() => {});
      }
      const e = lauf.ergebnis();
      e.geraetName = PROFILE[g].name;
      ergebnisse.push(e);
    }
    if (l.geraete.length > 1) {
      ergebnisse.push({ id: l.id, geraet: 'webkit', geraetName: 'WebKit (Näherung für Safari)', stand: webkit ? 'nicht ausgeführt' : 'nicht möglich', schritte: [], befunde: [], hinweise: [webkit ? 'WebKit vorhanden, in diesem Lauf nicht gewählt' : 'WebKit ist in dieser Umgebung nicht installiert; nach Auftrag nichts nachinstalliert. Echte Geräte (iPhone, iPad, Android, Safari) prüft ein Mensch.'], bilder: [], dauer_ms: 0 });
    }
    const bilder = (() => { try { return readdirSync(laufBilder).filter((f) => f.endsWith('.jpg')).sort().map((f) => path.join(laufBilder, f)); } catch { return []; } })();
    const bogen = args['ohne-kontaktbogen'] ? null : kontaktbogen(l.id, bilder, path.join(bogenOrdner, `${l.id}-kontaktbogen.jpg`), l.bogen);
    const gesamtStand = ergebnisse.some((e) => e.stand === 'Befund') ? 'Befund' : ergebnisse.every((e) => ['bestanden', 'nicht möglich', 'nicht ausgeführt'].includes(e.stand)) && ergebnisse.some((e) => e.stand === 'bestanden') ? 'bestanden' : 'teilweise';
    const protokoll = {
      skript: 'pflichttests',
      paket: 'FA-QA-01',
      lauf: l.id,
      titel: l.titel,
      zeit: new Date().toISOString(),
      server: BASIS_URL,
      stand: gesamtStand,
      geraete: ergebnisse.map((e) => ({ geraet: e.geraet, name: e.geraetName, stand: e.stand, dauer_ms: e.dauer_ms })),
      kontaktbogen: bogen ? path.relative(WERKSTATT, bogen) : null,
      ergebnisse,
    };
    writeFileSync(path.join(protokollOrdner, `${l.id}.json`), `${JSON.stringify(protokoll, null, 2)}\n`);
    gesamt.push(protokoll);
    console.error(`■ ${l.id}: ${gesamtStand}`);
  }
  const zeilen = gesamt.map((p) => `| ${p.lauf} | ${p.stand} | ${p.geraete.map((g) => `${g.geraet}: ${g.stand}`).join(', ')} | ${p.ergebnisse.flatMap((e) => e.befunde.map((b) => `${e.geraet}: ${b}`)).join('; ').replace(/\|/g, '\\|').slice(0, 600) || '–'} |`);
  console.log(['| Lauf | Stand | Geräte | Befunde |', '|---|---|---|---|', ...zeilen].join('\n'));
}

main().catch((e) => { console.error(`Technischer Fehler: ${e.stack ?? e}`); process.exit(1); });
