import { existsSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import ANKER from './anker.json';
import { bildAdresse, FASSUNG, FOLGEN, SCHAU_QUER, studioBild, type Folge, type FolgenName, type SchauFormat } from './folgen';

const datei = (adresse: string) => path.join(process.cwd(), 'public', adresse);
const ALLE = (Object.entries(FOLGEN) as [FolgenName, Folge][]).flatMap(([name, f]) =>
  (['quer', 'hoch'] as SchauFormat[]).flatMap((format) => (f[format] ? [{ name, format, anzahl: f[format][0] }] : [])),
);

describe('Bildfolgen der Schau (A-197)', () => {
  it.each(ALLE)('$name ($format): jedes der $anzahl Bilder liegt da, keines darüber hinaus', ({ name, format, anzahl }) => {
    for (let i = 0; i < anzahl; i++) expect(existsSync(datei(bildAdresse(name, format, i))), bildAdresse(name, format, i)).toBe(true);
    expect(existsSync(datei(bildAdresse(name, format, anzahl)))).toBe(false);
  });

  it('hält die Filme leicht: höchstens 3 MB je Folge', () => {
    for (const { name, format, anzahl } of ALLE) {
      const summe = Array.from({ length: anzahl }, (_, i) => statSync(datei(bildAdresse(name, format, i))).size).reduce((a, b) => a + b, 0);
      expect(summe, `${name}-${format}`).toBeLessThan(3_000_000);
    }
  });

  it('hat Wand, Leiste, Haken und die sechs Dinge am Brett', () => {
    for (const name of ['wand-quer', 'wand-hoch', 'leiste', 'haken', 'brett-auto', 'brett-code', 'brett-zylinder', 'brett-anlage', 'brett-zutritt', 'brett-einschicken'])
      expect(existsSync(datei(studioBild(name))), name).toBe(true);
  });

  it('kennt zu jedem Teil des Autoschlüssels die Stelle im Bild', () => {
    for (const punkte of Object.values(ANKER)) {
      for (const teil of ['bart', 'transponder', 'platine', 'batterie', 'gehaeuse'] as const) {
        const [x, y] = punkte[teil];
        expect(Math.min(x, y)).toBeGreaterThan(0);
        expect(Math.max(x, y)).toBeLessThan(1);
      }
    }
  });

  it('wechselt das Format an derselben Stelle wie das Stylesheet und trägt die Fassung im Pfad', () => {
    const css = readFileSync(path.join(process.cwd(), 'src/app/(site)/schau.css'), 'utf8');
    expect(css).toContain(`@media ${SCHAU_QUER} {`);
    expect(css).toContain(`/schau/${FASSUNG}/leiste.avif`);
    expect(readFileSync(path.join(process.cwd(), 'next.config.ts'), 'utf8')).toContain('/schau/:path*');
  });
});
