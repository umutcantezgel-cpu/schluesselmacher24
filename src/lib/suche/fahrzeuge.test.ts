import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { KATALOG_ADRESSE, katalogIndex, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { defaults } from '@/lib/data/defaults';
import { zielMarken } from '@/lib/fahrzeuge/uebersicht';
import type { FahrzeugReihe } from '@/lib/types';

import { fahrzeugQuelle, fahrzeugTreffer, kraftradImIndex, REIHEN_HINWEIS, trifftGenau, zielMarkenAusIndex } from './fahrzeuge';
import { baueIndex, type SucheEintrag } from './index';

/* Fahrzeuge in der Seitensuche (FZ-28, A-119): Katalogreihen beider Klassen mit demselben Ziel wie die Übersicht.
 * Katalog: öffentliche KBA-Daten; Bestand: Standarddaten (G4). */

const ROH = JSON.parse(readFileSync(path.join(process.cwd(), 'content/fahrzeugkatalog.json'), 'utf8')) as FahrzeugReihe[] | { reihen: FahrzeugReihe[] };
const KATALOG: FahrzeugReihe[] = Array.isArray(ROH) ? ROH : ROH.reihen;
const BEIDE = [...katalogIndex(KATALOG, 'pkw'), ...katalogIndex(KATALOG, 'kraftrad')];
const MAKES = defaults.vehicleMakes();
const QUELLE = fahrzeugQuelle(BEIDE, zielMarken(MAKES));

describe('zielMarkenAusIndex', () => {
  it('liest Marken und Modelle aus den Adressen der Fahrzeug-Einträge', () => {
    const index = baueIndex({ rubriken: [], kategorien: [], codeLines: [], guides: [], makes: MAKES });
    const marken = zielMarkenAusIndex(index);
    expect(marken.map((m) => m.slug)).toEqual(MAKES.map((m) => m.slug));
    expect(marken.find((m) => m.slug === 'volkswagen')!.models.map((m) => m.slug)).toEqual(MAKES.find((m) => m.slug === 'volkswagen')!.models.map((m) => m.slug));
  });

  it('übergeht andere Bereiche und fremde Adressen', () => {
    const index: Pick<SucheEintrag, 'bereich' | 'href'>[] = [
      { bereich: 'Leistungen', href: '/autoschluessel/marken/volkswagen' },
      { bereich: 'Fahrzeuge', href: '/autoschluessel/anfrage?marke=x' },
      { bereich: 'Fahrzeuge', href: '/autoschluessel/marken/muster%20werk/modell' },
    ];
    expect(zielMarkenAusIndex(index)).toEqual([{ slug: 'muster werk', models: [{ slug: 'modell' }] }]);
  });
});

describe('kraftradImIndex', () => {
  it('erkennt die laufende Rubrik Motorradschlüssel an ihrer Seite unter den Leistungen', () => {
    expect(kraftradImIndex([{ bereich: 'Leistungen', href: '/motorradschluessel' }])).toBe(true);
    expect(kraftradImIndex([{ bereich: 'Fahrzeuge', href: '/motorradschluessel' }])).toBe(false);
    expect(kraftradImIndex([])).toBe(false);
  });
});

describe('trifftGenau', () => {
  const golf = BEIDE.find((e) => e.marke === 'Volkswagen' && e.reihe === 'Golf')!;

  it('verlangt ein Wort, das genau trifft: Marke, Kurzform, Reihe', () => {
    expect(trifftGenau('golf', golf)).toBe(true);
    expect(trifftGenau('vw', golf)).toBe(true);
    expect(trifftGenau('Volkswagen', golf)).toBe(true);
    expect(trifftGenau('gol', golf)).toBe(false);
  });

  it('trifft Reihen mit Bindestrich und ohne Leerzeichen', () => {
    const mt = BEIDE.find((e) => e.marke === 'Yamaha' && e.reihe === 'MT-07')!;
    expect(trifftGenau('MT-07', mt)).toBe(true);
    const cb = BEIDE.find((e) => e.marke === 'Honda' && e.reihe === 'CB 500')!;
    expect(trifftGenau('cb500', cb)).toBe(true);
  });
});

describe('fahrzeugTreffer', () => {
  it('führt „golf“ zuerst auf die Modellseite des Golf', () => {
    const treffer = fahrzeugTreffer('golf', QUELLE, 4);
    expect(treffer[0]).toEqual({
      titel: 'Volkswagen Golf',
      bereich: 'Fahrzeuge',
      href: '/autoschluessel/marken/volkswagen/golf',
      suchtext: 'volkswagen golf',
      typ: 'Fahrzeug',
      hinweis: REIHEN_HINWEIS.gepflegt,
    });
    expect(treffer.length).toBeLessThanOrEqual(4);
  });

  it('führt Krafträder in die Motorrad-Anfrage mit der Reihe', () => {
    const treffer = fahrzeugTreffer('Honda CB 500', QUELLE, 4);
    const cb = treffer.find((t) => t.titel === 'Honda CB 500')!;
    expect(cb.href).toMatch(/^\/motorradschluessel\/anfrage\?reihe=kraftrad-/);
    expect(cb.hinweis).toBe(REIHEN_HINWEIS.kraftrad);
  });

  it('lässt Krafträder weg, wenn die Rubrik nicht läuft', () => {
    const ohne = fahrzeugQuelle(BEIDE, zielMarken(MAKES), { kraftrad: false });
    expect(fahrzeugTreffer('Yamaha MT-07', ohne).some((t) => t.href.startsWith('/motorradschluessel'))).toBe(false);
  });

  it('schlägt zu allgemeinen Begriffen und Wortanfängen keine Fahrzeuge vor', () => {
    expect(fahrzeugTreffer('Tür', QUELLE)).toEqual([]);
    expect(fahrzeugTreffer('Schlüssel nachmachen', QUELLE)).toEqual([]);
    expect(fahrzeugTreffer('Fahrradschloss', QUELLE)).toEqual([]);
    expect(fahrzeugTreffer('g', QUELLE)).toEqual([]);
  });

  it('hält die Grenze ein und nennt nie einen Preis', () => {
    const alle = fahrzeugTreffer('Volkswagen', QUELLE);
    expect(alle.length).toBeGreaterThan(4);
    expect(fahrzeugTreffer('Volkswagen', QUELLE, 3)).toEqual(alle.slice(0, 3));
    expect(fahrzeugTreffer('Volkswagen', QUELLE, 0)).toEqual([]);
    for (const hinweis of Object.values(REIHEN_HINWEIS)) expect(hinweis).not.toMatch(/€|\d/);
  });
});

describe('ladeFahrzeugKataloge', () => {
  const pkw: KatalogEintrag[] = [{ id: 'muster-a', marke: 'Muster', reihe: 'A', sichtbar: true }];
  const rad: KatalogEintrag[] = [{ id: 'kraftrad-muster-b', marke: 'Muster', reihe: 'B', sichtbar: true, klasse: 'kraftrad' }];

  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('lädt beide Klassen einmal, ohne Suchbegriff in der Adresse', async () => {
    const fetchMock = vi.fn((adresse: string) =>
      Promise.resolve(new Response(JSON.stringify(adresse === KATALOG_ADRESSE.pkw ? pkw : rad), { status: 200 })),
    );
    vi.stubGlobal('fetch', fetchMock);
    const frisch = await import('./fahrzeuge');
    await expect(frisch.ladeFahrzeugKataloge()).resolves.toEqual([...pkw, ...rad]);
    await frisch.ladeFahrzeugKataloge();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls.map((c) => c[0]).sort()).toEqual([KATALOG_ADRESSE.pkw, KATALOG_ADRESSE.kraftrad].sort());
  });

  it('behält eine Klasse, wenn die andere fehlschlägt', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn((adresse: string) =>
        adresse === KATALOG_ADRESSE.pkw ? Promise.resolve(new Response(JSON.stringify(pkw), { status: 200 })) : Promise.reject(new TypeError('Netzfehler')),
      ),
    );
    const frisch = await import('./fahrzeuge');
    await expect(frisch.ladeFahrzeugKataloge()).resolves.toEqual(pkw);
  });

  it('gibt ohne Antwort keine Reihen und versucht es beim nächsten Mal erneut', async () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response('Fehler', { status: 500 })));
    vi.stubGlobal('fetch', fetchMock);
    const frisch = await import('./fahrzeuge');
    await expect(frisch.ladeFahrzeugKataloge()).resolves.toEqual([]);
    await frisch.ladeFahrzeugKataloge();
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });
});
