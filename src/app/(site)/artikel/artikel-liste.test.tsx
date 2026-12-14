// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { ArtikelListe, type ListenArtikel } from './artikel-liste';

/* Artikelliste (A-110, Plan E1-03, E2-04, E2-07): Werkzeugleiste, Filter, Seiten, Leerzustand und Adresse.
 * Erfundene Testdaten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function artikel(i: number, felder: Partial<ListenArtikel> = {}): ListenArtikel {
  return {
    id: `a${i}`,
    slug: `a${i}`,
    name: `Testartikel ${String(i).padStart(2, '0')}`,
    description: 'Erfundener Artikel für den Test.',
    manufacturer: i % 2 ? 'Testfirma Ungerade' : 'Testfirma Gerade',
    priceCents: 1000 + i,
    bulkPrices: [],
    maxQty: 5,
    image: { motif: 'Testartikel', ratio: '1/1' },
    tags: i % 3 === 0 ? ['Drei'] : ['Sonst'],
    example: false,
    shippingClass: 'brief',
    availability: 'lieferbar',
    ...felder,
  } as ListenArtikel;
}

const dreissig = Array.from({ length: 30 }, (_, i) => artikel(i + 1));
/** Ein Viertel der Artikel ist nicht lieferbar, damit die Gruppe Verfügbarkeit zwei Werte hat. */
const gemischt = dreissig.map((a, i) => ({ ...a, availability: i < 8 ? ('auf-anfrage' as const) : ('lieferbar' as const) }));

function dokument(html: string) {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Kaufkarte: Pflichtzusatz an jedem Preis (R9, A-110)', () => {
  it('jede Karte mit Preis trägt „inkl. 19 % USt., zzgl. Versandkosten“ mit klickbarem Link über dem Kartenlink', () => {
    const doc = dokument(renderToStaticMarkup(<ArtikelListe articles={gemischt} />));
    const karten = [...doc.querySelectorAll('article')];
    const mitPreis = karten.filter((k) => /\d,\d{2}\s?€/.test(k.textContent ?? ''));
    expect(mitPreis.length).toBeGreaterThan(0);
    for (const karte of mitPreis) {
      const link = karte.querySelector('a[href="/rechtliches/versand-und-zahlung"]');
      expect(link?.textContent).toBe('Versandkosten');
      const hinweis = link?.closest('p');
      expect(hinweis?.textContent).toContain('inkl. 19\u00a0% USt., zzgl.');
      expect(hinweis?.className.split(' ')).toEqual(expect.arrayContaining(['relative', 'z-10']));
    }
    // Ohne Preis (nicht lieferbar) kein Pflichtzusatz in der Karte.
    const ohnePreis = karten.filter((k) => !/\d,\d{2}\s?€/.test(k.textContent ?? ''));
    for (const karte of ohnePreis) expect(karte.querySelector('a[href="/rechtliches/versand-und-zahlung"]')).toBeNull();
  });
});

describe('Artikelliste ohne JavaScript (Quelltext)', () => {
  it('zeigt die vollständige Liste, die Trefferzahl und keine Seitenzahlen', () => {
    const doc = dokument(renderToStaticMarkup(<ArtikelListe articles={dreissig} />));
    expect(doc.querySelectorAll('article')).toHaveLength(30);
    expect(doc.querySelector('[role="status"]')?.textContent).toBe('30 Artikel');
    expect(doc.querySelector('nav[aria-label="Seiten"]')).toBeNull();
  });

  it('gibt Sortierung und „Nur sofort lieferbar“ aus, die Filter-Seitenleiste mit Suche und den Gruppen mit zwei Werten', () => {
    const doc = dokument(renderToStaticMarkup(<ArtikelListe articles={gemischt} />));
    expect(doc.querySelector('select[name="sortierung"]')).not.toBeNull();
    expect(doc.body.textContent).toContain('Nur sofort lieferbar');
    expect(doc.querySelector('aside[aria-label="Filter"]')?.textContent).toContain('Suche');
    const titel = [...doc.querySelectorAll('aside summary')].map((s) => s.textContent?.trim());
    expect(titel).toEqual(['Hersteller', 'Verfügbarkeit', 'Schlagworte']);
  });

  it('lässt eine Gruppe weg, die nur einen Wert hat (Schlagworte und Verfügbarkeit hier je nur einmal)', () => {
    const doc = dokument(
      renderToStaticMarkup(<ArtikelListe articles={dreissig.map((a) => ({ ...a, tags: ['Nur'] }))} />),
    );
    const titel = [...doc.querySelectorAll('aside summary')].map((s) => s.textContent?.trim());
    expect(titel).toEqual(['Hersteller']);
  });

  it('zeigt bei einem einzigen Artikel keine Filter und keine Sortierung', () => {
    const doc = dokument(renderToStaticMarkup(<ArtikelListe articles={[artikel(1)]} />));
    expect(doc.querySelector('aside')).toBeNull();
    expect(doc.querySelector('select')).toBeNull();
    expect(doc.querySelector('[role="status"]')?.textContent).toBe('1 Artikel');
  });

  it('zeigt die Karten in drei Spalten neben der Seitenleiste ab 1024 px', () => {
    const doc = dokument(renderToStaticMarkup(<ArtikelListe articles={dreissig} />));
    const raster = doc.querySelector('article')?.closest('ul');
    expect(raster?.className).toContain('lg:grid-cols-3');
    expect(raster?.className).toContain('2xl:grid-cols-4');
  });
});

