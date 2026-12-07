import { describe, expect, it } from 'vitest';

import {
  LISTEN_STANDARD,
  listenAdresse,
  listenBesitzt,
  listenWerte,
  listenZustandAusAdresse,
  sortiereListe,
  trefferListe,
  type ListenDaten,
  type ListenZustand,
} from './artikel';

/* Sortierung, Filter und Adresse der Artikelliste (A-110, Plan E1-03, E2-04). Erfundene Testdaten (G4). */

function artikel(name: string, felder: Partial<ListenDaten> = {}): ListenDaten & { id: string } {
  return {
    id: name,
    name,
    description: `Erfundener Artikel ${name}.`,
    manufacturer: '',
    tags: [],
    priceCents: 1000,
    bulkPrices: [],
    maxQty: 5,
    availability: 'lieferbar',
    ...felder,
  } as ListenDaten & { id: string };
}

const namen = (liste: Array<{ name: string }>) => liste.map((a) => a.name);

describe('sortiereListe', () => {
  const liste = [
    artikel('Mitte', { priceCents: 2000 }),
    artikel('Teuer', { priceCents: 5000 }),
    artikel('Billig', { priceCents: 500 }),
    artikel('Auf Anfrage', { priceCents: 100, availability: 'auf-anfrage' }),
    artikel('Nicht da', { priceCents: 100, availability: 'nicht-lieferbar' }),
    artikel('Ohne Preis', { priceCents: 0 }),
  ];

  it('„Empfohlen“ bleibt die Reihenfolge der Daten', () => {
    expect(namen(sortiereListe(liste, 'empfohlen'))).toEqual(namen(liste));
  });

  it('sortiert Preise aufsteigend nach dem Einzelpreis, Artikel ohne Preis oder nicht lieferbar stehen am Ende', () => {
    expect(namen(sortiereListe(liste, 'preis-aufsteigend'))).toEqual([
      'Billig',
      'Mitte',
      'Teuer',
      'Auf Anfrage',
      'Nicht da',
      'Ohne Preis',
    ]);
  });

  it('sortiert Preise absteigend, die Artikel ohne Preis bleiben trotzdem am Ende', () => {
    expect(namen(sortiereListe(liste, 'preis-absteigend'))).toEqual([
      'Teuer',
      'Mitte',
      'Billig',
      'Auf Anfrage',
      'Nicht da',
      'Ohne Preis',
    ]);
  });

  it('nimmt für den Preis den Einzelpreis, nicht den günstigsten Staffelpreis', () => {
    const mitStaffel = [
      artikel('Staffel', { priceCents: 1000, bulkPrices: [{ minQty: 5, priceCents: 100 }] }),
      artikel('Fest', { priceCents: 600 }),
    ];
    expect(namen(sortiereListe(mitStaffel, 'preis-aufsteigend'))).toEqual(['Fest', 'Staffel']);
  });

  it('sortiert nach Name mit deutscher Sortierung', () => {
    const namenListe = [artikel('Zylinder'), artikel('Ähnlich'), artikel('Anker')];
    expect(namen(sortiereListe(namenListe, 'name'))).toEqual(['Ähnlich', 'Anker', 'Zylinder']);
  });

  it('ändert die Eingabe nicht', () => {
    const kopie = [...liste];
    sortiereListe(liste, 'preis-absteigend');
    expect(liste).toEqual(kopie);
  });

  it('hält die Reihenfolge bei gleichem Preis (stabil)', () => {
    const gleich = [artikel('Erster', { priceCents: 700 }), artikel('Zweiter', { priceCents: 700 })];
    expect(namen(sortiereListe(gleich, 'preis-absteigend'))).toEqual(['Erster', 'Zweiter']);
  });
});

describe('trefferListe', () => {
  const liste = [
    artikel('Eins', { manufacturer: 'Firma A', tags: ['Schloss'], availability: 'lieferbar' }),
    artikel('Zwei', { manufacturer: 'Firma B', tags: ['Schloss', 'Tür'], availability: 'auf-anfrage' }),
    artikel('Drei', { manufacturer: '[Hersteller]', tags: ['Tür'], availability: 'nicht-lieferbar' }),
  ];

  it('ohne Auswahl bleiben alle Artikel', () => {
    expect(trefferListe(liste, {})).toHaveLength(3);
  });

  it('„nur lieferbar“ zeigt nur Artikel mit Verfügbarkeit lieferbar', () => {
    expect(namen(trefferListe(liste, { nurLieferbar: true }))).toEqual(['Eins']);
  });

  it('Verfügbarkeit: innerhalb der Gruppe genügt ein Wert, zwischen Gruppen müssen alle passen', () => {
    expect(namen(trefferListe(liste, { stand: ['auf-anfrage', 'nicht-lieferbar'] }))).toEqual(['Zwei', 'Drei']);
    expect(namen(trefferListe(liste, { stand: ['auf-anfrage'], schlagworte: ['Schloss'] }))).toEqual(['Zwei']);
  });

  it('Hersteller nur über gepflegte Namen', () => {
    expect(namen(trefferListe(liste, { hersteller: ['Firma A'] }))).toEqual(['Eins']);
    expect(trefferListe(liste, { hersteller: ['[Hersteller]'] })).toHaveLength(0);
  });

  it('Schlagworte und Suche wirken wie bisher (filterArtikel)', () => {
    expect(namen(trefferListe(liste, { schlagworte: ['Tür'] }))).toEqual(['Zwei', 'Drei']);
    expect(namen(trefferListe(liste, { suche: 'zwei' }))).toEqual(['Zwei']);
  });

  it('mit „ohne“ bleibt die Auswahl der Gruppe außen vor, für die Zählung je Option', () => {
    const gewaehlt = { schlagworte: ['Schloss'], stand: ['lieferbar'] };
    expect(namen(trefferListe(liste, gewaehlt))).toEqual(['Eins']);
    expect(namen(trefferListe(liste, gewaehlt, 'tag'))).toEqual(['Eins']);
    expect(namen(trefferListe(liste, gewaehlt, 'stand'))).toEqual(['Eins', 'Zwei']);
  });
});

