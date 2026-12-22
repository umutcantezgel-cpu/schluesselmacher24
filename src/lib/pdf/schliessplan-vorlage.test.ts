import { describe, expect, it } from 'vitest';

import * as route from '@/app/(site)/schliessanlagen/schliessplan-vorlage.pdf/route';

import { erzeugePdf } from './erzeuge-pdf';
import { prueflisteBlatt } from './pruefliste';
import {
  SCHLIESSPLAN_VORLAGE_DATEINAME,
  SCHLIESSPLAN_VORLAGE_PFAD,
  VORLAGE_SCHLUESSEL,
  VORLAGE_TUEREN,
  schliessplanVorlageBlatt,
} from './schliessplan-vorlage';
import { branchen } from '../branchen';

/*
 * Leerer Schließplan zum Ausfüllen (REQ-37): zwölf Türen, acht Schlüssel, Felder mit sprechenden Namen, Tags und
 * Sprache, keine Marke außer als Wort zum Eintragen, gleiche Eingabe, gleiche Datei.
 */

const blatt = schliessplanVorlageBlatt();
const alsText = async () => (await erzeugePdf(blatt, { komprimieren: false })).toString('latin1');
/** Feldnamen; Namen mit Umlaut stehen als UTF-16 im PDF. */
const feldnamen = (pdf: string) =>
  [...pdf.matchAll(/\/T \(((?:\\[\s\S]|[^\\)])*)\)/g)].map(([, roh]) => {
    const bytes = roh.replace(/\\([nrtbf()\\])/g, (_, z: string) => ({ n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' })[z] ?? z);
    return bytes.startsWith('\xfe\xff') ? Buffer.from(bytes.slice(2), 'latin1').swap16().toString('utf16le') : bytes;
  });

describe('Schließplan zum Ausfüllen (REQ-37)', () => {
  it('führt in drei Schritten durch Türen, Schlüssel und Kreuze', () => {
    expect(blatt.abschnitte.map((a) => a.titel)).toEqual([
      'So füllen Sie den Plan aus',
      'Ihre Angaben',
      '1. Türen',
      '2. Schlüssel',
      '3. Wer öffnet welche Tür',
      'So senden Sie den Plan ein',
    ]);
    const [, angaben, tueren, schluessel, kreuze, senden] = blatt.abschnitte;
    expect(angaben.zeilen?.map((z) => z.feld)).toEqual(['Name', 'Firma', 'Telefon', 'E-Mail', 'Anschrift des Objekts', 'Marke (BKS oder ABUS)']);
    expect(tueren.tabelle?.zeilen).toHaveLength(12);
    expect(tueren.tabelle?.kopf).toEqual(['Tür', 'Bezeichnung', 'Bauform', 'Maß außen', 'Maß innen', 'Anzahl', 'Not- und Gefahrenfunktion']);
    expect(schluessel.tabelle?.zeilen).toHaveLength(8);
    expect(kreuze.tabelle?.zeilen).toHaveLength(12);
    expect(kreuze.tabelle?.kopf).toHaveLength(9);
    for (const { tabelle } of [tueren, schluessel, kreuze]) {
      expect(tabelle?.breiten.reduce((a, b) => a + b, 0)).toBeCloseTo(1);
      expect(tabelle?.felder).toHaveLength(tabelle?.kopf.length ?? 0);
    }
    expect(senden.text).toContain('schluesselmacher24.de/schliessanlagen/konfigurator');
    // Wer das Blatt ausgefüllt hat, tippt im Konfigurator nichts doppelt.
    expect(senden.text).toContain('In den Schritten Türen und Schlüssel genügt dann je eine Zeile, zum Beispiel „siehe Plan“.');
    // Zurück kommt der eingetragene Plan als PDF, nie die hochgeladene Datei (pdf/schliessplan-kopie.ts).
    expect(senden.text).toContain('Eingangsbestätigung per E-Mail. Daran hängt der Schließplan, den Sie im Konfigurator eingetragen haben, als PDF.');
    expect(senden.text).toContain('Die hochgeladene Datei schicken wir nicht zurück.');
  });

  it('jedes Feld hat einen eigenen, sprechenden Namen', async () => {
    const namen = feldnamen(await alsText());
    expect(namen).toHaveLength(6 + VORLAGE_TUEREN * 6 + VORLAGE_SCHLUESSEL * 2 + VORLAGE_TUEREN * VORLAGE_SCHLUESSEL);
    expect(new Set(namen).size).toBe(namen.length);
    expect(namen).toEqual(expect.arrayContaining(['E-Mail', 'Tür 1, Bezeichnung', 'Tür 12, Not- und Gefahrenfunktion', 'Schlüssel 8, Name', 'Tür 3, Schlüssel 2']));
  }, 30_000);

  it('ist getaggt, deutsch und ausfüllbar; jedes Feld steht im Strukturbaum', async () => {
    const pdf = await alsText();
    expect(pdf).toMatch(/\/Lang \(de-DE\)/);
    expect(pdf).toMatch(/\/Marked true/);
    expect(pdf).toMatch(/\/StructTreeRoot \d+ 0 R/);
    expect(pdf).toMatch(/\/AcroForm \d+ 0 R/);
    const felder = feldnamen(pdf).length;
    expect(pdf.match(/\/S \/Form\b/g)).toHaveLength(felder);
    expect(pdf.match(/\/Type \/OBJR/g)).toHaveLength(felder);
    // Zwei Seiten A4, kein Bild und damit kein Herstellerlogo.
    expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(2);
    expect(pdf).toMatch(/\/MediaBox \[0 0 595\.28 841\.89\]/);
    expect(pdf).not.toMatch(/\/Subtype \/Image/);
  }, 30_000);

  it('gleiche Eingabe, gleiche Datei; Blätter ohne Felder bekommen kein Formular', async () => {
    const [eins, zwei] = await Promise.all([erzeugePdf(blatt), erzeugePdf(schliessplanVorlageBlatt())]);
    expect(eins.equals(zwei)).toBe(true);
    const ohne = await erzeugePdf(prueflisteBlatt(branchen()[0]), { komprimieren: false });
    expect(ohne.toString('latin1')).not.toContain('AcroForm');
  }, 30_000);

  it('die Adresse liefert das Blatt als PDF, statisch und nicht für Suchmaschinen', async () => {
    expect(SCHLIESSPLAN_VORLAGE_PFAD).toBe('/schliessanlagen/schliessplan-vorlage.pdf');
    expect(route.dynamic).toBe('force-static');
    const antwort = await route.GET();
    expect(antwort.status).toBe(200);
    expect(antwort.headers.get('content-type')).toBe('application/pdf');
    expect(antwort.headers.get('content-disposition')).toBe(`inline; filename="${SCHLIESSPLAN_VORLAGE_DATEINAME}"`);
    expect(antwort.headers.get('x-robots-tag')).toBe('noindex');
    expect(Buffer.from(await antwort.arrayBuffer()).subarray(0, 5).toString()).toBe('%PDF-');
  }, 30_000);
});
