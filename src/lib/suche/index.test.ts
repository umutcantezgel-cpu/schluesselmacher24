import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ArtikelVariante, StandardArticle } from '@/lib/types';
import { defaults } from '@/lib/data/defaults';
import {
  BEREICHE,
  baueIndex,
  codeVorschlag,
  eigeneBildAdresse,
  FAHRZEUG_GRENZE,
  FAHRZEUG_HINWEIS,
  INDEX_ADRESSE,
  kurzformen,
  mitFahrzeugen,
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

  it('enthält eine sichtbare Shop-Kategorie unter Produkte; die Hauptkategorie der Codeprodukte führt zu ihrem Ziel', () => {
    const kategorie = defaults.kategorien().find((k) => k.art === 'codeprodukte' && !k.eltern)!;
    const gefunden = eintraege.find((e) => e.titel === kategorie.name && e.bereich === 'Produkte');
    expect(gefunden).toBeDefined();
    // Eine Seite unter /schluessel-nach-code/kategorie/… gibt es nur für Unterkategorien; für die Hauptkategorie
    // wäre sie eine 404 (Live-Sichtprüfung A-110).
    expect(gefunden?.href).toBe(kategorie.ziel);
    expect(gefunden?.href).not.toContain('/kategorie/');
  });

  it('führt eine sichtbare Unterkategorie der Codeprodukte zu ihrer Kategorieseite', () => {
    const haupt = defaults.kategorien().find((k) => k.art === 'codeprodukte' && !k.eltern)!;
    const unter = {
      id: 'test-unterkategorie',
      slug: 'test-unterkategorie',
      name: 'Testunterkategorie',
      beschreibung: 'Erfundene Unterkategorie für den Test.',
      eltern: haupt.id,
      reihenfolge: 999,
      art: 'codeprodukte' as const,
      ziel: '',
      sichtbar: true,
      fruehereAdressen: [],
    };
    const gefunden = baueIndex({ ...quellen(), kategorien: [...defaults.kategorien(), unter] }).find(
      (e) => e.titel === unter.name && e.bereich === 'Produkte',
    );
    expect(gefunden?.href).toBe(`/schluessel-nach-code/kategorie/${unter.slug}`);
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

  it('unterscheidet gleichlautende Titel im selben Bereich durch ihren Menübereich, sonst kein Hinweis (A-110)', () => {
    const gleich = eintraege.filter((e) => e.bereich === 'Leistungen' && e.titel === 'Schlüssel nachbestellen');
    expect(gleich.length).toBeGreaterThan(1);
    const hinweise = gleich.map((e) => e.hinweis);
    for (const hinweis of hinweise) expect(hinweis).toBeTruthy();
    expect(new Set(hinweise).size).toBe(gleich.length);
    // Ein eindeutiger Titel bleibt ohne Hinweis.
    const zahl = new Map<string, number>();
    for (const e of eintraege) zahl.set(`${e.bereich}|${e.titel}`, (zahl.get(`${e.bereich}|${e.titel}`) ?? 0) + 1);
    const eindeutig = eintraege.filter((e) => zahl.get(`${e.bereich}|${e.titel}`) === 1);
    expect(eindeutig.length).toBeGreaterThan(0);
    expect(eindeutig.every((e) => e.hinweis === undefined)).toBe(true);
  });

  it('führt gleichen Titel mit gleichem Ziel nur einmal; die Shop-Kategorie geht der Leistung vor (A-111)', () => {
    const schluessel = (e: SucheEintrag) => `${normalisiere(e.titel)}|${e.href}`;
    const zahl = new Map<string, number>();
    for (const e of eintraege) zahl.set(schluessel(e), (zahl.get(schluessel(e)) ?? 0) + 1);
    expect([...zahl.values()].every((n) => n === 1)).toBe(true);
    // Die Hauptkategorie der Codeprodukte und die Leistung gleichen Namens führen zum selben Ziel: Es bleibt die Kategorie.
    const kategorie = defaults.kategorien().find((k) => k.art === 'codeprodukte' && !k.eltern)!;
    const gleich = eintraege.filter((e) => e.titel === kategorie.name && e.href === kategorie.ziel);
    expect(gleich).toHaveLength(1);
    expect(gleich[0]).toMatchObject({ bereich: 'Produkte', typ: 'Kategorie' });
    // Gleicher Titel mit anderem Ziel bleibt (Menübereich als Hinweis, siehe oben).
    expect(eintraege.filter((e) => e.titel === 'Schlüssel nachbestellen').length).toBeGreaterThan(1);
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
      href: '/schluessel-nach-code?code=HU%2066#codelinien',
      typ: 'Schlüssel nach Code',
      hinweis: 'Passende Produkte anzeigen',
    });
    expect(codeVorschlag('Zylinder')).toBeNull();
  });
});

