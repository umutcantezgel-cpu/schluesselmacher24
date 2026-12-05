import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import {
  anzeigeName,
  arbeiteGenerationenEin,
  bauzeitraum,
  deutscheBezeichnung,
  generationenAusWikidata,
  istGenerationsRest,
  istStarkeGeneration,
  jahrAus,
  kennungAus,
  leseWikidata,
  literal,
  ordneNachFolge,
  QUELLE_PRAEFIX,
  restNachReihe,
} from './fahrzeuge-wikidata-import.mjs';
import type { FahrzeugReihe } from '../src/lib/types';

const E = (q: string) => `<http://www.wikidata.org/entity/${q}>`;
const P = (p: string) => `<http://www.wikidata.org/prop/direct/${p}>`;
const MODELL = 'Q3231690';
const tsv = (kopf: string, zeilen: string[][]) => [kopf, ...zeilen.map((z) => z.join('\t'))].join('\n');

/*
 * Kleiner, erfundener Ausschnitt in der Form der QLever-Antworten (G4): eine Modellreihe „Testwagen“ mit drei
 * Generationen als Teile der Reihe (P179), ein Einzelmodell „Testwagen II“ ohne Folge und ohne Bauzeit (eigenes
 * Modell), ein Rallyeauto „Testwagen S4“, ein Nachfolger mit dem Namen einer anderen Reihe der Marke.
 */
const roh = {
  a: tsv('?m\t?typ\t?de\t?en', [
    [E('Q10'), E('Q59773381'), '"Testmarke Testwagen"@de', ''],
    [E('Q11'), E(MODELL), '"Testmarke Testwagen A"@de', ''],
    [E('Q12'), E(MODELL), '"Testmarke Testwagen B"@de', ''],
    [E('Q13'), E(MODELL), '', '"Testmarke Testwagen (third generation)"@en'],
    [E('Q14'), E(MODELL), '"Testmarke Testwagen II"@de', ''],
    [E('Q15'), E(MODELL), '"Testmarke Testwagen S4"@de', ''],
    [E('Q16'), E(MODELL), '"Testmarke Kombiwagen (K1)"@de', ''],
  ]),
  b: tsv('?m\t?p\t?o', [
    [E('Q11'), P('P179'), E('Q10')],
    [E('Q12'), P('P179'), E('Q10')],
    [E('Q13'), P('P179'), E('Q10')],
    [E('Q11'), P('P156'), E('Q12')],
    [E('Q12'), P('P156'), E('Q13')],
    [E('Q13'), P('P156'), E('Q16')],
    ...['Q11', 'Q12', 'Q13', 'Q14', 'Q15', 'Q16'].map((q) => [E(q), P('P176'), E('Q99')]),
    ...['Q11', 'Q12', 'Q13', 'Q14', 'Q15', 'Q16'].map((q) => [E(q), P('P31'), E(MODELL)]),
  ]),
  c: tsv('?m\t?prop\t?d', [
    [E('Q11'), P('P571'), '1990-01-01T00:00:00Z'],
    [E('Q11'), P('P576'), '1998-01-01T00:00:00Z'],
    [E('Q12'), P('P571'), '1998-01-01T00:00:00Z'],
    [E('Q15'), P('P571'), '1985-01-01T00:00:00Z'],
  ]),
  d: tsv('?m\t?prop\t?q\t?d', []),
  e: tsv('?b\t?de\t?en', [[E('Q99'), '"Testmarke"@de', '']]),
};
const reihe = (name: string): FahrzeugReihe => ({
  id: `testmarke-${name.toLowerCase()}`, klasse: 'pkw', marke: 'Testmarke', reihe: name, quelle: 'Test', klonbar: 'unbekannt', gehaeuse: 'unbekannt', leistungen: [], sichtbar: true,
});

