import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { START_KATEGORIEN } from './kategorien';

const SITE = path.resolve(__dirname, '../../app/(site)');
const SHOP_KATEGORIEN: { slug: string; visible?: boolean; sichtbar?: boolean }[] = JSON.parse(
  readFileSync(path.resolve(__dirname, '../../../content/kategorien.json'), 'utf8'),
);

describe('START_KATEGORIEN (Dokument 08, Abschnitt 6)', () => {
  it('hat zwölf Kacheln in der Reihenfolge des Seitenplans mit den Bildern der Familie K', () => {
    expect(START_KATEGORIEN.map((k) => k.bildId)).toEqual([
      'K03', 'K01', 'K02', 'K07', 'K08', 'K09', 'K04', 'K05', 'K06', 'K10', 'K11', 'K14',
    ]);
    expect(new Set(START_KATEGORIEN.map((k) => k.id)).size).toBe(12);
  });

  it('zeigt nur auf vorhandene Seiten; Shop-Kategorien müssen in content/kategorien.json stehen', () => {
    for (const k of START_KATEGORIEN) {
      const kategorie = k.href.match(/^\/artikel\/kategorie\/([a-z0-9-]+)$/);
      if (kategorie) {
        expect(existsSync(path.join(SITE, 'artikel/kategorie/[slug]/page.tsx'))).toBe(true);
        expect(SHOP_KATEGORIEN.some((s) => s.slug === kategorie[1]), k.href).toBe(true);
      } else {
        expect(existsSync(path.join(SITE, k.href, 'page.tsx')), `Route fehlt: ${k.href}`).toBe(true);
      }
    }
  });

  it('nennt keine Zahlen und keine Bindestrich-Zusammensetzung im Titel (stil.mjs)', () => {
    for (const k of START_KATEGORIEN) {
      expect(k.titel).not.toMatch(/\d/);
      expect(k.titel).not.toMatch(/\p{L}-\p{L}/u);
      if (k.hinweis) expect(k.hinweis).toBe('Auf Anfrage');
    }
  });
});