describe('Artikelliste im Browser', () => {
  let behaelter: HTMLDivElement;
  let wurzel: Root;

  beforeEach(() => {
    window.history.replaceState(null, '', '/artikel');
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    wurzel = createRoot(behaelter);
  });

  afterEach(async () => {
    await act(async () => wurzel.unmount());
    behaelter.remove();
    window.history.replaceState(null, '', '/');
  });

  async function zeigen(articles: ListenArtikel[]) {
    await act(async () => {
      wurzel.render(<ArtikelListe articles={articles} />);
    });
  }

  const knopf = (text: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === text) as HTMLButtonElement | undefined;

  it('blättert zu je 24 Artikeln und setzt den Fokus an den Listenanfang', async () => {
    await zeigen(dreissig);
    expect(behaelter.querySelectorAll('article')).toHaveLength(24);
    const seiten = behaelter.querySelector('nav[aria-label="Seiten"]');
    expect(seiten).not.toBeNull();
    const zweite = [...(seiten?.querySelectorAll('a') ?? [])].find((a) => a.textContent === '2') as HTMLAnchorElement;
    await act(async () => {
      zweite.click();
    });
    expect(behaelter.querySelectorAll('article')).toHaveLength(6);
    expect(window.location.search).toBe('?seite=2');
    expect(document.activeElement?.getAttribute('tabindex')).toBe('-1');
    // Fokus auf der Trefferzeile selbst (A-110), nicht auf der ganzen Werkzeugleiste.
    expect(document.activeElement?.tagName).toBe('P');
    expect(document.activeElement?.getAttribute('role')).toBe('status');
    expect(document.activeElement?.textContent).toBe('30 Artikel');
  });

  it('übernimmt die Seite aus der Adresse nach dem Hydrieren', async () => {
    window.history.replaceState(null, '', '/artikel?seite=2');
    await zeigen(dreissig);
    expect(behaelter.querySelectorAll('article')).toHaveLength(6);
    expect(behaelter.querySelector('[aria-current="page"]')?.textContent).toBe('2');
  });

  it('„Nur sofort lieferbar“ schreibt die Adresse und zeigt nur lieferbare Artikel', async () => {
    await zeigen(gemischt);
    const schalter = [...behaelter.querySelectorAll('input[type="checkbox"]')].find(
      (el) => el.closest('label')?.textContent?.includes('Nur sofort lieferbar'),
    ) as HTMLInputElement;
    await act(async () => {
      schalter.click();
    });
    expect(window.location.search).toBe('?lieferbar=1');
    expect(behaelter.querySelector('[role="status"]')?.textContent).toBe('22 Artikel');
  });

  it('zeigt bei Filtern ohne Treffer den Leerzustand mit genau einer Aktion, die alles zurücksetzt', async () => {
    const alleAnfrage = dreissig.map((a) => ({ ...a, availability: 'auf-anfrage' as const }));
    await zeigen(alleAnfrage);
    const schalter = [...behaelter.querySelectorAll('input[type="checkbox"]')].find(
      (el) => el.closest('label')?.textContent?.includes('Nur sofort lieferbar'),
    ) as HTMLInputElement;
    await act(async () => {
      schalter.click();
    });
    expect(behaelter.textContent).toContain('Keine Artikel mit diesen Filtern');
    expect(behaelter.querySelectorAll('article')).toHaveLength(0);
    const aktionen = [...behaelter.querySelectorAll('button')].filter((b) => b.textContent?.trim() === 'Filter zurücksetzen');
    expect(aktionen).toHaveLength(1);
    await act(async () => {
      aktionen[0].click();
    });
    expect(behaelter.querySelectorAll('article')).toHaveLength(24);
    expect(window.location.search).toBe('');
    expect(knopf('Filter zurücksetzen')).toBeUndefined();
  });

  it('die Gruppe Hersteller zählt je Option nur die Artikel, die zur übrigen Auswahl passen', async () => {
    await zeigen(dreissig);
    const option = [...behaelter.querySelectorAll('aside label')].find((l) => l.textContent?.includes('Testfirma Gerade'));
    expect(option?.textContent).toContain('(15)');
    const kaestchen = option?.querySelector('input') as HTMLInputElement;
    await act(async () => {
      kaestchen.click();
    });
    expect(window.location.search).toBe('?hersteller=Testfirma+Gerade');
    expect(behaelter.querySelector('[role="status"]')?.textContent).toBe('15 Artikel');
  });

  it('die Suche steht in der Adresse und setzt die Seite zurück', async () => {
    window.history.replaceState(null, '', '/artikel?seite=2');
    await zeigen(dreissig);
    const suche = behaelter.querySelector('aside input[type="search"]') as HTMLInputElement;
    await act(async () => {
      const setzen = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setzen?.call(suche, '12');
      suche.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(window.location.search).toBe('?q=12');
    expect(behaelter.querySelectorAll('article')).toHaveLength(1);
  });
});
