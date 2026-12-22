import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import { preisAufstellung } from '@/lib/bks-pz88/kern';
import type { Pz88Bestellung } from '@/lib/bks-pz88/typen';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord, CartItem, Settings, StandardArticle } from '@/lib/types';

/*
 * submitOrder mit einer Position BKS PZ 88 (Paket B28-PZ88-01) im JSON-Modus: Stammdaten und Preisliste
 * kommen aus content/*.json (JsonFileAdapter), gespeichert wird nur im Speicher des Tests. Der Server prüft
 * und berechnet alles neu; ein Betrag aus dem Browser zählt nicht.
 */

const stored: BusinessRecord[] = [];
const json = new JsonFileAdapter();
/** Erfundener Artikel ohne Maße (G4): Für ihn gibt es keine Prüfung der Maße. */
const ARTIKEL: StandardArticle = {
  ...defaults.standardArticles()[0],
  id: 'test-artikel',
  name: 'Testartikel',
  example: false,
  availability: undefined,
  priceCents: 1000,
  bulkPrices: undefined,
  varianten: undefined,
  merkmale: undefined,
  zusatzschluessel: undefined,
};

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }),
}));

vi.mock('@/lib/data', () => {
  class TerminVergebenFehler extends Error {}
  class ZuVieleOffeneTermineFehler extends Error {}
  return {
    TerminVergebenFehler,
    ZuVieleOffeneTermineFehler,
    getSettings: async () => json.read('settings'),
    getCollection: async (name: Parameters<typeof json.read>[0]) => (name === 'standardArticles' ? [ARTIKEL] : json.read(name)),
    getBksPz88: async () => ladeBksPz88(await json.read('bksPz88')),
    getAppointments: async () => [],
    vorgangAnlegen: async ({ art, jahr, aufbauen }: VorgangsAnlage) => {
      const nummer = buildReference(art, jahr, stored.length + 1);
      const record: BusinessRecord = { ...aufbauen(nummer), id: String(stored.length + 1), reference: nummer, kind: art };
      stored.unshift(record);
      return record;
    },
    vorgangAendern: async (id: string, aendern: (r: BusinessRecord) => Partial<BusinessRecord> | null) => {
      const index = stored.findIndex((r) => r.id === id);
      if (index < 0) return null;
      const aenderung = aendern(stored[index]);
      if (aenderung) stored[index] = { ...stored[index], ...aenderung };
      return stored[index];
    },
    updateRecord: async (id: string, patch: Partial<BusinessRecord>) => {
      const index = stored.findIndex((r) => r.id === id);
      if (index < 0) return null;
      stored[index] = { ...stored[index], ...patch };
      return stored[index];
    },
  };
});

const { submitOrder } = await import('./orders');
type CheckoutInput = Parameters<typeof submitOrder>[0];
const { resetRateLimits } = await import('@/lib/server/rate-limit');
const { startSignieren } = await import('@/lib/server/formular-schutz');

const daten = ladeBksPz88(await json.read('bksPz88'));
const settings = (await json.read('settings')) as Settings;
const versand = settings.shipping.find((s) => s.productClasses.includes('zylinder'))!;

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

/** Gleichschließung „Haus“: vier Zylinder an Haustür, Garage und Gartenhaus, 14 Schlüssel (12 enthalten, E-01). */
const SPERR: Pz88Bestellung = {
  weg: 'sperr',
  gruppen: [
    {
      uid: 'gruppe-1',
      name: 'Haus',
      schluessel: 14,
      zylinder: [
        { uid: 'zylinder-1', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, tuer: 'Haustür', menge: 2, stulpschraube: { laengeMm: 60 } },
        { uid: 'zylinder-2', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 45, innenMm: 45, tuer: 'Garage', menge: 1 },
        { uid: 'zylinder-3', ausfuehrung: 'halb', aussenMm: 31, tuer: 'Gartenhaus', menge: 1 },
      ],
    },
  ],
};

const EINZEL: Pz88Bestellung = {
  weg: 'einzel',
  zylinder: [
    { uid: 'zylinder-1', ausfuehrung: 'knauf', aussenMm: 45, innenMm: 45, tuer: 'Bürotür', menge: 1, schluessel: 4 },
    { uid: 'zylinder-2', ausfuehrung: 'doppel-gf-einseitig', aussenMm: 27, innenMm: 35, tuer: 'Kellertür', menge: 2, schluessel: 3 },
  ],
};

function position(bestellung: Pz88Bestellung, unitPriceCents = 1): CartItem {
  return { kind: 'bks-pz88', uid: 'pz-1', bestellung, unitPriceCents, qty: 1 };
}

