import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { CollectionName, Collections } from '@/lib/data/adapter';

/* ==========================================================================
   Canonical und Haken aus dem Admin in den Metadaten der Seiten (FA-SEO-01D)
   - Jede Seitenvorlage, deren SEO-Angaben aus einer der acht Sammlungen mit
     seoFeld() kommen, nutzt `seoAdresse` (Quelltext-Prüfung).
   - Je Seitentyp ein Fall mit gesetztem Canonical und je Sammlung der Haken
     „Nicht in Suchmaschinen aufnehmen“ (Meta-Angabe), gegen content/*.json
     (Notbetrieb). Der Eingriff ändert nur die SEO-Angaben eines Eintrags im
     gelesenen Bestand, nie die Dateien.
   ========================================================================== */

type Eintrag = Record<string, unknown> & { seo?: Record<string, unknown> };
const eingriff = vi.hoisted(() => ({
  aktiv: null as null | { sammlung: string; passt: (eintrag: Eintrag) => boolean; seo: Record<string, unknown>; neu?: Eintrag[] },
}));

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  notFound: () => {
    throw new Error('notFound');
  },
  permanentRedirect: (ziel: string) => {
    throw new Error(`redirect ${ziel}`);
  },
}));

vi.mock('@/lib/data/json-adapter', async (original) => {
  const echt = await original<typeof import('@/lib/data/json-adapter')>();
  class TestAdapter extends echt.JsonFileAdapter {
    override async read<K extends CollectionName>(name: K): Promise<Collections[K]> {
      const daten = await super.read(name);
      const e = eingriff.aktiv;
      if (!e || e.sammlung !== name || !Array.isArray(daten)) return daten;
      const kopie = [...(structuredClone(daten) as unknown as Eintrag[]), ...structuredClone(e.neu ?? [])];
      for (const eintrag of kopie) {
        if (e.passt(eintrag)) eintrag.seo = { title: '', description: '', internalLinks: [], ...(eintrag.seo ?? {}), ...e.seo };
      }
      return kopie as unknown as Collections[K];
    }
  }
  return { ...echt, JsonFileAdapter: TestAdapter };
});

vi.stubEnv('SM24_DATA', 'json');
afterEach(() => {
  eingriff.aktiv = null;
});

const p = <T extends object>(werte: T) => ({ params: Promise.resolve(werte) });

/** Ein Seitentyp: Vorlage, Aufruf, Sammlung und Eintrag, eigene Adresse. */
interface Fall {
  name: string;
  meta: () => Promise<Metadata>;
  sammlung: string;
  passt: (eintrag: Eintrag) => boolean;
  eigen: string;
  neu?: Eintrag[];
}

const nachRoute = (route: string) => (e: Eintrag) => e.route === route;
const nachSlug = (slug: string) => (e: Eintrag) => e.slug === slug;
const nachId = (id: string) => (e: Eintrag) => e.id === id;

const { defaults } = await import('@/lib/data/defaults');
const ARTIKEL = defaults.standardArticles()[0];
const EIGENE_SEITE: Eintrag = { ...(defaults.pages()[1] as unknown as Eintrag), route: 'werkstatt-rundgang', seo: { title: 'Rundgang', description: '', internalLinks: [] } };

