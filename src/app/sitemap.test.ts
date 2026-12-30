import { describe, expect, it, vi } from 'vitest';

import { alleMotiveDerSeite } from '@/bilder/motive';
import { defaults } from '@/lib/data/defaults';
import { ANFRAGE_FORMULAR } from '@/lib/fahrzeuge/anfrage-klassen';
import { ortsseiteGruende, type Leistungsweg } from '@/lib/rechtliches/indexierung';
import { motivAdresse } from '@/lib/seo/motiv-schema';
import { getSiteUrl } from '@/lib/site-url';
import type { CityPage, CodeLine, Guide, ServicePage, ShopHersteller, ShopKategorie, StandardArticle, Tutorial, VehicleMake } from '@/lib/types';
import codeLinesJson from '../../content/code-lines.json';
import vehiclesJson from '../../content/vehicles.json';

/* Die Sitemap meldet nur indexierbare Seiten: keine Seiten mit noindex und
 * keine Einsatzgebiete, die noch Platzhalter enthalten. */

const gebiete: { liste: CityPage[] } = { liste: [] };
const rubrikAus = new Set<string>();
const daten: {
  linien: CodeLine[];
  marken: VehicleMake[];
  artikel: StandardArticle[];
  seiten: Array<{ route: string; updatedAt?: string; seo: { noindex?: boolean; canonical?: string } }>;
  kategorien: ShopKategorie[];
  hersteller: ShopHersteller[];
  tutorials: Tutorial[];
  /** Ratgeber und zusätzliche Leistungsseiten (FA-SEO-01D); leer außer im Block „Canonical und Haken“. */
  ratgeber: Guide[];
  leistungen: ServicePage[];
} = { linien: [], marken: [], artikel: [], seiten: [], kategorien: defaults.kategorien(), hersteller: [], tutorials: [], ratgeber: [], leistungen: [] };

// Rubrik Tutorials im Menü (FA-INHALT-01): aus, außer ein Test schaltet sie an.
const tutorialsImMenue = vi.hoisted(() => ({ an: false }));
vi.mock('@/lib/tutorials/erreichbar', () => ({ tutorialsVerlinkt: () => tutorialsImMenue.an }));

vi.mock('@/lib/data', () => ({
  getVehicleMakes: async () => daten.marken,
  getCodeLines: async () => daten.linien,
  getCollection: async (name: string) => (name === 'standardArticles' ? daten.artikel : name === 'pages' ? daten.seiten : []),
  getServicePages: async () => [
    { ...defaults.servicePages()[0], slug: 'sichtbar', seo: { ...defaults.servicePages()[0].seo, noindex: false } },
    { ...defaults.servicePages()[0], slug: 'versteckt', seo: { ...defaults.servicePages()[0].seo, noindex: true } },
    ...daten.leistungen,
  ],
  getGuides: async () => daten.ratgeber,
  getKategorien: async () => daten.kategorien,
  getHersteller: async () => daten.hersteller,
  // Tutorials (FA-INHALT-01): getTutorials liefert nur veröffentlichte.
  getTutorials: async () => daten.tutorials.filter((t) => t.published),
  getCities: async () => gebiete.liste,
  // Rubriken (FA-KERN-05): alle live, außer ein Test schaltet eine ab.
  getRubriken: async () => defaults.rubriken().map((r) => ({ ...r, status: rubrikAus.has(r.id) ? 'spaeter' : 'live' })),
}));

const { default: sitemap } = await import('./sitemap');

/** Gemeinde aus dem Stamm (erfunden, G4). */
const AM_STAMM = { schluessel: '06999001', name: 'Musterstadt' };

/** Lage wie getCities sie liefert, mit Werkstatt im Ort (FA-PLATTFORM-03B); die Gründe rechnet die echte Regel. */
function mitLage(orte: CityPage[], weg: Leistungsweg = { gemeinde: AM_STAMM, werkstatt: 'ort', partnerDeckt: false, verfuegbarkeit: false }): CityPage[] {
  return orte.map((ort) => ({
    ...ort,
    lage: {
      kreis: null,
      land: null,
      postleitzahlen: [],
      koordinaten: null,
      prioritaet: null,
      ...weg,
      gruende: ortsseiteGruende(ort, orte, weg),
    },
  }));
}

