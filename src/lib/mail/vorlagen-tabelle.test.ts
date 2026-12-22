import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { SITE, mustermails } from '@/test/mustermails';

import { DUNKEL, FARBE, REGELN } from './gestaltung';
import { betreffAus } from './html';
import { NACHRICHT_GRENZEN, nachrichtPruefen } from './nachricht-vorlagen';

/* Jede Mailvorlage mit denselben Zusagen (REQ-55): Bereich und Vorgangsnummer auf den ersten Blick, Betreff mit
 * Bereich, gleichwertiger Klartext, nichts aus dem Netz, jede Eingabe maskiert. Erfundene Daten (G4). */

const MAILS = mustermails();
const jede = MAILS.map((m) => [m.name, m] as const);

/** Kontrast zweier Hex-Farben nach WCAG 2. */
function kontrast(a: string, b: string): number {
  const helligkeit = (hex: string) =>
    [1, 3, 5]
      .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((summe, c, i) => summe + c * [0.2126, 0.7152, 0.0722][i], 0);
  const [hell, dunkel] = [helligkeit(a), helligkeit(b)].sort((x, y) => y - x);
  return (hell + 0.05) / (dunkel + 0.05);
}

/** Sichtbarer Text der HTML-Fassung ohne Kopfbereich und Vorschauzeile. */
function sichtbar(html: string): string {
  return html
    .replace(/<head>[\s\S]*?<\/head>/, '')
    .replace(/<div style="display:none[\s\S]*?<\/div>/, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

describe('Alle Vorlagen', () => {
  it('sind in der Tabelle: jede Datei, die eine Mail baut, an Kunde und Team', () => {
    const ordner = path.resolve(__dirname, 'vorlagen');
    const dateien = readdirSync(ordner)
      .filter((datei) => readFileSync(path.join(ordner, datei), 'utf8').includes('baueMail({'))
      .map((datei) => datei.replace(/\.ts$/, ''));
    expect(dateien.length).toBeGreaterThanOrEqual(13);
    expect([...new Set(MAILS.map((m) => m.datei))].sort()).toEqual(dateien.sort());
    expect(new Set(MAILS.map((m) => m.name)).size).toBe(MAILS.length);
  });

  it.each(jede)('%s: Bereich zuerst, dann Vorgangsnummer, dann der Inhalt', (_name, { mail, bereich, nummer, ohneNummer }) => {
    const text = sichtbar(mail.html);
    expect(text.startsWith(`${bereich} `)).toBe(true);
    expect(mail.html).toMatch(new RegExp(`<h1 [^>]*>${bereich}</h1>`));
    const gruss = text.search(/Guten Tag|Hallo Team/);
    const zeilen = mail.text.split('\n');
    expect(zeilen[0].startsWith(`${bereich} · `)).toBe(true);
    if (nummer) {
      expect(text.indexOf(`Vorgangsnummer ${nummer}`)).toBeGreaterThan(0);
      expect(text.indexOf(`Vorgangsnummer ${nummer}`)).toBeLessThan(gruss);
      // Ein Stück, groß, mit einem Tipp markierbar: so lässt sie sich kopieren.
      expect(mail.html).toMatch(new RegExp(`font-size:24px[^>]*user-select:all;">${nummer}</p>`));
      expect(zeilen[1]).toBe(`Vorgangsnummer: ${nummer}`);
    } else {
      expect(ohneNummer?.length).toBeGreaterThan(20);
      expect(text.slice(0, gruss)).not.toContain('Vorgangsnummer');
      expect(zeilen[1]).toBe('SCHLÜSSELMACHER24');
    }
  });

  it('nennen den Weg zur Statusseite überall „Stand ansehen“, in HTML und Klartext (REQ-11)', () => {
    let mitWeg = 0;
    for (const { name, mail } of MAILS) {
      expect(`${sichtbar(mail.html)} ${mail.text}`, name).not.toContain('Stand abrufen');
      const knoepfe = [...mail.html.matchAll(/<a [^>]*href="[^"]*\/terminstatus"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => sichtbar(m[1]));
      if (knoepfe.length === 0) continue;
      mitWeg += 1;
      expect(knoepfe, name).toContain('Stand ansehen');
      expect(mail.text, name).toMatch(/Stand ansehen:?\s+https:\/\/\S+\/terminstatus/);
    }
    expect(mitWeg).toBeGreaterThanOrEqual(5);
  });

  it.each(jede)('%s: Betreff mit Bereich, Anlass und Nummer, kurz genug', (_name, { mail, bereich, nummer }) => {
    expect(mail.betreff.startsWith(bereich)).toBe(true);
    if (nummer) expect(mail.betreff.split(nummer)).toHaveLength(2);
    expect(mail.betreff.length).toBeLessThanOrEqual(90);
    expect(mail.betreff).not.toMatch(/undefined|null|\s{2}|\n/);
  });

  it.each(jede)('%s: HTML ohne Bilder, Schriften und Skripte aus dem Netz, Links nur auf bekannte Seiten', (_name, { mail }) => {
    expect(mail.html).not.toMatch(/<(img|script|link|iframe|object|video|svg)\b|\bsrc=|url\(|@import|@font-face|\bon\w+=/i);
    const ziele = [...mail.html.matchAll(/href="([^"]+)"/g)].map((t) => new URL(t[1].replace(/&amp;/g, '&')).origin);
    expect(ziele.length).toBeGreaterThan(0);
    for (const ziel of ziele) expect([SITE, 'https://www.dhl.de']).toContain(ziel);
    // Eine unsichtbare Vorschauzeile, die nicht den Betreff wiederholt.
    const vorschau = mail.html.match(/<div style="display:none[^>]*>([^<]*)<\/div>/)?.[1] ?? '';
    expect(vorschau.length).toBeGreaterThan(10);
    expect(vorschau).not.toBe(mail.betreff);
    expect(mail.html).toContain('<html lang="de">');
    expect(mail.html).toContain('name="viewport"');
    expect(mail.html).toContain('max-width:600px');
  });

  it.each(jede)('%s: Klartext sagt dasselbe wie das HTML', (_name, { mail }) => {
    const html = sichtbar(mail.html).replaceAll('SCHLÜSSELMACHER 24', 'SCHLÜSSELMACHER24');
    const inhalt = mail.text
      .split('\n')
      .map((zeile) => zeile.trim().replace(/\s+/g, ' '))
      .filter((zeile) => zeile && zeile !== '--' && !/^-+$/.test(zeile) && !/^(https?:|Impressum|Datenschutz)/.test(zeile));
    expect(inhalt.length).toBeGreaterThan(5);
    for (const zeile of inhalt.slice(1)) {
      // „Name: Wert“ steht im HTML in zwei Zellen.
      const teile = html.includes(zeile) ? [zeile] : [zeile.replace(/:$/, ''), zeile.replace(': ', ' ')];
      expect(teile.some((teil) => html.includes(teil)), zeile).toBe(true);
    }
    expect(mail.text).not.toMatch(/<\/?[a-z]+[ >]|&[a-z]+;|undefined/);
  });

  it('macht jede freie Eingabe unschädlich', () => {
    const boese = '"><img src=x onerror=alert(1)><script>alert(2)</script>\'&';
    const mails = mustermails(boese);
    expect(mails).toHaveLength(MAILS.length);
    let eingaben = 0;
    for (const { name, mail } of mails) {
      expect(mail.html, name).not.toMatch(/<img|<script|"\s*onerror/i);
      if (mail.html.includes('&quot;&gt;&lt;img src=x')) eingaben += 1;
      // Ein Name, der keiner ist, kommt nicht in die Anrede.
      expect(mail.html, name).toMatch(/>(Guten Tag|Hallo Team),</);
    }
    expect(eingaben).toBeGreaterThan(MAILS.length / 2);
  });
});

describe('Betreff', () => {
  const kopf = { bereich: 'Autoschlüssel', art: 'Anfrage', nummer: 'SM24-A-2026-0011' };

  it('ergänzt Bereich und Nummer, aber nicht doppelt', () => {
    expect(betreffAus(kopf, ' Zahlung erhalten ')).toBe('Autoschlüssel: Zahlung erhalten (SM24-A-2026-0011)');
    expect(betreffAus(kopf, 'Rückfrage zu Ihrem Auftrag SM24-A-2026-0011')).toBe('Autoschlüssel: Rückfrage zu Ihrem Auftrag SM24-A-2026-0011');
    expect(betreffAus({ bereich: 'Widerruf', art: 'Erklärung' }, 'Widerruf eingegangen')).toBe('Widerruf eingegangen');
  });

  it('kürzt einen langen Anlass, nie die Nummer (der Versand schneidet nach 200 Zeichen)', () => {
    const betreff = betreffAus({ ...kopf, bereich: 'Elektronische Zutrittslösungen' }, 'x'.repeat(150));
    expect(betreff.length).toBeLessThanOrEqual(200);
    expect(betreff.endsWith('… (SM24-A-2026-0011)')).toBe(true);
  });

  it('kürzt keinen Betreff, den das Backend für eine freie Nachricht annimmt', () => {
    const laengster = 'x'.repeat(NACHRICHT_GRENZEN.betreff);
    expect(nachrichtPruefen(laengster, 'Text')).toBeNull();
    expect(betreffAus(kopf, laengster)).toBe(`Autoschlüssel: ${laengster} (SM24-A-2026-0011)`);
  });
});

describe('Farben der Mails', () => {
  const PAARE: Array<[text: keyof typeof FARBE, flaeche: keyof typeof FARBE]> = [
    ['aufBand', 'band'],
    ['leiseAufBand', 'band'],
    ['markeAufBand', 'band'],
    ['text', 'blatt'],
    ['leise', 'blatt'],
    ['marke', 'blatt'],
    ['text', 'hinweis'],
    ['aufKnopf', 'knopf'],
  ];

  it.each([['hell', FARBE], ['dunkel', DUNKEL]] as const)('%s: jeder Text erreicht 4,5:1', (_name, farben) => {
    for (const [text, flaeche] of PAARE) expect(kontrast(farben[text], farben[flaeche]), `${text} auf ${flaeche}`).toBeGreaterThanOrEqual(4.5);
  });

  it('dunkle Regeln treffen nur Klassen, die in den Mails vorkommen, und jede Klasse hat eine Regel', () => {
    const alles = MAILS.map((m) => m.mail.html.replace(/<head>[\s\S]*?<\/head>/, '')).join('');
    const benutzt = new Set([...alles.matchAll(/class="([^"]+)"/g)].flatMap((t) => t[1].split(' ')));
    const geregelt = new Set([...REGELN.matchAll(/\.([a-z-]+)[,{]/g)].map((t) => t[1]));
    expect([...benutzt].sort()).toEqual([...geregelt].sort());
  });
});
