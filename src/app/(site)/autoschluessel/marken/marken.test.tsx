import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { gelieferteBildId, platzDerMarke } from '@/bilder/medienstellen';
import { bildAusRegister } from '@/bilder/register';
import { GlyphBildFehlt } from '@/components/visual/glyphen/bild-fehlt';
import type { FahrzeugReihe } from '@/lib/types';

/*
 * Marken- und Modellseiten mit dem Fahrzeugkatalog (FZ-12, FZ-13, FZ-27, A-119): Autoschlüssel-Finder auf der Übersicht,
 * „Alle Modellreihen“ auf der Markenseite, Generationen auf der Modellseite, kein leerer Bildrahmen ohne Foto (E08).
 * Bestand aus den Standarddaten, Katalog daraus plus erfundene Reihen (G4).
 */

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/autoschluessel/marken',
  useSearchParams: () => new URLSearchParams(),
}));

function reihe(id: string, marke: string, name: string, mehr: Partial<FahrzeugReihe> = {}): FahrzeugReihe {
  return { id, klasse: 'pkw', marke, reihe: name, quelle: 'Test', klonbar: 'unbekannt', gehaeuse: 'unbekannt', leistungen: [], sichtbar: true, ...mehr };
}

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const makes = defaults.vehicleMakes().map((m) => ({ ...m, image: undefined, models: m.models.map((x) => ({ ...x, bild: undefined })) }));
  const katalog = [
    ...defaults.fahrzeugkatalog().map((r) =>
      r.bestandsModell === 'volkswagen/golf'
        ? { ...r, bestand: 1234567, generationen: [{ bezeichnung: 'Golf Muster I', baujahrVon: 2001, baujahrBis: 2008, quelle: 'Wikidata' }] }
        : r,
    ),
    reihe('volkswagen-musterreihe', 'Volkswagen', 'Musterreihe', { bestand: 4321 }),
    reihe('musterwerk-m1', 'Musterwerk', 'M1'),
  ];
  return {
    getBildstellen: async () => ({}),
    getPageContent: async () => null,
    getRubrik: async (id: string) => defaults.rubriken().find((r) => r.id === id) ?? null,
    getRubriken: async () => defaults.rubriken(),
    getSettings: async () => defaults.settings(),
    getCities: async () => defaults.cities(),
    getCollection: async (name: keyof typeof defaults) => defaults[name](),
    getVehicleMakes: async () => makes,
    getVehicleMake: async (slug: string) => makes.find((m) => m.slug === slug) ?? null,
    getVehicleModel: async (makeSlug: string, modelSlug: string) => {
      const make = makes.find((m) => m.slug === makeSlug);
      const model = make?.models.find((m) => m.slug === modelSlug);
      return make && model ? { make, model } : null;
    },
    getFahrzeugkatalog: async () => katalog,
  };
});

const { default: Uebersicht } = await import('./page');
const { default: Marke } = await import('./[make]/page');
const { default: Modell } = await import('./[make]/[model]/page');

/** Leerer Bildrahmen: der ruhige Platzhalter mit der Glyphe „Bild fehlt“ (Bildrahmen, Vorrang 3). */
const LEERER_RAHMEN = renderToStaticMarkup(<GlyphBildFehlt size={32} className="text-foreground-subtle" />);

/** Text ohne Tags, Leerraum vereinheitlicht. */
function text(markup: string): string {
  return markup.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');
}

