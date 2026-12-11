import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import {
  anfrageHref,
  fahrzeugZiel,
  KATALOG_QUELLE,
  katalogIndex,
  KRAFTRAD_QUELLE,
  markenAZ,
  markenZuordnung,
  type KatalogEintrag,
} from '@/components/autoschluessel/fahrzeug-ziel';
import { defaults } from '@/lib/data/defaults';
import { VARIANTEN_QUELLE } from '@/lib/fahrzeuge/varianten';
import type { FahrzeugReihe } from '@/lib/types';

import {
  anzahlText,
  assistentMitReihe,
  begrenzeGruppen,
  bestandText,
  GENERATIONEN_QUELLE,
  generationenTexte,
  gepflegteZuerst,
  katalogVermerke,
  KRAFTRAD_UEBERSICHT_ADRESSE,
  kraftradAnfrage,
  markenSeite,
  modellSeite,
  nachMarke,
  quellenVermerke,
  reiheZiel,
  reihenDerBestandsmarke,
  sucheNachMarke,
  UEBERSICHT_ANKER,
  verknuepfteReihe,
  ZIEL_TEXT,
  zielMarken,
  zuordnungFuer,
} from './uebersicht';

/* Fahrzeugübersicht (FZ-27, A-119): reine Funktionen gegen den echten Katalog (öffentliche KBA-Daten) und den
 * Standardbestand. Keine Kundendaten (G4). */

const ROH = JSON.parse(readFileSync(path.join(process.cwd(), 'content/fahrzeugkatalog.json'), 'utf8')) as FahrzeugReihe[] | { reihen: FahrzeugReihe[] };
const KATALOG: FahrzeugReihe[] = Array.isArray(ROH) ? ROH : ROH.reihen;
const PKW = katalogIndex(KATALOG, 'pkw');
const KRAFTRAD = katalogIndex(KATALOG, 'kraftrad');
const ALLE = [...PKW, ...KRAFTRAD];
const MAKES = defaults.vehicleMakes();
const MARKEN = zielMarken(MAKES);

/** Kleiner erfundener Katalog für die Gruppierung. */
function eintrag(id: string, marke: string, reihe: string, mehr: Partial<KatalogEintrag> = {}): KatalogEintrag {
  return { id, marke, reihe, sichtbar: true, ...mehr };
}
const KLEIN: KatalogEintrag[] = [
  eintrag('b-10', 'Beta', '10'),
  eintrag('b-2er', 'Beta', '2er'),
  eintrag('a-x', 'Alpha', 'X'),
  eintrag('k-1', 'Kappa', 'K 1', { klasse: 'kraftrad' }),
  eintrag('a-h', 'Alpha', 'Versteckt', { sichtbar: false }),
];

describe('nachMarke', () => {
  it('gruppiert sichtbare Reihen einer Klasse, Marken A bis Z, Reihen in natürlicher Folge', () => {
    const gruppen = nachMarke(KLEIN, 'pkw');
    expect(gruppen.map((g) => g.marke)).toEqual(['Alpha', 'Beta']);
    expect(gruppen[1].reihen.map((r) => r.reihe)).toEqual(['2er', '10']);
    expect(gruppen[0].reihen.map((r) => r.id)).toEqual(['a-x']);
    expect(nachMarke(KLEIN, 'kraftrad').map((g) => g.marke)).toEqual(['Kappa']);
  });

  it('deckt den ganzen Katalog ab: jede sichtbare Reihe genau einmal, Marken wie die A-bis-Z-Liste', () => {
    for (const [klasse, index] of [['pkw', PKW], ['kraftrad', KRAFTRAD]] as const) {
      const gruppen = nachMarke(index, klasse);
      expect(gruppen.reduce((n, g) => n + g.reihen.length, 0)).toBe(index.length);
      expect(new Set(gruppen.map((g) => g.marke))).toEqual(new Set(markenAZ(KATALOG, klasse).map((m) => m.marke)));
    }
  });
});