describe('Wikidata-Bausteine', () => {
  it('liest Kennungen, Literale und Jahre aus dem TSV', () => {
    expect(kennungAus(E('Q247'))).toBe('Q247');
    expect(kennungAus(P('P179'))).toBe('P179');
    expect(literal('"VW Golf VII"@de')).toBe('VW Golf VII');
    expect(literal('')).toBeNull();
    expect(jahrAus('2012-01-01T00:00:00Z')).toBe(2012);
    expect(jahrAus('"1850-01-01T00:00:00Z"^^<x>')).toBeNull();
    expect(bauzeitraum({ P571: [2012], P576: [2010] })).toEqual({ von: 2012, bis: null });
  });

  it('schneidet Marke und Reihe ab und lässt eine Klammer beim Rest', () => {
    expect(restNachReihe('VW Golf VII', 'Volkswagen', 'Golf')).toBe('VII');
    expect(restNachReihe('Mercedes-Benz Sprinter (2014)', 'Mercedes-Benz', 'Sprinter')).toBe('(2014)');
    expect(restNachReihe('VW Polo', 'Volkswagen', 'Golf')).toBeNull();
  });

  it('erkennt Generationen und verwirft andere Modelle, Aufbauten und Sportmodelle', () => {
    expect(istGenerationsRest('VII')).toBe(true);
    expect(istGenerationsRest('(XW30)')).toBe(true);
    expect(istGenerationsRest('(2006–2013)')).toBe(true);
    expect(istGenerationsRest('Picasso (1st generation)')).toBe(false);
    expect(istGenerationsRest('(first generation) convertible')).toBe(false);
    expect(istGenerationsRest('GTI')).toBe(false);
    expect(istStarkeGeneration('(XW30)')).toBe(true);
    expect(istStarkeGeneration('8Z')).toBe(true);
    expect(istStarkeGeneration('S4')).toBe(false);
    expect(istStarkeGeneration('06')).toBe(false);
  });

  it('schreibt Generationsnamen deutsch', () => {
    expect(deutscheBezeichnung('3 Series (E46)')).toBe('3er (E46)');
    expect(deutscheBezeichnung('C-Class')).toBe('C-Klasse');
    expect(deutscheBezeichnung('Mondeo 2nd generation')).toBe('Mondeo 2. Generation');
    expect(deutscheBezeichnung('Focus (vierte Generation)')).toBe('Focus (4. Generation)');
    expect(deutscheBezeichnung('Corolla der elften Generation')).toBe('Corolla 11. Generation');
    expect(anzeigeName('VW Golf VII', 'Volkswagen')).toBe('Golf VII');
  });
});

describe('Generationen aus Wikidata', () => {
  const daten = leseWikidata(roh);
  const katalog = [reihe('Testwagen'), reihe('Kombiwagen')];
  const { generationen, verworfen } = generationenAusWikidata(katalog, daten);
  const liste = generationen.get('testmarke-testwagen') ?? [];

  it('übernimmt die Teile der Reihe in ihrer Folge, mit Bauzeit und Quelle', () => {
    expect(liste.map((g: { bezeichnung: string }) => g.bezeichnung)).toEqual(['Testwagen A', 'Testwagen B', 'Testwagen (3. Generation)']);
    expect(liste[0]).toEqual({ bezeichnung: 'Testwagen A', baujahrVon: 1990, baujahrBis: 1998, quelle: `${QUELLE_PRAEFIX} Q11, CC0 1.0 (Abruf 5.12.2026)` });
  });

  it('verwirft ein Einzelmodell mit römischer Zahl, ein Sportmodell und den Nachfolger einer anderen Reihe', () => {
    const grund = (q: string) => verworfen.find((v: { id: string; q: string }) => v.id === 'testmarke-testwagen' && v.q === q)?.grund;
    expect(grund('Q14')).toMatch(/ohne Beleg/);
    expect(grund('Q15')).toMatch(/ohne Beleg|keine Generationsbezeichnung/);
    expect(liste.some((g: { quelle: string }) => g.quelle.includes('Q16'))).toBe(false);
  });

  it('ersetzt frühere Wikidata-Generationen und behält gepflegte', () => {
    const gepflegt = { bezeichnung: 'Handpflege', baujahrVon: 1970, quelle: 'Hersteller' };
    const alt = [{ ...katalog[0], generationen: [gepflegt, { bezeichnung: 'Alt', quelle: `${QUELLE_PRAEFIX} Q1, CC0 1.0` }] }];
    const { katalog: neu } = arbeiteGenerationenEin(alt, generationen);
    expect(neu[0].generationen.map((g: { bezeichnung: string }) => g.bezeichnung)).toEqual(['Handpflege', 'Testwagen A', 'Testwagen B', 'Testwagen (3. Generation)']);
    expect(arbeiteGenerationenEin(neu, generationen).katalog).toEqual(neu);
  });
});

