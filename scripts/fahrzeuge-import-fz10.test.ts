import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { FZ10_PRAEFIX, FZ10_QUELLE, fuehreFz10Zusammen, fz10Ergaenzung, istFz10Zeile, leseFz10 } from './fahrzeuge-import-fz10.mjs';
import { behalteBestand, FZ10_PRAEFIX_FREMD } from './fahrzeuge-import.mjs';
import type { FahrzeugReihe } from '../src/lib/types';

/* Erfundene Zulassungszahlen (G4), Marken und Modellreihen in der Schreibweise von FZ 10.1. */
const blatt = [
  { B: 'Fahrzeugzulassungen (FZ)' },
  { B: 'Marke', C: 'Modellreihe', D: 'Insgesamt', G: 'mit Dieselantrieb' },
  { D: 'Oktober \n2026', E: 'Jan. - Oktober 2026', F: 'Anteil \nin %' },
  { B: 'LEXUS', C: 'ES', D: 3, E: 30 },
  { C: 'LM', D: 1, E: 5 },
  { C: 'SONSTIGE', D: 1, E: 2 },
  { B: 'LEXUS ZUSAMMEN', C: '', D: 5, E: 37 },
  { B: 'MERCEDES', C: 'GLK, GLC', D: 9, E: 90 },
  { C: 'ACTROS', D: 1, E: 4 },
  { B: 'MERCEDES ZUSAMMEN', C: '', D: 10, E: 94 },
  { B: 'HYUNDAI', C: 'G80', D: 2, E: 7 },
  { C: 'G90', D: 1, E: 3 },
  { B: 'ROLLS ROYCE', C: 'SPECTRE', D: 4, E: 40 },
  { B: 'DAF TRUCKS', C: 'XF', D: 1, E: 1 },
  { B: 'NEUZULASSUNGEN INSGESAMT', C: '', D: 33, E: 320 },
  { B: '© Kraftfahrt-Bundesamt, Flensburg' },
];
const reihe = (marke: string, name: string, quelle = 'FZ 12'): FahrzeugReihe => ({
  id: `${marke}-${name}`.toLowerCase().replace(/[^a-z0-9]+/g, '-'), klasse: 'pkw', marke, reihe: name, quelle, klonbar: 'unbekannt', gehaeuse: 'unbekannt', leistungen: [], sichtbar: true,
});
const katalog = [reihe('Lexus', 'ES300H'), reihe('Mercedes-Benz', 'GLK, GLC'), reihe('Genesis', 'G80'), reihe('Hyundai', 'i30')];

describe('Ergänzung aus KBA FZ 10', () => {
  it('liest Marke, Modellreihe und die Zulassungen seit Januar ohne Summenzeilen', () => {
    const e = leseFz10(blatt);
    expect(e.map((x) => `${x.kbaMarke}|${x.modellreihe}|${x.anzahl}`)).toEqual([
      'LEXUS|ES|30', 'LEXUS|LM|5', 'LEXUS|SONSTIGE|2', 'MERCEDES|GLK, GLC|90', 'MERCEDES|ACTROS|4', 'HYUNDAI|G80|7', 'HYUNDAI|G90|3',
      'ROLLS ROYCE|SPECTRE|40', 'DAF TRUCKS|XF|1',
    ]);
  });

  it('übernimmt nur neue Pkw-Reihen: ohne Sonstige, Lkw und Reihen, die der Katalog schon führt', () => {
    const { reihen, zaehler } = fz10Ergaenzung(leseFz10(blatt), katalog);
    expect(reihen.map((r: FahrzeugReihe) => `${r.marke} ${r.reihe}`)).toEqual(['Lexus LM', 'Hyundai G90', 'Rolls-Royce Spectre']);
    expect(zaehler.lkw).toEqual(['MERCEDES ACTROS', 'DAF TRUCKS XF']);
    expect(zaehler.sonstige).toBe(1);
    // „ES“ entspricht „ES300H“, „GLK, GLC“ der gleichnamigen Reihe, „G80“ der Untermarke Genesis.
    expect(zaehler.vorhanden).toBe(3);
    expect(zaehler.neueMarken).toEqual(['Rolls-Royce']);
  });

  it('trägt Quelle, aber keinen Bestand (Neuzulassungen sind kein Bestand)', () => {
    const { reihen } = fz10Ergaenzung(leseFz10(blatt), katalog);
    for (const r of reihen) {
      expect(r.quelle).toBe(FZ10_QUELLE);
      expect(r.bestand).toBeUndefined();
      expect(r.kbaName).toMatch(/^[A-Z]/);
    }
  });

  it('bricht bei einer unbekannten Marke ab, statt einen Namen zu raten', () => {
    expect(() => fz10Ergaenzung([{ kbaMarke: 'NEUMARKE', modellreihe: 'X1', anzahl: 1 }], katalog)).toThrow(/NEUMARKE/);
  });

  it('ist wiederholbar und übersteht einen FZ-12-Lauf (G6)', () => {
    expect(FZ10_PRAEFIX_FREMD).toBe(FZ10_PRAEFIX);
    const { reihen } = fz10Ergaenzung(leseFz10(blatt), katalog);
    const stand = fuehreFz10Zusammen(katalog, reihen);
    expect(fuehreFz10Zusammen(stand, reihen)).toEqual(stand);
    const nachFz12 = behalteBestand(katalog, stand);
    expect(nachFz12.katalog.filter(istFz10Zeile).map((r: FahrzeugReihe) => r.id)).toEqual(reihen.map((r: FahrzeugReihe) => r.id).sort());
  });
});

describe('content/fahrzeugkatalog.json nach FZ 10', () => {
  const datei: FahrzeugReihe[] = JSON.parse(readFileSync(new URL('../content/fahrzeugkatalog.json', import.meta.url), 'utf8'));
  const ids = new Set(datei.map((r) => r.id));

  it('führt neue Marken und Modelle mit Quelle', () => {
    for (const id of ['rolls-royce-spectre', 'zeekr-7x', 'lucid-gravity', 'nio-el6', 'togg-t10x', 'chery-tiggo-9']) {
      expect(ids.has(id), id).toBe(true);
      expect(datei.find((r) => r.id === id)?.quelle).toBe(FZ10_QUELLE);
    }
  });

  it('führt keine Lkw-Baureihen und keine Dubletten', () => {
    for (const id of ['mercedes-benz-actros', 'daf-xf', 'man-tgx', 'volvo-fh', 'iveco-stralis', 'lexus-es', 'hyundai-g80']) {
      expect(ids.has(id), id).toBe(false);
    }
    expect(ids.size).toBe(datei.length);
  });
});