describe('sucheGruppen', () => {
  it('„Sperrschließung“ führt nur zu ABUS Magtec mit Sicherungskarte, „gleichschließend“ zur Rubrik (E-04)', () => {
    const ziele = (eingabe: string) => sucheGruppen(index(), eingabe, 50).filter((g) => g.bereich !== 'Ratgeber').flatMap((g) => g.treffer.map((t) => t.href));
    expect(ziele('Sperrschließung')).toEqual(['/abus-magtec']);
    expect(ziele('Sperrschließungen')).toEqual(['/abus-magtec']);
    expect(ziele('gleichschließend')).toContain('/gleichschliessende-zylinder');
  });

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

/* A-110, Paket P8: Artikel, Typ-Label, Bild-Regel, Beispiel-Ausschluss und die beiden Ladewege des Index. */

const leer = { rubriken: [], kategorien: [], codeLines: [], guides: [] };
// Die Standardvorlagen sind alle Beispiele; für die Tests wird eine Kopie als öffentlicher Artikel genommen.
const echterArtikel = (): StandardArticle => ({ ...defaults.standardArticles()[0], example: false });
const artikelTreffer = (eintraege: SucheEintrag[]) => eintraege.filter((e) => e.typ === 'Artikel');

describe('Artikel im Index (A-110, P8)', () => {
  it('nimmt einen öffentlichen Artikel unter Produkte mit Typ, Ziel, ID und Verfügbarkeit auf', () => {
    const artikel = echterArtikel();
    const [eintrag] = artikelTreffer(baueIndex({ ...leer, artikel: [artikel] }));
    expect(eintrag).toMatchObject({
      titel: artikel.name,
      bereich: 'Produkte',
      href: `/artikel/${artikel.slug}`,
      typ: 'Artikel',
      id: artikel.id,
      verfuegbarkeit: artikel.availability ?? 'lieferbar',
    });
  });

  it('sucht in Name, Hersteller und Schlagworten', () => {
    const [eintrag] = artikelTreffer(
      baueIndex({
        ...leer,
        artikel: [{ ...echterArtikel(), manufacturer: 'Testhersteller Nord', tags: ['Schlagwortprobe'] }],
      }),
    );
    expect(eintrag.suchtext).toContain('testhersteller nord');
    expect(eintrag.suchtext).toContain('schlagwortprobe');
  });

  it('sucht Artikelnummern gepflegter Varianten mit, Platzhalter für den Hersteller nicht', () => {
    const variante = { id: 'v1', werte: ['DIN links'], artikelnummer: 'TST-4711', priceCents: 1000 } as ArtikelVariante;
    const [eintrag] = artikelTreffer(
      baueIndex({
        ...leer,
        artikel: [{ ...echterArtikel(), manufacturer: '[Hersteller eintragen]', merkmale: [{ name: 'Ausführung', werte: ['DIN links'] }], varianten: [variante] }],
      }),
    );
    expect(eintrag.suchtext).toContain('tst-4711');
    expect(eintrag.suchtext).not.toContain('hersteller eintragen');
  });

  it('enthält keine Preise im Eintrag (R9)', () => {
    const [eintrag] = artikelTreffer(baueIndex({ ...leer, artikel: [{ ...echterArtikel(), priceCents: 98765 }] }));
    expect(JSON.stringify(eintrag)).not.toContain('98765');
    expect(eintrag).not.toHaveProperty('priceCents');
  });

  it('lässt Beispiel-Artikel aus dem Index', () => {
    const beispiel = { ...echterArtikel(), id: 'beispiel-probe', example: true };
    expect(baueIndex({ ...leer, artikel: [beispiel] }).some((e) => e.id === 'beispiel-probe')).toBe(false);
  });
});

describe('Typ-Label je Eintragsart (A-110, P8)', () => {
  it('vergibt Leistung, Kategorie, Schlüssel nach Code und Ratgeber', () => {
    const eintraege = baueIndex({
      rubriken: defaults.rubriken(),
      kategorien: defaults.kategorien(),
      codeLines: defaults.codeLines(),
      guides: defaults.guides(),
    });
    const typen = new Set(eintraege.map((e) => e.typ));
    expect(typen.has('Leistung')).toBe(true);
    expect(typen.has('Kategorie')).toBe(true);
    expect(typen.has('Schlüssel nach Code')).toBe(true);
    expect(typen.has('Ratgeber')).toBe(true);
  });
});

describe('eigeneBildAdresse (A-110, P8)', () => {
  it('lässt nur eigene Adressen zu, die mit „/“ beginnen', () => {
    expect(eigeneBildAdresse('/media/schluessel.jpg')).toBe('/media/schluessel.jpg');
  });

  it('lässt fremde, protokoll-relative und leere Adressen weg', () => {
    expect(eigeneBildAdresse('//fremd.example/bild.jpg')).toBeUndefined();
    expect(eigeneBildAdresse('https://fremd.example/bild.jpg')).toBeUndefined();
    expect(eigeneBildAdresse('')).toBeUndefined();
    expect(eigeneBildAdresse(undefined)).toBeUndefined();
  });

  it('setzt bildUrl nur bei einem echten Foto mit eigener Adresse', () => {
    const artikel = echterArtikel();
    const mitFoto = baueIndex({ ...leer, artikel: [{ ...artikel, image: { ...artikel.image, bild: { url: '/media/test.jpg', alt: 'Testfoto' } } }] });
    const fremd = baueIndex({ ...leer, artikel: [{ ...artikel, image: { ...artikel.image, bild: { url: 'https://fremd.example/t.jpg', alt: 'x' } } }] });
    const ohneFoto = baueIndex({ ...leer, artikel: [{ ...artikel, image: { ...artikel.image, bild: undefined } }] });
    expect(artikelTreffer(mitFoto)[0].bildUrl).toBe('/media/test.jpg');
    expect(artikelTreffer(fremd)[0].bildUrl).toBeUndefined();
    expect(artikelTreffer(ohneFoto)[0].bildUrl).toBeUndefined();
  });
});

describe('ladeIndex: Server und Rückfall (A-110, P8)', () => {
  beforeEach(() => {
    // Der Index hält seinen Stand je Modul; jede Prüfung lädt ihr Modul frisch.
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('lädt den Index einmal vom Server, ohne Suchbegriff in der Adresse', async () => {
    const vomServer: SucheEintrag[] = [{ titel: 'Vom Server', bereich: 'Leistungen', href: '/x', suchtext: 'vom server' }];
    const fetchMock = vi.fn((adresse: string) => {
      expect(adresse).toBe(INDEX_ADRESSE);
      return Promise.resolve(new Response(JSON.stringify(vomServer), { status: 200 }));
    });
    vi.stubGlobal('fetch', fetchMock);
    const frisch = await import('./index');
    await expect(frisch.ladeIndex()).resolves.toEqual(vomServer);
    await frisch.ladeIndex();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(INDEX_ADRESSE);
    expect(INDEX_ADRESSE).toBe('/suche/index-daten');
  });

  it('fällt bei einem Fehler auf die Standarddaten ohne Musterlinien zurück', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new TypeError('Netzfehler'))));
    const frisch = await import('./index');
    const geladen = await frisch.ladeIndex();
    expect(geladen.some((e) => e.bereich === 'Leistungen')).toBe(true);
    // Die Standardvorlagen sind alle Beispiele und fallen beim Rückfall weg.
    expect(geladen.some((e) => e.typ === 'Artikel')).toBe(false);
    const musterIds = defaults.standardArticles().filter((a) => a.example).map((a) => a.id);
    expect(geladen.some((e) => e.id !== undefined && musterIds.includes(e.id))).toBe(false);
  });

  it('fällt bei einer Antwort ohne Erfolg auf die Standarddaten zurück', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('Fehler', { status: 500 }))));
    const frisch = await import('./index');
    const geladen = await frisch.ladeIndex();
    expect(geladen.some((e) => e.bereich === 'Leistungen')).toBe(true);
  });
});


