import { describe, expect, it } from 'vitest';

import kategorien from '../../content/kategorien.json';
import katalog from '../../content/cylinder-catalog.json';
import rubriken from '../../content/rubriken.json';
import seiten from '../../content/seo.json';
import { defaults } from './data/defaults';

/*
 * Begriffe nach dem Meeting vom 21.12.2026 (E-04): „Sperrschließung“ heißt nur ein System mit Sicherungskarte (ABUS
 * Magtec). Ohne Karte heißt es Einzelschließung oder Gleichschließung. Kennungen und Adressen bleiben.
 */

const SPERR = /Sperrschlie(?:ß|ss)ung/;

/** Alle Texte eines Eintrags ohne Kennungen, Adressen und interne Schlüsselwerte (die sind klein geschrieben). */
const texte = (wert: unknown) => JSON.stringify(wert);

describe('„Sperrschließung“ nur mit Sicherungskarte (E-04)', () => {
  it('Rubriken und Kategorien nennen gleichschließende Zylinder nicht „Sperrschließung“, in Datei und Code', () => {
    for (const liste of [rubriken, kategorien, defaults.rubriken(), defaults.kategorien()]) {
      expect(texte(liste)).not.toMatch(SPERR);
    }
    expect(rubriken.find((r) => r.id === 'sperrschliessung')).toMatchObject({ name: 'Gleichschließende Zylinder', ziel: '/gleichschliessende-zylinder' });
    expect(defaults.rubriken().find((r) => r.id === 'sperrschliessung')?.name).toBe('Gleichschließende Zylinder');
  });

  it('Seitentexte und SEO-Daten nennen das Wort nur bei ABUS Magtec', () => {
    for (const liste of [seiten, defaults.pages()] as Array<Array<{ route: string }>>) {
      const treffer = liste.filter((s) => SPERR.test(texte(s))).map((s) => s.route);
      expect(treffer.filter((route) => !route.startsWith('abus-magtec'))).toEqual([]);
    }
  });
});

describe('Höchstzahl im allgemeinen Konfigurator (E-02)', () => {
  it('ist 20 wie bei BKS PZ 88 und ABUS Magtec, in Datei und Code', () => {
    expect(katalog.maxCylinders).toBe(20);
    expect(defaults.cylinderCatalog().maxCylinders).toBe(20);
  });
});