describe('/autoschluessel/marken: Autoschlüssel-Finder', () => {
  it('steht als erster Abschnitt mit Anker, Zahl der Reihen und allen Marken', async () => {
    const seite = renderToStaticMarkup(await Uebersicht());
    expect(seite).toMatch(/<section[^>]*id="fahrzeug-finder"/);
    expect(seite).toContain('Autoschlüssel-Finder');
    expect(text(seite)).toMatch(/Suchen Sie Ihr Fahrzeug unter \d+ Modellreihen aus der Statistik des Kraftfahrt-Bundesamts/);
    expect(seite).toContain('<option value="Musterwerk">Musterwerk (1)</option>');
    expect(seite.indexOf('id="fahrzeug-finder"')).toBeLessThan(seite.indexOf('aria-labelledby="marken-was"'));
  });

  it('gibt den Katalog nicht in die Strukturdaten', async () => {
    const seite = renderToStaticMarkup(await Uebersicht());
    const strukturdaten = [...seite.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
    expect(strukturdaten).not.toContain('Musterwerk');
    expect(strukturdaten).not.toContain('Musterreihe');
  });
});

describe('/autoschluessel/marken/[make]: Überschriften', () => {
  it('hält Marken mit Bindestrich in Überschriften zusammen, ohne den sichtbaren Namen zu ändern (A-177)', async () => {
    const seite = renderToStaticMarkup(await Marke({ params: Promise.resolve({ make: 'mercedes-benz' }) }));
    expect(seite).toContain('Alle erfassten Mercedes-\u2060Benz-Modelle');
    expect(text(seite).replaceAll('\u2060', '')).toContain('Alle erfassten Mercedes-Benz-Modelle');
    const strukturdaten = [...seite.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
    expect(strukturdaten).not.toContain('\u2060');
  });
});

describe('/autoschluessel/marken/[make]: Alle Modellreihen', () => {
  it('listet alle Reihen der Marke, gepflegte zuerst, mit Bestand, Generationen und Ziel', async () => {
    const seite = renderToStaticMarkup(await Marke({ params: Promise.resolve({ make: 'volkswagen' }) }));
    expect(seite).toContain('Alle Modellreihen von Volkswagen');
    const abschnitt = seite.slice(seite.indexOf('id="modellreihen"'));
    expect(abschnitt).toContain('href="/autoschluessel/marken/volkswagen/golf"');
    expect(abschnitt).toContain('href="/autoschluessel/anfrage?marke=volkswagen&amp;reihe=volkswagen-musterreihe"');
    expect(abschnitt.indexOf('volkswagen/golf')).toBeLessThan(abschnitt.indexOf('volkswagen-musterreihe'));
    expect(text(abschnitt)).toContain('In Deutschland zugelassen: 1.234.567');
    expect(text(abschnitt)).toContain('Golf Muster I');
    expect(abschnitt).toContain('Quelle der Marken und Modellreihen');
    expect(abschnitt).toContain('Wikidata');
    expect(abschnitt).not.toContain('Musterwerk');
  });

  it('zeigt ohne Foto des Inhabers keinen leeren Bildrahmen (E08)', async () => {
    const seite = renderToStaticMarkup(await Marke({ params: Promise.resolve({ make: 'volkswagen' }) }));
    expect(seite).not.toContain(LEERER_RAHMEN);
  });

  it('zeigt am Platz der Marke das gelieferte Fahrzeug, bis dahin die Schlüsselarten (REQ-02)', async () => {
    for (const make of ['bmw', 'skoda', 'mercedes-benz']) {
      const seite = renderToStaticMarkup(await Marke({ params: Promise.resolve({ make }) }));
      const erwartet = bildAusRegister(gelieferteBildId(platzDerMarke(make)!) ?? 'L01')!;
      const platz = /<figure[^>]*data-medienplatz="(A\d{2})"[\s\S]*?<\/figure>/.exec(seite);
      expect(platz?.[1], make).toBe(platzDerMarke(make));
      expect(platz?.[0]).toContain(`alt="${erwartet.alt}"`);
      expect(platz?.[0]).toContain('Symbolbild');
    }
  });
});

describe('/autoschluessel/marken/[make]/[model]: Generationen', () => {
  it('nennt die Generationen der verknüpften Reihe mit Quelle', async () => {
    const seite = renderToStaticMarkup(await Modell({ params: Promise.resolve({ make: 'volkswagen', model: 'golf' }) }));
    expect(seite).toContain('Generationen der Modellreihe');
    expect(text(seite)).toContain('Golf Muster I');
    expect(seite).toContain('Quelle der Generationen: Wikidata (CC0).');
  });

  it('lässt die Angabe weg, wenn die Reihe keine Generationen hat', async () => {
    const seite = renderToStaticMarkup(await Modell({ params: Promise.resolve({ make: 'volkswagen', model: 'polo' }) }));
    expect(seite).not.toContain('Generationen der Modellreihe');
    expect(seite).not.toContain('Quelle der Generationen');
  });

  it('zeigt im Kopf ohne Foto keinen leeren Rahmen (E08)', async () => {
    const seite = renderToStaticMarkup(await Modell({ params: Promise.resolve({ make: 'volkswagen', model: 'golf' }) }));
    expect(seite).not.toContain(LEERER_RAHMEN);
  });
});
