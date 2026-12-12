import { describe, expect, it, vi } from 'vitest';

import { kartenAusJson } from '@/lib/berater/karten';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

/* Gedächtnis des KI-Beraters als JSON (A-141): statisch, für Suchmaschinen gesperrt, jede Karte hält die Prüfung
 * des Beraters (kartenAusJson) und es fehlt keine Quelle. Daten aus den Vorgaben, erfundene Musterdaten (G4). */

vi.mock('@/lib/data', async () => {
  const { defaults: d } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => d.settings(),
    getCollection: async () => d.standardArticles(),
    getRubriken: async () => d.rubriken(),
    getServicePages: async () => d.servicePages().filter((s) => s.active),
    getGuides: async () => d.guides(),
    getTutorials: async () => d.tutorials().filter((t) => t.published),
    getVehicleMakes: async () => d.vehicleMakes(),
    getPageContent: async () => null,
    getAbusMagtec: async () => {
      const { readFileSync } = await import('node:fs');
      const { ladeAbusMagtec } = await import('@/lib/abus-magtec/laden');
      return ladeAbusMagtec(JSON.parse(readFileSync('content/abus-magtec.json', 'utf8')));
    },
  };
});

const route = await import('./route');

describe('Gedächtnis /ki-berater/wissen', () => {
  it('ist statisch erzeugt und für Suchmaschinen gesperrt', async () => {
    expect(route.dynamic).toBe('force-static');
    const antwort = await route.GET();
    expect(antwort.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(antwort.headers.get('Content-Type')).toContain('application/json');
  });

  it('jede Karte besteht die Prüfung des Beraters, keine geht beim Laden verloren', async () => {
    const daten = (await (await route.GET()).json()) as { karten: unknown[] };
    expect(Array.isArray(daten.karten)).toBe(true);
    const karten = kartenAusJson(daten);
    expect(karten).toHaveLength(daten.karten.length);
    expect(karten.filter((k) => k.stufe === 1).map((k) => k.id)).toEqual(['kern#0', 'daten/kontakt']);
  });

  it('enthält Themen, Lexikon, Normen, Kundenservice, Rubriken und Ratgeber', async () => {
    const karten = kartenAusJson(await (await route.GET()).json());
    const ids = karten.map((k) => k.id);
    expect(ids.filter((id) => id.startsWith('themen/')).length).toBeGreaterThanOrEqual(20);
    expect(ids.filter((id) => /^daten\/lexikon-/.test(id) && !id.includes('#')).length).toBe(lexikon().length);
    expect(ids.filter((id) => /^daten\/norm-/.test(id) && !id.includes('#')).length).toBe(normen().length);
    expect(ids.some((id) => id.startsWith('daten/frage-'))).toBe(true);
    expect(ids.some((id) => id.startsWith('daten/rubrik-'))).toBe(true);
    expect(ids.some((id) => id.startsWith('daten/ratgeber-'))).toBe(true);
    expect(ids).toContain('daten/kundenservice');
    expect(ids).toContain('daten/portal');
  });

  it('liefert keine internen Felder und keine fremden Adressen', async () => {
    const text = await (await route.GET()).text();
    expect(text).not.toMatch(/https?:\/\/|www\./);
    expect(text).not.toMatch(/priceCents|stripe|einkauf|provision/i);
  });
});
