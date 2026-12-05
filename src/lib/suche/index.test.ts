import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import {
  baueIndex,
  codeVorschlag,
  istSchluesselCode,
  ladeIndex,
  markiere,
  normalisiere,
  sucheGruppen,
  VORSCHLAG_GRENZE,
  type SucheEintrag,
} from './index';

/* Seitensuche (Paket S1): Index, Normalisierung und Vorschläge. Erfundene Musterdaten aus den Standarddaten (G4). */

const quellen = () => ({
  rubriken: defaults.rubriken(),
  kategorien: defaults.kategorien(),
  codeLines: defaults.codeLines(),
  guides: defaults.guides(),
});

const index = (): SucheEintrag[] => baueIndex(quellen());

describe('normalisiere', () => {
  it('macht Kleinschrift, Umlaute als ae, oe, ue und ß als ss', () => {
    expect(normalisiere('Schlüssel')).toBe('schluessel');
    expect(normalisiere('Ölwechsel')).toBe('oelwechsel');
    expect(normalisiere('Übersicht')).toBe('uebersicht');
    expect(normalisiere('Großschrift')).toBe('grossschrift');
    expect(normalisiere('ÄÖÜ')).toBe('aeoeue');
  });

  it('fasst Leerraum zusammen und entfernt Akzente', () => {
    expect(normalisiere('  Zylinder   Schloss  ')).toBe('zylinder schloss');
    expect(normalisiere('Café')).toBe('cafe');
  });

  it('macht „Schlüssel“ und „schluessel“ zur gleichen Suche', () => {
    const treffer = sucheGruppen(index(), 'schluessel');
    const mitUmlaut = sucheGruppen(index(), 'Schlüssel');
    expect(mitUmlaut).toEqual(treffer);
    expect(treffer.length).toBeGreaterThan(0);
  });
});

describe('baueIndex', () => {
  const eintraege = index();

  it('enthält eine Navigationsrubrik unter Leistungen mit Ziel', () => {
    const rubrik = defaults.rubriken().find((r) => r.status === 'live')!;
    const gefunden = eintraege.find((e) => e.href === rubrik.ziel);
    expect(gefunden).toBeDefined();
    expect(gefunden?.bereich).toBe('Leistungen');
  });

  it('enthält eine sichtbare Shop-Kategorie unter Produkte', () => {
    const kategorie = defaults.kategorien().find((k) => k.art === 'codeprodukte' && !k.eltern)!;
    const gefunden = eintraege.find((e) => e.titel === kategorie.name && e.bereich === 'Produkte');
    expect(gefunden).toBeDefined();
    expect(gefunden?.href).toBe(`/schluessel-nach-code/kategorie/${kategorie.slug}`);
  });

  it('nimmt eine Codelinie mit Hersteller und Ziel auf', () => {
    const linie = defaults.codeLines()[0];
    const gefunden = baueIndex({ rubriken: [], kategorien: [], guides: [], codeLines: [linie] }).filter((e) => e.bereich === 'Produkte');
    expect(gefunden).toHaveLength(1);
    expect(gefunden[0]).toMatchObject({ titel: linie.name, bereich: 'Produkte', href: `/schluessel-nach-code/${linie.slug}` });
    expect(gefunden[0].suchtext).toContain(normalisiere(linie.manufacturer));
  });

  it('nimmt Ratgeber mit Ziel /ratgeber/<slug> auf', () => {
    const guide = defaults.guides()[0];
    const gefunden = eintraege.find((e) => e.href === `/ratgeber/${guide.slug}`);
    expect(gefunden).toMatchObject({ titel: guide.title, bereich: 'Ratgeber' });
  });

  it('lässt inaktive Codelinien aus', () => {
    const linie = { ...defaults.codeLines()[0], active: false };
    const produkte = baueIndex({ rubriken: [], kategorien: [], guides: [], codeLines: [linie] }).filter((e) => e.bereich === 'Produkte');
    expect(produkte).toEqual([]);
  });

  it('ist eine reine Funktion: gleiche Eingabe, gleicher Index', () => {
    expect(index()).toEqual(index());
  });

  it('lädt die Standarddaten ohne Musterlinien', async () => {
    const geladen = await ladeIndex();
    expect(geladen.some((e) => e.bereich === 'Leistungen')).toBe(true);
    expect(geladen.some((e) => e.href.startsWith('/schluessel-nach-code/') && !e.href.includes('kategorie'))).toBe(false);
  });
});

