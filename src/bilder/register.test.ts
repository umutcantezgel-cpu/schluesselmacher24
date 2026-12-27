import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

import { BILDREGISTER, bildAusRegister } from './register';
import { SZENENFOTOS, istFreisteller } from '@/components/ui/bildrahmen';

const WURZEL = fileURLToPath(new URL('../../', import.meta.url));
const eintraege = Object.entries(BILDREGISTER);

describe('Bildregister', () => {
  it.each(eintraege)('Eintrag %s: Schlüssel entspricht der ID', (schluessel, eintrag) => {
    expect(eintrag.id).toBe(schluessel);
  });

  it.each(eintraege)(
    'Eintrag %s: Master liegt unter src/bilder/ und existiert',
    (_schluessel, eintrag) => {
      expect(eintrag.pfad.startsWith('src/bilder/')).toBe(true);
      expect(existsSync(WURZEL + eintrag.pfad)).toBe(true);
    },
  );

  it.each(eintraege)('Eintrag %s: Maße größer 0', (_schluessel, eintrag) => {
    expect(eintrag.breite).toBeGreaterThan(0);
    expect(eintrag.hoehe).toBeGreaterThan(0);
  });

  it.each(eintraege)(
    'Eintrag %s: Alt-Text nicht leer, ohne Klammern und ohne „KI“',
    (_schluessel, eintrag) => {
      expect(eintrag.alt.trim().length).toBeGreaterThan(0);
      expect(eintrag.alt).not.toMatch(/[()]/);
      expect(eintrag.alt).not.toMatch(/KI/);
    },
  );

  it.each(eintraege)('Eintrag %s: Symbolbild genau bei Familie K und den eigenen 3D-Studiobildern (E-19)', (schluessel, eintrag) => {
    expect(eintrag.symbolbild).toBe(schluessel.startsWith('K') || ['DE-H6', 'DE-H7'].includes(schluessel));
  });

  it('bildAusRegister liefert für eine ID genau den Registereintrag oder undefined', () => {
    if (Object.prototype.hasOwnProperty.call(BILDREGISTER, 'A01')) {
      expect(bildAusRegister('A01')?.id).toBe('A01');
    } else {
      expect(bildAusRegister('A01')).toBeUndefined();
    }
    expect(bildAusRegister('ZZ99')).toBeUndefined();
  });

  it('die Datei exportiert den Typ BildEintrag', () => {
    const quelle = readFileSync(new URL('./register.ts', import.meta.url), 'utf8');
    expect(quelle).toMatch(/export interface BildEintrag\b/);
  });
});

/** Anteil fast weißer Punkte an den drei äußersten Pixelreihen jeder Kante (jeder vierte Punkt). */
async function weisserRand(pfad: string): Promise<number> {
  const { data, info } = await sharp(pfad).greyscale().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h, channels } = info;
  let weiss = 0;
  let alle = 0;
  const punkt = (x: number, y: number) => {
    alle += 1;
    if (data[(y * w + x) * channels] >= 235) weiss += 1;
  };
  for (let x = 0; x < w; x += 4) for (const y of [0, 1, 2, h - 1, h - 2, h - 3]) punkt(x, y);
  for (let y = 0; y < h; y += 4) for (const x of [0, 1, 2, w - 1, w - 2, w - 3]) punkt(x, y);
  return weiss / alle;
}

describe('Freisteller und Szenenfotos (A-177)', () => {
  const familie = eintraege.filter(([id]) => /^(?:[AKF]\d{2}|DE-(?:0[1-9]|10))$/.test(id));

  it.each(familie)('%s: eingepasst nur mit weißem Rand, sonst als Szenenfoto füllend', async (id, eintrag) => {
    // Gemessen: Freisteller 100 % weißer Rand, Szenenfotos höchstens 16 %; die Schwelle liegt weit dazwischen.
    const anteil = await weisserRand(`${WURZEL}${eintrag.pfad}`);
    expect(SZENENFOTOS.has(id), `${id}: weißer Rand ${(anteil * 100).toFixed(0)} %`).toBe(anteil < 0.5);
    expect(istFreisteller(id)).toBe(anteil >= 0.5);
  });

  it('führt nur Bilder der Familien als Szenenfoto, die es im Register gibt', () => {
    for (const id of SZENENFOTOS) expect(bildAusRegister(id), id).toBeDefined();
  });
});
