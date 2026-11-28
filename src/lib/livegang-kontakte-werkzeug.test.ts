import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { describe, expect, it } from 'vitest';

import { einstellungenZuPayload } from './data/payload-mapping';
import {
  KEINE_MAIL_ENDUNG,
  KONTAKT_MUSTER,
  gueltigeKontakte,
  kontaktTreffer,
  telefonKuerzen,
  telefonZiffern,
  type KontaktPruefung,
} from './livegang-pruefung';
import type { Settings } from './types';

/*
 * Gleichstand der Muster der Livegang-Prüfung (Kontaktdaten in den Inhalten, FA-27-17) mit dem Prüfwerkzeug
 * des Ausbaus. Das Werkzeug liegt unter _werkstatt und gehört nicht zum Produkt: Der Produktcode importiert
 * es nicht, nur dieser Test liest es. Entfällt _werkstatt (beim Abschluss des Ausbaus), entfällt dieser Test
 * mit ihm; die Muster stehen dann allein in src/lib/livegang-pruefung.ts.
 */

const WERKZEUG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../_werkstatt/ausbau/werkzeuge/reste.mjs');

function werkzeugLesen(): string {
  try {
    return readFileSync(WERKZEUG, 'utf8');
  } catch {
    throw new Error(`Prüfwerkzeug fehlt: ${WERKZEUG}. Ist _werkstatt entfernt, gehört dieser Test mit weg.`);
  }
}

const quelle = werkzeugLesen();

/**
 * Wert einer Konstanten des Werkzeugs, aus seinem Quelltext gelesen (die Musterlisten exportiert es nicht).
 * Listen enden mit „];“ am Zeilenanfang, alle anderen Werte mit „;“ am Zeilenende.
 */
function konstante(name: string, umgebung: Record<string, unknown> = {}): unknown {
  const kopf = `\nconst ${name} = `;
  const start = quelle.indexOf(kopf);
  if (start < 0) throw new Error(`reste.mjs: Konstante ${name} nicht gefunden`);
  const ab = start + kopf.length;
  const ende = quelle.startsWith('[\n', ab) ? quelle.indexOf('\n];', ab) + 2 : quelle.indexOf(';\n', ab);
  const ausdruck = quelle.slice(ab, ende);
  return new Function(...Object.keys(umgebung), `return (${ausdruck});`)(...Object.values(umgebung));
}

const form = (muster: RegExp) => ({ source: muster.source, flags: muster.flags });

interface WerkzeugTreffer {
  pruefung: string;
  fundstueck: string;
  index: number;
}
interface Werkzeug {
  pruefeText: (text: string, k: Record<string, unknown>) => WerkzeugTreffer[];
  telefonZiffern: (s: string) => string;
  telefonKuerzen: (s: string) => string;
}

const werkzeug = (await import(/* @vite-ignore */ pathToFileURL(WERKZEUG).href)) as Werkzeug;

const settingsJson = (await import('../../content/settings.json')).default as unknown as Settings;
const gueltig = gueltigeKontakte(einstellungenZuPayload(settingsJson));

/** Prüfung im Werkzeug zu einer Prüfung hier: mail, telefon und anschrift heißen dort kontakt. */
const imWerkzeug = (pruefung: KontaktPruefung) => (['mail', 'telefon', 'anschrift'].includes(pruefung) ? 'kontakt' : pruefung);
const schluessel = (t: { pruefung: string; fundstueck: string; index: number }) => `${t.pruefung}|${t.index}|${t.fundstueck}`;

