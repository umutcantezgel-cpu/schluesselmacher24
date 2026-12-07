import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import type { Verfuegbarkeit } from '@/lib/types';
import { abPreisCents } from '@/lib/zylindersystem/kern';

import { TEILELISTE_PFAD, abPreisJeSystem, istKaufweg, sofortLieferbare, zeigtZylinderSysteme } from './kategorie-weg';

/* Kaufweg, Ab-Preis und Band „Sofort lieferbar“ (A-110, Plan E1-11, E1-12). Erfundene Testdaten (G4). */

describe('istKaufweg (A-110)', () => {
  it('der Konfigurator ist immer ein Kaufweg, auch ohne Produkte', () => {
    expect(istKaufweg({ art: 'konfigurator' }, 0)).toBe(true);
  });

  it('Codeprodukte und Artikel sind nur mit Produkten ein Kaufweg', () => {
    expect(istKaufweg({ art: 'codeprodukte' }, 3)).toBe(true);
    expect(istKaufweg({ art: 'codeprodukte' }, 0)).toBe(false);
    expect(istKaufweg({ art: 'artikel' }, 1)).toBe(true);
    expect(istKaufweg({ art: 'artikel' }, 0)).toBe(false);
  });

  it('Anfrage-Kategorien sind nie ein Kaufweg, auch mit Zahl', () => {
    expect(istKaufweg({ art: 'anfrage' }, 5)).toBe(false);
    expect(istKaufweg({ art: 'anfrage' }, 0)).toBe(false);
    expect(istKaufweg({ art: 'anfrage', ziel: '/schluessel-nach-vorlage' }, 5)).toBe(false);
  });

  it('die Liste der Gehäuse und Ersatzteile ist mit bestellbaren Teilen ein Kaufweg, ohne Teile nicht (Gegenprüfung P9)', () => {
    expect(istKaufweg({ art: 'anfrage', ziel: TEILELISTE_PFAD }, 2)).toBe(true);
    expect(istKaufweg({ art: 'anfrage', ziel: `${TEILELISTE_PFAD}?marke=Testmarke` }, 1)).toBe(true);
    expect(istKaufweg({ art: 'anfrage', ziel: TEILELISTE_PFAD }, 0)).toBe(false);
  });
});

describe('zeigtZylinderSysteme (Gegenprüfung P9)', () => {
  it('nur mit sichtbarer Konfigurator-Kategorie für gleichschließende Zylinder', () => {
    expect(zeigtZylinderSysteme([{ art: 'konfigurator', ziel: '/gleichschliessende-zylinder/konfigurator' }])).toBe(true);
    expect(zeigtZylinderSysteme([{ art: 'konfigurator', ziel: '/anderer-konfigurator' }])).toBe(false);
    expect(zeigtZylinderSysteme([{ art: 'anfrage', ziel: '/gleichschliessende-zylinder' }])).toBe(false);
    expect(zeigtZylinderSysteme([])).toBe(false);
  });
});

describe('abPreisJeSystem (A-110)', () => {
  it('ist der günstigste Stückpreis aller Ausführungen aus der Preisliste, wenn die Preise freigegeben sind', () => {
    const daten = { ...defaults.bksPz88(), preiseBestaetigt: true };
    const erwartet = Math.min(...daten.ausfuehrungen.map((a) => abPreisCents(daten, a)));
    expect(abPreisJeSystem(daten)).toBe(erwartet);
  });

  it('ist ohne Freigabe kein Preis', () => {
    expect(abPreisJeSystem({ ...defaults.abusMagtec(), preiseBestaetigt: false })).toBeNull();
  });

  it('ist ohne Ausführungen kein Preis', () => {
    expect(abPreisJeSystem({ ...defaults.bksPz88(), ausfuehrungen: [] })).toBeNull();
  });
});

type Testartikel = {
  id: string;
  name: string;
  example?: boolean;
  availability?: Verfuegbarkeit | null;
  fahrzeugteil?: unknown;
};

function artikel(i: number, felder: Partial<Testartikel> = {}): Testartikel {
  return { id: `a${i}`, name: `Testartikel ${i}`, example: false, availability: 'lieferbar', ...felder };
}

describe('sofortLieferbare (A-110)', () => {
  it('nimmt nur öffentliche, lieferbare Artikel ohne Fahrzeugteile, in der Reihenfolge der Daten', () => {
    const liste = [
      artikel(1),
      artikel(2, { example: true }),
      artikel(3, { fahrzeugteil: { typ: 'gehaeuse' } }),
      artikel(4, { availability: 'auf-anfrage' }),
      artikel(5, { availability: 'nicht-lieferbar' }),
      artikel(6),
    ];
    expect(sofortLieferbare(liste).map((a) => a.id)).toEqual(['a1', 'a6']);
  });

  it('fehlt die Verfügbarkeit, gilt der Artikel als lieferbar', () => {
    const liste = [artikel(1, { availability: undefined })];
    expect(sofortLieferbare(liste)).toHaveLength(1);
  });

  it('ohne Artikel bleibt die Liste leer', () => {
    expect(sofortLieferbare([])).toEqual([]);
  });
});
