import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Paket B28-OBJEKT-02 (Briefing der Inhaberin S. 12): Objektseiten Hotels, Klinik und Pflege, Behörden und
 * Verwaltung, Gewerbe und größere Betriebe. Jede Seite hat eigenen Inhalt (keine Brückenseite, R2, R3), überall
 * „Kostenlos anfragen“ mit vorbelegter Objektart, Herstellerangaben nur mit Quelle, Strukturdaten nur für
 * Sichtbares (R8), canonical, Sitemap und Vorschaubild wie die Nachbarseiten.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen/hotels',
  useSearchParams: () => new URLSearchParams(),
}));

// Bildstellen (FA-INHALT-04): ohne Eintrag keine Fotos; ein Test ordnet erfundene Testbilder zu.
const bildstellen: { fotos: Record<string, { url: string; alt: string }> } = { fotos: {} };
vi.mock('@/lib/data', async () => ({ getPageContent: async () => null, getBildstellen: async () => bildstellen.fotos }));

const { ZUTRITT_OBJEKTE } = await import('@/components/zutritt/objekte');
const { QUELLEN, TOR_HINWEIS } = await import('@/components/zutritt/systeme');
const { OBJEKT, objektAusAdresse } = await import('@/lib/projektanfrage/zutritt');

const SEITEN = {
  hotels: await import('./hotels/page'),
  'klinik-und-pflege': await import('./klinik-und-pflege/page'),
  'behoerden-und-verwaltung': await import('./behoerden-und-verwaltung/page'),
  'gewerbe-und-betriebe': await import('./gewerbe-und-betriebe/page'),
} as const;
const BILDER = {
  hotels: await import('./hotels/opengraph-image'),
  'klinik-und-pflege': await import('./klinik-und-pflege/opengraph-image'),
  'behoerden-und-verwaltung': await import('./behoerden-und-verwaltung/opengraph-image'),
  'gewerbe-und-betriebe': await import('./gewerbe-und-betriebe/opengraph-image'),
} as const;

type Slug = keyof typeof SEITEN;

function sichtbar(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:])/g, '$1');
}

const gerendert = Object.fromEntries(
  await Promise.all(
    ZUTRITT_OBJEKTE.map(async (objekt) => {
      const html = renderToStaticMarkup(await SEITEN[objekt.slug as Slug].default());
      return [objekt.slug, { html, text: sichtbar(html) }] as const;
    }),
  ),
) as Record<Slug, { html: string; text: string }>;

function strukturdaten(html: string): Array<Record<string, unknown>> {
  return [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    (m) => (JSON.parse(m[1]) as { '@graph'?: Array<Record<string, unknown>> })['@graph'] ?? [],
  );
}

