import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { generationText, jahreZurAuswahl, markenListe, reihenDerMarke } from './auswahl';
import {
  filtereMotorisierungen,
  KRAFTSTOFF_TEXT,
  motorAngabe,
  motorisierungen,
  motorisierungText,
  nachKraftstoff,
  normTsn,
  psAusKw,
  tsnAusEingabe,
  variantenAus,
  type VariantenRoh,
} from './varianten';

/* Erfundene Typschlüssel und Bestände (G4). */
const roh: VariantenRoh = {
  n: ['Testwagen', 'Testwagen Variant', 'Testwagen Cabrio'],
  v: [
    ['AA1', 85, 'B', 0, 0, 900, 0],
    ['AA2', 85, 'B', 0, 0, 300, 1],
    ['AB1', 110, 'D', 1, 0, 500, 1],
    ['AC1', 110, 'D', 0, 0, 700, 0],
    ['AD1', 150, 'E', 0, 0, 50, 0],
    ['AE1', 85, 'B', 0, 1, 20, 2],
    ['AF1', null, '', 0, 0, 3, 0],
  ],
};

describe('Motorisierungen (KBA FZ 2.2)', () => {
  const liste = motorisierungen(variantenAus(roh));

  it('fasst Typschlüssel gleicher Leistung, gleichen Kraftstoffs und Aufbaus zusammen, nach Leistung', () => {
    expect(liste.map((m) => m.schluessel)).toEqual(['85|B|0|0', '85|B|0|1', '110|D|0|0', '110|D|1|0', '150|E|0|0', '||0|0']);
    expect(liste[0].varianten.map((v) => v.tsn)).toEqual(['AA1', 'AA2']);
    expect(liste[0].varianten[1].handelsname).toBe('Testwagen Variant');
  });

  it('schreibt Leistung in kW und PS, Kraftstoff, Allrad und Cabriolet', () => {
    expect(psAusKw(110)).toBe(150);
    expect(motorisierungText(liste[3])).toBe('110 kW (150 PS) · Diesel · Allrad');
    expect(motorisierungText(liste[1])).toBe('85 kW (116 PS) · Benzin · Cabriolet');
    expect(motorisierungText(liste[5])).toBe('Leistung ohne Angabe · ohne Angabe');
    expect(motorAngabe(liste[3], liste[3].varianten[0])).toBe('110 kW (150 PS), Diesel, Allrad, Typschlüssel AB1 (Testwagen Variant)');
    expect(motorAngabe(liste[0])).toBe('85 kW (116 PS), Benzin');
  });

  it('gruppiert nach Kraftstoff in fester Folge', () => {
    expect(nachKraftstoff(liste).map((g) => g.titel)).toEqual(['Benzin', 'Diesel', 'Elektro', 'ohne Angabe']);
  });

  it('filtert nach Typschlüssel aus Feld 2.2, nach kW oder PS und nach Wörtern', () => {
    expect(normTsn(' ab1-xyz ')).toBe('AB1');
    expect(tsnAusEingabe('ab1')).toBe('AB1');
    expect(tsnAusEingabe('AB1 00123')).toBe('AB1');
    expect(tsnAusEingabe('diesel')).toBeNull();
    expect(tsnAusEingabe('diesel allrad')).toBeNull();
    expect(filtereMotorisierungen(liste, 'AB1 00123').map((m) => m.schluessel)).toEqual(['110|D|1|0']);
    const tsn = filtereMotorisierungen(liste, 'ab1');
    expect(tsn).toHaveLength(1);
    expect(tsn[0].varianten.map((v) => v.tsn)).toEqual(['AB1']);
    expect(filtereMotorisierungen(liste, 'ZZ9')).toEqual([]);
    expect(filtereMotorisierungen(liste, '110').map((m) => m.schluessel)).toEqual(['110|D|0|0', '110|D|1|0']);
    expect(filtereMotorisierungen(liste, '150').map((m) => m.schluessel)).toEqual(['110|D|0|0', '110|D|1|0', '150|E|0|0']);
    expect(filtereMotorisierungen(liste, 'diesel allrad').map((m) => m.schluessel)).toEqual(['110|D|1|0']);
    expect(filtereMotorisierungen(liste, 'cabrio').map((m) => m.schluessel)).toEqual(['85|B|0|1']);
    expect(filtereMotorisierungen(liste, '  ')).toHaveLength(liste.length);
  });

  it('verträgt fehlende Daten', () => {
    expect(variantenAus(null)).toEqual([]);
    expect(motorisierungen([])).toEqual([]);
  });
});

