import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { afterAll, describe, expect, it } from 'vitest';

import { preisAb } from '@/lib/artikel';
import { defaults } from '@/lib/data/defaults';
import { standardartikelZuPayload } from '@/lib/data/payload-mapping';
import { VERFUEGBARKEITEN, istBestellbar } from '@/lib/data/shop';
import type { ShopHersteller, ShopKategorie, StandardArticle } from '@/lib/types';
import { MERKMALE_MAX as MERKMALE_MAX_SEITE, VARIANTEN_MAX as VARIANTEN_MAX_SEITE, standardPositionPruefen, variantenProbleme } from '@/lib/varianten';

import {
  ARTIKEL_SPALTEN,
  FREIWILLIGE_SPALTEN,
  MERKMALE_MAX,
  PFLICHT_SPALTEN,
  SPALTEN,
  VARIANTEN_MAX,
  VERFUEGBARKEIT_WERTE,
  VERSANDKLASSEN_WERTE,
  arbeiteArtikelEin,
  importiere,
  leseArtikelTabelle,
  lesePaare,
  platzhalterIn,
  pruefeArtikel,
} from './artikel-import.mjs';

/* Erfundene Testdaten (G4): Hersteller „Testwerk“ und „Altwerk“, Artikel, Preise und Kennungen nur zur Prüfung der Mechanik. */
const HERSTELLER: ShopHersteller[] = [
  { id: 'testwerk', slug: 'testwerk', name: 'Testwerk', einsatz: 'Test', angeboten: true, reihenfolge: 10 },
  { id: 'altwerk', slug: 'altwerk', name: 'Altwerk', einsatz: 'Test', angeboten: false, reihenfolge: 20 },
];
const KATEGORIEN: ShopKategorie[] = [
  ...defaults.kategorien(),
  { ...defaults.kategorien()[0], id: 'test-verborgen', slug: 'test-verborgen', name: 'Test verborgen', art: 'artikel', eltern: 'schliesstechnik-und-zubehoer', sichtbar: false },
];
const CODELINIEN = [{ id: 'testwerk-codelinie-c1', slug: 'testwerk-codelinie-c1' }];
const VORLAGE = path.join(process.cwd(), '_werkstatt/ausbau/erhebung/boegen/ARTIKEL-vorlage.csv');

type Spalte = (typeof SPALTEN)[number];
const KOPF = SPALTEN.join(';');

function zeile(felder: Partial<Record<Spalte, string>> = {}): string {
  const werte: Record<string, string> = {
    kategorie: 'Türgarnituren',
    name: 'Garnitur T1',
    hersteller: 'Testwerk',
    beschreibung: 'Erfundene Testgarnitur zur Prüfung des Imports.',
    preis: '49,90',
    versandklasse: 'zubehoer',
    gruppe: '',
    variante: '',
    staffel: '3:47,90|5:45,90',
    max_stueck: '10',
    eigenschaften: 'Material: Edelstahl|Verhältnis: 1:2',
    lieferumfang: '1 Garnitur, Schrauben',
    lieferzeit: '2 bis 4 Werktage (Test)',
    verfuegbarkeit: '',
    artikelnummer: 'TG-100',
    bild_datei: 'garnitur t1.jpg',
    quelle: 'Testliste Nr. 1',
    gpsr_hersteller: '',
    gpsr_anschrift: 'Teststraße 1, 00000 Testort',
    gpsr_email: 'kontakt@testwerk.test',
    gpsr_website: 'www.testwerk.test',
    sicherheitshinweise: '',
    ...felder,
  };
  return SPALTEN.map((spalte: string) => `"${werte[spalte].replace(/"/g, '""')}"`).join(';');
}

