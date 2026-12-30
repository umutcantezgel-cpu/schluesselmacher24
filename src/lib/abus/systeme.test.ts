import { describe, expect, it } from 'vitest';

import {
  ABUS_HALB_INNEN_MM,
  ABUS_MASSE_MM,
  ABUS_MODELLE,
  ABUS_SCHLOESSER,
  kurzmasseFuer,
  schlossPasst,
  schloesserFuer,
} from './systeme';

/* Vorgabe des Inhabers vom 30.12.2026, Seiten 3 bis 10, und die Blätter Anlagen, Vorhängeschlösser und Kurzmaße. */

const ALLE = ABUS_MODELLE.map((m) => m.id);

describe('ABUS-Modelle', () => {
  it('führt sieben Modelle in der vorgegebenen Reihenfolge mit Technik und Richtwert', () => {
    expect(ABUS_MODELLE.map((m) => [m.name, m.kuerzel, m.technik, m.richtwertCents])).toEqual([
      ['Vitess 1000', 'V1L', 'Intop, 6 Zuhaltungen', 4290],
      ['Vitess 2000', 'V2L', 'Intop, bis zu 10 Zuhaltungen', 4890],
      ['Vitess 4000', 'V4L', '6 plus bis zu 4 Codierstifte', 5790],
      ['Bravus 2000', 'B2L', 'Wendeschlüssel, 2 Ebenen', 5990],
      ['Bravus 3000', 'B3L', 'Wendeschlüssel, 3 Ebenen', 6490],
      ['Magtec 1500', 'MT15L', 'Magnet, 1 Ebene', 4290],
      ['Magtec 2500', 'MT25L', 'Magnet, bis zu 4 Ebenen', 4990],
    ]);
  });

  it('bietet als Sperrschließung nur Magtec an', () => {
    expect(ABUS_MODELLE.filter((m) => m.sperrschliessung).map((m) => m.id)).toEqual(['magtec-1500', 'magtec-2500']);
  });

  it('ergibt 81 Paare für Doppel- und Knaufzylinder und neun Halbzylinder', () => {
    expect(ABUS_MASSE_MM).toEqual([30, 35, 40, 45, 50, 55, 60, 65, 70]);
    expect(ABUS_MASSE_MM.length ** 2).toBe(81);
    expect(ABUS_HALB_INNEN_MM).toBe(10);
  });
});

describe('Verkürzte Maße', () => {
  it('gibt es für Vitess und Bravus, nicht für Magtec, zusammen 40 Positionen mit zwei Bauformen', () => {
    const mit = ABUS_MODELLE.filter((m) => kurzmasseFuer(m.id).length > 0);
    expect(mit.map((m) => m.id)).toEqual(['vitess-1000', 'vitess-2000', 'vitess-4000', 'bravus-2000', 'bravus-3000']);
    expect(kurzmasseFuer('bravus-2000')).toEqual([[28, 32], [28, 37], [28, 42], [28, 47]]);
    expect(mit.reduce((n, m) => n + kurzmasseFuer(m.id).length * 2, 0)).toBe(40);
    expect(kurzmasseFuer('magtec-1500')).toEqual([]);
    expect(kurzmasseFuer(undefined)).toEqual([]);
  });
});

describe('Vorhängeschlösser', () => {
  it('ordnet jedes Schloss nur den passenden Modellen zu', () => {
    const inAnlage = (schloss: string) => ALLE.filter((m) => schlossPasst(m, schloss, 'schliessanlage'));
    expect(inAnlage('86ti45')).toEqual(ALLE);
    expect(inAnlage('480ti45')).toEqual(['vitess-1000', 'magtec-1500']);
    expect(inAnlage('v83')).toEqual(['vitess-1000', 'vitess-2000', 'vitess-4000', 'bravus-2000', 'bravus-3000']);
  });

  it('bietet in der Sperrschließung 86TI/45 für beide Magtec, 480-TI45 nur für Magtec 1500 und keinen Einsatz V83', () => {
    expect(schloesserFuer('magtec-1500', 'sperrschliessung').map((s) => s.id)).toEqual(['86ti45', '480ti45']);
    expect(schloesserFuer('magtec-2500', 'sperrschliessung').map((s) => s.id)).toEqual(['86ti45']);
    expect(schloesserFuer('vitess-1000', 'sperrschliessung')).toEqual([]);
  });

  it('nennt den Halbzylinder beim Set und keine Zylinderlänge beim kompletten Schloss', () => {
    const [set, komplett, einsatz] = ABUS_SCHLOESSER;
    expect(set.umfang).toContain('Halbzylinder 30/10 mm');
    expect(set.masse.map((m) => m.wert)).toEqual(['46,5 mm', '96,5 mm', '27 mm', '8 mm', '26,5 mm', '32,5 mm']);
    expect(komplett.masse.map((m) => m.wert)).toEqual(['46,7 mm', '82,7 mm', '40,4 mm', '24,6 mm', '20,5 mm', '28,1 mm', '7,9 mm']);
    expect(einsatz.titel).toContain('Schließeinsatz');
  });
});