describe('Folge der Generationen ohne Baujahr', () => {
  const g = (q: string, bezeichnung: string, baujahrVon?: number) => ({ q, bezeichnung, ...(baujahrVon ? { baujahrVon } : {}) });
  const namen = (liste: Array<{ bezeichnung: string }>) => liste.map((x) => x.bezeichnung);

  it('ordnet einen Baureihencode ohne Jahr hinter den nächstkleineren Code mit Jahr', () => {
    const liste = [g('Q1', 'Testwagen E10', 1966), g('Q2', 'Testwagen (E160)'), g('Q3', 'Testwagen E140'), g('Q4', 'Testwagen E100', 1991), g('Q5', 'Testwagen 11. Generation')];
    expect(namen(ordneNachFolge(liste, new Map()))).toEqual(['Testwagen E10', 'Testwagen E100', 'Testwagen E140', 'Testwagen (E160)', 'Testwagen 11. Generation']);
  });

  it('ordnet Mercedes-Baureihen nach der Nummer, der Buchstabe des Aufbaus folgt', () => {
    const liste = [g('Q1', 'Baureihe 124', 1994), g('Q2', 'W212', 2009), g('Q3', 'C124'), g('Q4', 'Baureihe 210', 1995)];
    expect(namen(ordneNachFolge(liste, new Map()))).toEqual(['Baureihe 124', 'C124', 'Baureihe 210', 'W212']);
  });
});

describe('content/fahrzeugkatalog.json: Generationen', () => {
  const datei: FahrzeugReihe[] = JSON.parse(readFileSync(new URL('../content/fahrzeugkatalog.json', import.meta.url), 'utf8'));
  const gen = (id: string) => (datei.find((r) => r.id === id)?.generationen ?? []).map((g) => g.bezeichnung);

  it('trägt je Generation eine Quelle und einen stimmigen Bauzeitraum', () => {
    for (const r of datei) {
      for (const g of r.generationen ?? []) {
        expect(g.quelle, `${r.id} ${g.bezeichnung}`).toMatch(/^Wikidata Q\d+, CC0 1\.0/);
        if (g.baujahrVon && g.baujahrBis) expect(g.baujahrBis).toBeGreaterThanOrEqual(g.baujahrVon);
      }
    }
  });

  it('kennt die Generationen meistgefahrener Reihen und keine fremden Modelle', () => {
    expect(gen('volkswagen-golf')).toEqual(['Golf I', 'Golf II', 'Golf III', 'Golf IV', 'Golf V', 'Golf VI', 'Golf VII', 'Golf VIII']);
    expect(gen('opel-corsa')).toEqual(['Corsa A', 'Corsa B', 'Corsa C', 'Corsa D', 'Corsa E', 'Corsa F']);
    expect(gen('ford-bronco')).not.toContain('Bronco II');
    expect(gen('byd-seal')).not.toContain('Seal 06');
    expect(gen('bmw-8er')).toEqual(['8er (E31)', '8er (G15)']);
    const corolla = gen('toyota-corolla');
    expect(corolla.indexOf('Corolla E140')).toBeGreaterThan(corolla.indexOf('Corolla E110'));
    expect(corolla.indexOf('Corolla E140')).toBeLessThan(corolla.indexOf('Corolla (E160)'));
  });
});