/** Eine Variantenzeile der Gruppe „Beschlag S1“; Angaben des Artikels nur in der ersten Zeile. */
function variante(variantenText: string, preis: string, felder: Partial<Record<Spalte, string>> = {}): string {
  return zeile({
    kategorie: '',
    name: '',
    hersteller: '',
    beschreibung: '',
    versandklasse: '',
    max_stueck: '',
    eigenschaften: '',
    lieferumfang: '',
    lieferzeit: '',
    bild_datei: '',
    gpsr_anschrift: '',
    gpsr_email: '',
    gpsr_website: '',
    staffel: '',
    gruppe: 'Beschlag S1',
    variante: variantenText,
    preis,
    artikelnummer: '',
    ...felder,
  });
}
const ersteVariante = (variantenText: string, preis: string, felder: Partial<Record<Spalte, string>> = {}) =>
  variante(variantenText, preis, {
    kategorie: 'Sicherheitsbeschläge',
    name: 'Testwerk Beschlag S1',
    hersteller: 'Testwerk',
    beschreibung: 'Erfundener Testbeschlag mit Varianten.',
    versandklasse: 'Zylinder',
    max_stueck: '4',
    eigenschaften: 'Material: Edelstahl',
    ...felder,
  });

const tabelle = (...zeilen: string[]) => [KOPF, ...zeilen].join('\r\n');
const lauf = (text: string, bestand: StandardArticle[] = []) =>
  importiere({ text, bestand, hersteller: HERSTELLER, kategorien: KATEGORIEN, codeLinien: CODELINIEN });