describe('Fahrzeuge im Index (FZ-28, A-119)', () => {
  const makes = defaults.vehicleMakes();
  const mitMarken = (): SucheEintrag[] => baueIndex({ ...quellen(), makes });
  const fahrzeug = (titel: string, href: string): SucheEintrag => ({ titel, bereich: 'Fahrzeuge', href, suchtext: normalisiere(titel), typ: 'Fahrzeug' });

  it('steht als eigener Bereich nach den Leistungen', () => {
    expect(BEREICHE).toEqual(['Leistungen', 'Fahrzeuge', 'Produkte', 'Ratgeber', 'Fragen']);
  });

  it('führt jede gepflegte Marke und jedes Modell mit eigener Seite, ohne Preise', () => {
    const eintraege = mitMarken().filter((e) => e.bereich === 'Fahrzeuge');
    const modelle = makes.reduce((n, m) => n + m.models.length, 0);
    expect(eintraege).toHaveLength(makes.length + modelle);
    const vw = eintraege.find((e) => e.href === '/autoschluessel/marken/volkswagen')!;
    expect(vw).toMatchObject({ titel: 'Volkswagen', typ: 'Fahrzeug', hinweis: FAHRZEUG_HINWEIS.marke });
    expect(eintraege.find((e) => e.href === '/autoschluessel/marken/volkswagen/golf')).toMatchObject({
      titel: 'Volkswagen Golf',
      hinweis: FAHRZEUG_HINWEIS.modell,
    });
    expect(JSON.stringify(eintraege)).not.toMatch(/€|priceCents/);
  });

  it('ändert ohne Marken nichts am bisherigen Index', () => {
    expect(baueIndex({ ...quellen(), makes: [] })).toEqual(index());
  });

  it('findet Marken über ihre Kurzform, aber nicht über das Wort „Autoschlüssel“', () => {
    const treffer = sucheGruppen(mitMarken(), 'vw golf', Number.POSITIVE_INFINITY).flatMap((g) => g.treffer);
    expect(treffer.map((e) => e.href)).toContain('/autoschluessel/marken/volkswagen/golf');
    const allgemein = sucheGruppen(mitMarken(), 'Autoschlüssel', Number.POSITIVE_INFINITY).flatMap((g) => g.treffer);
    expect(allgemein.some((e) => e.bereich === 'Fahrzeuge')).toBe(false);
  });

  it('nennt die Kurzformen einer Marke aus der Fahrzeugsuche, ohne Wörter des Namens', () => {
    expect(kurzformen('Volkswagen')).toEqual(['vw']);
    expect(kurzformen('Mercedes-Benz')).toEqual(expect.arrayContaining(['mb', 'merc']));
    expect(kurzformen('Mercedes-Benz')).not.toContain('benz');
    expect(kurzformen('Musterwerk')).toEqual([]);
  });

  it('zeigt im Feld höchstens vier Fahrzeuge, Seiten vor Katalogreihen, jede Adresse einmal', () => {
    const gruppen = sucheGruppen(mitMarken(), 'Volkswagen', VORSCHLAG_GRENZE, true, [
      fahrzeug('Volkswagen Golf', '/autoschluessel/marken/volkswagen/golf'),
      fahrzeug('Volkswagen Muster', '/autoschluessel/anfrage?marke=volkswagen&reihe=muster'),
    ]);
    const fahrzeuge = gruppen.find((g) => g.bereich === 'Fahrzeuge')!.treffer;
    expect(fahrzeuge).toHaveLength(FAHRZEUG_GRENZE);
    expect(fahrzeuge[0].href).toBe('/autoschluessel/marken/volkswagen');
    expect(new Set(fahrzeuge.map((e) => e.href)).size).toBe(fahrzeuge.length);
  });

  it('zeigt auf der Ergebnisseite alle Fahrzeuge und hängt Katalogreihen an', () => {
    const katalog = fahrzeug('Volkswagen Muster', '/autoschluessel/anfrage?marke=volkswagen&reihe=muster');
    const gruppen = sucheGruppen(mitMarken(), 'Volkswagen', Number.POSITIVE_INFINITY, false, [katalog]);
    const fahrzeuge = gruppen.find((g) => g.bereich === 'Fahrzeuge')!.treffer;
    const vw = makes.find((m) => m.slug === 'volkswagen')!;
    expect(fahrzeuge).toHaveLength(1 + vw.models.length + 1);
    expect(fahrzeuge.at(-1)).toBe(katalog);
  });

  it('lässt andere Bereiche beim Zusammenführen unberührt', () => {
    const leistung: SucheEintrag = { titel: 'Leistung', bereich: 'Leistungen', href: '/x', suchtext: 'leistung' };
    const a = fahrzeug('A', '/a');
    expect(mitFahrzeugen([leistung, a], [a, fahrzeug('B', '/b'), fahrzeug('C', '/c')], 2)).toEqual([leistung, a, expect.objectContaining({ href: '/b' })]);
  });
});
