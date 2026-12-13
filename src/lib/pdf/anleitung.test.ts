import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { branchen } from '@/lib/branchen';
import { druckDokumente, dokumentZahl } from '@/lib/portal/dokumente';
import { belegteSchritte } from '@/lib/tutorials/tutorials';
import type { Tutorial } from '@/lib/types';

import { anleitungBlatt, anleitungDateiname, anleitungPdfPfad } from './anleitung';
import { erzeugePdf } from './erzeuge-pdf';
import { prueflisteBlatt } from './pruefliste';

/*
 * Dokumente zum Ausdrucken (M6, Z-10): jede veröffentlichte Anleitung als PDF mit allen Schritten, dazu die Prüflisten;
 * zusammen mindestens zwölf Dateien, jede mit Titel, Sprache und Strukturbaum (Tags) und mit einer Seite dazu.
 */

const WURZEL = path.resolve(__dirname, '../../..');
const tutorials = (JSON.parse(readFileSync(path.join(WURZEL, 'content/tutorials.json'), 'utf8')) as Tutorial[]).filter(
  (tutorial) => tutorial.published !== false,
);

/** Titel, Sprache und Strukturbaum stehen im Dokumentkatalog bzw. im Infoverzeichnis (unkomprimiert lesbar). */
function metadaten(pdf: Buffer): { sprache: boolean; titel: boolean; tags: boolean } {
  const text = pdf.toString('latin1');
  return {
    sprache: /\/Lang \(de-DE\)/.test(text),
    titel: /\/Title (?:[(<]|\d+ 0 R)/.test(text) && /\/DisplayDocTitle true/.test(text),
    tags: /\/Marked true/.test(text) && /\/StructTreeRoot \d+ 0 R/.test(text) && ['/S /H1', '/S /H2', '/S /Table', '/S /TD'].every((tag) => text.includes(tag)),
  };
}

describe('Anleitung als PDF (M6)', () => {
  it('enthält Kurzantwort und jeden belegten Schritt in der Reihenfolge der Seite', () => {
    expect(tutorials.length).toBeGreaterThan(0);
    for (const tutorial of tutorials) {
      const blatt = anleitungBlatt(tutorial);
      const [kurz, schritte] = blatt.abschnitte;
      expect(blatt.titel).toContain(tutorial.title);
      expect(blatt.betreff).toBe('Anleitung');
      expect(kurz.text).toBe(tutorial.answer);
      expect(schritte.tabelle?.zeilen.map((zeile) => zeile[1])).toEqual(belegteSchritte(tutorial).map((schritt) => schritt.text));
      expect(anleitungDateiname(tutorial)).toMatch(/^Anleitung-[a-z0-9-]+\.pdf$/);
      expect(anleitungPdfPfad(tutorial.slug)).toBe(`/tutorials/${tutorial.slug}/anleitung.pdf`);
    }
  });

  it('jedes Dokument hat Titel, Sprache und Tags, bei gleicher Eingabe dieselbe Datei', async () => {
    const blaetter = [...tutorials.map(anleitungBlatt), ...branchen().map(prueflisteBlatt)];
    for (const blatt of blaetter) {
      const pdf = await erzeugePdf(blatt, { komprimieren: false });
      expect(pdf.subarray(0, 5).toString(), blatt.titel).toBe('%PDF-');
      expect(metadaten(pdf), blatt.titel).toEqual({ sprache: true, titel: true, tags: true });
    }
    const [eins, zwei] = await Promise.all([erzeugePdf(anleitungBlatt(tutorials[0])), erzeugePdf(anleitungBlatt(tutorials[0]))]);
    expect(eins.equals(zwei)).toBe(true);
  }, 120_000);
});

describe('Dokumente zum Ausdrucken (Z-10)', () => {
  it('mindestens zwölf Dokumente, jedes mit eigener Datei und Seite', () => {
    const gruppen = druckDokumente(tutorials);
    const alle = gruppen.flatMap((gruppe) => gruppe.dokumente);
    expect(dokumentZahl(gruppen)).toBe(alle.length);
    expect(alle.length).toBeGreaterThanOrEqual(12);
    expect(new Set(alle.map((d) => d.pdf)).size).toBe(alle.length);
    expect(new Set(alle.map((d) => d.seite)).size).toBe(alle.length);
    for (const dokument of alle) {
      expect(dokument.pdf.startsWith(`${dokument.seite}/`), dokument.id).toBe(true);
      expect(dokument.pdf, dokument.id).toMatch(/\.pdf$/);
      expect(dokument.satz.trim().length, dokument.id).toBeGreaterThan(20);
    }
  });
});
