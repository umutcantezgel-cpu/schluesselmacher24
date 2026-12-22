import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { abusMagtecAusGlobal, bksPz88AusGlobal, zylindersystemeZuPayload } from '@/lib/data/zylindersysteme';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { ladeBksPz88 } from '@/lib/bks-pz88/laden';
import { buildReference } from '@/lib/reference';
import { preisAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemPflege } from '@/lib/zylindersystem/pflege';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';
import type { BusinessRecord, CartItem, Settings } from '@/lib/types';

/*
 * Kasse nach einer Änderung im Global „Zylindersysteme“ (Paket B28-PZ88-02): Die Datenschicht liefert BKS PZ 88
 * und ABUS Magtec aus dem Global (hier im Speicher des Tests, Startwert = content/*.json). Nach einer Änderung
 * rechnet die Kasse jede neue Bestellung mit den neuen Werten; eine Bestellung mit dem alten Betrag führt zu
 * keinem Vorgang, festgeschriebene Positionen älterer Vorgänge bleiben unverändert. Erfundene Testdaten (G4).
 */

const stored: BusinessRecord[] = [];
const json = new JsonFileAdapter();
const stand = vi.hoisted(() => ({ doc: {} as Record<string, unknown> }));

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.27' }),
}));

vi.mock('@/lib/data', async () => {
  const daten = await import('@/lib/data/zylindersysteme');
  class TerminVergebenFehler extends Error {}
  class ZuVieleOffeneTermineFehler extends Error {}
  return {
    TerminVergebenFehler,
    ZuVieleOffeneTermineFehler,
    getSettings: async () => json.read('settings'),
    getCollection: async (name: Parameters<typeof json.read>[0]) => json.read(name),
    // Wie der Payload-Adapter: jede Anfrage liest den aktuellen Stand des Globals.
    getBksPz88: async () => daten.bksPz88AusGlobal(JSON.parse(JSON.stringify(stand.doc))),
    getAbusMagtec: async () => daten.abusMagtecAusGlobal(JSON.parse(JSON.stringify(stand.doc))),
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

const START = zylindersystemeZuPayload({
  bksPz88: ladeBksPz88(await json.read('bksPz88')),
  abusMagtec: ladeAbusMagtec(await json.read('abusMagtec')),
});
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

/** „Haus“ mit zwei Doppelzylindern 31/31 und 8 Schlüsseln, davon 6 enthalten (3 je Zylinder, E-01). */
const SPERR: SystemBestellung = {
  weg: 'sperr',
  gruppen: [{ uid: 'g1', name: 'Haus', schluessel: 8, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, tuer: 'Haustür', menge: 2 }] }],
};
/** Magtec Sperrschließung: zwei Doppelzylinder 30/30, 6 Schlüssel enthalten. */
const GLEICH: SystemBestellung = {
  weg: 'sperr',
  gruppen: [{ uid: 'g1', name: 'Haus', schluessel: 6, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, menge: 2 }] }],
};

function bestellen(item: CartItem, expectedTotalCents: number) {
  return submitOrder({
    items: [item],
    shippingOptionId: versand.id,
    contact,
    acceptedTerms: true,
    acceptedCustomMade: true,
    expectedTotalCents,
    schutz: { start: startSignieren(Date.now() - 10_000), website: '' },
  });
}

const pz88 = (bestellung: SystemBestellung): CartItem => ({ kind: 'bks-pz88', uid: 'pz-1', bestellung, unitPriceCents: 1, qty: 1 });
const magtec = (bestellung: SystemBestellung): CartItem => ({ kind: 'abus-magtec', uid: 'mt-1', bestellung, unitPriceCents: 1, qty: 1 });

/** Speichert ein System im Global (wie die Inhaberin im Admin). */
function aendern(name: 'bksPz88' | 'abusMagtec', aenderung: Partial<SystemPflege>) {
  stand.doc = { ...stand.doc, [name]: { ...(stand.doc[name] as SystemPflege), ...aenderung } };
}

beforeEach(() => {
  stored.length = 0;
  stand.doc = JSON.parse(JSON.stringify(START));
  resetRateLimits();
});