describe('Gleichstand mit dem Prüfwerkzeug reste.mjs', () => {
  it('liest dieselben Musterlisten: Platzhalter, ersetzte Angaben, Testnamen, Mail, Telefon, Anschrift', () => {
    expect(KONTAKT_MUSTER.platzhalter.map(form)).toEqual((konstante('PLATZHALTER') as RegExp[]).map(form));
    expect(KONTAKT_MUSTER.alt.map(form)).toEqual((konstante('ALT') as RegExp[]).map(form));
    expect(form(KONTAKT_MUSTER.demo)).toEqual(form(konstante('DEMO_WOERTER') as RegExp));
    expect(KONTAKT_MUSTER.erreichbarkeit.map(form)).toEqual((konstante('ERREICHBARKEIT') as RegExp[]).map(form));
    expect(form(KONTAKT_MUSTER.email)).toEqual(form(konstante('EMAIL') as RegExp));
    expect(form(KONTAKT_MUSTER.telefon)).toEqual(form(konstante('TELEFON') as RegExp));
    const strasse = konstante('STRASSE') as string;
    expect(form(KONTAKT_MUSTER.anschrift)).toEqual(form(konstante('ANSCHRIFT', { STRASSE: strasse }) as RegExp));
    expect([...KEINE_MAIL_ENDUNG].sort()).toEqual([...(konstante('KEINE_MAIL_ENDUNG') as Set<string>)].sort());
  });

  it('rechnet Telefonnummern gleich (Ziffern und Kürzen)', () => {
    for (const wert of ['06441 8056279', '+49 6441 8056279', '0049 30 12345678', '+49 (0) 30 1234567', '+49-(0)-30 1234567',
      '030/23125-123', '06441 8056279 24', '+43 1 2345678 99', '0043 1 23456789', '+4930231251234567']) {
      expect(telefonZiffern(wert), wert).toBe(werkzeug.telefonZiffern(wert));
      expect(telefonKuerzen(wert), wert).toBe(werkzeug.telefonKuerzen(wert));
    }
  });

  it('findet in denselben Texten dieselben Stellen (Prüfungen platzhalter, alt, demo, kontakt)', () => {
    const firma = settingsJson.company;
    const texte = [
      'Rufen Sie 030 23125 123 an oder +49 30 23125 456, auch 0049 30 23125 789 und +49 (0) 30 23125 321.',
      'Verweis tel:+493023125111 und 030/23125-222; Wien +43 1 2345678; kurz 030 2312 und +43 1 2345.',
      `Eigene Nummer ${firma.phone}, auch +49 ${telefonZiffern(firma.phone).slice(1)} – 24 Stunden erreichbar.`,
      `Mail an team@beispiel.test, ${firma.email}, INFO@SCHLUESSELMACHER24.DE oder logo@2x.png.`,
      'Max Mustermann, Musterstraße 5, 12345 Testhausen; Erika Mustermann am Musterweg.',
      'Beispielweg 7, 12345 Testhausen und Am Prüfplatz 3 in 12346 Testdorf.',
      `${firma.street}, ${firma.postalCode} ${firma.city} und ${firma.street}, 99999 Testhausen; ${firma.chamber}.`,
      'Gustav-Stresemann-Ring 1, 65189 Wiesbaden',
      '[Ort] [PLZ] Serie [2] [A-Z] [Kontakt](/kontakt) [Platzhalter: Telefonnummer]',
      'TODO und XXX, Todo-Liste, lorem ipsum, siehe example.org und example.com, nicht example.de.',
      'Gloelstraße 4, Gloelstrasse, Langgasse 70, Langgasse 701.',
      'Mo–Fr 9–13 Uhr, 09:00 bis 13:00, 14:00 – 17:00 Uhr, 9 bis 18 Uhr, 19 bis 13 Uhr.',
      'Unsere Öffnungszeiten, Terminzeiten, Schlüssel nach Foto, nach Fotos.',
      'Demo, Demoversion, Demontage, Demografie, Demonstration, Testwerk, Musterbau, Testhersteller, Zwischensumme (Beispiel).',
      'Firmendaten sind noch Platzhalter. Schlüsselhalter.',
      'Postleitzahlen 01067 01069 01097; Regionalschlüssel 065320099099; Artikel 4030231251234.',
    ];
    const k = { nur: new Set(['platzhalter', 'alt', 'kontakt', 'demo']), telefon: gueltig.telefon, kerne: gueltig.anschriften, beispiele: [], demo: true, kontakt: true };
    let anzahl = 0;
    for (const t of texte) {
      const hier = kontaktTreffer(t, gueltig).map((x) => schluessel({ ...x, pruefung: imWerkzeug(x.pruefung) })).sort();
      const dort = werkzeug.pruefeText(t, k).map(schluessel).sort();
      expect(hier, t).toEqual(dort);
      anzahl += hier.length;
    }
    expect(anzahl).toBeGreaterThan(40);
  });

  it('weicht mit Absicht ab: Mailadressen auf einer Unterdomain der eigenen Domain sind hier ein Fund (liegtAufEigenerDomain)', () => {
    const k = { nur: new Set(['kontakt']), telefon: gueltig.telefon, kerne: gueltig.anschriften, beispiele: [], demo: false, kontakt: true };
    expect(werkzeug.pruefeText('post@mail.schluesselmacher24.de', k)).toEqual([]);
    expect(kontaktTreffer('post@mail.schluesselmacher24.de', gueltig).map((x) => x.pruefung)).toEqual(['mail']);
  });
});