const FAELLE: Fall[] = [
  {
    name: 'Seitentext einer festen Seite (Seiten)',
    meta: async () => (await import('./autoschluessel/kopieren/page')).generateMetadata(),
    sammlung: 'pages',
    passt: nachRoute('autoschluessel/kopieren'),
    eigen: '/autoschluessel/kopieren',
  },
  {
    name: 'Startseite (Seiten)',
    meta: async () => (await import('./page')).generateMetadata(),
    sammlung: 'pages',
    passt: nachRoute(''),
    eigen: '/',
  },
  {
    name: 'Fahrzeugklasse (Seiten über seoDerSeite)',
    meta: async () => (await import('./fahrradschluessel/anfrage/page')).generateMetadata(),
    sammlung: 'pages',
    passt: nachRoute('fahrradschluessel/anfrage'),
    eigen: '/fahrradschluessel/anfrage',
  },
  {
    name: 'Partnerseite (Seiten)',
    meta: async () => (await import('./partner-werden/kooperation/page')).generateMetadata(),
    sammlung: 'pages',
    passt: nachRoute('partner-werden/kooperation'),
    eigen: '/partner-werden/kooperation',
  },
  {
    name: 'Eigene Inhaltsseite (Seiten, Auffangroute)',
    meta: async () => (await import('./[...unbekannt]/page')).generateMetadata(p({ unbekannt: ['werkstatt-rundgang'] })),
    sammlung: 'pages',
    passt: nachRoute('werkstatt-rundgang'),
    eigen: '/werkstatt-rundgang',
    neu: [EIGENE_SEITE],
  },
  {
    name: 'Leistungsseite (Leistungsseiten)',
    meta: async () => (await import('./tuer-und-schliesstechnik/[slug]/page')).generateMetadata(p({ slug: 'einsteckschloesser' })),
    sammlung: 'servicePages',
    passt: nachSlug('einsteckschloesser'),
    eigen: '/tuer-und-schliesstechnik/einsteckschloesser',
  },
  {
    name: 'Ratgeber (Ratgeber)',
    meta: async () => (await import('./ratgeber/[slug]/page')).generateMetadata(p({ slug: 'schluesselcode-finden' })),
    sammlung: 'guides',
    passt: nachSlug('schluesselcode-finden'),
    eigen: '/ratgeber/schluesselcode-finden',
  },
  {
    name: 'Codelinie (Produkte)',
    meta: async () => (await import('./schluessel-nach-code/[slug]/page')).generateMetadata(p({ slug: 'ms-01' })),
    sammlung: 'codeLines',
    passt: nachId('ms-01'),
    eigen: '/schluessel-nach-code/ms-01',
  },
  {
    name: 'Artikel (Produkte)',
    meta: async () => (await import('./artikel/[slug]/page')).generateMetadata(p({ slug: ARTIKEL.slug })),
    sammlung: 'standardArticles',
    passt: nachId(ARTIKEL.id),
    eigen: `/artikel/${ARTIKEL.slug}`,
  },
  {
    name: 'Artikelliste einer Kategorie (Kategorien)',
    meta: async () => (await import('./artikel/kategorie/[slug]/page')).generateMetadata(p({ slug: 'panikschloesser' })),
    sammlung: 'kategorien',
    passt: nachId('panikschloesser'),
    eigen: '/artikel/kategorie/panikschloesser',
  },
  {
    name: 'Ortsseite (Einsatzgebiete)',
    meta: async () => (await import('./standorte/[city]/page')).generateMetadata(p({ city: 'wetzlar' })),
    sammlung: 'cities',
    passt: nachSlug('wetzlar'),
    eigen: '/standorte/wetzlar',
  },
  {
    name: 'Markenseite (Fahrzeugmarken)',
    meta: async () => (await import('./autoschluessel/marken/[make]/page')).generateMetadata(p({ make: 'volkswagen' })),
    sammlung: 'vehicleMakes',
    passt: nachSlug('volkswagen'),
    eigen: '/autoschluessel/marken/volkswagen',
  },
  {
    name: 'Tutorial (Tutorials)',
    meta: async () => (await import('./tutorials/[slug]/page')).generateMetadata(p({ slug: 'schluessel-richtig-fotografieren' })),
    sammlung: 'tutorials',
    passt: nachSlug('schluessel-richtig-fotografieren'),
    eigen: '/tutorials/schluessel-richtig-fotografieren',
  },
];

const ZIEL = '/autoschluessel/nachmachen';

async function mitEingriff(fall: Fall, seo: Record<string, unknown>): Promise<Metadata> {
  eingriff.aktiv = { sammlung: fall.sammlung, passt: fall.passt, seo, neu: fall.neu };
  try {
    return await fall.meta();
  } finally {
    eingriff.aktiv = null;
  }
}