describe('Objektseiten der elektronischen Zutrittslösungen (B28-OBJEKT-02)', () => {
  it('führt genau die vier Objektseiten, jede mit eigener Route unter /elektronische-zutrittsloesungen', () => {
    expect(ZUTRITT_OBJEKTE.map((o) => o.href)).toEqual([
      '/elektronische-zutrittsloesungen/hotels',
      '/elektronische-zutrittsloesungen/klinik-und-pflege',
      '/elektronische-zutrittsloesungen/behoerden-und-verwaltung',
      '/elektronische-zutrittsloesungen/gewerbe-und-betriebe',
    ]);
    expect(Object.keys(SEITEN)).toEqual(ZUTRITT_OBJEKTE.map((o) => o.slug));
  });

  it.each(ZUTRITT_OBJEKTE.map((o) => [o.slug, o] as const))('%s: Überschrift, canonical, Vorschaubild', async (slug, objekt) => {
    const { html } = gerendert[slug as Slug];
    expect(html).toMatch(new RegExp(`<h1[^>]*>[\\s\\S]*${objekt.titel}`));
    const meta = await SEITEN[slug as Slug].generateMetadata();
    expect(meta.alternates?.canonical).toBe(objekt.href);
    expect(String(meta.title)).not.toContain('|');
    const bild = BILDER[slug as Slug];
    expect(bild.size).toEqual({ width: 1200, height: 630 });
    expect(bild.alt).toMatch(/^SCHLÜSSELMACHER24 · /);
  });

  it.each(ZUTRITT_OBJEKTE.map((o) => [o.slug, o] as const))('%s: „Kostenlos anfragen“ im Kopf und bei der Planung, mit vorbelegter Objektart', (slug, objekt) => {
    const { html, text } = gerendert[slug as Slug];
    // Die Objektart ist eine Wahl des Zutrittskonfigurators und lässt sich aus der Adresse vorbelegen.
    expect(OBJEKT.some((o) => o.id === objekt.objekt)).toBe(true);
    expect(objektAusAdresse(objekt.objekt)).toBe(objekt.objekt);
    const knoepfe = html.match(new RegExp(`href="/elektronische-zutrittsloesungen/konfigurator\\?objekt=${objekt.objekt}"[^>]*>(?:(?!</a>)[\\s\\S])*Kostenlos anfragen`, 'g')) ?? [];
    expect(knoepfe.length).toBeGreaterThanOrEqual(2);
    expect(text).toContain('schon ausgewählt');
  });

  it.each(ZUTRITT_OBJEKTE.map((o) => [o.slug, o] as const))('%s: Bereiche, Beispiel „Wer darf wohin?“, Systeme mit Herkunft, Planung, Fragen', (slug, objekt) => {
    const { html, text } = gerendert[slug as Slug];
    for (const bereich of objekt.bereiche) expect(text).toContain(bereich.titel);
    expect(html).toContain(`<caption class="sr-only">Beispiel ${objekt.name}: welche Gruppe welche Tür öffnet</caption>`);
    for (const gruppe of objekt.schema.gruppen) {
      for (const tuer of gruppe.tueren) expect(objekt.schema.tueren, `${gruppe.name}: ${tuer}`).toContain(tuer);
    }
    for (const eintrag of objekt.systeme) {
      expect(html).toContain(`href="/elektronische-zutrittsloesungen#${eintrag.id}"`);
      for (const aussage of eintrag.aussagen) {
        expect(QUELLEN[aussage.quelle]).toBeDefined();
        expect(text).toContain(aussage.text.replace(/\s+/g, ' '));
      }
    }
    expect(text).toMatch(/Angaben laut Hersteller \((bks\.de|g-u\.com)(, (bks\.de|g-u\.com))?\), abgerufen am 28\.11\.2026\./);
    for (const punkt of objekt.planung) expect(text).toContain(punkt);
    // Leerzeichen-normalisiert wie die Aussagen: Produktnamen halten mit geschütztem Leerzeichen zusammen (A-177)
    for (const frage of objekt.fragen) expect(text).toContain(frage.question.replace(/\s+/g, ' '));
    // Bildplatz mit Motivbeschreibung in den Daten; gezeigt wird eine Zeichnung, kein vorgetäuschtes Produktfoto.
    expect(objekt.bild.motif.length).toBeGreaterThan(10);
    expect(objekt.bild.bild).toBeUndefined();
    expect(html).not.toMatch(/<img[^>]+(bks|ixalo|gemos)/i);
  });

  it.each(ZUTRITT_OBJEKTE.map((o) => [o.slug, o] as const))('%s: keine Preise, nichts Unveröffentlichtes, kein Versprechen', (slug) => {
    const { text } = gerendert[slug as Slug];
    expect(text).not.toMatch(/€|\bEuro\b/);
    expect(text).not.toMatch(/ixalo pro|BKS \| smart/i);
    expect(text).not.toMatch(/garantiert|kompatibel mit (allen|jedem)|jedes Tor|immer öffnet/i);
    expect(text).not.toMatch(/matrix/i);
  });

  it('Gewerbe: Tore nur mit dem Hinweis, dass die Anbindung an den Torantrieb im Einzelfall geprüft wird', () => {
    const { text } = gerendert['gewerbe-und-betriebe'];
    expect(text).toContain(TOR_HINWEIS);
    for (const objekt of ZUTRITT_OBJEKTE) {
      if (/Garagentor|Rolltor|Tor\b/.test(gerendert[objekt.slug as Slug].text)) {
        expect(gerendert[objekt.slug as Slug].text, objekt.slug).toContain('prüfen wir im Einzelfall');
      }
    }
  });

  it('Hotels: BKS | hotel mit „je nach Konfiguration“, GEMOS hotel nur als Ausblick, Reservierung im Einzelfall', () => {
    const { text } = gerendert.hotels;
    expect(text).toContain('je nach Konfiguration');
    expect(text).toContain('nicht dasselbe');
    expect(text).toContain('Ob Ihre Reservierungssoftware angebunden werden kann, prüfen wir im Einzelfall.');
  });

  it('jede Seite trägt eigenen Inhalt: Überschrift, Kurztext, Bereiche, Schema, Systeme und Fragen unterscheiden sich', () => {
    const felder = (wahl: (o: (typeof ZUTRITT_OBJEKTE)[number]) => string) => ZUTRITT_OBJEKTE.map(wahl);
    for (const werte of [
      felder((o) => o.titel),
      felder((o) => o.lead),
      felder((o) => o.karte),
      felder((o) => o.bereiche.map((b) => b.titel).join('|')),
      felder((o) => JSON.stringify(o.schema)),
      felder((o) => o.systeme.map((s) => s.id).join('|')),
      felder((o) => o.fragen.map((f) => f.question).join('|')),
      felder((o) => o.planung.join('|')),
    ]) {
      expect(new Set(werte).size).toBe(werte.length);
    }
    // Keine Frage steht wortgleich auf zwei Objektseiten.
    const fragen = ZUTRITT_OBJEKTE.flatMap((o) => o.fragen.map((f) => f.question));
    expect(new Set(fragen).size).toBe(fragen.length);
  });

  it('Antworten mit Herstellerangaben nennen ihre Quellen', () => {
    for (const objekt of ZUTRITT_OBJEKTE) {
      for (const frage of objekt.fragen) {
        if (/Hersteller/.test(frage.answer)) {
          expect(frage.quellen?.length, `${objekt.slug}: ${frage.question}`).toBeGreaterThan(0);
          for (const quelle of frage.quellen ?? []) expect(QUELLEN[quelle], quelle).toBeDefined();
        }
      }
    }
  });

  it.each(ZUTRITT_OBJEKTE.map((o) => [o.slug, o] as const))('%s: Strukturdaten nur für Sichtbares', (slug, objekt) => {
    const { html, text } = gerendert[slug as Slug];
    const graph = strukturdaten(html);
    const seite = graph.find((t) => t['@type'] === 'WebPage') as { name: string };
    expect(seite.name).toBe(objekt.titel);
    const leistung = graph.find((t) => t['@type'] === 'Service') as { name: string; description: string };
    expect(leistung.name).toBe(objekt.titel);
    expect(text).toContain(leistung.description.replace(/\s+/g, ' '));
    const faq = graph.find((t) => t['@type'] === 'FAQPage') as { mainEntity: Array<{ name: string }> };
    expect(faq.mainEntity.map((q) => q.name)).toEqual(objekt.fragen.map((f) => f.question));
    const krumen = graph.find((t) => t['@type'] === 'BreadcrumbList') as { itemListElement: Array<{ name: string }> };
    expect(krumen.itemListElement.map((k) => k.name)).toEqual(['Startseite', 'Elektronische Zutrittslösungen', objekt.name]);
    // Keine Bewertungen, Produkte oder Preise in den Strukturdaten.
    expect(graph.some((t) => ['Product', 'Offer', 'AggregateRating', 'Review'].includes(String(t['@type'])))).toBe(false);
  });

  it('verlinkt jede Objektseite auf die anderen drei und zurück zur Hauptseite', () => {
    for (const objekt of ZUTRITT_OBJEKTE) {
      const { html } = gerendert[objekt.slug as Slug];
      expect(html).toContain('href="/elektronische-zutrittsloesungen"');
      for (const andere of ZUTRITT_OBJEKTE.filter((o) => o.slug !== objekt.slug)) expect(html, `${objekt.slug} → ${andere.slug}`).toContain(`href="${andere.href}"`);
    }
  });
});