describe('Kasse nach einer Änderung im Global Zylindersysteme', () => {
  it('BKS PZ 88: neue Bestellungen rechnen mit dem neuen Preis, der alte Vorgang bleibt unverändert', async () => {
    const vorher = preisAufstellung(bksPz88AusGlobal(stand.doc), SPERR).summeCents;
    // 2 × (29,90 + 5,00 Gefahrenfunktion) + 2 zusätzliche Schlüssel zu 7,90.
    expect(vorher).toBe(2 * 3490 + 2 * 790);
    const erste = await bestellen(pz88(SPERR), vorher + versand.priceCents);
    expect(erste.ok).toBe(true);
    const alterVorgang = JSON.parse(JSON.stringify(stored[0])) as BusinessRecord;

    // Die Inhaberin hebt den Grundpreis des Doppelzylinders und den Schlüsselpreis an.
    aendern('bksPz88', { doppelzylinder: 31.9, schluesselPreis: 8.9 });
    const nachher = preisAufstellung(bksPz88AusGlobal(stand.doc), SPERR).summeCents;
    expect(nachher).toBe(2 * 3690 + 2 * 890);

    // Ein Warenkorb mit dem alten Betrag führt zu keiner Bestellung; die Kasse nennt den neuen Betrag.
    const alt = await bestellen(pz88(SPERR), vorher + versand.priceCents);
    expect(alt.ok).toBe(false);
    expect(alt.priceChanged).toEqual({ expectedCents: vorher + versand.priceCents, actualCents: nachher + versand.priceCents });
    expect(stored).toHaveLength(1);

    const neu = await bestellen(pz88(SPERR), nachher + versand.priceCents);
    expect(neu.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ productId: 'bks-pz88-sperr', unitPriceCents: nachher, totalCents: nachher });
    expect(stored[0].totals?.totalCents).toBe(nachher + versand.priceCents);

    // Festgeschriebene Positionen des älteren Vorgangs: unverändert.
    expect(stored[1]).toEqual(alterVorgang);
    expect(stored[1].lines![0]).toMatchObject({ unitPriceCents: vorher, totalCents: vorher });
  });

  it('eine abgeschaltete Ausführung ist nicht mehr bestellbar', async () => {
    aendern('bksPz88', {
      ausfuehrungen: (stand.doc.bksPz88 as SystemPflege).ausfuehrungen!.map((z) => (z.kennung === 'doppel-gf-beidseitig' ? { ...z, angeboten: false } : z)),
    });
    const ergebnis = await bestellen(pz88(SPERR), 10_000);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.error).toContain('Diese Ausführung gibt es bei BKS PZ 88 nicht');
    expect(stored).toHaveLength(0);
  });

  it('ABUS Magtec: erst mit dem Schalter „Preise bestätigt“ bestellbar, dann mit den Preisen aus dem Global', async () => {
    // Startwert seit A-121: freigegeben. Der Schalter in der Pflege sperrt und gibt wieder frei.
    expect((stand.doc.abusMagtec as SystemPflege).preiseBestaetigt).toBe(true);
    aendern('abusMagtec', { preiseBestaetigt: false });
    const summe = preisAufstellung(abusMagtecAusGlobal(stand.doc), GLEICH).summeCents;
    expect(summe).toBe(2 * 4990);
    const gesperrt = await bestellen(magtec(GLEICH), summe + versand.priceCents);
    expect(gesperrt.ok).toBe(false);
    expect(gesperrt.error).toContain('noch in Abstimmung');

    aendern('abusMagtec', { preiseBestaetigt: true });
    const frei = await bestellen(magtec(GLEICH), summe + versand.priceCents);
    expect(frei.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ productId: 'abus-magtec-gleich', totalCents: summe });

    aendern('abusMagtec', { doppelzylinder: 52.9 });
    const neu = await bestellen(magtec(GLEICH), 2 * 5290 + versand.priceCents);
    expect(neu.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ totalCents: 2 * 5290 });
    expect(stored[1].lines![0]).toMatchObject({ totalCents: summe });
  });
});
