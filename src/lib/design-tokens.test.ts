import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Tailwind erzeugt für `text-<name>` sowohl Schriftgröße als auch Farbe, wenn
 * beide Skalen denselben Namen tragen. So bekam `text-input` (16 px) zusätzlich
 * die Rahmenfarbe `input` als Schriftfarbe. Größen- und Farbnamen bleiben daher
 * getrennt.
 */
describe('Design-Tokens', () => {
  /* Tailwind 4: Namen aus dem `@theme` (`--text-<name>` ohne `--line-height` usw., `--color-<name>`), A-182 */
  const theme = readFileSync(path.resolve(__dirname, '../app/(site)/tailwind-theme.css'), 'utf8');
  const namen = (raum: string) => [...theme.matchAll(new RegExp(`^\\s*--${raum}-([a-z0-9-]+?):`, 'gm'))].map((m) => m[1]).filter((n) => !n.includes('--'));
  const groessen = namen('text');
  const farben = namen('color');

  it('hat Schriftgrößen und Farben', () => {
    expect(groessen.length).toBeGreaterThan(5);
    expect(farben.length).toBeGreaterThan(5);
  });

  it('vergibt keinen Namen zugleich als Schriftgröße und als Farbe', () => {
    expect(groessen.filter((name) => farben.includes(name))).toEqual([]);
  });

  it('nutzt die Rahmenfarbe nie als Schriftfarbe (text-input)', () => {
    const funde: string[] = [];
    const durchsuchen = (ordner: string) => {
      for (const name of readdirSync(ordner)) {
        const pfad = path.join(ordner, name);
        if (statSync(pfad).isDirectory()) durchsuchen(pfad);
        else if (/\.(tsx?|css)$/.test(name) && !name.includes('.test.')) {
          if (/\btext-input\b/.test(readFileSync(pfad, 'utf8'))) funde.push(pfad);
        }
      }
    };
    durchsuchen(path.resolve(__dirname, '..'));
    expect(funde).toEqual([]);
  });
});