describe('Artikel einlesen und prüfen', () => {
  it('übernimmt einen vollständigen Artikel ohne example, mit Hersteller, Kategorie, Staffel, Eigenschaften und GPSR', () => {
    const ergebnis = lauf(tabelle(zeile()));
    expect(ergebnis.fehler).toEqual([]);
    expect(ergebnis.ok).toBe(true);
    const [artikel] = ergebnis.liste as StandardArticle[];
    expect(artikel).toMatchObject({
      id: 'testwerk-garnitur-t1',
      slug: 'testwerk-garnitur-t1',
      name: 'Garnitur T1',
      description: 'Erfundene Testgarnitur zur Prüfung des Imports.',
      manufacturer: 'Testwerk',
      manufacturerId: 'testwerk',
      categoryId: 'tuergarnituren',
      scope: '1 Garnitur, Schrauben',
      deliveryTime: '2 bis 4 Werktage (Test)',
      priceCents: 4990,
      bulkPrices: [
        { minQty: 3, priceCents: 4790 },
        { minQty: 5, priceCents: 4590 },
      ],
      maxQty: 10,
      shippingClass: 'zubehoer',
      properties: [
        { name: 'Material', value: 'Edelstahl' },
        { name: 'Verhältnis', value: '1:2' },
      ],
      gallery: [],
      tags: [],
      example: false,
      gpsr: {
        manufacturerName: 'Testwerk',
        manufacturerAddress: 'Teststraße 1, 00000 Testort',
        manufacturerEmail: 'kontakt@testwerk.test',
        manufacturerWebsite: 'www.testwerk.test',
        productId: 'TG-100',
      },
    });
    expect(artikel.image.note).toContain('garnitur t1.jpg');
    expect(artikel).not.toHaveProperty('availability');
    expect(artikel).not.toHaveProperty('varianten');
    expect(istBestellbar(artikel)).toBe(true);
    expect(ergebnis.neu).toEqual(['testwerk-garnitur-t1']);
  });

  it('bildet die Kennung ohne doppelten Herstellernamen und übernimmt die Verfügbarkeit', () => {
    const ergebnis = lauf(tabelle(zeile({ name: 'Testwerk Garnitur T2', verfuegbarkeit: 'Auf Anfrage', staffel: '' })));
    expect(ergebnis.fehler).toEqual([]);
    const [artikel] = ergebnis.liste as StandardArticle[];
    expect(artikel).toMatchObject({ id: 'testwerk-garnitur-t2', availability: 'auf-anfrage' });
    expect(artikel).not.toHaveProperty('bulkPrices');
    expect(istBestellbar(artikel)).toBe(false);
  });

  it('kommt mit den Pflichtspalten allein aus (freiwillige Spalten fehlen ganz, Komma als Trenner)', () => {
    const text = [
      PFLICHT_SPALTEN.join(','),
      '"Panikschlösser","Panikschloss P1","Testwerk","Erfundenes Testschloss.","129,00","zylinder"',
      ',,,,,',
    ].join('\n');
    const ergebnis = lauf(text);
    expect(ergebnis.fehler).toEqual([]);
    const [artikel] = ergebnis.liste as StandardArticle[];
    expect(artikel).toMatchObject({ id: 'testwerk-panikschloss-p1', priceCents: 12900, maxQty: 20, shippingClass: 'zylinder', categoryId: 'panikschloesser', properties: [], scope: '', deliveryTime: '' });
    expect(artikel).not.toHaveProperty('gpsr');
    expect(artikel.image).toEqual({ motif: 'Produktfoto Panikschloss P1', ratio: '1/1' });
  });

  it('prüft Kopfzeile: Pflichtspalten, unbekannte (etwa Einkaufspreis) und doppelte Spalten', () => {
    expect(leseArtikelTabelle('name;preis\nA;1').fehler).toEqual(['Kopfzeile: Spalte(n) fehlen: kategorie, hersteller, beschreibung, versandklasse']);
    const mitEk = leseArtikelTabelle(`${KOPF};ek\n${zeile()};"20,00"`);
    expect(mitEk.fehler[0]).toMatch(/unbekannte Spalte\(n\): „ek“/);
    expect(mitEk.zeilen).toEqual([]);
    expect(leseArtikelTabelle(`${KOPF};preis`).fehler[0]).toMatch(/doppelt: preis/);
    expect(leseArtikelTabelle(`${KOPF};`).fehler[0]).toMatch(/leere Überschrift/);
    expect(lauf('').fehler).toEqual(['Die Tabelle ist leer.']);
  });

  it('lehnt fehlende Pflichtangaben und falsche Formate ab und schreibt nichts', () => {
    const faelle: Array<[Partial<Record<Spalte, string>>, RegExp]> = [
      [{ beschreibung: '' }, /Pflichtfeld leer: beschreibung/],
      [{ versandklasse: '' }, /Pflichtfeld leer: versandklasse/],
      [{ versandklasse: 'Brief' }, /versandklasse „Brief“ ist keine von/],
      [{ preis: '' }, /Pflichtfeld leer: preis/],
      [{ preis: '49,90 €' }, /Preis .* kein gültiges Format/],
      [{ preis: '0' }, /Preis .* kein gültiges Format/],
      [{ staffel: '3:49,90' }, /nicht günstiger/],
      [{ staffel: 'ab drei' }, /Format/],
      [{ max_stueck: '1000' }, /max_stueck „1000“ ist keine ganze Zahl von 1 bis 999/],
      [{ max_stueck: 'viele' }, /max_stueck/],
      [{ verfuegbarkeit: 'bald' }, /verfuegbarkeit „bald“ ist keine von/],
      [{ eigenschaften: 'Edelstahl' }, /nicht im Format „Merkmal: Wert“/],
      [{ eigenschaften: 'Material: A|material: B' }, /steht doppelt/],
      [{ bild_datei: 'fotos/garnitur.jpg' }, /bild_datei .* kein Dateiname/],
      [{ bild_datei: 'garnitur.pdf' }, /bild_datei/],
      [{ gpsr_email: 'kontakt-at-testwerk' }, /gpsr_email .* keine E-Mail-Adresse/],
      [{ gpsr_website: 'kein link' }, /gpsr_website .* keine Webadresse/],
      [{ artikelnummer: 'X'.repeat(61) }, /artikelnummer ist zu lang/],
    ];
    for (const [felder, muster] of faelle) {
      const ergebnis = lauf(tabelle(zeile(felder)));
      expect(ergebnis.ok, JSON.stringify(felder)).toBe(false);
      expect(ergebnis.fehler.join('\n'), JSON.stringify(felder)).toMatch(muster);
      expect(ergebnis.liste).toEqual([]);
    }
  });

  it('lehnt Platzhalter in Texten ab (R4)', () => {
    for (const text of ['[Hersteller eintragen]', 'TODO', 'Lorem ipsum dolor', 'Platzhaltertext', 'Garnitur (Beispiel)']) {
      expect(platzhalterIn(text), text).toBeDefined();
      expect(lauf(tabelle(zeile({ beschreibung: text }))).fehler[0], text).toMatch(/beschreibung enthält einen Platzhalter/);
    }
    expect(platzhalterIn('Garnitur aus Edelstahl, Dornmaß 55 mm')).toBeUndefined();
  });

  it('meldet Zeilen mit falscher Felderzahl', () => {
    const ergebnis = lauf([KOPF, `${zeile()};"zu viel"`].join('\n'));
    expect(ergebnis.fehler[0]).toBe(`Zeile 2: ${SPALTEN.length + 1} statt ${SPALTEN.length} Felder`);
  });

  it('schlägt einen unbekannten Hersteller als neuen Stammeintrag vor und lehnt einen nicht angebotenen ab', () => {
    const ergebnis = lauf(tabelle(zeile({ hersteller: 'Neuwerk' }), zeile({ hersteller: 'NEUWERK', name: 'Garnitur T3' })));
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.vorschlaege).toEqual([{ id: 'neuwerk', slug: 'neuwerk', name: 'Neuwerk', einsatz: '', angeboten: true, reihenfolge: 30 }]);
    expect(ergebnis.fehler[0]).toContain('(Zeile 2, 3)');
    expect(lauf(tabelle(zeile({ hersteller: 'Altwerk' }))).fehler[0]).toMatch(/als nicht angeboten/);
  });

  it('nimmt nur sichtbare Artikel-Kategorien', () => {
    expect(lauf(tabelle(zeile({ kategorie: 'Schlüssel nach Code' }))).fehler[0]).toMatch(/keine Artikel-Kategorie/);
    expect(lauf(tabelle(zeile({ kategorie: 'Gleichschließende Zylinder und Sperrschließungen' }))).fehler[0]).toMatch(/keine Artikel-Kategorie/);
    expect(lauf(tabelle(zeile({ kategorie: 'Gibt es nicht' }))).fehler[0]).toMatch(/steht nicht in den Shop-Kategorien/);
    expect(lauf(tabelle(zeile({ kategorie: 'Test verborgen' }))).fehler[0]).toMatch(/im Shop verborgen/);
    for (const kategorie of ['schliesstechnik-und-zubehoer', 'Panikschlösser', 'tuergarnituren', 'Sicherheitsbeschläge', 'Elektronische Zutrittslösungen']) {
      expect(lauf(tabelle(zeile({ kategorie }))).fehler, kategorie).toEqual([]);
    }
  });

  it('meldet doppelte Kennungen und Konflikte mit Codelinien', () => {
    expect(lauf(tabelle(zeile(), zeile({ name: 'Testwerk Garnitur T1' }))).fehler[0]).toMatch(/gleiche Kennung „testwerk-garnitur-t1“ wie Zeile 2/);
    expect(lauf(tabelle(zeile({ name: 'Codelinie C1' }))).fehler[0]).toMatch(/hat schon eine Codelinie/);
  });

  it('übergeht die als Beispiel gekennzeichneten Zeilen der Vorlage; die Vorlage nennt alle Spalten', () => {
    const { zeilen, fehler } = leseArtikelTabelle(readFileSync(VORLAGE, 'utf8'));
    expect(fehler).toEqual([]);
    expect(zeilen).toHaveLength(2);
    expect(Object.keys(zeilen[0])).toEqual(expect.arrayContaining([...SPALTEN]));
    expect(pruefeArtikel(zeilen, { hersteller: HERSTELLER, kategorien: KATEGORIEN })).toMatchObject({ artikel: [], fehler: [], uebersprungen: 2 });
  });

  it('übergeht nur Zeilen mit Beispiel-Namen und -Hersteller und meldet übrig gebliebene Beispielangaben', () => {
    const beispiel = zeile({ name: 'Beispiel Garnitur', hersteller: 'Beispiel Hersteller A' });
    const ergebnis = pruefeArtikel(leseArtikelTabelle(tabelle(zeile(), beispiel)).zeilen, { hersteller: HERSTELLER, kategorien: KATEGORIEN });
    expect(ergebnis).toMatchObject({ fehler: [], uebersprungen: 1, beispielzeilen: [3] });
    expect(ergebnis.artikel.map((a) => a.id)).toEqual(['testwerk-garnitur-t1']);

    // Eine echte Zeile entfällt nie still: Reste der Vorlage brechen ab, statt die Zeile zu übergehen.
    const reste = [
      zeile({ quelle: 'Beispiel, bitte durch eigene Angaben ersetzen' }),
      zeile({ name: 'Beispiel Garnitur' }),
      zeile({ hersteller: 'Beispiel Hersteller A' }),
      zeile({ beschreibung: 'Beispielzeile, wird nicht übernommen.' }),
    ];
    for (const text of reste) {
      const r = lauf(tabelle(text));
      expect(r.ok).toBe(false);
      expect(r.uebersprungen).toBe(0);
      expect(r.fehler[0]).toMatch(/^Zeile 2: .*Angaben der Beispielzeilen/);
    }

    // Eine Gruppe ist ganz Beispiel oder ganz echt.
    const gemischt = lauf(
      tabelle(
        ersteVariante('Ausführung: DIN links', '89,00', { name: 'Beispiel Beschlag', hersteller: 'Beispiel Hersteller B', gruppe: 'Schutz S1' }),
        variante('Ausführung: DIN rechts', '89,00', { gruppe: 'Schutz S1' }),
      ),
    );
    expect(gemischt.ok).toBe(false);
    expect(gemischt.fehler.join(' ')).toMatch(/Zeile 3: die gruppe „Schutz S1“ steht auch an einer Beispielzeile/);
  });

  it('teilt die Spalten sauber auf', () => {
    expect(SPALTEN).toEqual([...PFLICHT_SPALTEN, ...FREIWILLIGE_SPALTEN]);
    expect(ARTIKEL_SPALTEN.every((spalte: string) => SPALTEN.includes(spalte))).toBe(true);
    expect(lesePaare('', { spalte: 'x' })).toEqual([]);
  });
});

