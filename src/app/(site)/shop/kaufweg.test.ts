import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import type { Verfuegbarkeit } from '@/lib/types';
import { FESTARTIKEL } from '@/lib/festartikel';
import { abPreisCents } from '@/lib/zylindersystem/kern';

import { TEILELISTE_PFAD, abPreisJeSystem, abPreisKatalog, istKaufweg, pz88SeitenAb, sofortLieferbare, zeigtZylinderSysteme } from './kategorie-weg';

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

  it('nimmt mit Auswahl nur die gewählten Ausführungen, z. B. die mit Gefahrenfunktion', () => {
    const daten = { ...defaults.bksPz88(), preiseBestaetigt: true };
    const gf = (a: (typeof daten.ausfuehrungen)[number]) => a.funktion !== 'standard';
    const erwartet = Math.min(...daten.ausfuehrungen.filter(gf).map((a) => abPreisCents(daten, a)));
    expect(abPreisJeSystem(daten, gf)).toBe(erwartet);
    expect(abPreisJeSystem(daten, gf)).toBeGreaterThanOrEqual(abPreisJeSystem(daten)!);
    expect(abPreisJeSystem(daten, () => false)).toBeNull();
  });
});

describe('pz88SeitenAb (A-124, REQ-23)', () => {
  const bks = defaults.bksPz88();

  it('nennt wie der Kopf der Seite den Ab-Preis des Artikels, nicht den günstigeren Halbzylinder', () => {
    expect(pz88SeitenAb(bks, FESTARTIKEL)).toBe(2290);
    expect(abPreisJeSystem(bks)).toBeLessThan(2290);
  });

  it('fällt ohne lieferbaren Artikel auf die Preisliste zurück, ohne Freigabe auf keinen Betrag', () => {
    const aufAnfrage = FESTARTIKEL.map((a) => ({ ...a, availability: 'auf-anfrage' as const }));
    for (const artikel of [[], aufAnfrage]) expect(pz88SeitenAb(bks, artikel)).toBe(abPreisJeSystem(bks));
    expect(pz88SeitenAb({ ...bks, preiseBestaetigt: false }, [])).toBeNull();
  });
});

describe('abPreisKatalog (Kaufabschnitte 12/2026)', () => {
  const katalog = defaults.cylinderCatalog();
  const form = (id: 'doppelzylinder' | 'knaufzylinder' | 'halbzylinder', basePriceCents: number, extra = {}) => ({
    ...katalog.forms[0],
    id,
    basePriceCents,
    active: true,
    ...extra,
  });
  const hersteller = (surchargeCentsPerCylinder: number, extra = {}) => ({
    id: `h-${surchargeCentsPerCylinder}`,
    name: 'Testhersteller',
    active: true,
    description: '',
    surchargeCentsPerCylinder,
    forms: [],
    components: [],
    ...extra,
  });

  it('ist der kleinste bestätigte Grundpreis aktiver Bauformen, solange es keine Hersteller gibt', () => {
    expect(abPreisKatalog({ forms: [form('doppelzylinder', 3900), form('halbzylinder', 2900)], manufacturers: [] })).toBe(2900);
  });

  it('lässt inaktive und unbestätigte Bauformen weg, ohne bestellbare Bauform kein Preis', () => {
    const forms = [form('halbzylinder', 1000, { active: false }), form('knaufzylinder', 1500, { priceUnconfirmed: true }), form('doppelzylinder', 3900)];
    expect(abPreisKatalog({ forms, manufacturers: [] })).toBe(3900);
    expect(abPreisKatalog({ forms: [form('halbzylinder', 1000, { active: false })], manufacturers: [] })).toBeNull();
  });

  it('rechnet mit Pflicht-Herstellern den kleinsten bestätigten, passenden Aufpreis dazu', () => {
    const forms = [form('doppelzylinder', 3900), form('halbzylinder', 2900)];
    expect(abPreisKatalog({ forms, manufacturers: [hersteller(500), hersteller(200, { forms: ['doppelzylinder'] })] })).toBe(3400);
    expect(abPreisKatalog({ forms, manufacturers: [hersteller(100, { priceUnconfirmed: true }), hersteller(800)] })).toBe(3700);
    expect(abPreisKatalog({ forms, manufacturers: [hersteller(100, { priceUnconfirmed: true })] })).toBeNull();
    expect(abPreisKatalog({ forms, manufacturers: [hersteller(100, { active: false })] })).toBe(2900);
  });

  it('ergibt mit dem gepflegten Katalog einen Betrag', () => {
    expect(abPreisKatalog(katalog)).toBe(Math.min(...katalog.forms.filter((f) => f.active && !f.priceUnconfirmed).map((f) => f.basePriceCents)));
  });

  it('mit Sonderfunktion: nur Bauformen mit aktiver, bestätigter Funktion außer „standard“, samt deren Aufpreis (R9)', () => {
    const funktion = (id: string, surchargeCents: number, forms: ('doppelzylinder' | 'knaufzylinder' | 'halbzylinder')[], extra = {}) => ({
      ...katalog.functions[0],
      id,
      surchargeCents,
      forms,
      active: true,
      ...extra,
    });
    const forms = [form('halbzylinder', 2900), form('doppelzylinder', 3900), form('knaufzylinder', 4900)];
    const standard = funktion('standard', 0, ['halbzylinder', 'doppelzylinder', 'knaufzylinder']);
    expect(abPreisKatalog({ forms, manufacturers: [], functions: [standard, funktion('gf', 1200, ['doppelzylinder'])] }, { sonderfunktion: true })).toBe(5100);
    expect(abPreisKatalog({ forms, manufacturers: [], functions: [standard, funktion('gf', 1200, ['doppelzylinder'], { priceUnconfirmed: true })] }, { sonderfunktion: true })).toBeNull();
    expect(abPreisKatalog({ forms, manufacturers: [], functions: [standard] }, { sonderfunktion: true })).toBeNull();
    expect(abPreisKatalog({ forms, manufacturers: [hersteller(300)], functions: [standard, funktion('gf', 1200, ['doppelzylinder'])] }, { sonderfunktion: true })).toBe(5400);
    // Ohne die Option zählt die Funktion nicht.
    expect(abPreisKatalog({ forms, manufacturers: [], functions: [standard, funktion('gf', 1200, ['doppelzylinder'])] })).toBe(2900);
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
