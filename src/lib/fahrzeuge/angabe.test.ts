import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { katalogIndex } from '@/components/autoschluessel/fahrzeug-ziel';
import type { FahrzeugReihe } from '@/lib/types';

import {
  ANGABE_GRENZEN,
  FAHRZEUGLISTE_LABEL,
  NICHT_IN_DER_LISTE,
  angabeAusNutzlast,
  angabeAusReihe,
  angabeOhneReihe,
  angabeVorhanden,
  fahrzeugNutzlastPruefen,
  fahrzeugPayload,
  fahrzeugZeilen,
  fahrzeuglisteZeile,
  leereAngabe,
  reiheAusAdresse,
  reiheImKatalog,
  type FahrzeugAngabe,
} from './angabe';
import { ERSTES_BAUJAHR, jahreFuerReihe, reihenFuerListe } from './auswahl';
import { sucheFahrzeuge, suchwoerterAus, trefferSchwach } from './suche';

/* Gemeinsamer Fahrzeugwähler (A-119). Erfundene Testdaten (G4), dazu Proben gegen den echten Katalog. */

const JAHR = 2026;

const AUS_LISTE: FahrzeugAngabe = {
  ...leereAngabe('pkw'),
  reiheId: 'testmarke-testwagen',
  marke: 'Testmarke',
  reihe: 'Testwagen',
  generation: 'Testwagen II',
  baujahr: '2016',
  motor: '110|D|0|0',
  typschluessel: 'ZZ1',
  motorisierung: '110 kW (150 PS), Diesel',
};

describe('Angabe aus dem Katalog', () => {
  it('übernimmt Kennung, Marke und Reihe; eine Untermarke ersetzt die Marke, die Kennung bleibt', () => {
    const eintrag = { id: 'testmarke-testwagen', marke: 'Testmarke', reihe: 'Testwagen' };
    expect(angabeAusReihe(eintrag)).toEqual({ ...leereAngabe('pkw'), reiheId: 'testmarke-testwagen', marke: 'Testmarke', reihe: 'Testwagen' });
    expect(angabeAusReihe(eintrag, { marke: 'Testunter', baujahr: '2019' })).toMatchObject({ reiheId: 'testmarke-testwagen', marke: 'Testunter', baujahr: '2019' });
    expect(angabeAusReihe({ ...eintrag, klasse: 'kraftrad' }).klasse).toBe('kraftrad');
    expect(angabeAusReihe({ ...eintrag, reihe: 'R'.repeat(200) }).reihe).toHaveLength(ANGABE_GRENZEN.reihe);
  });

  it('liest ?reihe= nur in der Form des Katalogs; erster Wert bei mehrfacher Angabe', () => {
    expect(reiheAusAdresse('volkswagen-golf')).toBe('volkswagen-golf');
    expect(reiheAusAdresse(['volkswagen-golf', 'audi-a4'])).toBe('volkswagen-golf');
    for (const wert of [undefined, null, '', 'VW Golf', '../etc', '<b>', 'golf?x=1', 'a'.repeat(121), 7, {}]) {
      expect(reiheAusAdresse(wert), String(wert)).toBe('');
    }
  });

  it('findet nur sichtbare Reihen der verlangten Klasse; ohne Klasse gilt Pkw', () => {
    const katalog = [
      { id: 'testmarke-testwagen', sichtbar: true },
      { id: 'testwerk-tx-700', klasse: 'kraftrad' as const, sichtbar: true },
      { id: 'testmarke-alt', sichtbar: false },
    ];
    expect(reiheImKatalog(katalog, 'testmarke-testwagen')?.id).toBe('testmarke-testwagen');
    expect(reiheImKatalog(katalog, 'testmarke-testwagen', 'kraftrad')).toBeNull();
    expect(reiheImKatalog(katalog, 'testwerk-tx-700', 'kraftrad')?.id).toBe('testwerk-tx-700');
    expect(reiheImKatalog(katalog, 'testmarke-alt')).toBeNull();
    expect(reiheImKatalog(katalog, 'gibt-es-nicht')).toBeNull();
    expect(reiheImKatalog(katalog, 'Testmarke Testwagen')).toBeNull();
  });
});

