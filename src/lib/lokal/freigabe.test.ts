import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import type { CityPage } from '../types';

import { hubBereitschaft } from './freigabe';
import { STADT_HUBS } from './staedte';
import type { StadtHub } from './typen';

/*
 * Die Bereitschaft meldet nur. Sie ändert weder `stadtIndexierbar` noch die Sitemap (ML-010).
 */

const CITIES = JSON.parse(readFileSync(path.resolve(__dirname, '../../../content/cities.json'), 'utf8')) as CityPage[];

describe('hubBereitschaft', () => {
  it.each(STADT_HUBS.map((hub) => [hub.slug] as const))('%s ist bereit', (slug) => {
    const ort = CITIES.find((city) => city.slug === slug);
    expect(ort).toBeDefined();
    expect(hubBereitschaft(ort!, CITIES)).toEqual({ bereit: true, gruende: [] });
  });

  it('ohne Hub zur Adresse nicht bereit', () => {
    const wetzlar = CITIES.find((city) => city.slug === 'wetzlar');
    expect(wetzlar).toBeDefined();
    expect(hubBereitschaft(wetzlar!, CITIES).bereit).toBe(false);
  });

  it('bei anderem Gemeindeschlüssel nicht bereit', () => {
    const koeln = CITIES.find((city) => city.slug === 'koeln')!;
    const ergebnis = hubBereitschaft({ ...koeln, gemeindeschluessel: '05315001' }, CITIES);
    expect(ergebnis.bereit).toBe(false);
    expect(ergebnis.gruende[0]).toContain('Gemeindeschlüssel');
  });

  it('bei einem Hub, der die Prüfung nicht besteht, nicht bereit und mit Grund', () => {
    const koeln = STADT_HUBS.find((hub) => hub.slug === 'koeln')!;
    const ohneGewinn: StadtHub = { ...koeln, informationsgewinn: [] };
    const ort = CITIES.find((city) => city.slug === 'koeln')!;
    const ergebnis = hubBereitschaft(ort, CITIES, [ohneGewinn]);
    expect(ergebnis.bereit).toBe(false);
    expect(ergebnis.gruende.length).toBeGreaterThan(0);
  });
});