const EIGEN = (ort: string) =>
  `Werkstatt in der Altstadt von ${ort}: Schlüssel nach Muster, Autoschlüssel nach Termin, Abholung von Bestellungen. Anreise aus dem Umland, Einsätze vor Ort nur nach Prüfung.`;

function stadt(slug: string, intro: string): CityPage {
  return {
    id: slug,
    slug,
    city: slug,
    state: 'Hessen',
    localIntro: intro,
    localFacts: [{ label: 'Einsatzradius', value: '20 km' }],
    servicesOffered: ['autoschluessel'],
    onSiteRadiusKm: 20,
    seo: { title: `Schlüsseldienst in ${slug}`, description: 'Vor Ort und in der Werkstatt.', internalLinks: [] },
    updatedAt: '2026-09-15T00:00:00.000Z',
  };
}

describe('Sitemap', () => {
  it('enthält keine Seiten mit noindex', async () => {
    gebiete.liste = [];
    const urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    for (const pfad of [
      '/rechtliches/impressum',
      '/rechtliches/datenschutz',
      '/rechtliches/widerruf',
      '/rechtliches/agb',
      '/rechtliches/cookie-einstellungen',
      '/service-und-termin/terminstatus',
      '/kasse',
      '/warenkorb',
    ]) {
      expect(urls).not.toContain(pfad);
    }
    expect(urls).toContain('/rechtliches/versand-und-zahlung');
    expect(urls.some((url) => url.endsWith('/sichtbar'))).toBe(true);
    expect(urls.some((url) => url.endsWith('/versteckt'))).toBe(false);
  });

  it('nimmt Einsatzgebiete nur ohne Platzhalter auf, die Übersicht nur mit mindestens einem', async () => {
    gebiete.liste = mitLage([stadt('wetzlar', EIGEN('wetzlar')), stadt('berlin', '[Platzhalter — örtlicher Text]')]);
    const urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls).toContain('/standorte');
    expect(urls).toContain('/standorte/wetzlar');
    expect(urls).not.toContain('/standorte/berlin');

    gebiete.liste = mitLage([stadt('berlin', '[Platzhalter — örtlicher Text]')]);
    const ohne = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(ohne).not.toContain('/standorte');
  });

  it('nimmt Ortsseiten nur mit Substanz auf: kein wortgleicher Text, kein Ort ohne Leistungsweg, nie ohne Lage (FA-PLATTFORM-03B)', async () => {
    // Zwei Seiten mit demselben Text, nur der Ortsname getauscht: beide fehlen.
    gebiete.liste = mitLage([stadt('giessen', EIGEN('giessen')), stadt('marburg', EIGEN('marburg'))]);
    let urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls.filter((url) => url.startsWith('/standorte'))).toEqual([]);

    // Eigener Text, aber kein Leistungsweg.
    gebiete.liste = mitLage([stadt('kassel', EIGEN('kassel'))], { gemeinde: AM_STAMM, werkstatt: null, partnerDeckt: false, verfuegbarkeit: false });
    urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls.filter((url) => url.startsWith('/standorte'))).toEqual([]);

    // Ein Partner deckt ab: Leistungsweg vorhanden.
    gebiete.liste = mitLage([stadt('kassel', EIGEN('kassel'))], { gemeinde: AM_STAMM, werkstatt: null, partnerDeckt: true, verfuegbarkeit: false });
    urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls).toContain('/standorte/kassel');

    // Ohne berechnete Lage (etwa unbekannte Herkunft): nie.
    gebiete.liste = [stadt('fulda', EIGEN('fulda'))];
    urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls).not.toContain('/standorte/fulda');
  });

  it('meldet Codelinien, Kategorien und Hersteller: ohne noindex, ohne Beispiele, ohne leere Seiten', async () => {
    // Die Musterdaten sind Beispiele (A-046); hier stehen sie für echte Linien. ms-03 bleibt Beispiel.
    const linien = (codeLinesJson as CodeLine[]).map((line) => ({
      ...line,
      example: line.id === 'ms-03',
      ...(line.id === 'ms-02' ? { seo: { ...line.seo, noindex: true } } : {}),
    }));
    daten.linien = linien;
    const urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls).toContain('/schluessel-nach-code/ms-01');
    expect(urls).not.toContain('/schluessel-nach-code/ms-02');
    expect(urls).not.toContain('/schluessel-nach-code/ms-03');
    expect(urls).toContain('/shop');
    // Ohne Unterkategorien und ohne gepflegte Hersteller keine Kategorie- und keine Herstellerseiten.
    expect(urls.some((url) => url.startsWith('/schluessel-nach-code/kategorie/'))).toBe(false);
    expect(urls.some((url) => url.startsWith('/schluessel-nach-code/hersteller/'))).toBe(false);

    // Erfundene Testdaten (G4): eine Unterkategorie mit Linie, eine leere, ein Hersteller mit und einer ohne Linie.
    const basis = defaults.kategorien();
    daten.kategorien = [
      ...basis,
      { ...basis[0], id: 'briefkasten', slug: 'briefkasten', name: 'Briefkasten', eltern: 'schluessel-nach-code', reihenfolge: 11 },
      { ...basis[0], id: 'leer', slug: 'leer', name: 'Leer', eltern: 'schluessel-nach-code', reihenfolge: 12 },
    ];
    daten.hersteller = [
      { id: 'testa', slug: 'testa', name: 'Testa', einsatz: '', angeboten: true, reihenfolge: 1 },
      { id: 'testb', slug: 'testb', name: 'Testb', einsatz: '', angeboten: true, reihenfolge: 2 },
    ];
    daten.linien = linien.map((line) =>
      line.id === 'zy-01' ? { ...line, manufacturerId: 'testa', categoryId: 'briefkasten' } : line.id === 'ms-03' ? { ...line, manufacturerId: 'testb' } : line,
    );
    const mitDaten = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(mitDaten).toContain('/schluessel-nach-code/hersteller/testa');
    expect(mitDaten).toContain('/schluessel-nach-code/kategorie/briefkasten');
    // Leere Kategorie und Hersteller, dessen einzige Linie ein Beispiel ist: keine Seite in der Sitemap.
    expect(mitDaten).not.toContain('/schluessel-nach-code/kategorie/leer');
    expect(mitDaten).not.toContain('/schluessel-nach-code/hersteller/testb');
    daten.linien = [];
    daten.kategorien = defaults.kategorien();
    daten.hersteller = [];
  });

  it('beachtet noindex der Modelle und nimmt lastModified aus updatedAt', async () => {
    const [vw] = vehiclesJson as VehicleMake[];
    daten.marken = [
      {
        ...vw,
        updatedAt: '2026-10-20T08:00:00.000Z',
        models: vw.models.map((m, i) => (i === 0 ? { ...m, seo: { title: '', description: '', noindex: true } } : m)),
      },
    ];
    const eintraege = await sitemap();
    const urls = eintraege.map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls).not.toContain(`/autoschluessel/marken/${vw.slug}/${vw.models[0].slug}`);
    expect(urls).toContain(`/autoschluessel/marken/${vw.slug}/${vw.models[1].slug}`);
    const marke = eintraege.find((e) => e.url.endsWith(`/autoschluessel/marken/${vw.slug}`));
    expect(marke?.lastModified).toEqual(new Date('2026-10-20T08:00:00.000Z'));
    daten.marken = [];
  });

  it('führt „Artikel“ nur mit echten, indexierbaren Artikeln', async () => {
    daten.artikel = defaults.standardArticles();
    expect(daten.artikel.every((a) => a.example)).toBe(true);
    expect((await sitemap()).some((e) => e.url.endsWith('/artikel'))).toBe(false);
    daten.artikel = [{ ...daten.artikel[0], example: false, seo: { ...daten.artikel[0].seo, noindex: false } }];
    expect((await sitemap()).some((e) => e.url.endsWith('/artikel'))).toBe(true);
    daten.artikel = [];
  });

  it('Artikellisten je Kategorie wie die Seiten: Fahrzeugteile zählen nicht, Unterkategorie nur mit echtem Artikel ohne noindex (FA-10-10)', async () => {
    const pfade = async () => (await sitemap()).map((e) => new URL(e.url).pathname);
    // Erfundene Testdaten (G4): eine Unterkategorie unter „Schließtechnik und Zubehör“.
    const start = defaults.kategorien();
    const zubehoer = start.find((k) => k.id === 'schliesstechnik-und-zubehoer')!;
    const unter: ShopKategorie = { ...zubehoer, id: 'test-beschlaege', slug: 'test-beschlaege', name: 'Test Beschläge', eltern: zubehoer.id, ziel: '' };
    const basis = defaults.standardArticles()[0];
    const echt = { ...basis, example: false, seo: { ...basis.seo, noindex: false } };

    // (a) nur ein echtes Fahrzeugteil: keine Adresse /artikel.
    daten.artikel = [{ ...echt, fahrzeugteil: { teileart: 'batterie' as const, bauformen: [], reihen: [], schluesselarten: [], kompatibilitaet: 'Test', elektronik: 'ja' as const } }];
    expect(await pfade()).not.toContain('/artikel');

    // (b) echter Artikel in der Unterkategorie: eigene Liste und /artikel.
    daten.kategorien = [...start, unter];
    daten.artikel = [{ ...echt, categoryId: unter.id }];
    expect(await pfade()).toContain('/artikel/kategorie/test-beschlaege');
    expect(await pfade()).toContain('/artikel');

    // (c) dieselbe Unterkategorie nur mit Beispielen oder mit noindex der Kategorie: nicht in der Sitemap.
    daten.artikel = [{ ...basis, example: true, categoryId: unter.id }];
    expect(await pfade()).not.toContain('/artikel/kategorie/test-beschlaege');
    daten.artikel = [{ ...echt, categoryId: unter.id }];
    daten.kategorien = [...start, { ...unter, seo: { title: '', description: '', internalLinks: [], noindex: true } }];
    expect(await pfade()).not.toContain('/artikel/kategorie/test-beschlaege');

    daten.kategorien = start;
    daten.artikel = [];
  });

  it('führt Customizing immer und die Liste der Gehäuse und Ersatzteile nur mit echten Teilen (FA-SHOP-02B)', async () => {
    const pfade = async () => (await sitemap()).map((e) => new URL(e.url).pathname);
    daten.artikel = [];
    expect(await pfade()).toContain('/autoschluessel/customizing');
    expect(await pfade()).not.toContain('/autoschluessel/gehaeuse/teile');
    // Erfundene Testdaten (G4): ein Beispielartikel mit Fahrzeugbezug zählt nicht, ein echtes Teil schon.
    const basis = defaults.standardArticles()[0];
    const teil = {
      ...basis,
      fahrzeugteil: { teileart: 'batterie' as const, bauformen: [], reihen: [], schluesselarten: [], kompatibilitaet: 'Test', elektronik: 'ja' as const },
    };
    daten.artikel = [{ ...teil, example: true }];
    expect(await pfade()).not.toContain('/autoschluessel/gehaeuse/teile');
    daten.artikel = [{ ...teil, example: false, seo: { ...basis.seo, noindex: false } }];
    expect(await pfade()).toContain('/autoschluessel/gehaeuse/teile');
    daten.artikel = [];
  });

  it('meldet die Hauptseite und die vier Seiten zur Partnergewinnung', async () => {
    const urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    for (const pfad of [
      '/partner-werden',
      '/partner-werden/auftraege-erhalten',
      '/partner-werden/netzwerk-deutschland',
      '/partner-werden/kfz-betriebe',
      '/partner-werden/kooperation',
    ]) {
      expect(urls).toContain(pfad);
    }
  });

  it('führt die Seiten der neuen Fahrzeugklassen erst, wenn ihr Schalter an ist (FA-KERN-02B, FA-SOFORT-05)', async () => {
    // Freigegeben in FA-SOFORT-05: Roller und Fahrrad. Noch nicht: E-Scooter, Seniorenmobil, „nicht gefunden“.
    const frei = ['/roller-und-kleinstfahrzeuge', '/roller-und-kleinstfahrzeuge/anfrage', '/fahrradschluessel', '/fahrradschluessel/anfrage'];
    const gesperrt = ['/e-scooter', '/e-scooter/anfrage', '/seniorenmobile', '/seniorenmobile/anfrage', '/autoschluessel/fahrzeug-nicht-gefunden'];
    const pfade = async () => (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    let urls = await pfade();
    for (const pfad of frei) expect(urls.filter((u) => u === pfad), pfad).toHaveLength(1);
    for (const pfad of gesperrt) expect(urls, pfad).not.toContain(pfad);
    // Das Motorrad ist freigegeben und steht genau einmal da.
    expect(urls.filter((u) => u === '/motorradschluessel')).toHaveLength(1);
    expect(urls.filter((u) => u === '/motorradschluessel/anfrage')).toHaveLength(1);

    const roller = ANFRAGE_FORMULAR.roller as { indexierbar: boolean };
    const scooter = ANFRAGE_FORMULAR['e-scooter'] as { indexierbar: boolean };
    roller.indexierbar = false;
    scooter.indexierbar = true;
    try {
      urls = await pfade();
      expect(urls).not.toContain('/roller-und-kleinstfahrzeuge');
      expect(urls).not.toContain('/roller-und-kleinstfahrzeuge/anfrage');
      expect(urls).toContain('/e-scooter');
      expect(urls).toContain('/e-scooter/anfrage');
      expect(urls).not.toContain('/seniorenmobile');
    } finally {
      roller.indexierbar = true;
      scooter.indexierbar = false;
    }

    // Auch das Motorrad folgt seinem Schalter: aus, dann fehlen beide festen Seiten.
    const motorrad = ANFRAGE_FORMULAR.motorrad as { indexierbar: boolean };
    motorrad.indexierbar = false;
    try {
      urls = await pfade();
      expect(urls).not.toContain('/motorradschluessel');
      expect(urls).not.toContain('/motorradschluessel/anfrage');
    } finally {
      motorrad.indexierbar = true;
    }
  });

  it('führt eigene Inhaltsseiten des Betreibers nur ohne noindex (FA-KERN-05)', async () => {
    // Erfundene Adressen (G4): eine freigegebene, eine auf noindex, eine vorhandene Route, die keine eigene Seite ist.
    daten.seiten = [
      { route: 'werkstatt-rundgang', updatedAt: '2026-11-01T10:00:00.000Z', seo: { noindex: false } },
      { route: 'entwurf-seite', seo: { noindex: true } },
      { route: 'schliessanlagen', seo: { noindex: false } },
    ];
    try {
      const pfade = (await sitemap()).map((e) => new URL(e.url).pathname);
      expect(pfade).toContain('/werkstatt-rundgang');
      expect(pfade).not.toContain('/entwurf-seite');
      // Die eingebaute Seite steht genau einmal da, nicht zusätzlich als eigene Seite.
      expect(pfade.filter((pfad) => pfad === '/schliessanlagen')).toHaveLength(1);
    } finally {
      daten.seiten = [];
    }
  });

  it('lässt Seiten einer Klasse weg, deren Rubrik nicht live ist (FA-KERN-05)', async () => {
    const pfade = async () => (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    rubrikAus.add('motorradschluessel');
    rubrikAus.add('fahrradschluessel');
    try {
      const urls = await pfade();
      for (const pfad of ['/motorradschluessel', '/motorradschluessel/anfrage', '/fahrradschluessel', '/fahrradschluessel/anfrage']) {
        expect(urls, pfad).not.toContain(pfad);
      }
      // Die anderen freigegebenen Klassen bleiben.
      expect(urls).toContain('/roller-und-kleinstfahrzeuge');
    } finally {
      rubrikAus.clear();
    }
    expect(await pfade()).toContain('/fahrradschluessel');
  });

  it('Tutorials: Übersicht nur mit veröffentlichten, Seiten nur mit belegtem eigenem Inhalt (FA-INHALT-01)', async () => {
    const pfade = async () => (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname).filter((p) => p.startsWith('/tutorials'));
    expect(await pfade()).toEqual([]);
    daten.tutorials = defaults.tutorials();
    tutorialsImMenue.an = true;
    try {
      const urls = await pfade();
      expect(urls[0]).toBe('/tutorials');
      // Unveröffentlicht: keine Seite.
      expect(urls).not.toContain('/tutorials/gehaeuseumbau');
      expect(urls).not.toContain('/tutorials/angaben-im-fahrzeugschein');
      // Doppel zum Ratgeber ohne Video: noindex, nicht in der Sitemap.
      expect(urls).not.toContain('/tutorials/profilzylinder-messen');
      expect(urls).toContain('/tutorials/schluessel-richtig-fotografieren');
      // Mit hinterlegtem Video, aber ohne Einbettung (Teil A) zeigt die Seite nur einen Hinweissatz: weiter draußen (R3).
      daten.tutorials = defaults.tutorials().map((t) =>
        t.id === 'profilzylinder-messen' || t.id === 'hs-und-ghs' ? { ...t, video: { youtubeId: 'aB3_dE-5gH7', transcript: 'Maß A und Maß B.' } } : t,
      );
      const mitVideo = await pfade();
      expect(mitVideo).not.toContain('/tutorials/profilzylinder-messen');
      expect(mitVideo).not.toContain('/tutorials/hs-und-ghs');
    } finally {
      daten.tutorials = [];
      tutorialsImMenue.an = false;
    }
  });

  it('Tutorials: ohne Eintrag in Menü oder Fuß ist die Rubrik eine Insel und bleibt aus der Sitemap (FA-INHALT-01)', async () => {
    daten.tutorials = defaults.tutorials();
    try {
      const urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname).filter((p) => p.startsWith('/tutorials'));
      expect(urls).toEqual([]);
    } finally {
      daten.tutorials = [];
    }
  });
});