describe('Zeilen der Zusammenfassung', () => {
  it('Folge Marke, Modell, Generation, Baujahr, Motorisierung, Typschlüssel, Fahrzeugliste', () => {
    expect(fahrzeugZeilen(AUS_LISTE).map((z) => z.label)).toEqual(['Marke', 'Modell', 'Generation', 'Baujahr', 'Motorisierung', 'Typschlüssel', FAHRZEUGLISTE_LABEL]);
    expect(fahrzeugZeilen(AUS_LISTE).at(-1)?.value).toBe('gewählt, Kennung testmarke-testwagen');
  });

  it('den Typschlüssel nur, wenn er nicht schon in der Motorisierung steht', () => {
    const zeilen = fahrzeugZeilen({ ...AUS_LISTE, motorisierung: '110 kW, Typschlüssel ZZ1' });
    expect(zeilen.map((z) => z.label)).not.toContain('Typschlüssel');
  });

  it('eigene Bezeichnungen, ausgeblendete Felder und leere Werte', () => {
    const zeilen = fahrzeugZeilen({ ...leereAngabe('kraftrad'), marke: 'Testwerk' }, { marke: 'Hersteller', modell: 'Modell oder Typ', baujahr: null });
    expect(zeilen).toEqual([
      { label: 'Hersteller', value: 'Testwerk' },
      { label: 'Modell oder Typ', value: 'keine Angabe' },
    ]);
    // Mit `leer` null nur Angegebenes (freiwillige Angabe der Einsendung).
    expect(fahrzeugZeilen({ ...leereAngabe(), marke: 'Testmarke' }, {}, null)).toEqual([{ label: 'Marke', value: 'Testmarke' }]);
    expect(fahrzeugZeilen(leereAngabe(), {}, null)).toEqual([]);
  });

  it('Vermerk Fahrzeugliste: gewählt, nicht in der Liste oder gar nicht', () => {
    expect(fahrzeuglisteZeile({ reiheId: 'testmarke-testwagen', frei: false })?.value).toBe('gewählt, Kennung testmarke-testwagen');
    expect(fahrzeuglisteZeile({ reiheId: '', frei: true })).toEqual({ label: FAHRZEUGLISTE_LABEL, value: NICHT_IN_DER_LISTE });
    expect(fahrzeuglisteZeile({ reiheId: '', frei: false })).toBeNull();
  });
});

