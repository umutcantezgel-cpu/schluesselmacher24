import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it, vi } from 'vitest';

import type { ImageSlot, InfoHint } from '@/lib/types';

/* Registerbild an Bildstellen hinter dem Info-Symbol (Paket F5b): Foto vor Registerbild vor unverändert. */

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    id === 'L02'
      ? {
          id: 'L02',
          datei: { src: '/_next/static/media/l02.webp', width: 1920, height: 1280 },
          pfad: 'src/bilder/leistungen/l02.webp',
          breite: 1920,
          hoehe: 1280,
          alt: 'Geöffnetes Schlüsselgehäuse mit Transponder',
          symbolbild: false,
        }
      : id === 'L99'
        ? {
            // Wie ein Import außerhalb von Next (Vitest): der Pfad als Zeichenkette.
            id: 'L99',
            datei: '/src/bilder/test/l99.webp',
            pfad: 'src/bilder/test/l99.webp',
            breite: 1920,
            hoehe: 1440,
            alt: 'Testszene',
            symbolbild: false,
          }
        : undefined,
}));

const { mitRegisterbild, hinweisMitRegisterbild } = await import('./bildstelle-register');

const stelle: ImageSlot = { stelle: 'autoschluessel-transponder', bildId: 'L02', motif: 'Motiv', ratio: '3/2' };

describe('mitRegisterbild', () => {
  it('setzt das Registerbild ein, wenn die Stelle kein Foto hat', () => {
    expect(mitRegisterbild(stelle).bild).toEqual({
      url: '/_next/static/media/l02.webp',
      alt: 'Geöffnetes Schlüsselgehäuse mit Transponder',
      width: 1920,
      height: 1280,
    });
  });

  it('lässt ein zugeordnetes Foto vorn', () => {
    const mitFoto = { ...stelle, bild: { url: '/api/medien/file/echt.webp', alt: 'Echtes Foto' } };
    expect(mitRegisterbild(mitFoto)).toBe(mitFoto);
  });

  it('lässt Stellen ohne Kennung oder mit unbekannter Kennung unverändert', () => {
    const ohne: ImageSlot = { motif: 'Motiv', ratio: '3/2' };
    expect(mitRegisterbild(ohne)).toBe(ohne);
    const unbekannt = { ...stelle, bildId: 'ZZ99' };
    expect(mitRegisterbild(unbekannt)).toBe(unbekannt);
  });

  it('nimmt außerhalb von Next den Pfad des Imports', () => {
    expect(mitRegisterbild({ ...stelle, bildId: 'L99' }).bild?.url).toBe('/src/bilder/test/l99.webp');
  });
});

describe('hinweisMitRegisterbild', () => {
  it('reicht das Registerbild an die Grafik der Erklärung', () => {
    const hint: InfoHint = { title: 'T', body: 'B', figure: stelle };
    expect(hinweisMitRegisterbild(hint).figure?.bild?.alt).toBe('Geöffnetes Schlüsselgehäuse mit Transponder');
    expect(hint.figure?.bild).toBeUndefined();
  });

  it('gibt Erklärungen ohne Grafik oder ohne Änderung unverändert zurück', () => {
    const ohneGrafik: InfoHint = { title: 'T', body: 'B' };
    expect(hinweisMitRegisterbild(ohneGrafik)).toBe(ohneGrafik);
    const ohneKennung: InfoHint = { title: 'T', body: 'B', figure: { motif: 'M', ratio: '3/2' } };
    expect(hinweisMitRegisterbild(ohneKennung)).toBe(ohneKennung);
  });
});

/** Alle Quelldateien unter src (ohne Tests). */
function quelldateien(ordner: string): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const voll = path.join(ordner, name);
    if (statSync(voll).isDirectory()) return quelldateien(voll);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name) ? [voll] : [];
  });
}

describe('Register bleibt aus Client-Bausteinen', () => {
  it('keine Datei mit "use client" importiert die Register-Hilfe oder das Register', () => {
    const treffer = quelldateien(path.resolve(__dirname, '../..')).filter((datei) => {
      const text = readFileSync(datei, 'utf8');
      return /^['"]use client['"]/m.test(text) && /bildstelle-register|@\/bilder\/register/.test(text);
    });
    expect(treffer).toEqual([]);
  });
});
