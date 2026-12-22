import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { ablaufLesen, istAblaufKennung } from './schritt-messung';

/* REQ-57: Was ein Schritt- oder Abbruch-Ereignis tragen darf. Das Zusammenspiel mit Einwilligung und Google
   Analytics prüft `src/components/statistik/ablauf-messung.test.tsx`. */

const GUELTIG = { ereignis: 'ablauf_schritt', ablauf: 'kontakt-nachricht', schritt: 'anliegen', nummer: 1, anzahl: 3 };

describe('ablaufLesen', () => {
  it('übernimmt genau die fünf erlaubten Felder', () => {
    expect(ablaufLesen(GUELTIG)).toEqual(GUELTIG);
    expect(ablaufLesen({ ...GUELTIG, ereignis: 'ablauf_abbruch' })?.ereignis).toBe('ablauf_abbruch');
    const mitMehr = { ...GUELTIG, email: 'erika@example.org', vorgang: 'SM-2026-00042', daten: { name: 'Muster' } };
    expect(ablaufLesen(mitMehr)).toEqual(GUELTIG);
  });

  it('verwirft fremde Ereignisse, Freitext, Vorgangsnummern, Adressen und unsinnige Zahlen', () => {
    for (const falsch of [undefined, null, 'x', {}, { ...GUELTIG, ereignis: 'page_view' }]) expect(ablaufLesen(falsch)).toBeNull();
    for (const text of ['', 'Erika Muster', 'SM-2026-00042', 'erika@example.org', '/bestellung/x?t=abc', '35576', 'ä', 'a'.repeat(61), 7]) {
      expect(ablaufLesen({ ...GUELTIG, schritt: text }), String(text)).toBeNull();
      expect(ablaufLesen({ ...GUELTIG, ablauf: text }), String(text)).toBeNull();
    }
    for (const zahl of [0, -1, 1.5, 100, '2', Number.NaN]) {
      expect(ablaufLesen({ ...GUELTIG, nummer: zahl }), String(zahl)).toBeNull();
      expect(ablaufLesen({ ...GUELTIG, anzahl: zahl }), String(zahl)).toBeNull();
    }
  });
});

describe('Kennungen im Code', () => {
  /** Alle Kennungen von Abläufen und Schritten aus den Quelldateien, die `useFlow` oder Schritte verwenden. */
  function kennungen(): Array<[string, string]> {
    const wurzel = path.resolve(__dirname, '../..');
    return readdirSync(wurzel, { recursive: true, encoding: 'utf8' })
      .filter((datei) => /\.tsx?$/.test(datei) && !datei.includes('.test.'))
      .flatMap((datei) => {
        const text = readFileSync(path.join(wurzel, datei), 'utf8');
        if (!/\b(useFlow|FlowStep|flowId)\b/.test(text)) return [];
        const treffer = text.matchAll(/(?:\bid: |\bFLOW_ID = |\bflowId: )'([^']*)'/g);
        return [...treffer].map((t): [string, string] => [datei, t[1]]);
      });
  }

  it('jeder Ablauf und jeder Schritt hat eine messbare Kennung, sonst fehlte er still in der Auswertung', () => {
    const alle = kennungen();
    expect(alle.length).toBeGreaterThan(80);
    expect(alle.filter(([, kennung]) => !istAblaufKennung(kennung))).toEqual([]);
  });
});
