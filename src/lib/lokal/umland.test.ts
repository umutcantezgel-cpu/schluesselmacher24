import { describe, expect, it } from 'vitest';

import { ortsstammLesen } from '../orte/dateien';
import { ortsstammIndex } from '../orte/index-stamm';

import { abbilden, beschriften, richtung, ueberlappt, type Rechteck } from './karte';
import { gemeindeKoordinate, luftlinieKm, umlandBerechnen, werkstattKoordinate, werkstattSpanne } from './umland';

/*
 * Umland und Entfernungen aus dem echten Ortsstamm (Destatis, GeoNames): Luftlinie, keine Fahrzeit. Köln als Pilot;
 * erwartete Orte und Kreise sind am Gemeindeverzeichnis nachgesehen.
 */

const STAMM = ortsstammIndex(await ortsstammLesen());
const KOELN = STAMM.gemeinde('05315000')!;
const WERKSTATT = werkstattKoordinate(STAMM, '35576');

describe('Entfernung Köln zur Werkstatt', () => {
  it('Luftlinie in ganzen Kilometern', () => {
    expect(KOELN.name).toMatch(/^Köln/);
    expect(luftlinieKm(WERKSTATT, gemeindeKoordinate(KOELN))).toBe(118);
  });

  it('ohne Koordinate keine Zahl', () => {
    expect(luftlinieKm(null, gemeindeKoordinate(KOELN))).toBeNull();
    expect(werkstattKoordinate(STAMM, '00000')).toBeNull();
  });
});

describe('Umland Köln (30 km, ab 50.000 Einwohnern)', () => {
  const umland = umlandBerechnen(STAMM, KOELN, WERKSTATT, 30, 50_000);
  const orte = umland.flatMap((kreis) => kreis.orte);

  it('ohne Köln selbst, alle im Radius und über der Schwelle', () => {
    expect(orte.some((ort) => ort.schluessel === KOELN.schluessel)).toBe(false);
    for (const ort of orte) {
      expect(ort.kmZurStadt, ort.name).toBeLessThanOrEqual(30);
      expect(ort.einwohner, ort.name).toBeGreaterThanOrEqual(50_000);
      expect(ort.kmZurWerkstatt, ort.name).not.toBeNull();
    }
  });

  it('nennt Nachbarstädte nach Kreis, kreisfreie Städte als eigene Gruppe', () => {
    const namen = orte.map((ort) => ort.name.split(',')[0]);
    expect(namen).toEqual(expect.arrayContaining(['Leverkusen', 'Bonn', 'Hürth', 'Bergisch Gladbach']));
    const leverkusen = umland.find((kreis) => kreis.orte.some((ort) => ort.name.startsWith('Leverkusen')));
    expect(leverkusen).toMatchObject({ kreisfrei: true, bezeichnung: 'Kreisfreie Stadt' });
    const huerth = umland.find((kreis) => kreis.orte.some((ort) => ort.name.startsWith('Hürth')));
    expect(huerth).toMatchObject({ kreisfrei: false, name: 'Rhein-Erft-Kreis' });
  });

  it('Gruppen und Orte nach Entfernung', () => {
    for (const kreis of umland) {
      const km = kreis.orte.map((ort) => ort.kmZurStadt);
      expect(km).toEqual([...km].sort((a, b) => a - b));
    }
    const erste = umland.map((kreis) => kreis.orte[0].kmZurStadt);
    expect(erste).toEqual([...erste].sort((a, b) => a - b));
  });

  it('Spanne der Werkstatt-Entfernungen', () => {
    expect(werkstattSpanne([{ kmZurWerkstatt: 122 }, { kmZurWerkstatt: 139 }])).toBe('122 bis 139 km');
    expect(werkstattSpanne([{ kmZurWerkstatt: 97 }])).toBe('97 km');
    expect(werkstattSpanne([{ kmZurWerkstatt: null }])).toBeNull();
  });
});

describe('Zeichnung des Umlands', () => {
  const bezug = gemeindeKoordinate(KOELN)!;
  const abbildung = { mitte: { x: 180, y: 150 }, massstab: 100 / 30, bezug };

  it('die Stadtmitte liegt in der Mitte, Norden oben, Osten rechts', () => {
    expect(abbilden(abbildung, bezug)).toEqual({ x: 180, y: 150 });
    const nord = abbilden(abbildung, { breite: bezug.breite + 0.1, laenge: bezug.laenge });
    const ost = abbilden(abbildung, { breite: bezug.breite, laenge: bezug.laenge + 0.1 });
    expect(nord.y).toBeLessThan(150);
    expect(ost.x).toBeGreaterThan(180);
  });

  it('die Werkstatt liegt von Köln aus im Osten und etwas südlich', () => {
    const u = richtung(bezug, WERKSTATT!)!;
    expect(u.x).toBeGreaterThan(0.8);
    expect(u.y).toBeGreaterThan(0);
    expect(Math.hypot(u.x, u.y)).toBeCloseTo(1, 6);
  });

  it('Beschriftungen überlappen nicht und bleiben in der Fläche; ohne Platz entfällt eine', () => {
    const schrift = 16;
    const belegt: Rechteck[] = [{ x: 250, y: 100, breite: 100, hoehe: 40 }];
    const gesetzt = beschriften(
      [
        { text: 'Köln', punkt: { x: 180, y: 150 } },
        { text: 'Leverkusen', punkt: { x: 190, y: 152 } },
        { text: 'Bonn', punkt: { x: 260, y: 120 } },
        { text: 'Randort', punkt: { x: 356, y: 4 } },
      ],
      { breite: 360, hoehe: 300 },
      schrift,
      belegt,
    );
    const kaesten = gesetzt.map((b) => {
      const breite = b.text.length * schrift * 0.6;
      return { x: b.anker === 'start' ? b.x : b.x - breite, y: b.y - schrift * 0.8, breite, hoehe: schrift };
    });
    for (const [i, a] of kaesten.entries()) {
      expect(a.x).toBeGreaterThanOrEqual(0);
      expect(a.x + a.breite).toBeLessThanOrEqual(360);
      for (const b of [...kaesten.slice(i + 1), ...belegt]) expect(ueberlappt(a, b, 0)).toBe(false);
    }
    expect(gesetzt.map((b) => b.text)).not.toContain('Randort');
    expect(gesetzt[0]).toMatchObject({ text: 'Köln', anker: 'start' });
  });
});
