import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord, CartItem, Settings, StandardArticle } from '@/lib/types';

/*
 * submitOrder mit Standardartikeln mit Varianten (Paket B28-SHOP-01) im JSON-Modus. Der Artikel ist erfunden (G4):
 * eine „Testgarnitur“ mit Ausführung und Dornmaß. Der Server prüft die Variante gegen den Artikel und nimmt Preis
 * und Bezeichnung nur aus den Daten; Beträge aus dem Browser zählen nicht.
 */

const stored: BusinessRecord[] = [];
const json = new JsonFileAdapter();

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
  bulkPrices: [{ minQty: 5, priceCents: 900 }],
  maxQty: 10,
  shippingClass: 'zubehoer',
  image: { motif: 'Test', ratio: '1/1' },
  gallery: [],
  tags: [],
  seo: { title: '', description: '', internalLinks: [] },
  example: false,
  merkmale: [
    { name: 'Ausführung', werte: ['DIN links', 'DIN rechts'] },
    { name: 'Dornmaß', werte: ['55 mm', '65 mm'] },
  ],
  varianten: [
    { id: 'links-55', werte: ['DIN links', '55 mm'], priceCents: 4990, artikelnummer: 'TG-L55', bulkPrices: [{ minQty: 5, priceCents: 4491 }] },
    { id: 'rechts-55', werte: ['DIN rechts', '55 mm'], priceCents: 5490, maxQty: 3 },
    { id: 'links-65', werte: ['DIN links', '65 mm'], priceCents: 5990, availability: 'auf-anfrage' },
    { id: 'rechts-65', werte: ['DIN rechts', '65 mm'], priceCents: 5990, availability: 'nicht-lieferbar' },
  ],
};

/** Ein Artikel ohne Varianten: verhält sich wie bisher. */
const KASTEN: StandardArticle = { ...GARNITUR, id: 'test-kasten', slug: 'test-kasten', name: 'Testkasten', merkmale: undefined, varianten: undefined };

/** Derselbe Aufbau mit Zusatzschlüsseln (A-129): 3 inklusive, je 7,90 €, höchstens 10 je Stück. */
const ZYLINDER: StandardArticle = {
  ...GARNITUR,
  id: 'test-zylinder',
  slug: 'test-zylinder',
  name: 'Testzylinder',
  zusatzschluessel: { inklusive: 3, priceCents: 790, max: 10 },
};

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.10' }),
}));

vi.mock('@/lib/data', () => {
  class TerminVergebenFehler extends Error {}
  class ZuVieleOffeneTermineFehler extends Error {}
  return {
    TerminVergebenFehler,
    ZuVieleOffeneTermineFehler,
    getSettings: async () => json.read('settings'),
    getCollection: async (name: Parameters<typeof json.read>[0]) => (name === 'standardArticles' ? [GARNITUR, KASTEN, ZYLINDER] : json.read(name)),
    getAppointments: async () => [],
    vorgangAnlegen: async ({ art, jahr, aufbauen }: VorgangsAnlage) => {
      const nummer = buildReference(art, jahr, stored.length + 1);
      const record: BusinessRecord = { ...aufbauen(nummer), id: String(stored.length + 1), reference: nummer, kind: art };
      stored.unshift(record);
      return record;
    },
    vorgangAendern: async () => null,
    updateRecord: async () => null,
  };
});

const { submitOrder } = await import('./orders');
const { resetRateLimits } = await import('@/lib/server/rate-limit');
const { startSignieren } = await import('@/lib/server/formular-schutz');

const settings = (await json.read('settings')) as Settings;
const versand = settings.shipping.find((s) => s.productClasses.includes('zubehoer'))!;

const contact = {
  firstName: 'Erika',
  lastName: 'Muster',
  email: 'erika@example.org',
  phone: '0301234567',
  street: 'Musterweg 1',
  postalCode: '35576',
  city: 'Wetzlar',
  country: 'Deutschland',
};

function position(productId: string, variantId: string | undefined, qty = 1, unitPriceCents = 1): Extract<CartItem, { kind: 'standard' }> {
  return {
    kind: 'standard',
    uid: `st-${productId}-${variantId ?? 'ohne'}-${qty}`,
    productId,
    ...(variantId ? { variantId } : {}),
    label: 'Aus dem Browser',
    shippingClass: 'zubehoer',
    qty,
    unitPriceCents,
  };
}

function bestellen(items: CartItem[], expectedTotalCents: number) {
  return submitOrder({
    items,
    shippingOptionId: versand.id,
    contact,
    acceptedTerms: true,
    acceptedCustomMade: false,
    expectedTotalCents,
    schutz: { start: startSignieren(Date.now() - 10_000), website: '' },
  });
}

