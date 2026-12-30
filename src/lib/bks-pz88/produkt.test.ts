import { describe, expect, it } from 'vitest';

import { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } from '@/lib/festartikel';

import {
  PZ88_GEFAHRENFUNKTION,
  abPreisCents,
  abPreisFuerWahl,
  gefahrFuer,
  groessen,
  gueltigeWahl,
  hat27er,
  istStartStand,
  kurzmass,
  preisSchluessel,
  preisTabelle,
  standAlsText,
  standAusSpeicher,
  startStand,
  startWahl,
  varianteZurWahl,
  wahlAlsParameter,
  wahlAusParametern,
  type Pz88Stand,
  type Pz88Wahl,
} from './produkt';

/* Auswahllogik der PZ88-Produktseite (A-124): Größe, Schließart und Gefahrenfunktion, Preis je Auswahl, 27 mm nur
 * ohne Gefahrenfunktion (Vorgabe vom 30.12.2026), dazu der gemerkte Stand im Browser (REQ-35). */

const artikel = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const VS = 'Verschiedenschließend';
const GS = 'Gleichschließend';
const g = (kurz: string) => groessen(artikel).find((x) => kurzmass(x) === kurz)!;

const OHNE = 'Ohne Gefahrenfunktion';
const MIT = PZ88_GEFAHRENFUNKTION;

describe('Auswahl', () => {
  it('startet ohne Größe mit Verschiedenschließend und ohne Gefahrenfunktion', () => {
    expect(startWahl(artikel)).toEqual({ groesse: null, schliessart: VS, gefahr: OHNE });
    expect(varianteZurWahl(artikel, startWahl(artikel))).toBeUndefined();
  });

  it('findet zu jeder vollständigen Wahl genau den Preis der Liste', () => {
    const variante = (kurz: string, schliessart: string, gefahr: string) =>
      varianteZurWahl(artikel, { groesse: g(kurz), schliessart, gefahr });
    expect(variante('31/31', VS, OHNE)?.priceCents).toBe(2090);
    expect(variante('31/31', VS, MIT)?.priceCents).toBe(2290);
    expect(variante('31/31', GS, OHNE)?.priceCents).toBe(2490);
    expect(variante('31/31', GS, MIT)?.priceCents).toBe(2690);
    expect(variante('31/31', GS, MIT)?.artikelnummer).toBe('BKS 8812');
    expect(variante('31/31', GS, OHNE)?.artikelnummer).toBe('BKS 8800');
  });

  it('bietet bei den sechs Größen mit 27 mm nur „Ohne Gefahrenfunktion“ an, sonst beides', () => {
    expect(groessen(artikel)).toHaveLength(29);
    expect(groessen(artikel).filter(hat27er)).toHaveLength(6);
    for (const groesse of groessen(artikel)) {
      for (const schliessart of [VS, GS]) {
        const moeglich = gefahrFuer(artikel, groesse, schliessart);
        expect(moeglich, groesse).toEqual(hat27er(groesse) ? [OHNE] : [OHNE, MIT]);
        for (const gefahr of moeglich) expect(varianteZurWahl(artikel, { groesse, schliessart, gefahr })).toBeDefined();
      }
    }
    expect(gefahrFuer(artikel, null, VS)).toEqual([OHNE, MIT]);
  });

  it('stellt eine Gefahrenfunktion um, die es zur Größe nicht gibt, und verwirft unbekannte Werte', () => {
    expect(gueltigeWahl(artikel, { groesse: g('27/31'), schliessart: GS, gefahr: MIT })).toEqual({ groesse: g('27/31'), schliessart: GS, gefahr: OHNE });
    expect(gueltigeWahl(artikel, { groesse: '99/99 mm', schliessart: 'x', gefahr: 'x' })).toEqual(startWahl(artikel));
  });
});

describe('Preise', () => {
  it('nennt „ab“ den kleinsten Preis, auch je Schließart und Gefahrenfunktion', () => {
    expect(abPreisCents(artikel)).toBe(1690);
    expect(abPreisFuerWahl(artikel, { schliessart: VS, gefahr: OHNE })).toBe(1690);
    expect(abPreisFuerWahl(artikel, { schliessart: VS, gefahr: MIT })).toBe(2290);
    expect(abPreisFuerWahl(artikel, { schliessart: GS, gefahr: MIT })).toBe(2690);
  });

  it('baut die Tabelle mit 29 Zeilen und zusammen 104 Preisen', () => {
    const tabelle = preisTabelle(artikel);
    expect(tabelle).toHaveLength(29);
    expect(tabelle.flatMap((z) => Object.values(z.preise))).toHaveLength(104);
    const zeile = (kurz: string) => tabelle.find((z) => kurzmass(z.groesse) === kurz)!.preise;
    expect(zeile('50/50')[preisSchluessel(VS, MIT)]).toBe(4890);
    expect(zeile('27/50')).toEqual({ [preisSchluessel(VS, OHNE)]: 2690, [preisSchluessel(GS, OHNE)]: 3090 });
  });
});

describe('Wahl in der Adresse', () => {
  it('schreibt und liest eine Wahl verlustfrei', () => {
    const wahl: Pz88Wahl = { groesse: g('35/45'), schliessart: GS, gefahr: MIT };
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

  it('liest eine 27er-Größe mit gewünschter Gefahrenfunktion als „Ohne“', () => {
    expect(wahlAusParametern(artikel, new URLSearchParams('groesse=27-40&gefahr=2'))).toEqual({ groesse: g('27/40'), schliessart: VS, gefahr: OHNE });
  });
});

describe('Gemerkter Stand im Browser (REQ-35)', () => {
  const stand: Pz88Stand = { wahl: { groesse: g('31/40'), schliessart: GS, gefahr: MIT }, zusatz: 2, menge: 5 };

  it('schreibt und liest den Stand verlustfrei', () => {
    expect(standAusSpeicher(artikel, standAlsText(stand))).toEqual(stand);
    expect(istStartStand(artikel, stand)).toBe(false);
    expect(istStartStand(artikel, startStand(artikel))).toBe(true);
  });

  it.each([null, '', '{', 'null', '7', '"text"'])('kaputter Speicher %j ergibt keinen Stand', (roh) => {
    expect(standAusSpeicher(artikel, roh)).toBeNull();
  });

  it.each([
    [{ groesse: '99/31 mm (130 mm gesamt)', schliessart: 'x', gefahr: 'x', zusatz: 11, menge: 21 }],
    [{ groesse: 5, schliessart: null, gefahr: null, zusatz: -1, menge: 0 }],
    [{ gefahr: 7, zusatz: '2', menge: 1.5 }],
  ])('Angaben außerhalb des Angebots werden zum Startwert: %j', (daten) => {
    expect(standAusSpeicher(artikel, JSON.stringify(daten))).toEqual(startStand(artikel));
  });

  it('behält bei Ständen ohne Angabe die Gefahrenfunktion, die damals immer dabei war', () => {
    const alt = JSON.stringify({ groesse: g('31/40'), schliessart: GS, zusatz: 2, menge: 5 });
    expect(standAusSpeicher(artikel, alt)).toEqual(stand);
  });

  it('nimmt die Grenzwerte an: 20 Stück und 10 Zusatzschlüssel', () => {
    expect(standAusSpeicher(artikel, JSON.stringify({ zusatz: 10, menge: 20 }))).toMatchObject({ zusatz: 10, menge: 20 });
  });
});
