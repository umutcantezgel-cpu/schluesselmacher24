import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { FahrzeugReihe, Rubrik } from '@/lib/types';

/*
 * Seite Motorradschlüssel mit der Kraftrad-Übersicht (FZ-14, FZ-27, A-119): Abschnitt mit Anker, Herstellern von A bis Z
 * und Quellenvermerk, nur bei laufender Rubrik; kein Katalog im ersten Aufruf, keine Strukturdaten der Reihen.
 * Erfundene Hersteller und Reihen (G4). Asynchrone Bausteine sind ersetzt, weil die Seite hier ohne Server rendert.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/motorradschluessel',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/components/seo/passt-dazu', () => ({
  PasstDazu: ({ tone }: { tone?: string }) => <aside data-passt-dazu={tone ?? 'default'} />,
}));

vi.mock('@/components/fahrzeug-anfrage/einstieg', async (original) => ({
  ...(await original<typeof import('@/components/fahrzeug-anfrage/einstieg')>()),
  RubrikPausiertHinweis: () => <p>Rubrik pausiert</p>,
}));

function reihe(id: string, marke: string, name: string, klasse: FahrzeugReihe['klasse']): FahrzeugReihe {
  return { id, klasse, marke, reihe: name, quelle: 'Test', klonbar: 'unbekannt', gehaeuse: 'unbekannt', leistungen: [], sichtbar: true };
}

const zustand: { status: Rubrik['status'] } = { status: 'live' };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getBildstellen: async () => ({}),
    getPageContent: async () => null,
    getSettings: async () => defaults.settings(),
    getCollection: async (name: keyof typeof defaults) => defaults[name](),
    getRubrik: async (id: string) => {
      const rubrik = defaults.rubriken().find((r) => r.id === id) ?? null;
      return rubrik && { ...rubrik, status: zustand.status };
    },
    getRubriken: async () => defaults.rubriken().map((r) => ({ ...r, status: zustand.status })),
    getFahrzeugkatalog: async () => [
      reihe('kraftrad-musterrad-mr-500', 'Musterrad', 'MR 500', 'kraftrad'),
      reihe('kraftrad-musterrad-mr-125', 'Musterrad', 'MR 125', 'kraftrad'),
      reihe('kraftrad-beispielmoto-b-1', 'Beispielmoto', 'B 1', 'kraftrad'),
      reihe('musterauto-a', 'Musterauto', 'A', 'pkw'),
    ],
  };
});

const { default: Seite } = await import('./page');

async function html(): Promise<string> {
  return renderToStaticMarkup(await Seite());
}

beforeEach(() => {
  zustand.status = 'live';
});

describe('/motorradschluessel: Kraftrad-Übersicht', () => {
  it('zeigt den Abschnitt mit Anker, Zahl der Reihen und Hersteller von A bis Z', async () => {
    const seite = await html();
    expect(seite).toContain('id="fahrzeug-finder"');
    expect(seite).toContain('Motorrad oder Roller nachschlagen');
    expect(seite).toContain('3 Modellreihen von 2 Herstellern aus der Statistik des Kraftfahrt-Bundesamts');
    expect(seite).toContain('Hersteller oder Modell suchen');
    expect(seite.indexOf('>Beispielmoto (1)<')).toBeLessThan(seite.indexOf('>Musterrad (2)<'));
    expect(seite).not.toContain('Musterauto');
    expect(seite).toContain('Quelle der Hersteller und Handelsnamen');
  });

  it('lädt keine Reihen mit der Seite und trägt keine Strukturdaten der Reihen', async () => {
    const seite = await html();
    expect(seite).not.toContain('MR 500');
    const strukturdaten = [...seite.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
    expect(strukturdaten).not.toContain('Musterrad');
  });

  it('wechselt die Flächen ab und lässt die Übersicht bei pausierter Rubrik weg', async () => {
    const seite = await html();
    const abschnitt = /<section[^>]*id="fahrzeug-finder"[^>]*>/.exec(seite)![0];
    const passt = /data-passt-dazu="(\w+)"/.exec(seite)![1];
    // Übersicht und „Passt dazu“ stehen auf verschiedenen Flächen.
    expect(abschnitt.includes('bg-surface-muted')).not.toBe(passt === 'muted');

    zustand.status = 'spaeter';
    const pausiert = await html();
    expect(pausiert).not.toContain('id="fahrzeug-finder"');
    expect(pausiert).toContain('Rubrik pausiert');
  });
});
