import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { KATEGORIE_BILD, kategorieBildId } from './kategorie-bild';

describe('Kategoriebilder (Dokument 10, Abschnitt 3.2)', () => {
  it('ordnet nur Kategorien zu, die es in content/kategorien.json gibt, jede mit einem eigenen K-Bild', () => {
    const roh = JSON.parse(readFileSync(path.join(process.cwd(), 'content/kategorien.json'), 'utf8'));
    const liste = (Array.isArray(roh) ? roh : (Object.values(roh).find(Array.isArray) as unknown[])) as Array<{ slug: string }>;
    const slugs = new Set(liste.map((k) => k.slug));
    for (const slug of Object.keys(KATEGORIE_BILD)) expect(slugs.has(slug), slug).toBe(true);
    const ids = Object.values(KATEGORIE_BILD);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^K(0[1-9]|1[0-4]|4[5-9])$/);
  });

  it('jedes Kategoriebild steht quadratisch im Bildregister (die Kachel ist 1:1)', async () => {
    const { bildAusRegister } = await import('@/bilder/register');
    for (const [slug, id] of Object.entries(KATEGORIE_BILD)) {
      const eintrag = bildAusRegister(id);
      expect(eintrag, `${slug}: ${id}`).toBeDefined();
      expect(eintrag!.breite, `${slug}: ${id}`).toBe(eintrag!.hoehe);
    }
  });

  it('liefert ohne Eintrag kein Bild, auch nicht für geerbte Schlüssel', () => {
    expect(kategorieBildId('panikschloesser')).toBe('K10');
    expect(kategorieBildId('gibt-es-nicht')).toBeUndefined();
    expect(kategorieBildId('toString')).toBeUndefined();
  });
});