beforeEach(() => {
  stored.length = 0;
  resetRateLimits();
});

describe('submitOrder mit Varianten', () => {
  it('richtige Summe: Preis, Bezeichnung und Angaben der Variante vom Server, festgeschrieben', async () => {
    const ergebnis = await bestellen([position('test-garnitur', 'links-55', 2), position('test-garnitur', 'rechts-55', 1)], 2 * 4990 + 5490 + versand.priceCents);
    expect(ergebnis.error).toBeUndefined();
    expect(ergebnis.ok).toBe(true);
    const vorgang = stored[0];
    expect(vorgang.lines).toEqual([
      expect.objectContaining({
        kind: 'standard',
        productId: 'test-garnitur',
        label: 'Testgarnitur (DIN links, 55 mm)',
        details: 'Ausführung: DIN links · Dornmaß: 55 mm · Artikelnummer TG-L55',
        qty: 2,
        unitPriceCents: 4990,
        totalCents: 9980,
      }),
      expect.objectContaining({ label: 'Testgarnitur (DIN rechts, 55 mm)', details: 'Ausführung: DIN rechts · Dornmaß: 55 mm', unitPriceCents: 5490 }),
    ]);
    expect(vorgang.totals?.itemsCents).toBe(2 * 4990 + 5490);
    // Kein Widerrufsausschluss: vorgefertigte Ware.
    expect(vorgang.consents?.customMade).toBeUndefined();
    const gespeichert = vorgang.payload.items as CartItem[];
    expect(gespeichert[0]).toMatchObject({ variantId: 'links-55', label: 'Testgarnitur (DIN links, 55 mm)', unitPriceCents: 4990 });
  });

  it('Staffel der Variante ab 5 Stück', async () => {
    const ergebnis = await bestellen([position('test-garnitur', 'links-55', 5)], 5 * 4491 + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ unitPriceCents: 4491, totalCents: 5 * 4491 });
  });

  it('ein manipulierter Preis aus dem Browser zählt nicht; ein manipulierter Gesamtbetrag führt zu keiner Bestellung', async () => {
    const ok = await bestellen([position('test-garnitur', 'links-55', 1, 1)], 4990 + versand.priceCents);
    expect(ok.ok).toBe(true);
    expect(stored[0].lines![0].unitPriceCents).toBe(4990);
    stored.length = 0;
    const falsch = await bestellen([position('test-garnitur', 'links-55', 1, 1)], 1 + versand.priceCents);
    expect(falsch.ok).toBe(false);
    expect(falsch.priceChanged).toEqual({ expectedCents: 1 + versand.priceCents, actualCents: 4990 + versand.priceCents });
    expect(stored).toHaveLength(0);
  });

  it('Variante fehlt oder gibt es nicht: keine Bestellung', async () => {
    const ohne = await bestellen([position('test-garnitur', undefined)], 1000 + versand.priceCents);
    expect(ohne.ok).toBe(false);
    expect(ohne.error).toContain('eine Ausführung');
    const weg = await bestellen([position('test-garnitur', 'links-99')], 4990 + versand.priceCents);
    expect(weg.ok).toBe(false);
    expect(weg.error).toContain('gibt es nicht mehr');
    expect(stored).toHaveLength(0);
  });

  it('Variante auf Anfrage oder nicht lieferbar: keine Bestellung', async () => {
    const anfrage = await bestellen([position('test-garnitur', 'links-65')], 5990 + versand.priceCents);
    expect(anfrage.ok).toBe(false);
    expect(anfrage.error).toBe('„Testgarnitur (DIN links, 65 mm)“ gibt es nur auf Anfrage. Bitte entfernen Sie die Position und fragen Sie diese Ausführung bei uns an.');
    const aus = await bestellen([position('test-garnitur', 'rechts-65')], 5990 + versand.priceCents);
    expect(aus.ok).toBe(false);
    expect(aus.error).toContain('derzeit nicht lieferbar');
    expect(stored).toHaveLength(0);
  });

  it('Höchstmenge der Variante, auch über mehrere Positionen derselben Wahl', async () => {
    const zuviel = await bestellen([position('test-garnitur', 'rechts-55', 4)], 4 * 5490 + versand.priceCents);
    expect(zuviel.ok).toBe(false);
    expect(zuviel.error).toBe('Von „Testgarnitur (DIN rechts, 55 mm)“ sind höchstens 3 Stück je Bestellung möglich.');
    const geteilt = await bestellen([position('test-garnitur', 'rechts-55', 2), { ...position('test-garnitur', 'rechts-55', 2), uid: 'zweite' }], 4 * 5490 + versand.priceCents);
    expect(geteilt.ok).toBe(false);
    expect(geteilt.error).toContain('höchstens 3 Stück');
    // Ohne eigene Höchstmenge gilt die des Artikels (10).
    const artikelMax = await bestellen([position('test-garnitur', 'links-55', 11)], 11 * 4491 + versand.priceCents);
    expect(artikelMax.error).toContain('höchstens 10 Stück');
    expect(stored).toHaveLength(0);
  });

  it('Zusatzschlüssel: Aufpreis je Stück vom Server, in Bezeichnung und Angaben festgeschrieben', async () => {
    const zwei = { ...position('test-zylinder', 'links-55', 2), zusatzschluessel: 2 };
    const ohne = position('test-zylinder', 'links-55', 1);
    const ergebnis = await bestellen([zwei, ohne], 2 * (4990 + 1580) + 4990 + versand.priceCents);
    expect(ergebnis.error).toBeUndefined();
    expect(stored[0].lines).toEqual([
      expect.objectContaining({
        label: 'Testzylinder (DIN links, 55 mm) + 2 Zusatzschlüssel je Stück',
        details: 'Ausführung: DIN links · Dornmaß: 55 mm · Artikelnummer TG-L55 · Zusatzschlüssel: 2 je Stück à 7,90\u00a0€ (zusammen 5 Schlüssel je Stück)',
        qty: 2,
        unitPriceCents: 6570,
        totalCents: 13140,
      }),
      expect.objectContaining({ label: 'Testzylinder (DIN links, 55 mm)', unitPriceCents: 4990, totalCents: 4990 }),
    ]);
    // Staffel ab 5 Stück plus Aufpreis.
    const staffel = await bestellen([{ ...position('test-zylinder', 'links-55', 5), zusatzschluessel: 1 }], 5 * (4491 + 790) + versand.priceCents);
    expect(staffel.error).toBeUndefined();
    expect(stored[0].lines![0]).toMatchObject({ unitPriceCents: 5281, totalCents: 26405 });
  });

  it('Zusatzschlüssel: zu viele, bei einem Artikel ohne diese Wahl oder mit falschem Betrag führen zu keiner Bestellung', async () => {
    const zuviel = await bestellen([{ ...position('test-zylinder', 'links-55', 1), zusatzschluessel: 11 }], 4990 + 11 * 790 + versand.priceCents);
    expect(zuviel.ok).toBe(false);
    expect(zuviel.error).toContain('höchstens 10 Zusatzschlüssel');
    const fremd = await bestellen([{ ...position('test-garnitur', 'links-55', 1), zusatzschluessel: 1 }], 4990 + 790 + versand.priceCents);
    expect(fremd.ok).toBe(false);
    expect(fremd.error).toContain('keine Zusatzschlüssel');
    // Der Browser zeigt den Preis ohne Aufpreis: Der Server rechnet den Aufpreis ein, der erwartete Betrag passt nicht.
    const ohneAufpreis = await bestellen([{ ...position('test-zylinder', 'links-55', 1), zusatzschluessel: 2 }], 4990 + versand.priceCents);
    expect(ohneAufpreis.ok).toBe(false);
    // Weit über der Grenze der Kasse lehnt schon die Formprüfung ab.
    const unsinn = await bestellen([{ ...position('test-zylinder', 'links-55', 1), zusatzschluessel: 500 }], 4990 + versand.priceCents);
    expect(unsinn.ok).toBe(false);
    expect(stored).toHaveLength(0);
  });

  it('Höchstmenge zählt Zylinder einer Variante über alle Anzahlen von Zusatzschlüsseln', async () => {
    const geteilt = await bestellen(
      [{ ...position('test-zylinder', 'rechts-55', 2), zusatzschluessel: 1 }, { ...position('test-zylinder', 'rechts-55', 2), uid: 'zweite' }],
      2 * (5490 + 790) + 2 * 5490 + versand.priceCents,
    );
    expect(geteilt.ok).toBe(false);
    expect(geteilt.error).toContain('höchstens 3 Stück');
  });

  it('ohne Varianten wie bisher; eine mitgeschickte Variante passt dann nicht', async () => {
    const ok = await bestellen([position('test-kasten', undefined, 1)], 1000 + versand.priceCents);
    expect(ok.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ label: 'Testkasten', details: '', unitPriceCents: 1000 });
    const falsch = await bestellen([position('test-kasten', 'links-55', 1)], 1000 + versand.priceCents);
    expect(falsch.ok).toBe(false);
    expect(falsch.error).toContain('gibt es nicht mehr');
  });
});