describe('Metadaten je Seitentyp', () => {
  it.each(FAELLE.map((fall) => [fall.name, fall] as const))('%s: Canonical aus dem Admin, eigener Eintrag, Haken', async (_name, fall) => {
    // Ohne Eintrag: die berechnete Adresse (für die eigene Seite steht der Eintrag im Bestand, sonst gäbe es sie nicht).
    const vorher = fall.neu ? await mitEingriff(fall, {}) : await fall.meta();
    expect(vorher.alternates?.canonical).toBe(fall.eigen);

    // Canonical auf eine andere eigene Adresse, Haken aus (die Beispielartikel tragen ihn im Bestand): gilt;
    // robots bleibt, wie die Seite es aus eigenen Gründen setzt.
    const zweit = await mitEingriff(fall, { canonical: ZIEL, noindex: false });
    expect(zweit.alternates?.canonical).toBe(ZIEL);
    expect(zweit.robots ?? null).toEqual(vorher.robots ?? null);
    // Titel und Beschreibung bleiben unberührt.
    expect(zweit.title).toEqual(vorher.title);
    expect(zweit.description).toEqual(vorher.description);

    // Eintrag auf die eigene Adresse: gilt als leer.
    expect((await mitEingriff(fall, { canonical: fall.eigen, noindex: false })).alternates?.canonical).toBe(fall.eigen);

    // Haken „Nicht in Suchmaschinen aufnehmen“ (auch mit Canonical): noindex, eigene Adresse.
    const ohne = await mitEingriff(fall, { canonical: ZIEL, noindex: true });
    expect(ohne.alternates?.canonical).toBe(fall.eigen);
    expect(ohne.robots).toMatchObject({ index: false });
  }, 60_000);
});

/* ---------- Quelltext: wer nutzt seoAdresse --------------------------------- */

function seiten(ordner: string): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const pfad = path.join(ordner, name);
    if (statSync(pfad).isDirectory()) return seiten(pfad);
    return name === 'page.tsx' ? [pfad] : [];
  });
}

/**
 * Seiten mit eigener canonical, deren Metadaten keine SEO-Angaben aus den Sammlungen lesen (feste Texte, Einstellungen
 * oder die Stammliste der Hersteller). Sie bleiben, wie sie sind. Modellseiten haben eigene SEO-Felder ohne seoFeld().
 */
const OHNE_SAMMLUNGS_SEO = [
  'autoschluessel/marken/[make]/[model]/page.tsx',
  'beratung/page.tsx',
  // Branchen (M4): feste Daten aus content/branchen.json, keine Sammlung.
  'branchen/page.tsx',
  'branchen/[slug]/page.tsx',
  // KI-Berater (A-125): feste Metadaten wie die allgemeine Anfrage, keine Seitentexte aus der Sammlung.
  'ki-berater/page.tsx',
  // Kundenservice (M1-T02): feste Texte, Rechtliches wortgleich aus src/lib/rechtliches, keine Sammlung.
  'kundenservice/page.tsx',
  'kundenservice/berechtigungsnachweis/page.tsx',
  'kundenservice/bestellung-und-lieferung/page.tsx',
  'kundenservice/formulare-und-anfragen/page.tsx',
  'kundenservice/haeufige-fragen/page.tsx',
  'kundenservice/reklamation-und-maengel/page.tsx',
  'kundenservice/unterlagen-und-datenschutz/page.tsx',
  'kundenservice/widerruf-und-ruecksendung/page.tsx',
  'kundenservice/zahlung/page.tsx',
  // Informationsportal (M1-T03): feste Texte und Daten aus content/lexikon.json und content/normen.json, keine Sammlung.
  'informationsportal/page.tsx',
  // Dokumente zum Ausdrucken (M6): feste Liste der PDFs aus src/lib/portal/dokumente, keine Sammlung.
  'informationsportal/dokumente/page.tsx',
  'informationsportal/lexikon/page.tsx',
  'informationsportal/normen/page.tsx',
  'informationsportal/selbst-gemacht/page.tsx',
  // Spiel am Schlüsselbrett (A-187): feste Texte aus Lexikon und Ratgeber, keine Sammlung.
  'informationsportal/schluesselarten-erkennen/page.tsx',
  // Bühnen der früheren Startseite (A-203): feste Texte, „noindex“, keine Sammlung.
  'informationsportal/technik-zum-anfassen/page.tsx',
  'ratgeber/page.tsx',
  'rechtliches/versand-und-zahlung/page.tsx',
  'schluessel-nach-code/hersteller/[hersteller]/page.tsx',
  'service-und-termin/anfrage/page.tsx',
  'service-und-termin/kontakt/page.tsx',
  'service-und-termin/terminstatus/page.tsx',
  'service-und-termin/vor-ort/page.tsx',
  'shop/page.tsx',
  'standorte/page.tsx',
  'tutorials/page.tsx',
];