describe('Nutzlast', () => {
  it('bereinigt, gekürzt, ohne leere Felder; Kennung heißt fahrzeugreihe', () => {
    expect(fahrzeugPayload(AUS_LISTE)).toEqual({
      fahrzeugreihe: 'testmarke-testwagen',
      marke: 'Testmarke',
      reihe: 'Testwagen',
      generation: 'Testwagen II',
      baujahr: 2016,
      motorisierung: '110 kW (150 PS), Diesel',
      typschluessel: 'ZZ1',
    });
    expect(fahrzeugPayload(leereAngabe())).toEqual({});
    expect(fahrzeugPayload({ ...leereAngabe(), marke: '  Testmarke  ', frei: true })).toEqual({ marke: 'Testmarke', nichtInDerListe: true });
    expect(fahrzeugPayload({ ...AUS_LISTE, reiheId: 'Falsche Form', typschluessel: 'zz1', baujahr: '20x6' })).not.toHaveProperty('fahrzeugreihe');
    expect(fahrzeugPayload({ ...AUS_LISTE, motorisierung: 'x'.repeat(300) }).motorisierung).toHaveLength(ANGABE_GRENZEN.motorisierung);
    // Gewählt und „nicht in der Liste“ zugleich: die Wahl gilt.
    expect(fahrzeugPayload({ ...AUS_LISTE, frei: true })).not.toHaveProperty('nichtInDerListe');
  });

  it('der Server übernimmt nur Geprüftes: falsche Form oder Länge lehnt er ab, Unbekanntes fällt weg', () => {
    expect(fahrzeugNutzlastPruefen(undefined, JAHR)).toBeNull();
    expect(fahrzeugNutzlastPruefen({}, JAHR)).toBeNull();
    expect(fahrzeugNutzlastPruefen(fahrzeugPayload(AUS_LISTE), JAHR)).toEqual(fahrzeugPayload(AUS_LISTE));
    expect(fahrzeugNutzlastPruefen({ marke: 'Testmarke', fremd: 'x' }, JAHR)).toEqual({ marke: 'Testmarke' });
    for (const roh of [
      'Testmarke',
      ['Testmarke'],
      { marke: 7 },
      { marke: 'M'.repeat(61) },
      { reihe: 'R'.repeat(81) },
      { fahrzeugreihe: '../x' },
      { typschluessel: 'zz1' },
      { baujahr: '2016' },
      { baujahr: 1899 },
      { baujahr: JAHR + 2 },
      { nichtInDerListe: 'ja' },
    ]) {
      expect(fahrzeugNutzlastPruefen(roh, JAHR), JSON.stringify(roh)).toBe(false);
    }
  });

  it('aus der Nutzlast entstehen dieselben Zeilen wie im Browser', () => {
    const geprueft = fahrzeugNutzlastPruefen(fahrzeugPayload(AUS_LISTE), JAHR);
    if (!geprueft) throw new Error('Nutzlast abgelehnt');
    const zurueck = angabeAusNutzlast(geprueft);
    expect(fahrzeugZeilen(zurueck)).toEqual(fahrzeugZeilen({ ...AUS_LISTE, motor: '' }));
    expect(angabeAusNutzlast({ nichtInDerListe: true }).frei).toBe(true);
  });

  it('wer Marke oder Modell selbst ändert, verlässt die Reihe; eine eigene Motorisierung bleibt', () => {
    expect(angabeOhneReihe(AUS_LISTE)).toMatchObject({ reiheId: '', generation: '', typschluessel: '', motor: '', motorisierung: '' });
    const frei = angabeOhneReihe({ ...AUS_LISTE, motor: 'frei', motorisierung: 'Testmotor' });
    expect(frei).toMatchObject({ motor: 'frei', motorisierung: 'Testmotor', marke: 'Testmarke' });
    expect(angabeVorhanden(leereAngabe())).toBe(false);
    expect(angabeVorhanden({ ...leereAngabe(), reihe: ' Testwagen ' })).toBe(true);
  });
});

describe('Suche und Liste', () => {
  const reihe = (id: string, marke: string, name: string, extra: Partial<FahrzeugReihe> = {}) =>
    ({ id, marke, reihe: name, sichtbar: true, ...extra }) as FahrzeugReihe & { id: string };

  it('Handelsnamen als Suchwörter: nur neue Wörter ab zwei Zeichen, ohne Dubletten', () => {
    const r = { marke: 'Testmarke', reihe: 'Testwagen', alias: ['TW'], generationen: [{ bezeichnung: 'Testwagen II' }] };
    expect(suchwoerterAus(r, ['Testwagen Kombi', 'Testwagen, Kombi', 'TW Kombi X', 'Testmarke Testwagen II Allrad'])).toBe('kombi allrad');
    expect(suchwoerterAus(r, [])).toBe('');
  });

  it('schwacher Treffer: ohne Treffer oder nur über Tippfehler', () => {
    const katalog = [reihe('testmarke-vesta', 'Testmarke', 'Vesta'), reihe('testmarke-golfo', 'Testmarke', 'Golfo')];
    expect(trefferSchwach('vespa', sucheFahrzeuge('vespa', katalog))).toBe(true);
    expect(trefferSchwach('gibtsnicht', sucheFahrzeuge('gibtsnicht', katalog))).toBe(true);
    expect(trefferSchwach('vesta', sucheFahrzeuge('vesta', katalog))).toBe(false);
    expect(trefferSchwach('testmarke golfo 7', sucheFahrzeuge('testmarke golfo 7', katalog))).toBe(false);
    expect(trefferSchwach('', [])).toBe(false);
  });

  it('Untermarke: eigene Reihen und danach die Reihen der Stammmarke (Cupra unter SEAT)', () => {
    const katalog = [reihe('cupra-born', 'Cupra', 'Born'), reihe('seat-formentor', 'SEAT', 'Formentor'), reihe('seat-ibiza', 'SEAT', 'Ibiza')];
    const liste = reihenFuerListe(katalog, 'Cupra');
    expect(liste.eigene.map((r) => r.id)).toEqual(['cupra-born']);
    expect(liste.stamm?.marke).toBe('SEAT');
    expect(liste.stamm?.reihen.map((r) => r.id)).toEqual(['seat-formentor', 'seat-ibiza']);
    expect(reihenFuerListe(katalog, 'SEAT').stamm).toBeNull();
    expect(reihenFuerListe(katalog.filter((r) => r.marke !== 'SEAT'), 'Cupra').stamm).toBeNull();
  });

  it('Jahre einer Reihe ohne gepflegtes Modell: ab dem frühesten Baubeginn, sonst ab 1950, bis heute', () => {
    expect(jahreFuerReihe({ generationen: [{ baujahrVon: 1983 }, { baujahrVon: 1974 }, {}] }, JAHR)).toEqual({ von: 1974, bis: JAHR });
    expect(jahreFuerReihe({ generationen: [] }, JAHR)).toEqual({ von: ERSTES_BAUJAHR, bis: JAHR });
    expect(jahreFuerReihe(null, JAHR)).toEqual({ von: ERSTES_BAUJAHR, bis: JAHR });
    // Unplausible Angaben zählen nicht.
    expect(jahreFuerReihe({ generationen: [{ baujahrVon: 1700 }, { baujahrVon: JAHR + 5 }] }, JAHR)).toEqual({ von: ERSTES_BAUJAHR, bis: JAHR });
  });
});

