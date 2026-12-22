import { describe, expect, it } from 'vitest';

import { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } from '@/lib/festartikel';

import {
  PZ88_GEFAHRENFUNKTION,
  abPreisCents,
  abPreisFuerWahl,
  groessen,
  gueltigeWahl,
  istStartStand,
  kurzmass,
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

/* Auswahllogik der PZ88-Produktseite (A-124): Größe und Schließart, Preis je Auswahl, immer mit beidseitiger
 * Gefahrenfunktion (REQ-23), dazu der gemerkte Stand im Browser (REQ-35). */

const artikel = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
const VS = 'Verschiedenschließend';
const GS = 'Gleichschließend';
const g = (kurz: string) => groessen(artikel).find((x) => kurzmass(x) === kurz)!;

/** Derselbe Artikel, wie er im Backend mit einer Ausführung ohne Gefahrenfunktion stehen könnte. */
const mitOhne = {
  ...artikel,
  merkmale: artikel.merkmale!.map((m, i) => (i === 2 ? { ...m, werte: ['Ohne Gefahrenfunktion', ...m.werte] } : m)),
  varianten: [
    { id: 'pz88-31-31-vs-ohne', werte: [g('31/31'), VS, 'Ohne Gefahrenfunktion'], priceCents: 100 },
    ...artikel.varianten!,
  ],
};

describe('Auswahl', () => {
  it('startet ohne Größe mit Verschiedenschließend', () => {
    expect(startWahl(artikel)).toEqual({ groesse: null, schliessart: VS });
    expect(varianteZurWahl(artikel, startWahl(artikel))).toBeUndefined();
  });

  it('findet zu jeder vollständigen Wahl genau den Preis der Liste', () => {
    expect(varianteZurWahl(artikel, { groesse: g('31/31'), schliessart: VS })?.priceCents).toBe(2290);
    expect(varianteZurWahl(artikel, { groesse: g('31/31'), schliessart: GS })?.priceCents).toBe(2690);
    expect(varianteZurWahl(artikel, { groesse: g('31/31'), schliessart: GS })?.artikelnummer).toBe('BKS 8812');
  });

  it('führt jede Größe in beiden Schließarten, nur mit beidseitiger Gefahrenfunktion und nie mit 27 mm (REQ-23)', () => {
    expect(groessen(artikel)).toHaveLength(23);
    for (const groesse of groessen(artikel)) {
      expect(groesse).not.toMatch(/27/);
      for (const schliessart of [VS, GS]) {
        expect(varianteZurWahl(artikel, { groesse, schliessart })?.werte[2]).toBe(PZ88_GEFAHRENFUNKTION);
      }
    }
  });

  it('bietet eine im Backend gepflegte Ausführung ohne Gefahrenfunktion nicht an (REQ-23)', () => {
    expect(varianteZurWahl(mitOhne, { groesse: g('31/31'), schliessart: VS })?.id).toBe('pz88-31-31-vs-ngf');
    expect(abPreisCents(mitOhne)).toBe(2290);
    expect(preisTabelle(mitOhne)).toEqual(preisTabelle(artikel));
  });

  it('verwirft unbekannte Werte ohne Absturz', () => {
    expect(gueltigeWahl(artikel, { groesse: '99/99 mm', schliessart: 'x' })).toEqual(startWahl(artikel));
    expect(gueltigeWahl(artikel, { groesse: '27/31 mm (58 mm gesamt)', schliessart: GS })).toEqual({ groesse: null, schliessart: GS });
  });
});

describe('Preise', () => {
  it('nennt „ab“ den kleinsten Preis, auch je Schließart', () => {
    expect(abPreisCents(artikel)).toBe(2290);
    expect(abPreisFuerWahl(artikel, { schliessart: VS })).toBe(2290);
    expect(abPreisFuerWahl(artikel, { schliessart: GS })).toBe(2690);
  });

  it('baut die Tabelle mit 23 Zeilen und je zwei Preisen', () => {
    const tabelle = preisTabelle(artikel);
    expect(tabelle).toHaveLength(23);
    for (const zeile of tabelle) expect(Object.keys(zeile.preise)).toEqual([VS, GS]);
    expect(tabelle.find((z) => kurzmass(z.groesse) === '50/50')!.preise[VS]).toBe(4890);
  });
});

describe('Wahl in der Adresse', () => {
  it('schreibt und liest eine Wahl verlustfrei', () => {
    const wahl: Pz88Wahl = { groesse: g('35/45'), schliessart: GS };
    const p = wahlAlsParameter(artikel, wahl);
    expect(p.toString()).toBe('groesse=35-45&schliessart=2');
    expect(wahlAusParametern(artikel, p)).toEqual(wahl);
  });

  it('lässt Standardwerte weg und fällt bei Unsinn auf den Start zurück', () => {
    expect(wahlAlsParameter(artikel, startWahl(artikel)).toString()).toBe('');
    for (const q of ['groesse=../../etc&schliessart=0&gefahr=9', 'groesse=1-2&schliessart=-1', 'schliessart=1.5', 'groesse=%3Cscript%3E']) {
      expect(wahlAusParametern(artikel, new URLSearchParams(q))).toEqual(startWahl(artikel));
    }
  });

  it('liest alte Links: „gefahr“ entfällt, eine 27er-Größe führt zurück zur Größenwahl', () => {
    expect(wahlAusParametern(artikel, new URLSearchParams('groesse=35-45&gefahr=2'))).toEqual({ groesse: g('35/45'), schliessart: VS });
    expect(wahlAusParametern(artikel, new URLSearchParams('groesse=27-40&schliessart=2'))).toEqual({ groesse: null, schliessart: GS });
  });
});

describe('Gemerkter Stand im Browser (REQ-35)', () => {
  const stand: Pz88Stand = { wahl: { groesse: g('31/40'), schliessart: GS }, zusatz: 2, menge: 5 };

  it('schreibt und liest den Stand verlustfrei', () => {
    expect(standAusSpeicher(artikel, standAlsText(stand))).toEqual(stand);
    expect(istStartStand(artikel, stand)).toBe(false);
    expect(istStartStand(artikel, startStand(artikel))).toBe(true);
  });

  it.each([null, '', '{', 'null', '7', '"text"'])('kaputter Speicher %j ergibt keinen Stand', (roh) => {
    expect(standAusSpeicher(artikel, roh)).toBeNull();
  });

  it.each([
    [{ groesse: '27/31 mm (58 mm gesamt)', schliessart: 'x', zusatz: 11, menge: 21 }],
    [{ groesse: 5, schliessart: null, zusatz: -1, menge: 0 }],
    [{ zusatz: '2', menge: 1.5 }],
    [{}],
  ])('Angaben außerhalb des Angebots werden zum Startwert: %j', (daten) => {
    expect(standAusSpeicher(artikel, JSON.stringify(daten))).toEqual(startStand(artikel));
  });

  it('nimmt die Grenzwerte an: 20 Stück und 10 Zusatzschlüssel', () => {
    expect(standAusSpeicher(artikel, JSON.stringify({ zusatz: 10, menge: 20 }))).toMatchObject({ zusatz: 10, menge: 20 });
  });
});