describe('Auswahl Marke → Modell → Generation → Baujahr', () => {
  const eintrag = (id: string, marke: string, reihe: string, klasse?: 'kraftrad') => ({ id, marke, reihe, sichtbar: true, ...(klasse ? { klasse } : {}) });
  const katalog = [
    eintrag('vw-golf', 'Volkswagen', 'Golf'),
    eintrag('bmw-10', 'BMW', '10'),
    eintrag('bmw-2er', 'BMW', '2er'),
    eintrag('alfa-giulia', 'Alfa Romeo', 'Giulia'),
    eintrag('skoda-fabia', 'Škoda', 'Fabia'),
    eintrag('bmw-r-1250', 'BMW', 'R 1250', 'kraftrad'),
    { ...eintrag('x', 'Unsichtbar', 'X'), sichtbar: false },
  ];

  it('listet Pkw-Marken von A bis Z und Reihen in natürlicher Folge', () => {
    expect(markenListe(katalog)).toEqual(['Alfa Romeo', 'BMW', 'Škoda', 'Volkswagen']);
    expect(reihenDerMarke(katalog, 'BMW').map((r) => r.reihe)).toEqual(['2er', '10']);
    expect(markenListe(katalog, 'kraftrad')).toEqual(['BMW']);
  });

  it('schreibt Generationen mit Bauzeitraum und grenzt die Jahre ein', () => {
    expect(generationText({ bezeichnung: 'Golf VII', baujahrVon: 2012, baujahrBis: 2019 })).toBe('Golf VII (2012 bis 2019)');
    expect(generationText({ bezeichnung: 'Golf VIII', baujahrVon: 2019 })).toBe('Golf VIII (ab 2019)');
    expect(generationText({ bezeichnung: 'Golf I' })).toBe('Golf I');
    expect(jahreZurAuswahl(2010, 2014)).toEqual([2014, 2013, 2012, 2011, 2010]);
    expect(jahreZurAuswahl(1990, 2026, { baujahrVon: 2012, baujahrBis: 2014 })).toEqual([2014, 2013, 2012]);
    expect(jahreZurAuswahl(2020, 2026, { baujahrVon: 1974, baujahrBis: 1983 })).toHaveLength(7);
  });
});

describe('content/fahrzeugvarianten.json in der Auswahl', () => {
  const datei = JSON.parse(readFileSync(new URL('../../../content/fahrzeugvarianten.json', import.meta.url), 'utf8')) as { reihen: Record<string, VariantenRoh> };

  it('liefert für den Golf Motorisierungen mit bekannten Kraftstoffen und Typschlüsseln', () => {
    const golf = motorisierungen(variantenAus(datei.reihen['volkswagen-golf']));
    expect(golf.length).toBeGreaterThan(50);
    for (const m of golf) {
      expect(Object.hasOwn(KRAFTSTOFF_TEXT, m.kraftstoff)).toBe(true);
      for (const v of m.varianten) expect(v.tsn).toMatch(/^[A-Z0-9]{3}$/);
    }
  });
});

describe('Befunde des Reviews vor Livegang 12', () => {
  /* Erfundene Typschlüssel (G4): „165“ ist zugleich numerischer Typschlüssel und Leistung. */
  const daten: VariantenRoh = {
    n: ['Testwagen 118', 'Testwagen 118 Sport', 'Testwagen alt'],
    v: [
      ['165', 95, 'B', 0, 0, 100, 0],
      ['XA1', 165, 'B', 0, 0, 50, 0],
      ['XA2', 165, 'D', 0, 0, 40, 0],
      ['XB1', 70, 'B', 0, 0, 30, 0],
      ['XB1', 70, 'B', 0, 0, 20, 1],
      ['', 50, 'B', 0, 0, 5, 2],
    ],
  };
  const liste = motorisierungen(variantenAus(daten));

  it('zeigt bei einer reinen Zahl Typschlüssel- und Leistungstreffer zusammen', () => {
    expect(filtereMotorisierungen(liste, '165').map((m) => m.schluessel)).toEqual(['95|B|0|0', '165|B|0|0', '165|D|0|0']);
    expect(filtereMotorisierungen(liste, 'XA1').map((m) => m.schluessel)).toEqual(['165|B|0|0']);
  });

  it('fasst gleiche Typschlüssel einer Motorisierung zusammen', () => {
    const m70 = liste.find((m) => m.schluessel === '70|B|0|0');
    expect(m70?.varianten).toHaveLength(1);
    expect(m70?.varianten[0]).toMatchObject({ tsn: 'XB1', bestand: 50, handelsname: 'Testwagen 118 / Testwagen 118 Sport' });
    // Die Eingangsdaten bleiben unverändert.
    expect(variantenAus(daten)[3].handelsname).toBe('Testwagen 118');
  });

  it('nennt keinen leeren Typschlüssel', () => {
    const m50 = liste.find((m) => m.schluessel === '50|B|0|0');
    expect(m50 && motorAngabe(m50, m50.varianten[0])).toBe('50 kW (68 PS), Benzin');
  });
});
