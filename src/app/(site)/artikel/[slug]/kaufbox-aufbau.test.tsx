// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StandardArticle } from '@/lib/types';

/*
 * Aufbau der Kaufbox auf der Artikelseite (A-110, E1-05): Preis mit Zusatz, Ausführungen und Staffel vor der
 * Mengenzeile, Knopf in derselben Zeile wie der Mengenwähler, danach Zwischensumme, Sperrgrund und Verweise.
 * Erfundene Testdaten (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/artikel/test-staffel',
  useSearchParams: () => new URLSearchParams(),
}));

const { ArtikelKauf } = await import('./artikel-kauf');

const ARTIKEL: StandardArticle = {
  id: 'test-staffel',
  slug: 'test-staffel',
  name: 'Testartikel mit Staffel',
  description: 'Erfundener Testartikel.',
  manufacturer: '',
  scope: '',
  properties: [],
  deliveryTime: '',
  priceCents: 1000,
  bulkPrices: [{ minQty: 5, priceCents: 900 }],
  maxQty: 10,
  shippingClass: 'zubehoer',
  image: { motif: 'Testartikel', ratio: '1/1' },
  gallery: [],
  tags: [],
  seo: { title: '', description: '', internalLinks: [] },
  example: false,
} as unknown as StandardArticle;

// Geschützte Leerzeichen zwischen Betrag und Euro-Zeichen werden für die Suche zu normalen Leerzeichen.
function html(article: Partial<StandardArticle> = {}, nachKnopf?: React.ReactNode) {
  return renderToStaticMarkup(<ArtikelKauf article={{ ...ARTIKEL, ...article }} nachKnopf={nachKnopf} />).replace(
    /&nbsp;|\u00a0|\u202f/g,
    ' ',
  );
}

describe('Kaufbox der Artikelseite (A-110)', () => {
  it('zeigt den Preis mit dem Zusatz „je Stück“ und dem Pflichtzusatz daneben', () => {
    const markup = html();
    expect(markup).toMatch(/<p[^>]*tabular-nums[^>]*>10,00 €<\/p>/);
    expect(markup).toContain('je Stück');
    expect(markup).toContain('inkl. 19 % USt.');
    expect(markup.indexOf('10,00 €')).toBeLessThan(markup.indexOf('je Stück'));
  });

  it('ordnet Ausführung, Staffel, Mengenzeile, Zwischensumme, Sperrgrund und Inhalt der Seite in dieser Reihenfolge', () => {
    const markup = html({}, <p>Inhalt der Seite</p>);
    const reihe = [
      'Stückzahl wählen',
      'Staffelpreise anzeigen',
      'In den Warenkorb',
      'Zwischensumme',
      'Die Versandart wählen Sie im Warenkorb.',
      'Inhalt der Seite',
    ].map((t) => markup.indexOf(t));
    for (const pos of reihe) expect(pos).toBeGreaterThan(-1);
    expect([...reihe].sort((a, b) => a - b)).toEqual(reihe);
  });

  it('legt Knopf und Mengenwähler in eine Zeile', () => {
    const markup = html();
    const zeile = /<div class="flex flex-wrap items-center gap-3">([\s\S]*?)<\/div><div class="flex flex-col gap-4">/.exec(markup)?.[1] ?? '';
    expect(zeile).toContain('aria-label="Stückzahl"');
    expect(zeile).toContain('In den Warenkorb');
    expect(zeile).toContain('aria-label="Menge erhöhen"');
  });

  it('bricht die Zeile um, wenn der Platz fehlt, und lässt den Knopf dann die volle Breite (A-110, Gegenprüfung)', () => {
    const markup = html();
    // Kein festes Nebeneinander mehr: Die Zeile darf umbrechen, der Knopf hat eine Mindestbreite.
    expect(markup).toMatch(/<div class="flex flex-wrap items-center gap-3">/);
    expect(markup).not.toMatch(/<div class="flex items-center gap-3">/);
    expect(markup).toMatch(/<div class="min-w-\[11rem\] flex-1 \[&amp;&gt;\*\]:w-full">/);
  });

  it('gibt dem Zahlfeld den zugänglichen Namen „Stückzahl“ und verknüpft den Hinweis', () => {
    const markup = html();
    const feld = /<input[^>]*aria-label="Stückzahl"[^>]*>/.exec(markup)?.[0] ?? '';
    expect(feld).toContain('aria-describedby=');
    expect(markup).toContain('Höchstens 10 Stück je Bestellung.');
  });

  it('hat Staffelpreise als Aufklapper mit vollständiger Tabelle im Markup', () => {
    const markup = html();
    expect(markup).toMatch(/<details[^>]*class="staffel-preise[^"]*"/);
    expect(markup).toMatch(/<summary[^>]*>Staffelpreise anzeigen<\/summary>/);
    expect(markup).toContain('5 Stück');
    expect(markup).toContain('9,00 €');
  });

  it('zeigt die Staffel ab 1024 px per CSS offen, auch ohne JavaScript (Gegenprüfung, A-110)', () => {
    const markup = html();
    const details = /<details[^>]*>/.exec(markup)?.[0] ?? '';
    expect(details).toContain('lg:[&amp;::details-content]:block');
    expect(details).toContain('lg:[&amp;::details-content]:[content-visibility:visible]');
    // Der Zustand bleibt geschlossen; sichtbar wird der Inhalt nur durch die Klasse ab lg.
    expect(details).not.toContain(' open');
  });

  it('zeigt keine Staffel, wenn es nur einen Preis gibt', () => {
    const markup = html({ bulkPrices: [] });
    expect(markup).not.toContain('Staffelpreise anzeigen');
    expect(markup).not.toContain('<details');
  });

  it('sperrt Beispielartikel: Knopf deaktiviert, Sperrgrund verknüpft, Preis mit Beispielzusatz', () => {
    const markup = html({ example: true });
    const knopf = [...markup.matchAll(/<button[^>]*>/g)].map((m) => m[0]).find((tag) => tag.includes('id="'))!;
    expect(knopf).toContain('disabled=""');
    expect(knopf).toContain('aria-describedby=');
    expect(markup).toContain('Beispielpreis je Stück');
    expect(markup).toContain('Beispielartikel können nicht bestellt werden.');
  });

  it('setzt die Kennung der Box an den Rahmen, den die Kaufleiste anspringt', () => {
    const markup = html();
    const box = /<div id="([^"]+)" tabindex="-1"/.exec(markup)?.[1];
    expect(box).toBeTruthy();
    expect(markup).toContain('rounded-karte border border-border p-6');
  });
});

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Kaufleiste der Artikelseite (A-110)', () => {
  const ORIGINAL_IO = globalThis.IntersectionObserver;
  /** Rückrufe der Beobachter; der Test löst sie aus, als wäre der Kaufknopf aus dem Bild gescrollt. */
  let rueckrufe: IntersectionObserverCallback[] = [];
  let behaelter: HTMLDivElement;
  let wurzel: Root;

  class BeobachterProbe {
    constructor(rueckruf: IntersectionObserverCallback) {
      rueckrufe.push(rueckruf);
    }
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }

  beforeEach(() => {
    rueckrufe = [];
    globalThis.IntersectionObserver = BeobachterProbe as unknown as typeof IntersectionObserver;
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    wurzel = createRoot(behaelter);
  });

  afterEach(() => {
    act(() => wurzel.unmount());
    behaelter.remove();
    globalThis.IntersectionObserver = ORIGINAL_IO;
  });

  function leiste(article: Partial<StandardArticle>) {
    act(() => wurzel.render(<ArtikelKauf article={{ ...ARTIKEL, ...article }} />));
    act(() => {
      for (const rueckruf of rueckrufe) {
        rueckruf([{ isIntersecting: false } as IntersectionObserverEntry], {} as IntersectionObserver);
      }
    });
    return behaelter.querySelector('.sm24-eigene-leiste');
  }

  it('nennt den Preis eines Beispielartikels auch in der Leiste „Beispielpreis je Stück“ (R4)', () => {
    const text = leiste({ example: true })?.textContent ?? '';
    expect(text).toContain('Beispielpreis je Stück');
  });

  it('nennt bei einem echten Artikel nur „je Stück“', () => {
    const text = leiste({ example: false })?.textContent ?? '';
    expect(text).toContain('je Stück');
    expect(text).not.toContain('Beispielpreis');
  });
});
