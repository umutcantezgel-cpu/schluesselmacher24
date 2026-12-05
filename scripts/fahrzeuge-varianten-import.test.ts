import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { BAUGLEICH, besteReihe, KRAFTSTOFFE, pkwVarianten, variantenDatei } from './fahrzeuge-varianten-import.mjs';
import { FZ2_QUELLE, reihenSchluessel } from './fahrzeuge-import-fz2.mjs';
import type { FahrzeugReihe } from '../src/lib/types';

/* Erfundene Bestände und Typschlüssel (G4), echte Handelsnamen und Kürzel wie in FZ 2.2. */
const KOPF = {
  B: 'Hersteller\r\n', C: 'Handelsname', D: 'Typ-Schl.-Nr.', E: 'kW', F: 'Kraftstoffart', G: 'Allrad', H: 'Aufbauart', I: 'Insgesamt', J: 'Und zwar',
};
const zeile = (c: string | undefined, d: string, kw: string, k: string, i: string, extra: Record<string, string> = {}) => ({
  ...(c ? { C: c } : {}), D: d, E: kw, F: k, G: '', H: '', I: i, J: '-', ...extra,
});
const reihe = (marke: string, name: string, quelle = 'FZ 12') => ({
  id: `${marke}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), klasse: 'pkw', marke, reihe: name, quelle, klonbar: 'unbekannt', gehaeuse: 'unbekannt', leistungen: [], sichtbar: true,
});

const blatt = [
  KOPF,
  { J: 'Wohnmobile' },
  { B: 'VOLVO (S)', ...zeile('XC60', 'AA1', '140', 'D', '10', { G: 'A' }) },
  zeile('S60', 'AA2', '110', 'B', '5'),
  zeile('V60 Cross Country', 'AA3', '140', 'H', '3', { G: 'A' }),
  { C: 'ZUSAMMEN', I: '18' },
  { B: 'FORD (D)', ...zeile('TRANSIT CUSTOM', 'BB1', '96', 'D', '7') },
  zeile('TRANSIT', 'BB2', '96', 'D', '4'),
  zeile(undefined, 'BB2', '96', 'D', '2'),
  { C: 'ZUSAMMEN', I: '13' },
  { B: 'RENAULT (F)', ...zeile('DUSTER', 'CC1', '84', 'B', '6') },
  zeile('Roadster', 'CC2', '50', 'E', '1'),
  { C: 'ZUSAMMEN', I: '7' },
  { B: 'JAGUAR LAND ROVER (UK)', ...zeile('Discovery Sport', 'DD1', '110', 'D', '8', { G: 'A' }) },
  zeile('F-PACE', 'DD2', '184', 'B', '2', { G: 'A' }),
  { C: 'ZUSAMMEN', I: '10' },
  { B: 'BMW', ...zeile('320D CABRIO', 'EE1', '135', 'D', '4', { H: 'C' }) },
  zeile('X Reihe', 'EE2', '140', 'D', '9'),
  { C: 'ZUSAMMEN', I: '13' },
  { B: 'INSGESAMT', I: '61' },
];
const katalog = [
  reihe('Volvo', 'XC60'), reihe('Volvo', '60'), reihe('Ford', 'Transit'), reihe('Ford', 'Transit Custom'), reihe('Dacia', 'Duster'),
  reihe('Smart', 'Roadster'), reihe('Land Rover', 'Discovery'), reihe('Land Rover', 'Discovery Sport'), reihe('BMW', '3er'),
  reihe('BMW', 'X1'), reihe('BMW', 'X3'), reihe('Opel', 'Corsa', FZ2_QUELLE),
];

describe('Varianten aus FZ 2.2', () => {
  type Reihe = { n: string[]; v: Array<[string, number | null, string, number, number, number, number]> };
  const { reihen, zaehler } = pkwVarianten(blatt, katalog) as { reihen: Record<string, Reihe>; zaehler: { ohneReihe: string[]; ohneMarke: string[] } };
  const tsn = (id: string) => (reihen[id]?.v ?? []).map((v) => v[0]);

  it('ordnet nach dem längsten Namen zu: XC60 nicht zu Volvo 60, Transit Custom nicht zu Transit', () => {
    expect(tsn('volvo-xc60')).toEqual(['AA1']);
    expect(tsn('volvo-60')).toEqual(['AA2', 'AA3']);
    expect(tsn('ford-transit-custom')).toEqual(['BB1']);
    expect(tsn('ford-transit')).toEqual(['BB2']);
  });

  it('übernimmt Leistung, Kraftstoff, Allrad, Cabriolet und Bestand; gleiche Typzeilen werden addiert', () => {
    expect(reihen['volvo-xc60'].v[0]).toEqual(['AA1', 140, 'D', 1, 0, 10, 0]);
    expect(reihen['ford-transit'].v[0]).toEqual(['BB2', 96, 'D', 0, 0, 6, 0]);
    expect(reihen['bmw-3er'].v[0]).toEqual(['EE1', 135, 'D', 0, 1, 4, 0]);
    expect(reihen['volvo-60'].n).toEqual(['S60', 'V60 Cross Country']);
  });

  it('ordnet baugleiche Modelle nur bei belegten Herstellern einer anderen Marke zu, nie über ein allgemeines Wort', () => {
    expect(BAUGLEICH['RENAULT (F)']).toContain('Dacia');
    expect(tsn('dacia-duster')).toEqual(['CC1']);
    expect(tsn('smart-roadster')).toEqual([]);
    expect(zaehler.ohneReihe).toContain('RENAULT (F): Roadster → Renault');
  });

  it('ordnet Hersteller mehrerer Marken nur bei eindeutigem Namen zu und rät nicht bei „X Reihe“', () => {
    expect(tsn('land-rover-discovery-sport')).toEqual(['DD1']);
    expect(tsn('land-rover-discovery')).toEqual([]);
    expect(zaehler.ohneMarke).toContain('JAGUAR LAND ROVER (UK): F-PACE');
    expect(tsn('bmw-x1')).toEqual([]);
    expect(zaehler.ohneReihe).toContain('BMW: X Reihe → BMW');
  });

  it('bricht bei unbekannten Kürzeln ab, statt zu deuten', () => {
    const falsch = blatt.map((z) => ('D' in z && z.D === 'AA2' ? { ...z, F: 'X' } : z));
    expect(() => pkwVarianten(falsch, katalog)).toThrow(/Kraftstoffart „X“/);
  });

  it('wählt bei mehreren Treffern den genauen, sonst den längsten Schlüssel', () => {
    const liste = reihenSchluessel([reihe('Volvo', '60'), reihe('Volvo', 'XC60')]);
    expect(besteReihe(['XC60 T8'], [], liste)?.reihe).toBe('XC60');
    expect(besteReihe(['S 60'], [], liste)?.reihe).toBe('60');
    expect(besteReihe(['Polo'], [], liste)).toBeUndefined();
  });
});

describe('content/fahrzeugvarianten.json', () => {
  const datei = JSON.parse(readFileSync(new URL('../content/fahrzeugvarianten.json', import.meta.url), 'utf8'));
  const katalog: FahrzeugReihe[] = JSON.parse(readFileSync(new URL('../content/fahrzeugkatalog.json', import.meta.url), 'utf8'));
  const pkw = new Set(katalog.filter((r) => (r.klasse ?? 'pkw') === 'pkw').map((r) => r.id));

  it('trägt Quelle und Spalten und nur Reihen des Katalogs mit gültigen Kürzeln', () => {
    expect(datei.quelle).toBe(FZ2_QUELLE);
    expect(Object.keys(variantenDatei({}))).toEqual(Object.keys(datei));
    for (const [id, r] of Object.entries<{ n: string[]; v: Array<[string, number | null, string, number, number, number, number]> }>(datei.reihen)) {
      expect(pkw.has(id), id).toBe(true);
      expect(r.v.length).toBeGreaterThan(0);
      for (const [typ, kw, kraftstoff, allrad, cabrio, bestand, name] of r.v) {
        expect(typeof typ).toBe('string');
        expect(kw === null || (Number.isInteger(kw) && kw > 0)).toBe(true);
        expect(Object.hasOwn(KRAFTSTOFFE, kraftstoff)).toBe(true);
        expect([0, 1]).toContain(allrad);
        expect([0, 1]).toContain(cabrio);
        expect(bestand).toBeGreaterThan(0);
        expect(r.n[name]).toBeTruthy();
      }
    }
  });

  it('deckt die meistgefahrenen Reihen ab (Golf, 3er, C-Klasse, XC60)', () => {
    for (const id of ['volkswagen-golf', 'bmw-3er', 'mercedes-benz-c-klasse', 'volvo-xc60', 'land-rover-discovery-sport']) {
      expect(datei.reihen[id]?.v.length, id).toBeGreaterThan(0);
    }
  });
});
