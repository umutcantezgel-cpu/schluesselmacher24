import { describe, expect, it } from 'vitest';

import festartikel from '../../../content/festartikel.json';

import { alleHerstellerangaben, herstellerangaben, HERSTELLERANGABEN_STAND } from './herstellerangaben';

const DOMAENEN: Record<string, string> = { BKS: 'www.bks.de', 'BURG-WÄCHTER': 'burg.biz' };
const artikel = festartikel.artikel as Array<{ slug: string; manufacturer: string; properties: Array<{ name: string }> }>;

describe('Herstellerangaben je Festartikel', () => {
  it('gehören zu vorhandenen Artikeln und nennen die Seite des Herstellers als Quelle', () => {
    for (const [slug, eintrag] of alleHerstellerangaben()) {
      const a = artikel.find((x) => x.slug === slug);
      expect(a, slug).toBeDefined();
      expect(eintrag.hersteller, slug).toBe(a?.manufacturer);
      expect(new URL(eintrag.quelle).hostname, slug).toBe(DOMAENEN[eintrag.hersteller]);
      expect(eintrag.angaben.length, slug).toBeGreaterThan(0);
    }
  });

  it('enthalten keine Preise, Lieferzeiten oder Testurteile und doppeln keine Eigenschaft', () => {
    for (const [slug, eintrag] of alleHerstellerangaben()) {
      const vorhandene = new Set(artikel.find((x) => x.slug === slug)?.properties.map((p) => p.name.toLowerCase()));
      const namen = eintrag.angaben.map((p) => p.name.toLowerCase());
      expect(new Set(namen).size, slug).toBe(namen.length);
      for (const p of eintrag.angaben) {
        expect(vorhandene.has(p.name.toLowerCase()), `${slug}: ${p.name}`).toBe(false);
        expect(`${p.name} ${p.value}`, slug).not.toMatch(/€|Euro|Preis|Lieferzeit|Warentest|Testsieger|sehr gut/i);
      }
    }
  });

  it('liefert Stand und leere Fälle', () => {
    expect(HERSTELLERANGABEN_STAND).toBe('Dezember 2026');
    expect(herstellerangaben('abus-ec550')).toBeNull();
    expect(herstellerangaben('bks-pz66')?.angaben[0]).toEqual({ name: 'Verschlusssicherheit', value: 'Klasse 6 nach EN 1303' });
  });
});
