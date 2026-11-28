import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import { preisAufstellung } from '@/lib/bks-pz88/kern';
import type { Pz88Bestellung } from '@/lib/bks-pz88/typen';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord, CartItem, Settings } from '@/lib/types';

/*
 * submitOrder mit einer Position BKS PZ 88 (Paket B28-PZ88-01) im JSON-Modus: Stammdaten und Preisliste
 * kommen aus content/*.json (JsonFileAdapter), gespeichert wird nur im Speicher des Tests. Der Server prüft
 * und berechnet alles neu; ein Betrag aus dem Browser zählt nicht.
 */

const stored: BusinessRecord[] = [];
const json = new JsonFileAdapter();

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
    getCollection: async (name: Parameters<typeof json.read>[0]) => json.read(name),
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

/** Sperrschließung: „Haus“ mit Haustür und Garage, 5 Schlüssel; „Gartenhaus“ mit einem Halbzylinder. */
const SPERR: Pz88Bestellung = {
  weg: 'sperr',
  gruppen: [
    {
      uid: 'gruppe-1',
      name: 'Haus',
      schluessel: 5,
      zylinder: [
        { uid: 'zylinder-1', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, tuer: 'Haustür', menge: 2 },
        { uid: 'zylinder-2', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 45, innenMm: 45, tuer: 'Garage', menge: 1 },
      ],
    },
    {
      uid: 'gruppe-2',
      name: 'Gartenhaus',
      schluessel: 3,
      zylinder: [{ uid: 'zylinder-3', ausfuehrung: 'halb', aussenMm: 31, menge: 1 }],
    },
  ],
};

const EINZEL: Pz88Bestellung = {
  weg: 'einzel',
  zylinder: [
    { uid: 'zylinder-1', ausfuehrung: 'knauf', aussenMm: 45, innenMm: 45, tuer: 'Bürotür', menge: 1, schluessel: 4 },
    { uid: 'zylinder-2', ausfuehrung: 'doppel-standard', aussenMm: 27, innenMm: 35, tuer: 'Kellertür', menge: 2, schluessel: 3 },
  ],
};

function position(bestellung: Pz88Bestellung, unitPriceCents = 1): CartItem {
  return { kind: 'bks-pz88', uid: 'pz-1', bestellung, unitPriceCents, qty: 1 };
}

function bestellen(items: CartItem[], expectedTotalCents: number, acceptedCustomMade = true) {
  return submitOrder({
    items,
    shippingOptionId: versand.id,
    contact,
    acceptedTerms: true,
    acceptedCustomMade,
    expectedTotalCents,
    schutz: { start: startSignieren(Date.now() - 10_000), website: '' },
  });
}

beforeEach(() => {
  stored.length = 0;
  resetRateLimits();
});

describe('submitOrder mit BKS PZ 88', () => {
  it('Sperrschließung: Preis vom Server, festgeschrieben als Zylinder-Schließung mit vollständigen Angaben', async () => {
    const summe = preisAufstellung(daten, SPERR).summeCents;
    // 2 × 29,90 + 52,90 + 2 × 14,90 (Haus) + 19,90 (Gartenhaus, 3 Schlüssel enthalten)
    expect(summe).toBe(2 * 2990 + 5290 + 2 * 1490 + 1990);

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
      label: 'BKS PZ 88 Sperrschließung',
      qty: 1,
      unitPriceCents: summe,
      totalCents: summe,
    });
    expect(zeile.details).toContain('Haus · Haustür: 2 × Doppelzylinder, Standard · BKS-Servicetyp 8890 · außen 31 mm / innen 31 mm');
    expect(zeile.details).toContain('Haus · Garage: 1 × Doppelzylinder, Beidseitige Gefahrenfunktion · BKS-Servicetyp 8893 · außen 45 mm / innen 45 mm');
    expect(zeile.details).toContain('Gartenhaus · Zylinder 1: 1 × Halbzylinder, Standard · BKS-Servicetyp 8891 · 31 mm (Schlüsselseite)');
    expect(zeile.details).toContain('Haus · Schlüssel der Gruppe: 5 für die ganze Gruppe: 3 enthalten, 2 zusätzlich');
    expect(zeile.details).toContain('Schlüssel gesamt: 8 Stück, davon 6 enthalten und 2 zusätzlich');
    expect(vorgang.totals?.totalCents).toBe(summe + versand.priceCents);
    expect(vorgang.payment?.amountCents).toBe(summe + versand.priceCents);
    // Der gespeicherte Warenkorb trägt den Serverpreis, nicht den Wert aus dem Browser.
    const gespeichert = (vorgang.payload.items as CartItem[])[0];
    expect(gespeichert.unitPriceCents).toBe(summe);
  });

  it('Einzelschließung: Schlüssel je Zylinder, Kennung bks-pz88-einzel', async () => {
    const summe = preisAufstellung(daten, EINZEL).summeCents;
    // Knauf 45/45 = 62,90 + 1 Zusatzschlüssel; Doppel 27/35 = 32,90 je Stück, 2 Stück, je 3 Schlüssel enthalten.
    expect(summe).toBe(6290 + 1490 + 2 * 3290);
    const ergebnis = await bestellen([position(EINZEL)], summe + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ productId: 'bks-pz88-einzel', label: 'BKS PZ 88 Einzelschließung', totalCents: summe });
    expect(stored[0].lines![0].details).toContain('Zylinder 2 · Kellertür · Schlüssel: 3 je Zylinder, zusammen 6: 6 enthalten, keine zusätzlichen');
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
    ['8893 mit 27 mm', { ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 27, innenMm: 31 }, 'Das Außenmaß 27 mm'],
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

  it('lehnt 51 Schlüssel, 31 Zylinder je Gruppe und 11 Gruppen ab', async () => {
    const gruppe = SPERR.weg === 'sperr' ? SPERR.gruppen[0] : null;
    if (!gruppe) throw new Error('Sperrschließung erwartet');
    const faelle: Array<[Pz88Bestellung, string]> = [
      [{ weg: 'sperr', gruppen: [{ ...gruppe, schluessel: 51 }] }, 'zwischen 1 und 50 Schlüssel'],
      [{ weg: 'sperr', gruppen: [{ ...gruppe, zylinder: [{ ...gruppe.zylinder[0], menge: 31 }] }] }, 'Höchstens 30 Zylinder je Schließgruppe'],
      [{ weg: 'sperr', gruppen: Array.from({ length: 11 }, (_, i) => ({ ...gruppe, uid: `g${i}` })) }, 'höchstens 10 Schließgruppen'],
    ];
    for (const [bestellung, meldung] of faelle) {
      const ergebnis = await bestellen([position(bestellung)], 10_000);
      expect(ergebnis.ok).toBe(false);
      expect(ergebnis.error).toContain(meldung);
    }
    expect(stored).toHaveLength(0);
  });

  it('verlangt die Bestätigung der Anfertigung nach Kundenangaben', async () => {
    const summe = preisAufstellung(daten, SPERR).summeCents;
    const ergebnis = await bestellen([position(SPERR)], summe + versand.priceCents, false);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.error).toContain('Anfertigung nach Ihren Angaben');
    expect(stored).toHaveLength(0);
  });
});