describe('istSchluesselCode und codeVorschlag', () => {
  it('erkennt Codes mit Buchstaben und Ziffern', () => {
    expect(istSchluesselCode('HU 66')).toBe(true);
    expect(istSchluesselCode('1234 AB')).toBe(true);
    expect(istSchluesselCode('C214')).toBe(true);
  });

  it('erkennt keine Wörter, reine Zahlen oder zu lange Eingaben', () => {
    expect(istSchluesselCode('Zylinder')).toBe(false);
    expect(istSchluesselCode('1234')).toBe(false);
    expect(istSchluesselCode('A')).toBe(false);
    expect(istSchluesselCode('ABCD1234EFGH5')).toBe(false);
  });

  it('bietet den Vorschlag mit dem Ziel der Code-Suche an', () => {
    expect(codeVorschlag('HU 66')).toMatchObject({
      titel: 'Schlüssel nach Code: HU 66',
      bereich: 'Produkte',
      href: '/schluessel-nach-code#codelinien',
    });
    expect(codeVorschlag('Zylinder')).toBeNull();
  });
});

describe('sucheGruppen', () => {
  const testIndex: SucheEintrag[] = [
    { titel: 'Autoschlüssel nachmachen', bereich: 'Leistungen', href: '/a', suchtext: normalisiere('Autoschlüssel nachmachen') },
    { titel: 'Zylinder tauschen', bereich: 'Leistungen', href: '/b', suchtext: normalisiere('Zylinder tauschen') },
    { titel: 'Zylinder Ratgeber', bereich: 'Ratgeber', href: '/c', suchtext: normalisiere('Zylinder Ratgeber') },
    { titel: 'Zylinderkopf', bereich: 'Produkte', href: '/d', suchtext: normalisiere('Zylinderkopf') },
  ];

  it('zeigt erst ab zwei Zeichen Vorschläge', () => {
    expect(sucheGruppen(testIndex, 'Z')).toEqual([]);
    expect(sucheGruppen(testIndex, ' ')).toEqual([]);
    expect(sucheGruppen(testIndex, 'Zy').length).toBeGreaterThan(0);
  });

  it('gruppiert in der Reihenfolge der Bereiche', () => {
    const gruppen = sucheGruppen(testIndex, 'zylinder');
    expect(gruppen.map((g) => g.bereich)).toEqual(['Leistungen', 'Produkte', 'Ratgeber']);
  });

  it('verlangt alle Wörter der Eingabe', () => {
    const treffer = sucheGruppen(testIndex, 'zylinder ratgeber').flatMap((g) => g.treffer);
    expect(treffer.map((t) => t.titel)).toEqual(['Zylinder Ratgeber']);
  });

  it('stellt Treffer am Titelanfang nach vorn', () => {
    const treffer = sucheGruppen(testIndex, 'zylinder').flatMap((g) => g.treffer);
    expect(treffer[0].titel.startsWith('Zylinder')).toBe(true);
  });

  it('begrenzt die Vorschläge auf höchstens acht Einträge', () => {
    const viele = Array.from({ length: 12 }, (_, i) => ({
      titel: `Schloss ${i}`,
      bereich: 'Leistungen' as const,
      href: `/s/${i}`,
      suchtext: normalisiere(`Schloss ${i}`),
    }));
    const anzahl = sucheGruppen(viele, 'schloss').flatMap((g) => g.treffer).length;
    expect(anzahl).toBe(VORSCHLAG_GRENZE);
  });

  it('stellt den Code-Vorschlag ganz nach oben', () => {
    const gruppen = sucheGruppen(testIndex, 'HU 66');
    expect(gruppen[0].bereich).toBe('Produkte');
    expect(gruppen[0].treffer[0].titel).toBe('Schlüssel nach Code: HU 66');
  });

  it('liefert ohne Treffer eine leere Liste', () => {
    expect(sucheGruppen(testIndex, 'Fahrradschloss')).toEqual([]);
  });
});

describe('markiere', () => {
  it('markiert den Treffer im Titel', () => {
    expect(markiere('Autoschlüssel nachmachen', 'nach')).toEqual([
      { text: 'Autoschlüssel ', treffer: false },
      { text: 'nach', treffer: true },
      { text: 'machen', treffer: false },
    ]);
  });

  it('lässt einen Titel ohne Treffer unverändert', () => {
    expect(markiere('Kontakt', 'zylinder')).toEqual([{ text: 'Kontakt', treffer: false }]);
  });
});
