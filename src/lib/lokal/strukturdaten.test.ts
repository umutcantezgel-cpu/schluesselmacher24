import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { belegAnker, belegeNummeriert } from './belege';
import { interneVerweise } from './inhalt';
import { STADT_HUBS } from './staedte';
import { hubGraph } from './strukturdaten';
import type { StadtHub } from './typen';

/*
 * Strukturdaten der Großstadt-Hubs (R8): eigener Graph je Stadt, nur Sichtbares, kein Betrieb mit Stadtadresse.
 * Dazu die Linkziele im Hub-Text: Jeder Verweis zeigt auf eine Seite, die es gibt, und nie auf einen anderen Hub (R2).
 */

const SITE = 'https://beispiel.test';
const KENNUNG = { organisation: `${SITE}/#organization`, website: `${SITE}/#website` };

type Knoten = Record<string, unknown> & { '@type': string; '@id'?: string };

function graphVon(hub: StadtHub) {
  const belege = belegeNummeriert(hub);
  return hubGraph({
    hub,
    siteUrl: SITE,
    kennung: KENNUNG,
    titel: 'Sichtbare Überschrift',
    beschreibung: 'Beschreibung der Seite.',
    stadt: 'Musterstadt',
    bundesland: 'Musterland',
    crumbs: [{ href: `/standorte/${hub.slug}`, label: 'Musterstadt' }],
    belege,
  });
}

describe.each(STADT_HUBS.map((hub) => [hub.slug, hub] as const))('Strukturdaten %s', (_slug, hub) => {
  const graph = graphVon(hub);
  const knoten = graph['@graph'] as Knoten[];
  const seite = `${SITE}/standorte/${hub.slug}`;

  it('hat eine eigene Webseite, die Stadt und die Brotkrume unter der eigenen Adresse', () => {
    const webseite = knoten.find((k) => k['@type'] === 'WebPage');
    expect(webseite?.['@id']).toBe(`${seite}#webpage`);
    expect(webseite?.url).toBe(seite);
    expect(webseite?.name).toBe('Sichtbare Überschrift');
    expect(webseite?.dateModified).toBe(hub.stand);
    expect(knoten.find((k) => k['@type'] === 'City')?.name).toBe('Musterstadt');
    const brotkrume = knoten.find((k) => k['@type'] === 'BreadcrumbList') as unknown as { itemListElement: Array<{ name: string; item: string }> };
    expect(brotkrume.itemListElement.map((e) => e.name)).toEqual(['Startseite', 'Musterstadt']);
    expect(brotkrume.itemListElement.at(-1)?.item).toBe(seite);
  });

  it('nennt jede sichtbare Quelle mit dem Anker aus der Quellenliste, Rechtsquellen als Legislation mit Geltungsgebiet', () => {
    const belege = belegeNummeriert(hub);
    const webseite = knoten.find((k) => k['@type'] === 'WebPage') as unknown as { citation: Array<{ '@id': string }> };
    expect(webseite.citation.map((c) => c['@id'])).toEqual(belege.map((b) => `${seite}#${belegAnker(b.id)}`));
    for (const beleg of belege) {
      const quelle = knoten.find((k) => k['@id'] === `${seite}#${belegAnker(beleg.id)}`);
      expect(quelle?.url).toBe(beleg.url);
      if (['gesetz', 'verordnung', 'satzung', 'richtlinie'].includes(beleg.art)) {
        expect(quelle?.['@type']).toBe('Legislation');
        expect(quelle?.legislationJurisdiction).toBe(beleg.gebiet);
      } else {
        expect(quelle?.['@type']).toBe('CreativeWork');
      }
    }
  });

  it('enthält keinen Betrieb, keine Leistung und keine FAQ (R8)', () => {
    const typen = knoten.map((k) => k['@type']);
    for (const verboten of ['LocalBusiness', 'Locksmith', 'Organization', 'Service', 'FAQPage', 'Product', 'Offer', 'Review', 'AggregateRating']) {
      expect(typen).not.toContain(verboten);
    }
    expect(JSON.stringify(graph)).not.toMatch(/"(address|telephone|areaServed|aggregateRating|openingHours)"/);
  });

  it('verweist auf den Betrieb nur per Kennung', () => {
    const webseite = knoten.find((k) => k['@type'] === 'WebPage');
    expect(webseite?.publisher).toEqual({ '@id': KENNUNG.organisation });
    expect(webseite?.isPartOf).toEqual({ '@id': KENNUNG.website });
  });
});

describe('Kennungen der Hubs', () => {
  it('kein Knoten eines Hubs trägt die Kennung eines anderen', () => {
    const kennungen = STADT_HUBS.flatMap((hub) => (graphVon(hub)['@graph'] as Knoten[]).map((k) => k['@id']).filter(Boolean));
    expect(new Set(kennungen).size).toBe(kennungen.length);
  });
});

/** Seiten unter src/app (Routengruppen in Klammern zählen nicht zum Pfad) und Leistungsseiten aus dem Inhalt. */
function bekannteSeiten(): { statisch: Set<string>; leistungen: Set<string> } {
  const app = path.resolve(__dirname, '../../app');
  const statisch = new Set<string>();
  const laufe = (ordner: string, pfad: string) => {
    for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
      if (!eintrag.isDirectory()) continue;
      const name = eintrag.name;
      const teil = /^\(.*\)$/.test(name) ? pfad : `${pfad}/${name}`;
      const voll = path.join(ordner, name);
      if (existsSync(path.join(voll, 'page.tsx'))) statisch.add(teil || '/');
      laufe(voll, teil);
    }
  };
  laufe(app, '');
  const seiten = JSON.parse(readFileSync(path.resolve(__dirname, '../../../content/service-pages.json'), 'utf8')) as Array<{ area: string; slug: string }>;
  return { statisch, leistungen: new Set(seiten.map((s) => `/${s.area}/${s.slug}`)) };
}

describe('Verweise im Hub-Text', () => {
  const { statisch, leistungen } = bekannteSeiten();
  const hubAdressen = new Set(STADT_HUBS.map((hub) => `/standorte/${hub.slug}`));

  it.each(STADT_HUBS.flatMap((hub) => interneVerweise(hub).map((href) => [hub.slug, href] as const)))('%s → %s', (_slug, href) => {
    const pfad = href.split('#')[0];
    expect(pfad.startsWith('/')).toBe(true);
    expect(hubAdressen.has(pfad), 'kein Verweis von Hub zu Hub (R2)').toBe(false);
    expect(statisch.has(pfad) || leistungen.has(pfad), `Seite ${pfad} gibt es nicht`).toBe(true);
  });
});