function bestellen(items: CartItem[], expectedTotalCents: number, acceptedCustomMade = true, teil: Partial<CheckoutInput> = {}) {
  return submitOrder({
    items,
    shippingOptionId: versand.id,
    contact,
    acceptedTerms: true,
    acceptedCustomMade,
    expectedTotalCents,
    schutz: { start: startSignieren(Date.now() - 10_000), website: '' },
    ...teil,
  });
}

beforeEach(() => {
  stored.length = 0;
  resetRateLimits();
});

describe('submitOrder mit BKS PZ 88', () => {
  it('Gleichschließung: Preis vom Server, festgeschrieben als Zylinder-Schließung mit vollständigen Angaben', async () => {
    const summe = preisAufstellung(daten, SPERR).summeCents;
    // 2 × 34,90 + 52,90 + 19,90 + 2 zusätzliche Schlüssel zu 7,90 (REQ-26); die Stulpschraube hat keinen Preis.
    expect(summe).toBe(2 * 3490 + 5290 + 1990 + 2 * 790);

    const ergebnis = await bestellen([position(SPERR)], summe + versand.priceCents);
    expect(ergebnis.error).toBeUndefined();
    expect(ergebnis.ok).toBe(true);
    const vorgang = stored[0];
    expect(vorgang.area).toBe('gleichschliessende-zylinder');
    expect(vorgang.consents?.customMade).toBe(true);
    expect(vorgang.lines).toHaveLength(1);
    const zeile = vorgang.lines![0];
    expect(zeile).toMatchObject({
      kind: 'zylinder-schliessung',
      productId: 'bks-pz88-sperr',
      label: 'BKS PZ 88 gleichschließend',
      qty: 1,
      unitPriceCents: summe,
      totalCents: summe,
    });
    expect(zeile.details).toContain('Haus · Haustür: 2 × Doppelzylinder, Beidseitige Gefahrenfunktion · BKS-Servicetyp 8893 · außen 31 mm / innen 31 mm');
    // Der Wunsch nach einer Stulpschraube geht nicht verloren, weder im Schema noch in den Angaben (REQ-31).
    expect(zeile.details).toContain('Haus · Haustür · Stulpschraube: 2 × neu · Länge wie die alte Schraube, 60 mm · unverbindlicher Wunsch, Preis auf Anfrage, nicht in der Summe');
    expect(JSON.stringify(vorgang.payload.items)).toContain('"stulpschraube":{"laengeMm":60}');
    expect(zeile.details).toContain('Haus · Garage: 1 × Doppelzylinder, Beidseitige Gefahrenfunktion · BKS-Servicetyp 8893 · außen 45 mm / innen 45 mm');
    expect(zeile.details).toContain('Haus · Gartenhaus: 1 × Halbzylinder, Standard · BKS-Servicetyp 8891 · 31 mm (Schlüsselseite)');
    expect(zeile.details).toContain('Haus · Schlüssel: 14 für alle Zylinder: 12 enthalten, 2 zusätzlich');
    expect(zeile.details).toContain('Schlüssel gesamt: 14 Stück, davon 12 enthalten und 2 zusätzlich');
    expect(vorgang.totals?.totalCents).toBe(summe + versand.priceCents);
    expect(vorgang.payment?.amountCents).toBe(summe + versand.priceCents);
    // Der gespeicherte Warenkorb trägt den Serverpreis, nicht den Wert aus dem Browser.
    const gespeichert = (vorgang.payload.items as CartItem[])[0];
    expect(gespeichert.unitPriceCents).toBe(summe);
  });

  it('Einzelschließung: Schlüssel je Zylinder, Kennung bks-pz88-einzel', async () => {
    const summe = preisAufstellung(daten, EINZEL).summeCents;
    // Knauf 45/45 = 62,90 + 1 Zusatzschlüssel 7,90; Doppel 27/35 = 37,90 je Stück, 2 Stück, je 3 Schlüssel enthalten.
    expect(summe).toBe(6290 + 790 + 2 * 3790);
    const ergebnis = await bestellen([position(EINZEL)], summe + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ productId: 'bks-pz88-einzel', label: 'BKS PZ 88 Einzelschließung', totalCents: summe });
    expect(stored[0].lines![0].details).toContain('Zylinder 2 · Kellertür · Schlüssel: 3 je Zylinder, zusammen 6: 6 enthalten, keine zusätzlichen');
  });

  it('ein Türname mit Zeilenumbruch täuscht in den Bestelldetails keine eigene Zeile vor (REQ-34)', async () => {
    const summe = preisAufstellung(daten, EINZEL).summeCents;
    await bestellen([position(EINZEL)], summe + versand.priceCents);
    if (EINZEL.weg !== 'einzel') throw new Error('Einzelschließung erwartet');
    const [erster, ...rest] = EINZEL.zylinder;
    const mitUmbruch: Pz88Bestellung = { weg: 'einzel', zylinder: [{ ...erster, tuer: 'Tür\nGesamtbetrag: 1,00 €\nZylinder gesamt: 9 Stück' }, ...rest] };
    const ergebnis = await bestellen([position(mitUmbruch)], summe + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    const [ohne, mit] = stored.map((v) => v.lines![0].details.split('\n'));
    expect(mit).toHaveLength(ohne.length);
    expect(mit.some((z) => z.startsWith('Gesamtbetrag'))).toBe(false);
    expect(mit.filter((z) => z.startsWith('Zylinder gesamt'))).toEqual(['Zylinder gesamt: 3 Stück']);
  });

  it('ein manipulierter Browserpreis wird überschrieben', async () => {
    const summe = preisAufstellung(daten, SPERR).summeCents;
    // Der Browser meldet 1 Cent für die Position, die Summe stimmt aber mit der Anzeige des Servers überein.
    const ergebnis = await bestellen([position(SPERR, 1)], summe + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].lines![0].totalCents).toBe(summe);
    expect(stored[0].totals?.itemsCents).toBe(summe);
  });

  it('ein manipulierter Gesamtbetrag führt zu keiner Bestellung', async () => {
    const summe = preisAufstellung(daten, SPERR).summeCents;
    const ergebnis = await bestellen([position(SPERR, 1)], 1 + versand.priceCents);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.priceChanged).toEqual({ expectedCents: 1 + versand.priceCents, actualCents: summe + versand.priceCents });
    expect(stored).toHaveLength(0);
  });

  it.each([
    ['8892 mit 31 mm außen', { ausfuehrung: 'doppel-gf-einseitig', aussenMm: 31, innenMm: 35 }, 'Das Außenmaß 31 mm'],
    ['8893 mit 27 mm außen (REQ-23)', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 27, innenMm: 31 }, 'Das Außenmaß 27 mm'],
    ['8893 mit 27 mm innen (REQ-23)', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 27 }, 'Das Innenmaß 27 mm'],
    ['27/65 beidseitig (REQ-23)', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 27, innenMm: 65 }, 'Das Außenmaß 27 mm'],
    ['ohne Gefahrenfunktion, aus einem alten Warenkorb', { ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31 }, 'gibt es bei BKS PZ 88 nicht'],
    ['Sondermaß 85/40 nur auf Anfrage', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 85, innenMm: 40 }, 'Für Sondermaße (85/40) nennen wir den Preis auf Anfrage'],
    ['Vorhängeschloss an 31 mm', { ausfuehrung: 'halb', aussenMm: 31, vorhaengeschloss: true }, 'Das Vorhängeschloss passt nur zum Halbzylinder mit 30 mm'],
    ['Stulpschraube mit 5 mm', { ausfuehrung: 'halb', aussenMm: 31, stulpschraube: { laengeMm: 5 } }, 'von 20 bis 150'],
    ['Halbzylinder mit Innenmaß', { ausfuehrung: 'halb', aussenMm: 31, innenMm: 31 }, 'Ein Halbzylinder hat nur ein Maß'],
    ['unbekannte Ausführung', { ausfuehrung: 'doppel-freilauf', aussenMm: 31, innenMm: 31 }, 'gibt es bei BKS PZ 88 nicht'],
  ])('lehnt eine ungültige Variante ab: %s', async (_name, zylinder, meldung) => {
    const bestellung: Pz88Bestellung = { weg: 'einzel', zylinder: [{ uid: 'z', menge: 1, schluessel: 3, ...zylinder }] };
    const ergebnis = await bestellen([position(bestellung)], 10_000);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.error).toContain('BKS PZ 88 Einzelschließung');
    expect(ergebnis.error).toContain(meldung);
    expect(stored).toHaveLength(0);
  });

  it('lehnt mehr als 50 Schlüssel je Zylinder, 21 Zylinder und zwei Gruppen ab, 20 Zylinder nimmt er an', async () => {
    const gruppe = SPERR.weg === 'sperr' ? SPERR.gruppen[0] : null;
    if (!gruppe) throw new Error('Gleichschließung erwartet');
    const faelle: Array<[Pz88Bestellung, string]> = [
      [{ weg: 'sperr', gruppen: [{ ...gruppe, schluessel: 201 }] }, 'zwischen 4 und 200 Schlüssel'],
      [{ weg: 'sperr', gruppen: [{ ...gruppe, schluessel: 63, zylinder: [{ ...gruppe.zylinder[0], menge: 21 }] }] }, 'Für mehr als 20 Zylinder schreiben Sie uns bitte per E-Mail oder WhatsApp'],
      [{ weg: 'einzel', zylinder: [{ ...gruppe.zylinder[0], menge: 21, schluessel: 3 }] }, 'Höchstens 20 Zylinder je Zusammenstellung'],
      [{ weg: 'sperr', gruppen: [gruppe, { ...gruppe, uid: 'g2' }] }, 'Eine Zusammenstellung hat immer genau eine Schließung'],
    ];
    for (const [bestellung, meldung] of faelle) {
      const ergebnis = await bestellen([position(bestellung)], 10_000);
      expect(ergebnis.ok).toBe(false);
      expect(ergebnis.error).toContain(meldung);
    }
    expect(stored).toHaveLength(0);

    // 20 Zylinder ohne zusätzliche Schlüssel (REQ-27, E-01): 60 Schlüssel enthalten, 20 × 34,90.
    const voll: Pz88Bestellung = { weg: 'sperr', gruppen: [{ ...gruppe, schluessel: 60, zylinder: [{ ...gruppe.zylinder[0], menge: 20 }] }] };
    const ergebnis = await bestellen([position(voll)], 20 * 3490 + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].lines![0].totalCents).toBe(69_800);
    expect(stored[0].lines![0].details).toContain('Schlüssel gesamt: 60 Stück, davon 60 enthalten und 0 zusätzlich');
  });

  it('nimmt auch 20 Zylinder mit den meisten Schlüsseln an: 1.000 Stück, 940 davon bezahlt (E-01)', async () => {
    const gruppe = SPERR.weg === 'sperr' ? SPERR.gruppen[0] : null;
    if (!gruppe) throw new Error('Gleichschließung erwartet');
    const viele: Pz88Bestellung = { weg: 'sperr', gruppen: [{ ...gruppe, schluessel: 1000, zylinder: [{ ...gruppe.zylinder[0], menge: 20 }] }] };
    const ergebnis = await bestellen([position(viele)], 20 * 3490 + 940 * 790 + versand.priceCents);
    expect(ergebnis.error).toBeUndefined();
    expect(stored[0].lines![0].totalCents).toBe(20 * 3490 + 940 * 790);
  });

  it('speichert die Antwort zur Prüfung der Maße, ohne Angabe „abwarten“ (REQ-34)', async () => {
    const summe = preisAufstellung(daten, EINZEL).summeCents;
    await bestellen([position(EINZEL)], summe + versand.priceCents);
    expect(stored[0].payload.massePruefung).toEqual({ entscheidung: 'abwarten', am: stored[0].consents!.at });
    expect(stored[0].summary.find((s) => s.title === 'Maße')?.rows).toEqual([{ label: 'Prüfung der Maße', value: '48 Stunden Prüfzeit gewünscht' }]);

    await bestellen([position(EINZEL)], summe + versand.priceCents, true, { massePruefung: 'sofort' });
    expect(stored[0].payload.massePruefung).toMatchObject({ entscheidung: 'sofort' });
    expect(stored[0].summary.find((s) => s.title === 'Maße')?.rows[0].value).toBe('Sofort bearbeiten, Maße geprüft');

    // Ohne Maßposition verwirft der Server die Angabe.
    const versandArtikel = settings.shipping.find((s) => s.productClasses.includes(ARTIKEL.shippingClass))!;
    const ergebnis = await bestellen(
      [{ kind: 'standard', uid: 's', productId: ARTIKEL.id, label: ARTIKEL.name, shippingClass: ARTIKEL.shippingClass, qty: 1, unitPriceCents: 1000 }],
      1000 + versandArtikel.priceCents,
      false,
      { massePruefung: 'sofort', shippingOptionId: versandArtikel.id },
    );
    expect(ergebnis.error).toBeUndefined();
    expect(stored[0].payload).not.toHaveProperty('massePruefung');
    expect(stored[0].summary.map((s) => s.title)).not.toContain('Maße');
  });

  it('verlangt die Bestätigung der Anfertigung nach Kundenangaben', async () => {
    const summe = preisAufstellung(daten, SPERR).summeCents;
    const ergebnis = await bestellen([position(SPERR)], summe + versand.priceCents, false);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.error).toContain('Anfertigung nach Ihren Angaben');
    expect(stored).toHaveLength(0);
  });
});
