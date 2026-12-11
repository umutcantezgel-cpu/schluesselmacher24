import { describe, expect, it } from 'vitest';

import { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } from '@/lib/festartikel';

import {
  abPreisCents,
  abPreisFuerWahl,
  gefahrFuer,
  groessen,
  gueltigeWahl,
  hat27er,
  kurzmass,
  preisSchluessel,
  preisTabelle,
  startWahl,
  varianteZurWahl,
  wahlAlsParameter,
  wahlAusParametern,
  type Pz88Wahl,
} from './produkt';

/* Auswahllogik der PZ88-Produktseite (A-124): drei Felder, Preis je Auswahl, 27er nur ohne Gefahrenfunktion. */

const artikel = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const VS = 'Verschiedenschließend';
const GS = 'Gleichschließend';
const OHNE = 'Ohne Gefahrenfunktion';
const NGF = 'Mit beidseitiger Gefahrenfunktion';
const g = (kurz: string) => groessen(artikel).find((x) => kurzmass(x) === kurz)!;

describe('Auswahl', () => {
  it('startet ohne Größe mit Verschiedenschließend und ohne Gefahrenfunktion', () => {
    expect(startWahl(artikel)).toEqual({ groesse: null, schliessart: VS, gefahr: OHNE });
    expect(varianteZurWahl(artikel, startWahl(artikel))).toBeUndefined();
  });

  it('findet zu jeder vollständigen Wahl genau den Preis der Liste', () => {
    expect(varianteZurWahl(artikel, { groesse: g('31/31'), schliessart: VS, gefahr: OHNE })?.priceCents).toBe(2090);
    expect(varianteZurWahl(artikel, { groesse: g('31/31'), schliessart: GS, gefahr: NGF })?.priceCents).toBe(2690);
    expect(varianteZurWahl(artikel, { groesse: g('31/31'), schliessart: GS, gefahr: NGF })?.artikelnummer).toBe('BKS 8812');
  });

  it('bietet bei 27er-Größen nur „Ohne Gefahrenfunktion“ an', () => {
    for (const groesse of groessen(artikel)) {
      for (const s of [VS, GS]) {
        expect(gefahrFuer(artikel, groesse, s)).toEqual(hat27er(groesse) ? [OHNE] : [OHNE, NGF]);
      }
    }
    expect(gefahrFuer(artikel, null, VS)).toEqual([OHNE, NGF]);
  });

  it('stellt eine Gefahrenfunktion bei Wechsel auf eine 27er-Größe um und meldet das', () => {
    const vorher: Pz88Wahl = { groesse: g('31/40'), schliessart: GS, gefahr: NGF };
    expect(gueltigeWahl(artikel, vorher)).toEqual({ wahl: vorher, angepasst: false });
    const nachher = gueltigeWahl(artikel, { ...vorher, groesse: g('27/35') });
    expect(nachher.wahl).toEqual({ groesse: g('27/35'), schliessart: GS, gefahr: OHNE });
    expect(nachher.angepasst).toBe(true);
  });

  it('verwirft unbekannte Werte ohne Absturz', () => {
    const w = gueltigeWahl(artikel, { groesse: '99/99 mm', schliessart: 'x', gefahr: 'y' });
    expect(w.wahl).toEqual(startWahl(artikel));
  });
});

describe('Preise', () => {
  it('nennt „ab“ den kleinsten Preis, auch je Schließart und Gefahrenfunktion', () => {
    expect(abPreisCents(artikel)).toBe(1690);
    expect(abPreisFuerWahl(artikel, { schliessart: GS, gefahr: OHNE })).toBe(2090);
    expect(abPreisFuerWahl(artikel, { schliessart: VS, gefahr: NGF })).toBeGreaterThan(1690);
  });

  it('baut die Tabelle mit 29 Zeilen; 27er ohne Preis für die Gefahrenfunktion', () => {
    const tabelle = preisTabelle(artikel);
    expect(tabelle).toHaveLength(29);
    const z27 = tabelle.find((z) => kurzmass(z.groesse) === '27/27')!;
    expect(Object.keys(z27.preise).sort()).toEqual([preisSchluessel(GS, OHNE), preisSchluessel(VS, OHNE)].sort());
    const z50 = tabelle.find((z) => kurzmass(z.groesse) === '50/50')!;
    expect(Object.keys(z50.preise)).toHaveLength(4);
    const summe = tabelle.reduce((n, z) => n + Object.keys(z.preise).length, 0);
    expect(summe).toBe(104);
  });
});

describe('Wahl in der Adresse', () => {
  it('schreibt und liest eine Wahl verlustfrei', () => {
    const wahl: Pz88Wahl = { groesse: g('35/45'), schliessart: GS, gefahr: NGF };
    const p = wahlAlsParameter(artikel, wahl);
    expect(p.toString()).toBe('groesse=35-45&schliessart=2&gefahr=2');
    expect(wahlAusParametern(artikel, p)).toEqual(wahl);
  });

  it('lässt Standardwerte weg und fällt bei Unsinn auf den Start zurück', () => {
    expect(wahlAlsParameter(artikel, startWahl(artikel)).toString()).toBe('');
    for (const q of ['groesse=../../etc&schliessart=0&gefahr=9', 'groesse=1-2&schliessart=-1', 'schliessart=1.5', 'groesse=%3Cscript%3E']) {
      expect(wahlAusParametern(artikel, new URLSearchParams(q))).toEqual(startWahl(artikel));
    }
  });

  it('korrigiert eine unmögliche Kombination aus der Adresse (27er mit Gefahrenfunktion)', () => {
    expect(wahlAusParametern(artikel, new URLSearchParams('groesse=27-40&gefahr=2'))).toEqual({
      groesse: g('27/40'),
      schliessart: VS,
      gefahr: OHNE,
    });
  });
});