describe('Proben gegen den echten Katalog (FZ-20, FZ-23, FZ-24)', () => {
  const wurzel = process.cwd();
  const katalog = JSON.parse(readFileSync(path.join(wurzel, 'content', 'fahrzeugkatalog.json'), 'utf8')) as FahrzeugReihe[];
  const varianten = JSON.parse(readFileSync(path.join(wurzel, 'content', 'fahrzeugvarianten.json'), 'utf8')) as {
    reihen: Record<string, { n?: string[] }>;
  };
  // Wie die Route /autoschluessel/anfrage/fahrzeuge: Handelsnamen aller sichtbaren Pkw-Reihen.
  const handelsnamen = new Map<string, readonly string[]>();
  for (const r of katalog) {
    const namen = varianten.reihen[r.id]?.n;
    if (r.sichtbar && (r.klasse ?? 'pkw') === 'pkw' && namen?.length) handelsnamen.set(r.id, namen);
  }
  const index = katalogIndex(katalog, 'pkw', handelsnamen);
  const erster = (anfrage: string) => sucheFahrzeuge(anfrage, index, { klasse: 'pkw' })[0]?.reihe.id;

  it.each([
    ['Golf Variant', 'volkswagen-golf'],
    ['Octavia Combi', 'skoda-octavia'],
    ['A4 Avant', 'audi-a4'],
    ['vw golf', 'volkswagen-golf'],
  ])('„%s“ trifft %s zuerst', (anfrage, id) => {
    expect(erster(anfrage)).toBe(id);
  });

  it('ohne Handelsnamen trifft „Golf Variant“ nicht (die Suchwörter tragen den Treffer)', () => {
    expect(sucheFahrzeuge('Golf Variant', katalogIndex(katalog, 'pkw'), { klasse: 'pkw' })).toEqual([]);
  });

  it('die Suchwörter halten den Index schlank: höchstens 40 Wörter je Reihe', () => {
    for (const e of index) expect((e.suchwoerter ?? '').split(' ').filter(Boolean).length, e.id).toBeLessThanOrEqual(40);
  });

  it('Cupra zeigt in der Liste auch die SEAT-Reihen, darunter den Formentor', () => {
    const liste = reihenFuerListe(index, 'Cupra');
    expect(liste.eigene.length).toBeGreaterThan(0);
    expect(liste.stamm?.reihen.map((r) => r.id)).toContain('seat-formentor');
  });

  it('Jahre: Golf ab der ersten Generation, Käfer ohne Generation ab 1950', () => {
    const golf = index.find((e) => e.id === 'volkswagen-golf');
    const kaefer = index.find((e) => e.id === 'volkswagen-kafer');
    expect(jahreFuerReihe(golf, JAHR).von).toBeLessThanOrEqual(1999);
    expect(jahreFuerReihe(kaefer, JAHR)).toEqual({ von: ERSTES_BAUJAHR, bis: JAHR });
  });
});
