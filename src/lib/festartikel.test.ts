import { describe, expect, it } from 'vitest';

import roh from '../../content/festartikel.json';
import { BKS_PZ88_ARTIKEL_ID, EIGENE_ARTIKELSEITEN, FESTARTIKEL, ladeFestartikel, mitFestartikeln } from './festartikel';
import { artikelVerfuegbarkeit } from './varianten';

/*
 * Festartikel (A-124): Daten aus content/festartikel.json, geprüft beim Laden.
 * BKS PZ88 nach Shopvorgabe und Preisliste vom 10.12.2026: 29 Größen, VS/GS, ohne/mit beidseitiger
 * Gefahrenfunktion; bei 27-mm-Maßen nur „Ohne Gefahrenfunktion“ → 104 Varianten.
 */

const pz88 = () => FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const kopie = () => JSON.parse(JSON.stringify(roh)) as { artikel: Record<string, unknown>[] };

describe('BKS PZ88 als Festartikel', () => {
  it('hat die drei Auswahlfelder in der Reihenfolge der Vorgabe', () => {
    expect(pz88().merkmale!.map((m) => m.name)).toEqual(['Zylindergröße', 'Schließart', 'Gefahrenfunktion']);
    expect(pz88().merkmale![1].werte).toEqual(['Verschiedenschließend', 'Gleichschließend']);
    expect(pz88().merkmale![2].werte).toEqual(['Ohne Gefahrenfunktion', 'Mit beidseitiger Gefahrenfunktion']);
  });

  it('führt 29 Größen von 27/27 bis 50/50 mit richtiger Gesamtlänge', () => {
    const groessen = pz88().merkmale![0].werte;
    expect(groessen).toHaveLength(29);
    expect(groessen[0]).toBe('27/27 mm (54 mm gesamt)');
    expect(groessen.at(-1)).toBe('50/50 mm (100 mm gesamt)');
    for (const g of groessen) {
      const [, a, i, gesamt] = /^(\d+)\/(\d+) mm \((\d+) mm gesamt\)$/.exec(g)!;
      expect(Number(a) + Number(i)).toBe(Number(gesamt));
      expect(Number(a)).toBeLessThanOrEqual(Number(i));
    }
  });

  it('hat 104 Varianten: 27er nur ohne Gefahrenfunktion, alle übrigen in vier Ausführungen', () => {
    const v = pz88().varianten!;
    expect(v).toHaveLength(104);
    for (const g of pz88().merkmale![0].werte) {
      const zur = v.filter((x) => x.werte[0] === g);
      const ist27 = g.startsWith('27/');
      expect(zur).toHaveLength(ist27 ? 2 : 4);
      if (ist27) expect(zur.every((x) => x.werte[2] === 'Ohne Gefahrenfunktion')).toBe(true);
    }
  });

  it('nennt Modellnummer, Preis und Kennung je Variante passend zur Ausführung', () => {
    for (const v of pz88().varianten!) {
      expect(v.priceCents).toBeGreaterThan(0);
      expect(v.artikelnummer).toBe(v.werte[2] === 'Ohne Gefahrenfunktion' ? 'BKS 8800' : 'BKS 8812');
      const [a, i] = v.werte[0].split(' ')[0].split('/');
      const s = v.werte[1] === 'Gleichschließend' ? 'gs' : 'vs';
      const g = v.werte[2] === 'Ohne Gefahrenfunktion' ? 'ohne' : 'ngf';
      expect(v.id).toBe(`pz88-${a}-${i}-${s}-${g}`);
    }
  });

  it('übernimmt Stichproben der Preisliste genau (Cent)', () => {
    const preis = (id: string) => pz88().varianten!.find((v) => v.id === id)?.priceCents;
    expect(preis('pz88-27-27-vs-ohne')).toBe(1690);
    expect(preis('pz88-27-27-gs-ohne')).toBe(2090);
    expect(preis('pz88-31-31-gs-ngf')).toBe(2290);
    expect(preis('pz88-35-35-gs-ohne')).toBe(2890);
    expect(preis('pz88-27-27-vs-ngf')).toBeUndefined();
  });

  it('ist bestellbar, Versandklasse Zylinder, Hersteller mit Produktsicherheitsangaben', () => {
    const a = pz88();
    expect(artikelVerfuegbarkeit(a)).toBe('lieferbar');
    expect(a.shippingClass).toBe('zylinder');
    expect(a.manufacturer).toBe('BKS');
    expect(a.gpsr?.manufacturerName).toBe('BKS GmbH');
    expect(a.example).toBe(false);
    expect(EIGENE_ARTIKELSEITEN[a.slug as keyof typeof EIGENE_ARTIKELSEITEN]).toBe('/bks-pz-88');
  });
});

