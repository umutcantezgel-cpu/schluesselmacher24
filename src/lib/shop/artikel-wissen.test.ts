import { describe, expect, it } from 'vitest';

import festartikel from '../../../content/festartikel.json';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

import { herstellerangaben } from './herstellerangaben';

import { ARTIKEL_WISSEN, artikelWissen } from './artikel-wissen';

describe('Fachbegriffe je Festartikel', () => {
  it('ordnet nur vorhandene Artikel und Begriffe zu, Normen nur nach Herstellerangabe', () => {
    const slugs = new Set((festartikel.artikel as Array<{ slug: string }>).map((a) => a.slug));
    const begriffe = new Set(lexikon().map((e) => e.id));
    const alleNormen = normen();
    for (const [slug, z] of Object.entries(ARTIKEL_WISSEN)) {
      expect(slugs.has(slug), slug).toBe(true);
      const text = (herstellerangaben(slug)?.angaben ?? []).map((p) => p.value).join(' ');
      for (const id of z.normen) {
        const norm = alleNormen.find((n) => n.id === id);
        const nummer = id.replace(/^din-(en-)?/, '');
        expect(norm, `${slug}: ${id}`).toBeDefined();
        expect(text, `${slug}: ${id} ohne Herstellerangabe`).toContain(nummer);
      }
      expect(z.begriffe.length, slug).toBeGreaterThan(0);
      for (const id of z.begriffe) expect(begriffe.has(id), `${slug}: ${id}`).toBe(true);
    }
  });

  it('lässt Artikel ohne passenden Begriff ohne Abschnitt', () => {
    expect(artikelWissen('abus-65-vorhangschloss')).toBeNull();
    expect(artikelWissen('abus-ec660')?.begriffe.map((b) => b.id)).toEqual(['doppelzylinder', 'sicherungskarte', 'bohrschutz']);
  });
});