describe('sucheNachMarke', () => {
  it('sucht erst ab zwei Zeichen', () => {
    expect(sucheNachMarke('g', PKW, 'pkw')).toEqual({ gruppen: [], anzahl: 0 });
  });

  it('findet „VW Golf“ bei Volkswagen, „Honda CB 500“ und „Yamaha MT-07“ bei den Krafträdern', () => {
    const golf = sucheNachMarke('VW Golf', PKW, 'pkw');
    expect(golf.gruppen[0].marke).toBe('Volkswagen');
    expect(golf.gruppen[0].reihen[0].reihe).toBe('Golf');

    const honda = sucheNachMarke('Honda CB 500', KRAFTRAD, 'kraftrad');
    expect(honda.gruppen[0].marke).toBe('Honda');
    expect(honda.gruppen[0].reihen.some((r) => r.reihe === 'CB 500')).toBe(true);

    const mt = sucheNachMarke('Yamaha MT-07', KRAFTRAD, 'kraftrad');
    expect(mt.gruppen[0].marke).toBe('Yamaha');
    expect(mt.gruppen[0].reihen[0].reihe).toBe('MT-07');
  });

  it('bleibt in der Klasse und zählt alle Treffer', () => {
    const ergebnis = sucheNachMarke('Honda', ALLE, 'pkw');
    expect(ergebnis.gruppen.every((g) => g.reihen.every((r) => (r.klasse ?? 'pkw') === 'pkw'))).toBe(true);
    expect(ergebnis.anzahl).toBe(ergebnis.gruppen.reduce((n, g) => n + g.reihen.length, 0));
  });
});

describe('begrenzeGruppen', () => {
  const gruppen = [
    { marke: 'A', reihen: [1, 2, 3] },
    { marke: 'B', reihen: [4, 5] },
    { marke: 'C', reihen: [6] },
  ];

  it('zeigt ganze Gruppen bis zur Grenze, kürzt die letzte und zählt den Rest', () => {
    expect(begrenzeGruppen(gruppen, 4)).toEqual({ gruppen: [{ marke: 'A', reihen: [1, 2, 3] }, { marke: 'B', reihen: [4] }], weitere: 2 });
    expect(begrenzeGruppen(gruppen, 10)).toEqual({ gruppen, weitere: 0 });
    expect(begrenzeGruppen(gruppen, 0)).toEqual({ gruppen: [], weitere: 6 });
  });
});

describe('reiheZiel', () => {
  const zuordnung = zuordnungFuer(PKW, MARKEN);

  it('führt ein gepflegtes Modell auf seine Modellseite', () => {
    const golf = PKW.find((e) => e.bestandsModell === 'volkswagen/golf')!;
    expect(reiheZiel(golf, MARKEN, zuordnung)).toEqual({ art: 'gepflegt', href: '/autoschluessel/marken/volkswagen/golf', ...ZIEL_TEXT.gepflegt });
  });

  it('führt eine weitere Reihe einer gepflegten Marke in den Assistenten mit Marke und Reihe', () => {
    const vw = PKW.find((e) => e.marke === 'Volkswagen' && !e.bestandsModell)!;
    const ziel = reiheZiel(vw, MARKEN, zuordnung);
    expect(ziel.art).toBe('marke');
    expect(ziel.href).toBe(`/autoschluessel/anfrage?marke=volkswagen&reihe=${encodeURIComponent(vw.id)}`);
    expect(ziel.knopf).toBe('Anfrage stellen');
  });

  it('führt eine Reihe ohne gepflegte Marke in die Anfrage „Fahrzeug nicht gefunden“', () => {
    const fremd = PKW.find((e) => !zuordnung.has(e.marke))!;
    const ziel = reiheZiel(fremd, MARKEN, zuordnung);
    expect(ziel).toEqual({ art: 'anfrage', href: anfrageHref({ marke: fremd.marke, reihe: fremd.reihe }), ...ZIEL_TEXT.anfrage });
  });

  it('führt ein Kraftrad in die Motorrad-Anfrage mit der Reihe', () => {
    const rad = KRAFTRAD.find((e) => e.marke === 'Honda' && e.reihe === 'CB 500')!;
    expect(reiheZiel(rad, MARKEN, zuordnung)).toEqual({
      art: 'kraftrad',
      href: `/motorradschluessel/anfrage?reihe=${encodeURIComponent(rad.id)}`,
      ...ZIEL_TEXT.kraftrad,
    });
  });

  it('kommt mit dem schlanken Bestand zum selben Ziel wie fahrzeugZiel mit dem vollen Bestand', () => {
    const voll = markenZuordnung(PKW, MAKES);
    expect(zuordnung).toEqual(voll);
    for (const e of PKW) {
      const erwartet = fahrzeugZiel(e, MAKES, voll);
      const ziel = reiheZiel(e, MARKEN, zuordnung);
      if (erwartet.art === 'gepflegt') expect(ziel.href).toBe(modellSeite(erwartet.makeSlug, erwartet.modelSlug));
      else if (erwartet.art === 'marke') expect(ziel.href).toBe(assistentMitReihe(erwartet.makeSlug, e.id));
      else expect(ziel.href).toBe(anfrageHref({ marke: e.marke, reihe: e.reihe }));
      expect(ziel.art).toBe(erwartet.art);
    }
  });

  it('nennt nie einen Preis', () => {
    for (const text of Object.values(ZIEL_TEXT)) expect(`${text.knopf} ${text.hinweis}`).not.toMatch(/€|\d/);
  });
});