describe('Festartikel: Prüfung beim Laden', () => {
  it('alle Festartikel haben eindeutige Kennung und Slug', () => {
    expect(new Set(FESTARTIKEL.map((a) => a.id)).size).toBe(FESTARTIKEL.length);
    expect(new Set(FESTARTIKEL.map((a) => a.slug)).size).toBe(FESTARTIKEL.length);
  });

  it('Artikel „auf Anfrage“ tragen keinen Preis und sind nicht bestellbar', () => {
    for (const a of FESTARTIKEL.filter((x) => x.availability === 'auf-anfrage')) {
      expect(a.priceCents).toBe(0);
      expect(artikelVerfuegbarkeit(a)).toBe('auf-anfrage');
    }
  });

  it('weist doppelte Varianten-Kombinationen ab', () => {
    const d = kopie();
    const v = (d.artikel[0].varianten as Record<string, unknown>[])!;
    v.push({ ...v[0], id: 'pz88-doppelt' });
    expect(() => ladeFestartikel(d)).toThrow();
  });

  it('weist Werte ab, die es im Merkmal nicht gibt', () => {
    const d = kopie();
    const v = (d.artikel[0].varianten as { werte: string[] }[])!;
    v[0].werte = ['99/99 mm (198 mm gesamt)', v[0].werte[1], v[0].werte[2]];
    expect(() => ladeFestartikel(d)).toThrow();
  });

  it('weist einen Preis bei „auf Anfrage“ ab', () => {
    const d = kopie();
    d.artikel[0] = { ...d.artikel[0], availability: 'auf-anfrage', priceCents: 1990, merkmale: undefined, varianten: undefined };
    expect(() => ladeFestartikel(d)).toThrow();
  });

  it('ein gepflegter Artikel gleicher Kennung geht dem Festartikel vor', () => {
    const gepflegt = [{ id: BKS_PZ88_ARTIKEL_ID, slug: 'anders', name: 'gepflegt' }];
    const zusammen = mitFestartikeln(gepflegt, FESTARTIKEL);
    expect(zusammen.filter((a) => a.id === BKS_PZ88_ARTIKEL_ID)).toEqual([gepflegt[0]]);
    expect(zusammen).toHaveLength(FESTARTIKEL.length);
  });
});

describe('Herstellerartikel auf Anfrage (A-124)', () => {
  const anfrage = () => FESTARTIKEL.filter((a) => a.availability === 'auf-anfrage');
  const hersteller = new Set(['bks', 'abus', 'burg-waechter']);

  it('führt Artikel von BKS, ABUS und BURG-WÄCHTER ohne Preis und ohne Varianten', () => {
    expect(anfrage().length).toBeGreaterThanOrEqual(15);
    for (const id of hersteller) expect(anfrage().some((a) => a.manufacturerId === id)).toBe(true);
    for (const a of anfrage()) {
      expect(hersteller.has(a.manufacturerId ?? '')).toBe(true);
      expect(a.priceCents).toBe(0);
      expect(a.varianten ?? []).toEqual([]);
      expect(a.description).toContain('auf Anfrage');
    }
  });

  it('zeigt keine Herstellerbilder und keinen Partner- oder Händleranschein', () => {
    for (const a of anfrage()) {
      expect(a.gallery).toEqual([]);
      expect(JSON.stringify(a)).not.toMatch(/partner|vertragshändler|autorisiert|offizieller händler|https?:\/\//i);
    }
  });
});