describe('listenWerte und listenBesitzt', () => {
  const liste = [
    artikel('A', { manufacturer: 'Zeta', tags: ['Tür', 'Schloss'], availability: 'nicht-lieferbar' }),
    artikel('B', { manufacturer: 'Alpha', tags: ['Schloss'], availability: 'lieferbar' }),
    artikel('C', { manufacturer: '', tags: [], availability: 'lieferbar' }),
  ];

  it('Schlagworte alphabetisch, Hersteller ohne Platzhalter alphabetisch', () => {
    expect(listenWerte(liste, 'tag').map((w) => w.wert)).toEqual(['Schloss', 'Tür']);
    expect(listenWerte(liste, 'hersteller').map((w) => w.wert)).toEqual(['Alpha', 'Zeta']);
  });

  it('Verfügbarkeit in der Reihenfolge der Labels, mit den Wörtern aus den Daten', () => {
    expect(listenWerte(liste, 'stand')).toEqual([
      { wert: 'lieferbar', label: 'Lieferbar' },
      { wert: 'nicht-lieferbar', label: 'Derzeit nicht lieferbar' },
    ]);
  });

  it('listenBesitzt prüft den Wert der Gruppe', () => {
    expect(listenBesitzt(liste[0], 'tag', 'Tür')).toBe(true);
    expect(listenBesitzt(liste[1], 'tag', 'Tür')).toBe(false);
    expect(listenBesitzt(liste[0], 'hersteller', 'Zeta')).toBe(true);
    expect(listenBesitzt(liste[2], 'hersteller', '')).toBe(false);
    expect(listenBesitzt(liste[1], 'stand', 'lieferbar')).toBe(true);
  });
});

describe('Adresse der Artikelliste', () => {
  const voll: ListenZustand = {
    suche: 'Schloss',
    sortierung: 'preis-aufsteigend',
    nurLieferbar: true,
    schlagworte: ['Tür', 'Schloss'],
    hersteller: ['Firma A'],
    stand: ['auf-anfrage'],
    seite: 3,
  };

  it('Standard steht nicht in der Adresse', () => {
    expect(listenAdresse(LISTEN_STANDARD)).toBe('');
    expect(listenAdresse({ ...LISTEN_STANDARD, suche: '   ' })).toBe('');
  });

  it('schreibt alle Angaben mit den Namen sort, lieferbar, tag, hersteller, stand, q und seite', () => {
    const adresse = listenAdresse(voll);
    const parameter = new URLSearchParams(adresse);
    expect(adresse.startsWith('?')).toBe(true);
    expect(parameter.get('q')).toBe('Schloss');
    expect(parameter.get('sort')).toBe('preis-aufsteigend');
    expect(parameter.get('lieferbar')).toBe('1');
    expect(parameter.getAll('tag')).toEqual(['Tür', 'Schloss']);
    expect(parameter.getAll('hersteller')).toEqual(['Firma A']);
    expect(parameter.getAll('stand')).toEqual(['auf-anfrage']);
    expect(parameter.get('seite')).toBe('3');
  });

  it('liest die Adresse zurück, ohne dass etwas verloren geht', () => {
    expect(listenZustandAusAdresse(listenAdresse(voll))).toEqual(voll);
  });

  it('verwirft unbekannte Werte und ungültige Seiten', () => {
    const zustand = listenZustandAusAdresse('?sort=beliebt&seite=-2&stand=irgendwas&stand=lieferbar&lieferbar=ja');
    expect(zustand.sortierung).toBe('empfohlen');
    expect(zustand.seite).toBe(1);
    expect(zustand.stand).toEqual(['lieferbar']);
    expect(zustand.nurLieferbar).toBe(false);
    expect(listenZustandAusAdresse('?seite=abc').seite).toBe(1);
  });

  it('hebt doppelte Werte auf', () => {
    expect(listenZustandAusAdresse('?tag=A&tag=A&tag=B').schlagworte).toEqual(['A', 'B']);
  });
});