describe('Adressen', () => {
  it('kodiert Slugs und Reihen', () => {
    expect(markenSeite('a b')).toBe('/autoschluessel/marken/a%20b');
    expect(modellSeite('volkswagen', 'golf')).toBe('/autoschluessel/marken/volkswagen/golf');
    expect(assistentMitReihe('vw', 'a&b')).toBe('/autoschluessel/anfrage?marke=vw&reihe=a%26b');
    expect(kraftradAnfrage('kraftrad-x y')).toBe('/motorradschluessel/anfrage?reihe=kraftrad-x%20y');
  });

  it('verweist auf den Abschnitt der Kraftrad-Übersicht, nicht auf eine eigene Seite', () => {
    expect(KRAFTRAD_UEBERSICHT_ADRESSE).toBe(`/motorradschluessel#${UEBERSICHT_ANKER}`);
  });
});

describe('reihenDerBestandsmarke', () => {
  it('listet alle Reihen der Marke, gepflegte Modelle zuerst', () => {
    const vw = MAKES.find((m) => m.slug === 'volkswagen')!;
    const reihen = reihenDerBestandsmarke(PKW, vw);
    expect(reihen.length).toBe(PKW.filter((e) => e.marke === 'Volkswagen').length);
    const gepflegt = reihen.filter((r) => r.ziel.art === 'gepflegt');
    expect(gepflegt.length).toBeGreaterThan(0);
    expect(reihen.slice(0, gepflegt.length)).toEqual(gepflegt);
    expect(reihen.slice(gepflegt.length).every((r) => r.ziel.art === 'marke')).toBe(true);
  });

  it('gibt für eine Marke ohne Katalogreihen eine leere Liste', () => {
    expect(reihenDerBestandsmarke([], MAKES[0])).toEqual([]);
  });
});

describe('verknuepfteReihe', () => {
  it('findet die Katalogreihe eines gepflegten Modells, sonst null', () => {
    expect(verknuepfteReihe(PKW, 'volkswagen', 'golf')?.reihe).toBe('Golf');
    expect(verknuepfteReihe(PKW, 'volkswagen', 'gibt-es-nicht')).toBeNull();
  });
});

describe('Angaben je Reihe', () => {
  it('nennt den Bestand nur, wenn es ihn gibt', () => {
    expect(bestandText(1234567)).toBe('In Deutschland zugelassen: 1.234.567');
    expect(bestandText(undefined)).toBeNull();
    expect(bestandText(0)).toBeNull();
  });

  it('nennt Generationen mit Bauzeitraum aus den Daten', () => {
    const texte = generationenTexte({ generationen: [{ bezeichnung: 'Muster I', baujahrVon: 2001, baujahrBis: 2008 }, { bezeichnung: 'Muster II' }] });
    expect(texte).toHaveLength(2);
    expect(texte[0]).toContain('Muster I');
    expect(texte[0]).toContain('2001');
    expect(texte[1]).toContain('Muster II');
    expect(generationenTexte({})).toEqual([]);
  });

  it('stellt Gepflegtes vor den Rest und zählt in Ein- und Mehrzahl', () => {
    expect(gepflegteZuerst([1, 2, 3, 4], (n) => n % 2 === 0)).toEqual([2, 4, 1, 3]);
    expect(anzahlText(1, 'Modellreihe', 'Modellreihen')).toBe('1 Modellreihe');
    expect(anzahlText(1077, 'Modellreihe', 'Modellreihen')).toBe('1.077 Modellreihen');
  });
});

describe('Quellenvermerke', () => {
  it('nennt für Pkw KBA FZ 12, FZ 2 und FZ 10, Wikidata und die Varianten', () => {
    expect(katalogVermerke('pkw')).toEqual([KATALOG_QUELLE]);
    expect(KATALOG_QUELLE).toMatch(/FZ 12/);
    expect(KATALOG_QUELLE).toMatch(/FZ 2\b/);
    expect(KATALOG_QUELLE).toMatch(/FZ 10/);
    expect(quellenVermerke('pkw')).toEqual([KATALOG_QUELLE, GENERATIONEN_QUELLE, VARIANTEN_QUELLE]);
    expect(quellenVermerke('pkw', { motorisierungen: false })).toEqual([KATALOG_QUELLE, GENERATIONEN_QUELLE]);
    expect(GENERATIONEN_QUELLE).toContain('Wikidata');
  });

  it('nennt für Krafträder nur KBA FZ 2', () => {
    expect(quellenVermerke('kraftrad')).toEqual([KRAFTRAD_QUELLE]);
  });
});
