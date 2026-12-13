import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import type { CityPage } from '../types';

import { GROSSSTAEDTE, grossstaedteNachLand, landAnker } from './grossstaedte';
import { STADT_HUBS } from './staedte';

const CITIES = JSON.parse(readFileSync(path.resolve(__dirname, '../../../content/cities.json'), 'utf8')) as CityPage[];

describe('GROSSSTAEDTE', () => {
  it('enthält genau die Hubs, jeden einmal', () => {
    expect(GROSSSTAEDTE.map((stadt) => stadt.slug).sort()).toEqual(STADT_HUBS.map((hub) => hub.slug).sort());
  });

  it.each(GROSSSTAEDTE.map((stadt) => [stadt.slug, stadt] as const))('%s trägt Name und Bundesland aus content/cities.json', (slug, stadt) => {
    const ort = CITIES.find((city) => city.slug === slug);
    expect(ort, slug).toBeDefined();
    expect(stadt.name).toBe(ort?.city);
    expect(stadt.land).toBe(ort?.state);
  });
});

describe('grossstaedteNachLand', () => {
  it('ordnet jede Stadt genau einem Bundesland zu, Länder und Städte alphabetisch', () => {
    const laender = grossstaedteNachLand();
    expect(laender.flatMap((gruppe) => gruppe.staedte)).toHaveLength(GROSSSTAEDTE.length);
    const namen = laender.map((gruppe) => gruppe.land);
    expect(namen).toEqual([...namen].sort((a, b) => a.localeCompare(b, 'de')));
    for (const gruppe of laender) {
      const staedte = gruppe.staedte.map((stadt) => stadt.name);
      expect(staedte).toEqual([...staedte].sort((a, b) => a.localeCompare(b, 'de')));
      expect(gruppe.staedte.every((stadt) => stadt.land === gruppe.land)).toBe(true);
    }
  });

  it('bildet Anker ohne Umlaute und Leerzeichen', () => {
    expect(landAnker('Baden-Württemberg')).toBe('land-baden-wuerttemberg');
    expect(landAnker('Mecklenburg-Vorpommern')).toBe('land-mecklenburg-vorpommern');
    expect(landAnker('Thüringen')).toBe('land-thueringen');
  });
});
