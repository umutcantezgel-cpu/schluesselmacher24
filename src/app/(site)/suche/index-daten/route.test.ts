import { afterEach, describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';

/* Suchindex der Seitensuche (A-110, Paket P8): statisch, für Suchmaschinen gesperrt, nur die Felder eines Vorschlags,
 * ohne Beispiel-Einträge. Erfundene Musterdaten (G4). */

vi.mock('@/lib/data', async () => {
  const { defaults: d } = await import('@/lib/data/defaults');
  return {
    getRubriken: async () => d.rubriken(),
    getKategorien: async () => d.kategorien(),
    getCodeLines: async () => d.codeLines(),
    getGuides: async () => d.guides(),
    getCollection: async () => d.standardArticles(),
    getVehicleMakes: async () => d.vehicleMakes(),
    getSettings: async () => d.settings(),
  };
});

const route = await import('./route');

const erlaubteFelder = new Set(['titel', 'bereich', 'href', 'suchtext', 'typ', 'id', 'bildUrl', 'verfuegbarkeit', 'hinweis']);

describe('Suchindex /suche/index-daten', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('ist statisch erzeugt und für Suchmaschinen gesperrt', async () => {
    expect(route.dynamic).toBe('force-static');
    const antwort = await route.GET();
    expect(antwort.headers.get('X-Robots-Tag')).toBe('noindex');
    expect(antwort.headers.get('Content-Type')).toContain('application/json');
  });

  it('liefert nur die Felder eines Vorschlags, keine internen Daten und keine Preise', async () => {
    const daten = (await (await route.GET()).json()) as Array<Record<string, unknown>>;
    expect(Array.isArray(daten)).toBe(true);
    expect(daten.length).toBeGreaterThan(0);
    for (const eintrag of daten) {
      for (const feld of Object.keys(eintrag)) expect(erlaubteFelder.has(feld)).toBe(true);
    }
    expect(JSON.stringify(daten)).not.toContain('priceCents');
  });

  it('enthält die gepflegten Automarken und -modelle, nicht den Fahrzeugkatalog (FZ-28)', async () => {
    const daten = (await (await route.GET()).json()) as Array<{ bereich: string; href: string }>;
    const fahrzeuge = daten.filter((e) => e.bereich === 'Fahrzeuge');
    const makes = defaults.vehicleMakes();
    expect(fahrzeuge).toHaveLength(makes.length + makes.reduce((n, m) => n + m.models.length, 0));
    expect(fahrzeuge.every((e) => e.href.startsWith('/autoschluessel/marken/'))).toBe(true);
  });

  it('enthält Informationsportal und Kundenservice mit Ankern, ohne ganze Erklärtexte (M1-T04)', async () => {
    const daten = (await (await route.GET()).json()) as Array<{ bereich: string; href: string; hinweis?: string }>;
    expect(daten.some((e) => e.href === '/informationsportal')).toBe(true);
    expect(daten.some((e) => e.href.startsWith('/informationsportal/lexikon#begriff-') && e.hinweis === 'Lexikon')).toBe(true);
    expect(daten.some((e) => e.href.startsWith('/informationsportal/normen#norm-'))).toBe(true);
    expect(daten.some((e) => e.bereich === 'Fragen' && e.href.startsWith('/kundenservice/haeufige-fragen#frage-'))).toBe(true);
    expect(daten.filter((e) => e.bereich === 'Fragen' && e.hinweis === 'Kundenservice')).toHaveLength(8);
  });

  it('enthält keine Beispiel-Artikel oder -Codelinien', async () => {
    vi.stubEnv('SM24_BEISPIELE', '');
    const daten = (await (await route.GET()).json()) as Array<{ id?: string }>;
    const musterIds = [...defaults.standardArticles(), ...defaults.codeLines()].filter((e) => e.example).map((e) => e.id);
    expect(musterIds.length).toBeGreaterThan(0);
    expect(daten.some((e) => e.id !== undefined && musterIds.includes(e.id))).toBe(false);
    // Codelinien tragen keine id im Index: der Ausschluss gilt über ihr Ziel (Gegenprüfung P8).
    const musterZiele = defaults
      .codeLines()
      .filter((l) => l.example)
      .map((l) => `/schluessel-nach-code/${l.slug}`);
    expect(musterZiele.length).toBeGreaterThan(0);
    expect((daten as Array<{ href?: string }>).some((e) => e.href !== undefined && musterZiele.includes(e.href))).toBe(false);
  });
});