describe('Varianten (MA-67) im vorhandenen Datenmodell', () => {
  const gruppe = () =>
    lauf(
      tabelle(
        ersteVariante('Ausführung: DIN links|Oberfläche: Edelstahl matt', '89,00', { artikelnummer: 'S1-LE' }),
        variante('Ausführung: DIN rechts|Oberfläche: Edelstahl matt', '89,00', { artikelnummer: 'S1-RE' }),
        zeile({ name: 'Garnitur T9', staffel: '' }),
        variante('Ausführung: DIN links|Oberfläche: Messing poliert', '99,50', { verfuegbarkeit: 'auf-anfrage', kategorie: 'Sicherheitsbeschläge' }),
      ),
    );

  it('macht aus Zeilen mit derselben Gruppe einen Artikel mit Merkmalen und Varianten', () => {
    const ergebnis = gruppe();
    expect(ergebnis.fehler).toEqual([]);
    const [beschlag, garnitur] = ergebnis.liste as StandardArticle[];
    expect(garnitur.id).toBe('testwerk-garnitur-t9');
    expect(beschlag).toMatchObject({
      id: 'testwerk-beschlag-s1',
      name: 'Testwerk Beschlag S1',
      categoryId: 'sicherheitsbeschlaege',
      shippingClass: 'zylinder',
      maxQty: 4,
      priceCents: 8900,
      merkmale: [
        { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
        { name: 'Oberfläche', werte: ['Edelstahl matt', 'Messing poliert'] },
      ],
      varianten: [
        { id: 'din-links-edelstahl-matt', werte: ['DIN links', 'Edelstahl matt'], priceCents: 8900, artikelnummer: 'S1-LE' },
        { id: 'din-rechts-edelstahl-matt', werte: ['DIN rechts', 'Edelstahl matt'], priceCents: 8900, artikelnummer: 'S1-RE' },
        { id: 'din-links-messing-poliert', werte: ['DIN links', 'Messing poliert'], priceCents: 9950, availability: 'auf-anfrage' },
      ],
    });
    expect(beschlag).not.toHaveProperty('bulkPrices');
    expect(beschlag).not.toHaveProperty('availability');
    expect(beschlag).not.toHaveProperty('gpsr');
  });

  it('zeigt einen Artikel ohne lieferbare Variante nicht als lieferbar', () => {
    const anfrage = lauf(
      tabelle(
        ersteVariante('Ausführung: DIN links', '89,00', { verfuegbarkeit: 'auf-anfrage' }),
        variante('Ausführung: DIN rechts', '89,00', { verfuegbarkeit: 'nicht-lieferbar' }),
      ),
    );
    expect(anfrage.fehler).toEqual([]);
    const [a] = anfrage.liste as StandardArticle[];
    expect(a.availability).toBe('auf-anfrage');
    expect(istBestellbar(a)).toBe(false);
    expect(
      variantenProbleme(
        a.merkmale!.map((m) => ({ name: m.name, werte: m.werte })),
        a.varianten!.map((v) => ({ wert1: v.werte[0], preis: v.priceCents / 100, verfuegbarkeit: v.availability ?? 'lieferbar' })),
        { preisPflicht: true },
      ),
    ).toEqual([]);

    const nicht = lauf(
      tabelle(
        ersteVariante('Ausführung: DIN links', '89,00', { verfuegbarkeit: 'nicht-lieferbar' }),
        variante('Ausführung: DIN rechts', '89,00', { verfuegbarkeit: 'nicht-lieferbar' }),
      ),
    );
    expect((nicht.liste as StandardArticle[])[0].availability).toBe('nicht-lieferbar');

    // Eine lieferbare Variante genügt: Der Artikel bleibt bestellbar (siehe oben, ohne `availability`).
    const [gemischt] = gruppe().liste as StandardArticle[];
    expect(istBestellbar(gemischt)).toBe(true);
  });

  it('besteht die Prüfregeln des Backends, rechnet wie Seite und Kasse und lässt sich in die Datenbank übertragen', () => {
    const [beschlag] = gruppe().liste as StandardArticle[];
    const probleme = variantenProbleme(
      beschlag.merkmale!.map((m) => ({ name: m.name, werte: m.werte })),
      beschlag.varianten!.map((v) => ({ wert1: v.werte[0], wert2: v.werte[1], preis: v.priceCents / 100, verfuegbarkeit: v.availability ?? 'lieferbar' })),
      { preisPflicht: true },
    );
    expect(probleme).toEqual([]);
    expect(preisAb(beschlag)).toMatchObject({ cents: 8900, varianten: 2 });
    expect(standardPositionPruefen(beschlag, 'din-links-edelstahl-matt')).toMatchObject({ ok: true, bezeichnung: 'Testwerk Beschlag S1 (DIN links, Edelstahl matt)' });
    expect(standardPositionPruefen(beschlag, 'din-links-messing-poliert').ok).toBe(false);
    const daten = standardartikelZuPayload(beschlag);
    expect(daten).toMatchObject({ typ: 'standard', kennung: 'testwerk-beschlag-s1', beispiel: false, _status: 'published', preis: 89 });
    expect(daten.varianten).toHaveLength(3);
    expect(daten.variantenMerkmale).toEqual([
      { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
      { name: 'Oberfläche', werte: ['Edelstahl matt', 'Messing poliert'] },
    ]);
  });

  it('verlangt in weiteren Zeilen leere oder gleiche Angaben des Artikels', () => {
    const ergebnis = lauf(tabelle(ersteVariante('Ausführung: DIN links', '89,00'), variante('Ausführung: DIN rechts', '89,00', { beschreibung: 'Andere Beschreibung.' })));
    expect(ergebnis.fehler).toEqual(['Gruppe „Beschlag S1“: beschreibung weicht ab (Zeilen 2, 3); in weiteren Zeilen leer lassen oder genau gleich schreiben']);
    const gleich = lauf(tabelle(ersteVariante('Ausführung: DIN links', '89,00'), variante('Ausführung: DIN rechts', '89,00', { name: 'Testwerk Beschlag S1' })));
    expect(gleich.fehler).toEqual([]);
  });

  it('lehnt unklare Varianten ab', () => {
    const faelle: Array<[string[], RegExp]> = [
      [[ersteVariante('Ausführung: DIN links', '89,00'), variante('Oberfläche: matt', '89,00')], /weichen von Zeile 2 ab/],
      [[ersteVariante('Ausführung: DIN links', '89,00'), variante('Ausführung: DIN links', '79,00')], /gibt es schon in Zeile 2/],
      [[ersteVariante('Ausführung: DIN links', '89,00'), variante('Ausführung: DIN-links', '79,00')], /dieselbe Kennung „din-links“ wie Zeile 2/],
      [[zeile({ variante: 'Ausführung: DIN links' })], /variante ist gefüllt, gruppe aber leer/],
      [[ersteVariante('', '89,00')], /variante aber leer/],
      [[ersteVariante('Ausführung: DIN links', '89,00', { staffel: '3:79,00' })], /staffel bei Varianten nicht möglich/],
      [[ersteVariante('A: 1|B: 2|C: 3|D: 4', '89,00')], /höchstens 3 Merkmale/],
      [[ersteVariante(`Ausführung: ${'x'.repeat(81)}`, '89,00')], /zu lang \(höchstens 80 Zeichen\)/],
      [[ersteVariante('Ausführung: DIN links', '89,00'), variante('Ausführung: DIN rechts', '')], /Zeile 3: Pflichtfeld leer: preis/],
    ];
    for (const [zeilen, muster] of faelle) {
      const ergebnis = lauf(tabelle(...zeilen));
      expect(ergebnis.ok, String(muster)).toBe(false);
      expect(ergebnis.fehler.join('\n'), String(muster)).toMatch(muster);
    }
  });

  it('nutzt dieselben Grenzen wie die Seite', () => {
    expect(MERKMALE_MAX).toBe(MERKMALE_MAX_SEITE);
    expect(VARIANTEN_MAX).toBe(VARIANTEN_MAX_SEITE);
    expect([...VERFUEGBARKEIT_WERTE]).toEqual([...VERFUEGBARKEITEN]);
    // Jede erlaubte Versandklasse hat mindestens eine Versandart.
    const versand = JSON.parse(readFileSync(path.join(process.cwd(), 'content/settings.json'), 'utf8')).shipping as Array<{ productClasses: string[] }>;
    for (const klasse of VERSANDKLASSEN_WERTE) expect(versand.some((v) => v.productClasses.includes(klasse)), klasse).toBe(true);
  });
});

describe('Bestand', () => {
  it('ersetzt einen echten Artikel mit derselben Kennung, behält alle anderen und überschreibt kein Beispiel', () => {
    const [neu] = lauf(tabelle(zeile())).liste as StandardArticle[];
    const andere = { ...neu, id: 'andere', slug: 'andere' };
    const alt = { ...neu, priceCents: 100 };
    expect(arbeiteArtikelEin([andere, alt], [neu])).toEqual({ liste: [andere, neu], neu: [], ersetzt: ['testwerk-garnitur-t1'], fehler: [] });
    const ergebnis = lauf(tabelle(zeile()), [{ ...alt, example: true }]);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.fehler[0]).toMatch(/Beispiel/);
  });
});

describe('Lauf über die Datei', () => {
  const ordner = mkdtempSync(path.join(os.tmpdir(), 'artikel-'));
  afterAll(() => rmSync(ordner, { recursive: true, force: true }));
  const skript = path.join(process.cwd(), 'scripts/artikel-import.mjs');
  // Hersteller und Kategorie aus den echten Stammlisten (content/), Artikel und Preise erfunden.
  const gut = tabelle(zeile({ hersteller: 'BKS', name: 'Testschloss P1', kategorie: 'Panikschlösser', gpsr_anschrift: '', gpsr_email: '', gpsr_website: '' }));
  const starte = (...argumente: string[]) => spawnSync(process.execPath, [skript, ...argumente], { encoding: 'utf8' });

  it('schreibt bei einer fehlerhaften Zeile weder Entwurf noch Zieldatei', () => {
    const csv = path.join(ordner, 'fehler.csv');
    const ziel = path.join(ordner, 'fehler-ziel.json');
    const entwurf = path.join(ordner, 'fehler-entwurf.json');
    writeFileSync(csv, tabelle(zeile({ hersteller: 'BKS', preis: '' })));
    const ergebnis = starte(csv, `--ziel=${ziel}`, `--entwurf=${entwurf}`, '--oeffentlich');
    expect(ergebnis.status).toBe(1);
    expect(ergebnis.stderr).toContain('Pflichtfeld leer: preis');
    expect(existsSync(ziel)).toBe(false);
    expect(existsSync(entwurf)).toBe(false);
  });

  it('schreibt ohne Schalter nur den Entwurf; die Seite bleibt unverändert', () => {
    const csv = path.join(ordner, 'gut.csv');
    const ziel = path.join(ordner, 'entwurf-ziel.json');
    const entwurf = path.join(ordner, 'entwurf.json');
    writeFileSync(csv, gut);
    writeFileSync(ziel, '[]\n');
    const ergebnis = starte(csv, `--ziel=${ziel}`, `--entwurf=${entwurf}`);
    expect(ergebnis.status, ergebnis.stderr).toBe(0);
    expect(readFileSync(ziel, 'utf8')).toBe('[]\n');
    const inhalt = JSON.parse(readFileSync(entwurf, 'utf8')) as { neu: string[]; artikel: StandardArticle[] };
    expect(inhalt.neu).toEqual(['bks-testschloss-p1']);
    expect(inhalt.artikel.map((a) => [a.manufacturerId, a.categoryId, a.example])).toEqual([['bks', 'panikschloesser', false]]);
    expect(ergebnis.stdout).toContain('Auf der Seite ändert sich nichts');
  });

  it('prüft mit --trocken nur', () => {
    const csv = path.join(ordner, 'trocken.csv');
    const ziel = path.join(ordner, 'trocken-ziel.json');
    const entwurf = path.join(ordner, 'trocken-entwurf.json');
    writeFileSync(csv, gut);
    const ergebnis = starte(csv, '--trocken', '--oeffentlich', `--ziel=${ziel}`, `--entwurf=${entwurf}`);
    expect(ergebnis.status, ergebnis.stderr).toBe(0);
    expect(existsSync(ziel)).toBe(false);
    expect(existsSync(entwurf)).toBe(false);
  });

  it('veröffentlicht mit --oeffentlich in die Zieldatei und behält vorhandene Einträge', () => {
    const csv = path.join(ordner, 'oeffentlich.csv');
    const ziel = path.join(ordner, 'oeffentlich-ziel.json');
    const entwurf = path.join(ordner, 'oeffentlich-entwurf.json');
    writeFileSync(csv, gut);
    const vorhanden = { ...(lauf(tabelle(zeile())).liste as StandardArticle[])[0], id: 'vorhanden', slug: 'vorhanden' };
    writeFileSync(ziel, `${JSON.stringify([vorhanden], null, 2)}\n`);
    const ergebnis = starte(csv, '--oeffentlich', `--ziel=${ziel}`, `--entwurf=${entwurf}`);
    expect(ergebnis.status, ergebnis.stderr).toBe(0);
    const liste = JSON.parse(readFileSync(ziel, 'utf8')) as StandardArticle[];
    expect(liste.map((a) => [a.id, a.example])).toEqual([
      ['vorhanden', false],
      ['bks-testschloss-p1', false],
    ]);
    expect(existsSync(entwurf)).toBe(false);
    expect(ergebnis.stdout).not.toContain('Hinweis:');

    // Zweiter Lauf: derselbe Artikel wird ersetzt; der Lauf sagt, dass das eine bestehende Datenbank nicht erreicht.
    const nochmal = starte(csv, '--oeffentlich', `--ziel=${ziel}`, `--entwurf=${entwurf}`);
    expect(nochmal.status, nochmal.stderr).toBe(0);
    expect(nochmal.stdout).toContain('ersetzt: 1');
    expect(nochmal.stdout).toMatch(/Hinweis: 1 Artikel ersetzt \(bks-testschloss-p1\).*im Backend pflegen/);
  });

  it('bricht bei einem unbekannten Schalter ab, ohne etwas zu schreiben', () => {
    const csv = path.join(ordner, 'schalter.csv');
    const ziel = path.join(ordner, 'schalter-ziel.json');
    writeFileSync(csv, gut);
    const ergebnis = starte(csv, '--oefentlich', `--ziel=${ziel}`, `--entwurf=${path.join(ordner, 'schalter-entwurf.json')}`);
    expect(ergebnis.status).toBe(1);
    expect(ergebnis.stderr).toContain('Unbekannte(r) Schalter: --oefentlich');
    expect(existsSync(ziel)).toBe(false);
  });
});