/** Metadaten-Teil einer Seite: `generateMetadata` oder `export const metadata`. */
function metadatenTeil(quelle: string): string {
  const start = quelle.search(/export (?:async )?function generateMetadata|export const metadata/);
  if (start < 0) return '';
  // Ende: die schließende Klammer am Zeilenanfang (Funktion „}“, Objekt „};“).
  const enden = ['\n}\n', '\n};\n'].map((zeichen) => quelle.indexOf(zeichen, start)).filter((i) => i >= 0);
  return quelle.slice(start, enden.length ? Math.min(...enden) : undefined);
}

describe('Eine Stelle für die Entscheidung', () => {
  const alle = seiten(__dirname).map((datei) => ({ datei: path.relative(__dirname, datei).split(path.sep).join('/'), quelle: readFileSync(datei, 'utf8') }));

  it('jede Seite mit SEO-Angaben aus den Sammlungen setzt canonical über seoAdresse', () => {
    const mitCanonical = alle.filter(({ quelle }) => /canonical\s*:/.test(quelle));
    const ohneHelfer = mitCanonical.filter(({ datei, quelle }) => !OHNE_SAMMLUNGS_SEO.includes(datei) && !/\.\.\.seoAdresse\(/.test(metadatenTeil(quelle)));
    expect(ohneHelfer.map(({ datei }) => datei)).toEqual([]);
    // Keine Seite setzt canonical daneben noch einmal von Hand.
    const doppelt = mitCanonical.filter(({ quelle }) => /\.\.\.seoAdresse\(/.test(quelle) && /alternates:\s*\{\s*canonical/.test(quelle));
    expect(doppelt.map(({ datei }) => datei)).toEqual([]);
    // Umgestellt: 69 Seitenvorlagen (schluessel-nach-code/page.tsx zweimal), 30 bleiben (seit A-125 mit dem KI-Berater, seit M1-T02 mit den neun Kundenservice-Seiten, seit M1-T03 mit den vier Seiten des Informationsportals, seit M4 mit den zwei Vorlagen der Branchen, seit M6 mit den Dokumenten).
    expect(alle.filter(({ quelle }) => /\.\.\.seoAdresse\(/.test(quelle))).toHaveLength(69);
  });

  it('die übrigen Seiten lesen in ihren Metadaten keine SEO-Angaben aus den Sammlungen', () => {
    for (const datei of OHNE_SAMMLUNGS_SEO) {
      const eintrag = alle.find((e) => e.datei === datei);
      expect(eintrag, datei).toBeDefined();
      const teil = metadatenTeil(eintrag!.quelle);
      expect(teil, datei).toMatch(/canonical\s*:/);
      expect(teil, datei).not.toMatch(/getPageContent|getGuide|getServicePage|getCity\(|getVehicleMake\(|getTutorial\(|\.seo\b(?!\?\.noindex)/);
    }
  });

  it('Strukturdaten und Brotkrumen lesen den Eintrag nicht, sie behalten die eigene Adresse', () => {
    const ordner = path.resolve(__dirname, '../../components/seo');
    // Ausgenommen ist nur die Verweisliste „Passt dazu“ (verweise.ts): Sie lässt Zweitfassungen als Quelle weg
    // (istZweitfassung), schreibt aber keine Adresse in Strukturdaten oder Brotkrumen.
    const dateien = readdirSync(ordner).filter((n) => /\.tsx?$/.test(n) && !/\.test\./.test(n) && n !== 'verweise.ts');
    expect(dateien).toEqual(expect.arrayContaining(['json-ld.tsx', 'seiten-daten.tsx']));
    for (const name of dateien) {
      const quelle = readFileSync(path.join(ordner, name), 'utf8');
      expect(quelle, name).not.toMatch(/canonical|kanonisch/i);
    }
  });
});
