import { describe, expect, it } from 'vitest';

import { ValidationError } from 'payload';

import { problemStelle, variantenAngabe, variantenPruefen } from '@/payload/hooks/varianten-pruefung';
import type { ArtikelVariante, StandardArticle } from '@/lib/types';

import {
  angeboteneWerte,
  artikelVerfuegbarkeit,
  hatVarianten,
  kombinationVorhanden,
  standardPositionPruefen,
  standardPreisdaten,
  zusatzschluesselAufpreis,
  startVariante,
  varianteBezeichnung,
  varianteDetails,
  varianteMerkmalText,
  varianteNachWahl,
  variantePreisdaten,
  variantenOhneBild,
  variantenProbleme,
} from './varianten';

/*
 * Varianten von Standardartikeln (Paket B28-SHOP-01). Alle Artikel, Werte und Preise sind erfundene Testdaten (G4):
 * eine „Testgarnitur“ mit Ausführung und Oberfläche.
 */

const v = (id: string, werte: string[], priceCents: number, extra: Partial<ArtikelVariante> = {}): ArtikelVariante => ({
  id,
  werte,
  priceCents,
  ...extra,
});

const VARIANTEN: ArtikelVariante[] = [
  v('v1', ['DIN links', 'Edelstahl matt'], 4990, { artikelnummer: 'TG-1' }),
  v('v2', ['DIN rechts', 'Edelstahl matt'], 4990),
  v('v3', ['DIN links', 'Messing poliert'], 5990, { availability: 'auf-anfrage' }),
  v('v4', ['DIN rechts', 'Messing poliert'], 5990, { availability: 'nicht-lieferbar', maxQty: 2 }),
];