describe('Canonical und „Nicht in Suchmaschinen aufnehmen“ aus dem Admin (FA-SEO-01D)', () => {
  const pfade = async () => (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
  const seo = (canonical?: string, noindex?: boolean) => ({ title: 'Test', description: '', internalLinks: [], ...(canonical ? { canonical } : {}), ...(noindex ? { noindex } : {}) });

  /** Erfundene Testdaten (G4) in allen acht Sammlungen mit SEO-Angaben; `setzen` gibt je Eintrag die SEO-Angaben vor. */
  function bestand(setzen: (art: string) => ReturnType<typeof seo> | undefined) {
    const basisKategorien = defaults.kategorien();
    const [vw] = vehiclesJson as VehicleMake[];
    const [ratgeberA, ratgeberB] = defaults.guides();
    const leistung = defaults.servicePages()[1];
    const artikel = defaults.standardArticles()[0];
    const linien = (codeLinesJson as CodeLine[]).map((line) => ({ ...line, example: false }));
    daten.seiten = [
      { route: 'autoschluessel/kopieren', seo: setzen('seite') ?? {} },
      { route: 'fahrradschluessel/anfrage', seo: setzen('klasse') ?? {} },
      { route: 'partner-werden/kooperation', seo: setzen('partner') ?? {} },
      { route: 'werkstatt-rundgang', seo: setzen('eigene') ?? {} },
    ];
    daten.ratgeber = [{ ...ratgeberA, seo: setzen('ratgeber') ?? ratgeberA.seo }, ratgeberB];
    daten.leistungen = [{ ...leistung, seo: setzen('leistung') ?? leistung.seo }];
    daten.linien = linien.map((line) =>
      line.id === 'ms-01' ? { ...line, seo: setzen('codelinie') ?? line.seo } : line.id === 'zy-01' ? { ...line, categoryId: 'briefkasten' } : line,
    );
    daten.artikel = [{ ...artikel, example: false, seo: setzen('artikel') ?? { ...artikel.seo, noindex: false } }];
    daten.kategorien = [
      ...basisKategorien,
      { ...basisKategorien[0], id: 'briefkasten', slug: 'briefkasten', name: 'Briefkasten', eltern: 'schluessel-nach-code', reihenfolge: 11, seo: setzen('kategorie') },
    ];
    daten.marken = [{ ...vw, seo: setzen('marke') }];
    daten.tutorials = defaults.tutorials().map((t) => (t.id === 'schluessel-richtig-fotografieren' ? { ...t, seo: setzen('tutorial') ?? t.seo } : t));
    tutorialsImMenue.an = true;
    // Bei der Ortsseite nur Canonical und Haken: Titel und Beschreibung entscheiden dort über die Veröffentlichung.
    const ort = stadt('wetzlar', EIGEN('wetzlar'));
    const { canonical, noindex } = setzen('ort') ?? {};
    gebiete.liste = mitLage([
      { ...ort, seo: { ...ort.seo, ...(canonical ? { canonical } : {}), ...(noindex ? { noindex } : {}) } },
      stadt('giessen', `Eigener Text: ${EIGEN('giessen')} Mit eigener Abholung im Laden am Markt.`),
    ]);
  }

  /** Die Adresse je Eintrag aus `bestand`. */
  const ADRESSE: Record<string, string> = {
    seite: '/autoschluessel/kopieren',
    klasse: '/fahrradschluessel/anfrage',
    partner: '/partner-werden/kooperation',
    eigene: '/werkstatt-rundgang',
    ratgeber: '/ratgeber/autoschluessel-verloren-was-tun',
    leistung: `/${defaults.servicePages()[1].area}/${defaults.servicePages()[1].slug}`,
    codelinie: '/schluessel-nach-code/ms-01',
    artikel: `/artikel/${defaults.standardArticles()[0].slug}`,
    kategorie: '/schluessel-nach-code/kategorie/briefkasten',
    marke: `/autoschluessel/marken/${(vehiclesJson as VehicleMake[])[0].slug}`,
    tutorial: '/tutorials/schluessel-richtig-fotografieren',
    ort: '/standorte/wetzlar',
  };

  function aufraeumen() {
    daten.seiten = [];
    daten.ratgeber = [];
    daten.leistungen = [];
    daten.linien = [];
    daten.artikel = [];
    daten.kategorien = defaults.kategorien();
    daten.marken = [];
    daten.tutorials = [];
    tutorialsImMenue.an = false;
    gebiete.liste = [];
  }

  it('ohne Eintrag steht jede Seite der acht Sammlungen in der Sitemap', async () => {
    bestand(() => undefined);
    try {
      const urls = await pfade();
      for (const [art, pfad] of Object.entries(ADRESSE)) expect(urls, art).toContain(pfad);
    } finally {
      aufraeumen();
    }
  });

  it('eine Zweitfassung (Canonical auf eine andere eigene Adresse) fehlt, ihr Ziel bleibt', async () => {
    const ZIEL = '/autoschluessel/nachmachen';
    bestand(() => seo(ZIEL));
    try {
      const urls = await pfade();
      for (const [art, pfad] of Object.entries(ADRESSE)) expect(urls, art).not.toContain(pfad);
      expect(urls).toContain(ZIEL);
      // Die übrigen Einträge derselben Sammlungen bleiben.
      expect(urls).toContain('/ratgeber/unterschied-kopie-und-programmierung');
      expect(urls).toContain('/schluessel-nach-code/ms-02');
      expect(urls).toContain('/standorte/giessen');
    } finally {
      aufraeumen();
    }
  });

  it('ein Canonical auf die eigene Adresse gilt als leer, ein ungültiger wird übergangen', async () => {
    bestand((art) => seo(ADRESSE[art]));
    try {
      const urls = await pfade();
      for (const [art, pfad] of Object.entries(ADRESSE)) expect(urls, art).toContain(pfad);
    } finally {
      aufraeumen();
    }
    bestand(() => seo('https://beispiel-fremd.test/autoschluessel'));
    try {
      const urls = await pfade();
      for (const [art, pfad] of Object.entries(ADRESSE)) expect(urls, art).toContain(pfad);
    } finally {
      aufraeumen();
    }
  });

  it('der Haken „Nicht in Suchmaschinen aufnehmen“ wirkt in jeder Sammlung, auch bei Ratgebern und festen Seiten', async () => {
    bestand(() => seo(undefined, true));
    try {
      const urls = await pfade();
      for (const [art, pfad] of Object.entries(ADRESSE)) expect(urls, art).not.toContain(pfad);
    } finally {
      aufraeumen();
    }
  });

  it('Haken und Canonical zugleich: der Haken gewinnt, die Seite fehlt, das Ziel bleibt', async () => {
    bestand(() => seo('/autoschluessel/nachmachen', true));
    try {
      const urls = await pfade();
      for (const [art, pfad] of Object.entries(ADRESSE)) expect(urls, art).not.toContain(pfad);
      expect(urls).toContain('/autoschluessel/nachmachen');
    } finally {
      aufraeumen();
    }
  });

  it('lässt Bereiche des Informationsportals mit „noindex“ weg (A-203)', async () => {
    const urls = await pfade();
    expect(urls).toContain('/informationsportal/schluesselarten-erkennen');
    expect(urls).not.toContain('/informationsportal/technik-zum-anfassen');
  });

  it('nennt je Seite genau die dort sichtbaren Motivbilder als Bild-Sitemap, mit der Adresse des Masters (A-186)', async () => {
    const eintraege = await sitemap();
    const pfad = (url: string) => url.slice(getSiteUrl().length) || '/';
    for (const eintrag of eintraege) {
      expect(eintrag.images ?? [], eintrag.url).toEqual(alleMotiveDerSeite(pfad(eintrag.url)).map(motivAdresse));
    }
    const lexikon = eintraege.find((eintrag) => pfad(eintrag.url) === '/informationsportal/lexikon');
    expect(lexikon?.images?.length).toBeGreaterThan(10);
    expect(eintraege.filter((eintrag) => eintrag.images?.length).length).toBeGreaterThan(5);
  });
});
