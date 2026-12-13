import { describe, expect, it } from 'vitest';

import { branchen } from '@/lib/branchen';

import { erzeugePdf } from './erzeuge-pdf';
import { prueflisteBlatt, prueflisteDateiname } from './pruefliste';

/* Prüfliste als PDF (M4): alle Punkte, Pflichten mit Fundstelle, Unterlagen, Hinweis; gleiche Eingabe, gleiche Datei. */

describe('Prüfliste als PDF (M4)', () => {
  it('enthält Punkte, Pflichten, Unterlagen und den Hinweis', () => {
    for (const branche of branchen()) {
      const blatt = prueflisteBlatt(branche);
      const [punkte, pflichten, unterlagen, hinweis] = blatt.abschnitte;
      expect(punkte.tabelle?.zeilen.map((z) => z[0])).toEqual(branche.pruefliste);
      expect(pflichten.tabelle?.zeilen).toHaveLength(branche.pflichten.length);
      expect(pflichten.tabelle?.zeilen[0][1]).toContain(branche.pflichten[0].fundstelle);
      expect(unterlagen.tabelle?.zeilen.map((z) => z[0])).toEqual(branche.unterlagen);
      expect(hinweis.text).toMatch(/keine Rechtsberatung/i);
      expect(prueflisteDateiname(branche)).toMatch(/^Pruefliste-[a-z0-9-]+\.pdf$/);
    }
  });

  it('erzeugt ein gültiges PDF, bei gleicher Eingabe dieselbe Datei', async () => {
    const branche = branchen()[0];
    const [eins, zwei] = await Promise.all([erzeugePdf(prueflisteBlatt(branche)), erzeugePdf(prueflisteBlatt(branche))]);
    expect(Buffer.from(eins).subarray(0, 5).toString()).toBe('%PDF-');
    expect(Buffer.from(eins).equals(Buffer.from(zwei))).toBe(true);
  }, 30_000);
});