const ARTIKEL: StandardArticle = {
  id: 'test-garnitur',
  slug: 'test-garnitur',
  name: 'Testgarnitur',
  description: 'Erfundener Testartikel.',
  manufacturer: '',
  scope: '',
  properties: [],
  deliveryTime: '',
  priceCents: 3990,
  maxQty: 5,
  shippingClass: 'zubehoer',
  image: { motif: 'Test', ratio: '1/1' },
  gallery: [],
  tags: [],
  seo: { title: '', description: '', internalLinks: [] },
  example: false,
  merkmale: [
    { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
    { name: 'Oberfläche', werte: ['Edelstahl matt', 'Messing poliert', 'Schwarz'] },
  ],
  varianten: VARIANTEN,
};

const OHNE: StandardArticle = { ...ARTIKEL, merkmale: undefined, varianten: undefined };

describe('Varianten: Anzeige und Wahl', () => {
  it('erkennt Artikel mit Varianten; ohne Merkmale oder ohne Zeilen gilt der Artikel wie bisher', () => {
    expect(hatVarianten(ARTIKEL)).toBe(true);
    expect(hatVarianten(OHNE)).toBe(false);
    expect(hatVarianten({ merkmale: ARTIKEL.merkmale, varianten: [] })).toBe(false);
  });

  it('nennt Werte mit und ohne Merkmal, Bezeichnung und Angaben samt Artikelnummer', () => {
    expect(varianteMerkmalText(ARTIKEL.merkmale, VARIANTEN[0])).toBe('Ausführung: DIN links · Oberfläche: Edelstahl matt');
    expect(varianteBezeichnung('Testgarnitur', VARIANTEN[0])).toBe('Testgarnitur (DIN links, Edelstahl matt)');
    expect(varianteDetails(ARTIKEL.merkmale, VARIANTEN[0])).toBe('Ausführung: DIN links · Oberfläche: Edelstahl matt · Artikelnummer TG-1');
    expect(varianteDetails(ARTIKEL.merkmale, VARIANTEN[1])).toBe('Ausführung: DIN rechts · Oberfläche: Edelstahl matt');
  });

  it('startet mit der ersten lieferbaren Variante', () => {
    expect(startVariante(VARIANTEN)?.id).toBe('v1');
    expect(startVariante([VARIANTEN[2], VARIANTEN[1]])?.id).toBe('v2');
    expect(startVariante([VARIANTEN[3]])?.id).toBe('v4');
    expect(startVariante(undefined)).toBeUndefined();
  });

  it('zeigt nur Werte mit Variante, in der gepflegten Reihenfolge', () => {
    expect(angeboteneWerte(ARTIKEL.merkmale, VARIANTEN, 0)).toEqual(['DIN links', 'DIN rechts']);
    // „Schwarz“ hat keine Variante und erscheint nicht.
    expect(angeboteneWerte(ARTIKEL.merkmale, VARIANTEN, 1)).toEqual(['Edelstahl matt', 'Messing poliert']);
  });

  it('wählt nur angebotene Kombinationen: gleiche übrige Werte, sonst die nächstliegende Variante', () => {
    expect(varianteNachWahl(VARIANTEN, VARIANTEN[0], 0, 'DIN rechts')?.id).toBe('v2');
    expect(varianteNachWahl(VARIANTEN, VARIANTEN[0], 1, 'Messing poliert')?.id).toBe('v3');
    expect(kombinationVorhanden(VARIANTEN, VARIANTEN[0], 0, 'DIN rechts')).toBe(true);
    // Nur zwei der vier Kombinationen: Messing gibt es nur links.
    const zwei = [VARIANTEN[0], VARIANTEN[1], VARIANTEN[2]];
    expect(kombinationVorhanden(zwei, VARIANTEN[1], 1, 'Messing poliert')).toBe(false);
    expect(varianteNachWahl(zwei, VARIANTEN[1], 1, 'Messing poliert')?.id).toBe('v3');
    expect(varianteNachWahl(zwei, VARIANTEN[1], 1, 'Schwarz')).toBeUndefined();
  });

  it('Preisdaten der Variante: eigener Preis, eigene Höchstmenge oder die des Artikels', () => {
    expect(variantePreisdaten(ARTIKEL, VARIANTEN[0])).toEqual({ priceCents: 4990, maxQty: 5 });
    expect(variantePreisdaten(ARTIKEL, VARIANTEN[3])).toEqual({ priceCents: 5990, maxQty: 2 });
    const staffel = v('s', ['DIN links', 'Schwarz'], 1000, { bulkPrices: [{ minQty: 5, priceCents: 900 }] });
    expect(variantePreisdaten(ARTIKEL, staffel).bulkPrices).toEqual([{ minQty: 5, priceCents: 900 }]);
  });

  it('Verfügbarkeit des Artikels über alle Varianten; der Artikel selbst hat Vorrang', () => {
    expect(artikelVerfuegbarkeit(ARTIKEL)).toBe('lieferbar');
    expect(artikelVerfuegbarkeit({ ...ARTIKEL, varianten: [VARIANTEN[2], VARIANTEN[3]] })).toBe('auf-anfrage');
    expect(artikelVerfuegbarkeit({ ...ARTIKEL, varianten: [VARIANTEN[3]] })).toBe('nicht-lieferbar');
    expect(artikelVerfuegbarkeit({ ...ARTIKEL, availability: 'nicht-lieferbar' })).toBe('nicht-lieferbar');
    expect(artikelVerfuegbarkeit(OHNE)).toBe('lieferbar');
  });

  it('gibt dem Browser die Varianten ohne Bild', () => {
    const mitBild = v('b', ['DIN links', 'Schwarz'], 100, { bild: { url: '/api/medien/file/x.jpg', alt: 'x' } });
    expect(variantenOhneBild([mitBild])).toEqual([{ id: 'b', werte: ['DIN links', 'Schwarz'], priceCents: 100 }]);
  });
});

describe('Varianten: Warenkorb und Kasse', () => {
  it('rechnet mit der gewählten Variante; ohne Varianten mit dem Artikel', () => {
    expect(standardPreisdaten(ARTIKEL, 'v2')?.priceCents).toBe(4990);
    expect(standardPreisdaten(ARTIKEL, 'weg')).toBeNull();
    expect(standardPreisdaten(ARTIKEL, undefined)).toBeNull();
    expect(standardPreisdaten(OHNE, undefined)?.priceCents).toBe(3990);
    expect(standardPreisdaten(OHNE, 'v1')).toBeNull();
  });

  it('prüft Variante: fehlt, gibt es nicht, auf Anfrage, nicht lieferbar, lieferbar', () => {
    const fehlt = standardPositionPruefen(ARTIKEL, undefined);
    expect(fehlt.ok).toBe(false);
    expect(!fehlt.ok && fehlt.fehler).toContain('eine Ausführung');
    const weg = standardPositionPruefen(ARTIKEL, 'v9');
    expect(!weg.ok && weg.fehler).toContain('gibt es nicht mehr');
    const anfrage = standardPositionPruefen(ARTIKEL, 'v3');
    expect(!anfrage.ok && anfrage.fehler).toContain('nur auf Anfrage');
    const aus = standardPositionPruefen(ARTIKEL, 'v4');
    expect(!aus.ok && aus.fehler).toContain('derzeit nicht lieferbar');
    const gut = standardPositionPruefen(ARTIKEL, 'v1');
    expect(gut).toMatchObject({
      ok: true,
      bezeichnung: 'Testgarnitur (DIN links, Edelstahl matt)',
      details: 'Ausführung: DIN links · Oberfläche: Edelstahl matt · Artikelnummer TG-1',
      preisdaten: { priceCents: 4990, maxQty: 5 },
    });
  });

  it('ohne Varianten bleibt alles wie bisher; eine gewählte Variante passt dann nicht mehr', () => {
    expect(standardPositionPruefen(OHNE, undefined)).toMatchObject({ ok: true, bezeichnung: 'Testgarnitur', details: '' });
    expect(standardPositionPruefen(OHNE, 'v1').ok).toBe(false);
  });

  it('eine lieferbare Variante ohne Preis ist nicht bestellbar', () => {
    const ohnePreis = { ...ARTIKEL, varianten: [v('n', ['DIN links', 'Schwarz'], 0)] };
    expect(standardPositionPruefen(ohnePreis, 'n').ok).toBe(false);
  });
});

describe('Zusatzschlüssel (A-129)', () => {
  const MIT = { ...ARTIKEL, zusatzschluessel: { inklusive: 3, priceCents: 790, max: 10 } };

  it('rechnet den Aufpreis je Stück und lehnt unpassende Anzahlen ab', () => {
    expect(zusatzschluesselAufpreis(MIT, undefined)).toBe(0);
    expect(zusatzschluesselAufpreis(MIT, 0)).toBe(0);
    expect(zusatzschluesselAufpreis(MIT, 2)).toBe(1580);
    expect(zusatzschluesselAufpreis(MIT, 10)).toBe(7900);
    expect(zusatzschluesselAufpreis(MIT, 11)).toBeNull();
    expect(zusatzschluesselAufpreis(MIT, -1)).toBeNull();
    expect(zusatzschluesselAufpreis(MIT, 1.5)).toBeNull();
    expect(zusatzschluesselAufpreis(ARTIKEL, 1)).toBeNull();
    expect(zusatzschluesselAufpreis(ARTIKEL, 0)).toBe(0);
  });

  it('erhöht Stückpreis und jede Staffel um den Aufpreis; ohne Zusatzschlüssel bleibt alles gleich', () => {
    expect(standardPreisdaten(MIT, 'v1', 2)).toEqual({ priceCents: 4990 + 1580, maxQty: 5 });
    expect(standardPreisdaten(MIT, 'v1')).toEqual(standardPreisdaten(ARTIKEL, 'v1'));
    const staffel = { ...OHNE, bulkPrices: [{ minQty: 5, priceCents: 3500 }], zusatzschluessel: MIT.zusatzschluessel };
    expect(standardPreisdaten(staffel, undefined, 1)).toMatchObject({ priceCents: 3990 + 790, bulkPrices: [{ minQty: 5, priceCents: 3500 + 790 }] });
    expect(standardPreisdaten(MIT, 'v1', 11)).toBeNull();
    expect(standardPreisdaten(ARTIKEL, 'v1', 1)).toBeNull();
  });

  it('nennt die Zusatzschlüssel in Bezeichnung und Angaben der Position', () => {
    expect(standardPositionPruefen(MIT, 'v1', 2)).toMatchObject({
      ok: true,
      bezeichnung: 'Testgarnitur (DIN links, Edelstahl matt) + 2 Zusatzschlüssel je Stück',
      details:
        'Ausführung: DIN links · Oberfläche: Edelstahl matt · Artikelnummer TG-1 · Zusatzschlüssel: 2 je Stück à 7,90\u00a0€ (zusammen 5 Schlüssel je Stück)',
      preisdaten: { priceCents: 6570 },
    });
    expect(standardPositionPruefen(MIT, 'v1', 0)).toMatchObject({ ok: true, bezeichnung: 'Testgarnitur (DIN links, Edelstahl matt)' });
    const zuviel = standardPositionPruefen(MIT, 'v1', 11);
    expect(!zuviel.ok && zuviel.fehler).toContain('höchstens 10 Zusatzschlüssel');
    const keine = standardPositionPruefen(ARTIKEL, 'v1', 1);
    expect(!keine.ok && keine.fehler).toContain('keine Zusatzschlüssel');
  });
});

describe('Varianten: Prüfregeln im Backend', () => {
  const merkmale = [
    { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
    { name: 'Dornmaß', werte: ['55 mm', '65 mm'] },
  ];
  const zeile = (wert1: string, wert2: string, preis: number | null = 49.9, verfuegbarkeit = 'lieferbar') => ({ wert1, wert2, preis, verfuegbarkeit });

  it('ohne Variantenzeilen nichts zu prüfen', () => {
    expect(variantenProbleme([], [], { preisPflicht: true })).toEqual([]);
    expect(variantenProbleme(undefined, undefined, { preisPflicht: true })).toEqual([]);
  });

  it('eine gültige Liste besteht', () => {
    const zeilen = [zeile('DIN links', '55 mm'), zeile('DIN rechts', '55 mm'), zeile('DIN links', '65 mm', null, 'auf-anfrage')];
    expect(variantenProbleme(merkmale, zeilen, { preisPflicht: true })).toEqual([]);
  });

  it('keine doppelte Kombination', () => {
    const probleme = variantenProbleme(merkmale, [zeile('DIN links', '55 mm'), zeile('DIN links', '55 mm')], { preisPflicht: false });
    expect(probleme).toEqual([
      { pfad: 'varianten.1.wert1', meldung: 'Zeile 2: Die Kombination „DIN links, 55 mm“ gibt es schon in Zeile 1.' },
    ]);
  });

  it('jeder Wert gehört zu seinem Merkmal; fehlende Werte werden genannt', () => {
    const probleme = variantenProbleme(merkmale, [zeile('DIN mitte', ''), { wert1: 'DIN links', wert2: '55 mm', wert3: 'zu viel', preis: 10 }], { preisPflicht: false });
    expect(probleme.map((p) => p.pfad)).toEqual(['varianten.0.wert1', 'varianten.0.wert2', 'varianten.1.wert3']);
    expect(probleme[0].meldung).toBe('Zeile 1: „DIN mitte“ gehört nicht zu „Ausführung“. Möglich: DIN links, DIN rechts.');
    expect(probleme[1].meldung).toBe('Zeile 1: Bitte einen Wert für „Dornmaß“ eintragen.');
    expect(probleme[2].meldung).toContain('kein Merkmal');
  });

  it('Preis über 0 € bei lieferbar, aber erst beim Veröffentlichen', () => {
    const zeilen = [zeile('DIN links', '55 mm', null), zeile('DIN rechts', '55 mm', 0), zeile('DIN links', '65 mm', 0, 'nicht-lieferbar')];
    expect(variantenProbleme(merkmale, zeilen, { preisPflicht: false })).toEqual([]);
    const probleme = variantenProbleme(merkmale, zeilen, { preisPflicht: true });
    expect(probleme.map((p) => p.pfad)).toEqual(['varianten.0.preis', 'varianten.1.preis']);
    expect(probleme[0].meldung).toContain('Preis über 0 €');
  });

  it('Merkmale: Name, mindestens ein Wert, keine Doppelten, höchstens drei', () => {
    const probleme = variantenProbleme(
      [
        { name: '', werte: ['a'] },
        { name: 'Farbe', werte: [] },
        { name: 'farbe', werte: ['rot', 'rot'] },
        { name: 'Viertes', werte: ['x'] },
      ],
      [],
      { preisPflicht: false },
    );
    expect(probleme.map((p) => p.pfad)).toEqual([
      'variantenMerkmale',
      'variantenMerkmale.0.name',
      'variantenMerkmale.1.werte',
      'variantenMerkmale.2.name',
      'variantenMerkmale.2.werte',
    ]);
  });

  it('Variantenzeilen ohne Merkmale: erst die Merkmale anlegen', () => {
    expect(variantenProbleme([], [zeile('a', 'b')], { preisPflicht: false })).toEqual([
      { pfad: 'varianten', meldung: 'Bitte zuerst oben unter „Merkmale“ mindestens ein Merkmal mit seinen Werten anlegen.' },
    ]);
  });

  it('der Hook prüft nur Standardartikel, auch Entwürfe, und meldet verständlich mit Feldpfad', () => {
    const aufruf = (data: Record<string, unknown>, originalDoc?: Record<string, unknown>) =>
      variantenPruefen({ data, originalDoc, req: {} as never, collection: { slug: 'produkte' } as never, operation: 'update', context: {} } as never);
    const doppelt = { typ: 'standard', _status: 'draft', variantenMerkmale: merkmale, varianten: [zeile('DIN links', '55 mm'), zeile('DIN links', '55 mm')] };
    expect(() => aufruf(doppelt)).toThrow(ValidationError);
    try {
      aufruf(doppelt);
    } catch (fehler) {
      expect((fehler as ValidationError).data.errors).toEqual([
        { path: 'varianten.1.wert1', message: 'Zeile 2: Die Kombination „DIN links, 55 mm“ gibt es schon in Zeile 1.', label: 'Variante 2: Merkmal 1' },
      ]);
      // Die Sammelmeldung oben nennt die Stelle.
      expect((fehler as Error).message).toContain('Variante 2: Merkmal 1');
    }
    // Codeprodukte und Teil-Updates ohne Varianten bleiben unberührt.
    expect(aufruf({ ...doppelt, typ: 'code_key' })).toBeTruthy();
    expect(aufruf({ name: 'Neu' }, doppelt)).toEqual({ name: 'Neu' });
    // Entwurf ohne Preis geht, Veröffentlichen nicht; der Stand kommt bei Teil-Updates aus dem gespeicherten Artikel.
    const ohnePreis = { typ: 'standard', variantenMerkmale: merkmale, varianten: [zeile('DIN links', '55 mm', null)] };
    expect(aufruf({ ...ohnePreis, _status: 'draft' })).toBeTruthy();
    expect(() => aufruf({ ...ohnePreis, _status: 'published' })).toThrow(ValidationError);
    expect(() => aufruf({ _status: 'published' }, ohnePreis)).toThrow(ValidationError);
  });

  it('nennt die Stelle eines Problems verständlich', () => {
    expect(problemStelle('variantenMerkmale')).toBe('Merkmale');
    expect(problemStelle('variantenMerkmale.0.werte')).toBe('Merkmal 1: Werte');
    expect(problemStelle('varianten')).toBe('Varianten');
    expect(problemStelle('varianten.4.preis')).toBe('Variante 5: Preis');
  });

  it('Angabe in der Liste „Artikel“: Zahl der Varianten und ab welchem Preis', () => {
    expect(variantenAngabe([])).toBe('');
    expect(variantenAngabe([{ preis: 49.9 }])).toBe('1 Variante, 49,90 €');
    expect(variantenAngabe([{ preis: 59.9 }, { preis: 49.9 }, { preis: null, verfuegbarkeit: 'auf-anfrage' }])).toBe('3 Varianten, ab 49,90 €');
    expect(variantenAngabe([{ preis: null }])).toBe('1 Variante');
  });
});