describe('Sitemap: Objektseiten (B28-OBJEKT-02)', () => {
  it('führt die vier Objektseiten', async () => {
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    vi.doUnmock('@/lib/data');
    const { default: sitemap } = await import('@/app/sitemap');
    const pfade = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    for (const objekt of ZUTRITT_OBJEKTE) expect(pfade.filter((p) => p === objekt.href), objekt.href).toHaveLength(1);
    vi.unstubAllEnvs();
  }, 30_000);
});

describe('Objektseiten: Fotos aus dem Global „Bildstellen“ (FA-INHALT-04)', () => {
  it('ohne Eintrag die Zeichnungen; mit Eintrag das Foto an Bereich und Planung, nur auf der eigenen Seite', async () => {
    expect(renderToStaticMarkup(await SEITEN.hotels.default())).not.toContain('/api/medien/file/');
    bildstellen.fotos = {
      'zutritt-hotels': { url: '/api/medien/file/test-flur.png', alt: 'Erfundenes Testbild Flur' },
      'zutritt-hotels-rezeption': { url: '/api/medien/file/test-rezeption.png', alt: 'Erfundenes Testbild Rezeption' },
    };
    try {
      const hotels = renderToStaticMarkup(await SEITEN.hotels.default());
      expect(hotels).toContain('alt="Erfundenes Testbild Flur"');
      expect(hotels).toContain('alt="Erfundenes Testbild Rezeption"');
      expect(renderToStaticMarkup(await SEITEN['klinik-und-pflege'].default())).not.toContain('/api/medien/file/');
    } finally {
      bildstellen.fotos = {};
    }
  });
});
