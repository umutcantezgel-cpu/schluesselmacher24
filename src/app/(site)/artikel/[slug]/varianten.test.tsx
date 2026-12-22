// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { StandardArticle } from '@/lib/types';

/*
 * Artikelseite mit Varianten (Paket B28-SHOP-01): Wahl je Merkmal, Preis, Artikelnummer, Verfügbarkeit und Bild
 * wechseln mit; nicht lieferbare Ausführungen bleiben sichtbar, aber nicht bestellbar. Der Warenkorb zeigt die
 * Variante mit ihren Merkmalen und rechnet mit ihrem Preis. Alle Daten sind erfunden (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/artikel/test-garnitur',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { useCartStore } = await import('@/lib/store/cart');
const { ArtikelKauf } = await import('./artikel-kauf');
const { ArtikelGalerie } = await import('./artikel-galerie');
const { ArtikelWahl } = await import('./artikel-wahl');
const { WarenkorbAnsicht } = await import('../../warenkorb/warenkorb-ansicht');

const GARNITUR: StandardArticle = {
  id: 'test-garnitur',
  slug: 'test-garnitur',
  name: 'Testgarnitur',
  description: 'Erfundener Testartikel.',
  manufacturer: '',
  scope: '',
  properties: [],
  deliveryTime: '',
  priceCents: 1000,
  maxQty: 10,
  shippingClass: 'zubehoer',
  image: { motif: 'Testgarnitur', ratio: '1/1' },
  gallery: [{ url: '/api/medien/file/garnitur-seite.jpg', alt: 'Garnitur von der Seite' }],
  tags: [],
  seo: { title: '', description: '', internalLinks: [] },
  example: false,
  merkmale: [
    { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
    { name: 'Oberfläche', werte: ['Edelstahl matt', 'Messing poliert'] },
  ],
  varianten: [
    { id: 'l-e', werte: ['DIN links', 'Edelstahl matt'], priceCents: 4990, artikelnummer: 'TG-LE' },
    { id: 'r-e', werte: ['DIN rechts', 'Edelstahl matt'], priceCents: 5490, artikelnummer: 'TG-RE' },
    {
      id: 'l-m',
      werte: ['DIN links', 'Messing poliert'],
      priceCents: 6990,
      availability: 'auf-anfrage',
      bild: { url: '/api/medien/file/garnitur-messing.jpg', alt: 'Garnitur in Messing' },
    },
  ],
};

const settings = defaults.settings();
let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  useCartStore.getState().clear();
});

function zeichnen(knoten: React.ReactNode) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(knoten);
  });
}

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const euro = (cents: number) => formatCents(cents).replace(/\s+/g, ' ');
const radio = (wert: string) =>
  [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find((r) => r.value === wert)!;
const knopf = (beschriftung: RegExp) =>
  [...behaelter.querySelectorAll<HTMLButtonElement>('button')].find((b) => beschriftung.test(b.textContent ?? ''))!;

function seite() {
  zeichnen(
    <ArtikelWahl start="l-e">
      <ArtikelGalerie titel={GARNITUR.name} hauptbild={<div data-hauptbild />} hauptVorschau={GARNITUR.image} hauptRegisterbild={undefined} fotos={[
        { schluessel: 'foto-1', bild: GARNITUR.gallery[0], varianten: [] },
        { schluessel: 'foto-2', bild: GARNITUR.varianten![2].bild!, varianten: ['l-m'] },
      ]} />
      <ArtikelKauf article={GARNITUR} />
    </ArtikelWahl>,
  );
}

describe('Artikelseite mit Varianten', () => {
  it('zeigt je Merkmal eine Auswahl und startet mit der ersten lieferbaren Variante', () => {
    seite();
    expect([...behaelter.querySelectorAll('legend')].map((l) => l.textContent)).toEqual(['Ausführung', 'Oberfläche']);
    expect(radio('DIN links').checked).toBe(true);
    expect(radio('Edelstahl matt').checked).toBe(true);
    expect(text()).toContain(euro(4990));
    expect(text()).toContain('Artikelnummer:TG-LE');
    expect(text()).toContain('Verfügbarkeit:Lieferbar');
  });

  it('Preis, Artikelnummer und Verfügbarkeit wechseln mit der Wahl', () => {
    seite();
    act(() => radio('DIN rechts').click());
    expect(radio('DIN rechts').checked).toBe(true);
    expect(text()).toContain(euro(5490));
    expect(text()).toContain('Artikelnummer:TG-RE');
    expect(text()).toContain('Gewählt: DIN rechts, Edelstahl matt.');
  });

  it('nur angebotene Kombinationen: Messing gibt es nur links, die Wahl springt auf diese Variante', () => {
    seite();
    act(() => radio('DIN rechts').click());
    // Bei „DIN rechts“ sagt die Option, was sich ändert.
    expect(text()).toContain('nur mit DIN links');
    act(() => radio('Messing poliert').click());
    expect(radio('DIN links').checked).toBe(true);
    expect(radio('Messing poliert').checked).toBe(true);
  });

  it('eine Ausführung auf Anfrage bleibt sichtbar, ist aber nicht bestellbar und führt in die Anfrage', () => {
    seite();
    act(() => radio('Messing poliert').click());
    expect(text()).toContain('Verfügbarkeit:Auf Anfrage');
    expect(knopf(/In den Warenkorb/).disabled).toBe(true);
    expect(text()).toContain('Diese Ausführung gibt es nur auf Anfrage');
    const anfrage = [...behaelter.querySelectorAll('a')].find((a) => a.textContent === 'Diese Ausführung anfragen');
    expect(anfrage?.getAttribute('href')).toBe(
      `/service-und-termin/anfrage?artikel=${encodeURIComponent('Testgarnitur (DIN links, Messing poliert)')}`,
    );
  });

  it('das Bild der Variante erscheint mit der Wahl; die Vorschauen sind Knöpfe mit Namen', () => {
    seite();
    const vorschauen = [...behaelter.querySelectorAll('ul[aria-label="Bilder zu Testgarnitur"] button')];
    expect(vorschauen.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Bild 1 von 3 zeigen: Testgarnitur',
      'Bild 2 von 3 zeigen: Garnitur von der Seite',
      'Bild 3 von 3 zeigen: Garnitur in Messing',
    ]);
    expect(vorschauen[0].getAttribute('aria-pressed')).toBe('true');
    expect(behaelter.querySelector('[data-hauptbild]')).not.toBeNull();
    act(() => radio('Messing poliert').click());
    expect(behaelter.querySelector('[data-hauptbild]')).toBeNull();
    expect(vorschauen[2].getAttribute('aria-pressed')).toBe('true');
    expect(text()).toContain('Bild 3 von 3: Garnitur in Messing');
    // Eigene Wahl in der Galerie gilt, bis eine andere Variante gewählt wird.
    act(() => (vorschauen[1] as HTMLButtonElement).click());
    expect(vorschauen[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('legt die gewählte Variante mit ihrer Kennung in den Warenkorb; jede Variante ist eine eigene Position', () => {
    seite();
    act(() => knopf(/In den Warenkorb/).click());
    act(() => radio('DIN rechts').click());
    act(() => knopf(/In den Warenkorb/).click());
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0]).toMatchObject({ kind: 'standard', productId: 'test-garnitur', variantId: 'l-e', label: 'Testgarnitur (DIN links, Edelstahl matt)', unitPriceCents: 4990 });
    expect(items[1]).toMatchObject({ variantId: 'r-e', unitPriceCents: 5490 });
    expect(text()).toContain('1 × Testgarnitur (DIN rechts, Edelstahl matt) wurde in den Warenkorb gelegt.');
  });
});

describe('Warenkorb mit Variante', () => {
  function warenkorb() {
    zeichnen(
      <WarenkorbAnsicht
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[GARNITUR]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
      />,
    );
  }

  it('zeigt die Merkmale und rechnet mit dem Preis der Variante, nicht aus dem Browser', () => {
    useCartStore.getState().addStandard({ productId: 'test-garnitur', variantId: 'r-e', label: 'x', shippingClass: 'zubehoer', qty: 2, unitPriceCents: 1 });
    warenkorb();
    expect(text()).toContain('Testgarnitur');
    expect(text()).toContain('Ausführung: DIN rechts · Oberfläche: Edelstahl matt');
    expect(text()).toContain('Artikelnummer TG-RE');
    expect(text()).toContain(euro(2 * 5490));
    expect(behaelter.querySelector('a[href="/kasse"]')).not.toBeNull();
  });

  it('eine Variante, die es nicht mehr gibt oder die auf Anfrage ist, sperrt die Kasse', () => {
    useCartStore.getState().addStandard({ productId: 'test-garnitur', variantId: 'weg', label: 'x', shippingClass: 'zubehoer', qty: 1, unitPriceCents: 1 });
    warenkorb();
    expect(text()).toContain('gibt es nicht mehr');
    expect(text()).toContain('Eine Position ist derzeit nicht bestellbar');
    expect(behaelter.querySelector('a[href="/kasse"]')).toBeNull();
    act(() => wurzel?.unmount());
    useCartStore.getState().clear();
    useCartStore.getState().addStandard({ productId: 'test-garnitur', variantId: 'l-m', label: 'x', shippingClass: 'zubehoer', qty: 1, unitPriceCents: 1 });
    warenkorb();
    expect(text()).toContain('Diese Ausführung anfragen');
    expect(behaelter.querySelector('a[href="/kasse"]')).toBeNull();
  });
});
