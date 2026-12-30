import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { ladeAbusMagtec } from '@/lib/abus-magtec/laden';
import { SYSTEM_ANFRAGE_QUELLE } from '@/lib/zylindersystem/anfrage';
import { preisAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemBestellung, SystemGruppe } from '@/lib/zylindersystem/typen';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord, CartItem, Settings } from '@/lib/types';

/*
 * ABUS Magtec auf dem Server (Paket B28-MAGTEC-01), im JSON-Modus mit content/*.json; gespeichert wird nur
 * im Speicher des Tests. Beide Zustände des Schalters `preiseBestaetigt`:
 * - false (Stand der Daten): Die Kasse lehnt jede Magtec-Position ab; die kostenlose Anfrage legt einen Vorgang
 *   mit der vollständigen Zusammenstellung an, Zusammenfassung und Summe vom Server.
 * - true (Freigabe als Datenwechsel): derselbe Kassenweg wie BKS PZ 88, Preis vom Server.
 */

const stored: BusinessRecord[] = [];
const json = new JsonFileAdapter();
const schalter = vi.hoisted(() => ({ bestaetigt: false }));

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.11' }),
}));

vi.mock('@/lib/data', async () => {
  const { ladeAbusMagtec: laden } = await import('@/lib/abus-magtec/laden');
  const { ladeBksPz88: ladePz88 } = await import('@/lib/bks-pz88/laden');
  class TerminVergebenFehler extends Error {}
  class ZuVieleOffeneTermineFehler extends Error {}
  return {
    TerminVergebenFehler,
    ZuVieleOffeneTermineFehler,
    getSettings: async () => json.read('settings'),
    getCollection: async (name: Parameters<typeof json.read>[0]) => json.read(name),
    getBksPz88: async () => ladePz88(await json.read('bksPz88')),
    getAbusMagtec: async () => ({ ...laden(await json.read('abusMagtec')), preiseBestaetigt: schalter.bestaetigt }),
    getAppointments: async () => [],
    getRubrik: async () => null,
    getRecordByReference: async () => null,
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
const { submitRecord } = await import('./records');
const { resetRateLimits } = await import('@/lib/server/rate-limit');
const { startSignieren } = await import('@/lib/server/formular-schutz');

const roh = await json.read('abusMagtec');
const daten = ladeAbusMagtec(roh);
const settings = (await json.read('settings')) as Settings;
const versand = settings.shipping.find((s) => s.productClasses.includes('zylinder'))!;
const schutz = () => ({ start: startSignieren(Date.now() - 10_000), website: '' });

/** Erfundene Testdaten (G4). */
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

/** „Haus“: zwei Doppelzylinder 30/30 und ein Halbzylinder 40/10 (9 Schlüssel enthalten), dazu 2 zusätzliche. */
const HAUS: SystemGruppe = {
  uid: 'gruppe-1',
  name: 'Haus',
  schluessel: 11,
  zylinder: [
    { uid: 'zylinder-1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, tuer: 'Haustür', menge: 2 },
    { uid: 'zylinder-2', ausfuehrung: 'halb', aussenMm: 40, tuer: 'Garage', menge: 1 },
  ],
};
const GLEICH: SystemBestellung = { weg: 'sperr', gruppen: [HAUS] };
/** Dieselbe Zusammenstellung im zweiten Modell, dazu ein Schloss fürs Hoftor (A-202). */
const GLEICH_2500: SystemBestellung = { ...GLEICH, modell: 'magtec-2500' };
const MIT_SCHLOSS: SystemBestellung = { weg: 'sperr', gruppen: [{ ...HAUS, schloesser: [{ uid: 's', artikel: '86ti45', tuer: 'Hoftor', menge: 1 }] }] };
/** Maß außerhalb des Rasters (A-202): bleibt stehen, Preis auf Anfrage. */
const KURZ: SystemBestellung = { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-ng', aussenMm: 28, innenMm: 32, tuer: 'Haustür', menge: 1, schluessel: 3 }] };

const position = (bestellung: SystemBestellung, unitPriceCents = 1): CartItem => ({ kind: 'abus-magtec', uid: 'mt-1', bestellung, unitPriceCents, qty: 1 });

function bestellen(items: CartItem[], expectedTotalCents: number) {
  return submitOrder({
    items,
    shippingOptionId: versand.id,
    contact,
    acceptedTerms: true,
    acceptedCustomMade: true,
    expectedTotalCents,
    schutz: schutz(),
  });
}

function anfragen(payload: Record<string, unknown>, teil: Partial<Parameters<typeof submitRecord>[0]> = {}) {
  return submitRecord({
    schutz: schutz(),
    kind: 'anfrage',
    area: 'gleichschliessende-zylinder',
    process: 'gefuehrte-anfrage',
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload,
    summary: [{ title: 'Aus dem Browser', rows: [{ label: 'Gesamt', value: '1,00 €' }] }],
    uploads: [],
    ...teil,
  });
}

beforeEach(() => {
  stored.length = 0;
  schalter.bestaetigt = false;
  resetRateLimits();
});

describe('Preise in Abstimmung (preiseBestaetigt: false)', () => {
  it('die Kasse lehnt eine Magtec-Position ab, auch mit passendem Betrag', async () => {
    const summe = preisAufstellung(daten, GLEICH).summeCents;
    const ergebnis = await bestellen([position(GLEICH, summe)], summe + versand.priceCents);
    expect(ergebnis.ok).toBe(false);
    expect(ergebnis.error).toContain('ABUS Magtec 1500 Sperrschließung: Die Preise für ABUS Magtec sind noch in Abstimmung');
    expect(stored).toHaveLength(0);
  });

  it('die kostenlose Anfrage legt einen Vorgang mit der vollständigen Zusammenstellung an', async () => {
    const ergebnis = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', bestellung: GLEICH, notiz: 'Bitte Rückruf', consent: true, richtwertCents: 1 });
    expect(ergebnis.error).toBeUndefined();
    expect(ergebnis.ok).toBe(true);
    const vorgang = stored[0];
    expect(vorgang).toMatchObject({ kind: 'anfrage', area: 'gleichschliessende-zylinder', process: 'gefuehrte-anfrage' });
    expect(vorgang.payment).toBeUndefined();
    expect(vorgang.lines ?? []).toHaveLength(0);
    // 2 × 44,90 + 42,70 (34,90 + 2 Stufen) + 2 zusätzliche Schlüssel zu 8,90
    expect(vorgang.payload).toMatchObject({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', productId: 'abus-magtec-gleich', preiseBestaetigt: false, richtwertCents: 2 * 4490 + 2 * 890 + 4270 });
    expect(String(vorgang.payload.details)).toContain('Haus · Haustür: 2 × Doppelzylinder, Standard · außen 30 mm / innen 30 mm');
    expect(String(vorgang.payload.details)).toContain('Haus · Garage: 1 × Halbzylinder, Standard · 40 mm (Schlüsselseite) / innen 10 mm fest');
    // Die Zusammenfassung baut der Server; die aus dem Browser fällt weg.
    expect(vorgang.summary.map((s) => s.title)).toEqual(['Zusammenstellung', 'Haus', 'Preis', 'Lieferumfang', 'Nachricht']);
    expect(JSON.stringify(vorgang.summary)).not.toContain('Aus dem Browser');
    expect(JSON.stringify(vorgang.summary)).toContain('Preise in Abstimmung');
  });

  it('lehnt eine ungültige Zusammenstellung, einen fremden Bereich, ein fremdes System und fehlende Einwilligung ab', async () => {
    const falsch: SystemBestellung = { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 12, innenMm: 30, menge: 1, schluessel: 3 }] };
    const ungueltig = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', bestellung: falsch, consent: true });
    expect(ungueltig.ok).toBe(false);
    expect(ungueltig.error).toMatch(/Das Außenmaß 12\smm/);
    const bereich = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', bestellung: GLEICH, consent: true }, { area: 'schliessanlagen' });
    expect(bereich.ok).toBe(false);
    const system = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'unbekannt', bestellung: GLEICH, consent: true });
    expect(system.ok).toBe(false);
    // Magtec-Maße gibt es bei BKS PZ 88 nicht: Der Server prüft mit den Daten des genannten Systems.
    const verwechselt = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'bks-pz88', bestellung: GLEICH, consent: true });
    expect(verwechselt.ok).toBe(false);
    expect(verwechselt.error).toContain('BKS PZ 88');
    const ohne = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', bestellung: GLEICH });
    expect(ohne.ok).toBe(false);
    expect(ohne.error).toContain('Verarbeitung');
    expect(stored).toHaveLength(0);
  });
});

describe('Preise freigegeben (preiseBestaetigt: true): derselbe Kassenweg wie BKS PZ 88', () => {
  beforeEach(() => {
    schalter.bestaetigt = true;
  });

  it('Preis vom Server, festgeschrieben als Zylinder-Schließung mit vollständigen Angaben', async () => {
    const summe = preisAufstellung(daten, GLEICH).summeCents;
    expect(summe).toBe(2 * 4490 + 2 * 890 + 4270);
    // Der Browser meldet 1 Cent für die Position; zählt nur der Server.
    const ergebnis = await bestellen([position(GLEICH, 1)], summe + versand.priceCents);
    expect(ergebnis.error).toBeUndefined();
    expect(ergebnis.ok).toBe(true);
    const vorgang = stored[0];
    expect(vorgang.area).toBe('gleichschliessende-zylinder');
    expect(vorgang.consents?.customMade).toBe(true);
    expect(vorgang.lines![0]).toMatchObject({
      kind: 'zylinder-schliessung',
      productId: 'abus-magtec-gleich',
      label: 'ABUS Magtec 1500 Sperrschließung',
      qty: 1,
      unitPriceCents: summe,
      totalCents: summe,
    });
    expect(vorgang.lines![0].details).toContain('Sperrschließung: Alle Zylinder schließen mit denselben Schlüsseln.');
    expect(vorgang.lines![0].details).toContain('Haus · Schlüssel: 11 für alle Zylinder: 9 enthalten, 2 zusätzlich');
    expect(vorgang.totals?.totalCents).toBe(summe + versand.priceCents);
  });

  it('Einzelschließung: drei Schlüssel je Zylinder, Kennung abus-magtec-einzel', async () => {
    const einzel: SystemBestellung = { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'knauf', aussenMm: 35, innenMm: 30, tuer: 'Bürotür', menge: 2, schluessel: 4 }] };
    const summe = preisAufstellung(daten, einzel).summeCents;
    expect(summe).toBe(2 * 5380 + 2 * 890);
    const ergebnis = await bestellen([position(einzel)], summe + versand.priceCents);
    expect(ergebnis.ok).toBe(true);
    expect(stored[0].lines![0]).toMatchObject({ productId: 'abus-magtec-einzel', label: 'ABUS Magtec 1500 Einzelschließung', totalCents: summe });
  });

  it('Magtec 2500: eigene Grundpreise, der Name des Modells steht in der Position (A-202)', async () => {
    const summe = 2 * 4990 + 4770 + 2 * 890;
    const ergebnis = await bestellen([position(GLEICH_2500)], summe + versand.priceCents);
    expect(ergebnis.error).toBeUndefined();
    expect(stored[0].lines![0]).toMatchObject({ productId: 'abus-magtec-gleich', label: 'ABUS Magtec 2500 Sperrschließung', totalCents: summe });
  });

  it('ein Vorhängeschloss ohne Preis geht nie zum Nullpreis durch die Kasse, sondern in die Anfrage mit Zwischensumme (A-202)', async () => {
    const summe = preisAufstellung(daten, GLEICH).summeCents;
    const kasse = await bestellen([position(MIT_SCHLOSS, summe)], summe + versand.priceCents);
    expect(kasse.ok).toBe(false);
    expect(stored).toHaveLength(0);
    const anfrage = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', bestellung: MIT_SCHLOSS, consent: true });
    expect(anfrage.ok).toBe(true);
    expect(stored[0].payload).toMatchObject({ richtwertCents: summe });
    expect(String(stored[0].payload.details)).toContain('Haus · Hoftor: 1 × Vorhängeschloss 86TI/45 als Set');
  });

  it('28 mm und andere Maße außerhalb des Rasters: Bestellung abgelehnt, Anfrage mit genau diesem Maß angenommen (A-202)', async () => {
    const bestellung = await bestellen([position(KURZ, 0)], versand.priceCents);
    expect(bestellung.ok).toBe(false);
    expect(bestellung.error).toContain('ABUS Magtec 1500 Einzelschließung: Für Sondermaße (28/32) nennen wir den Preis auf Anfrage.');
    expect(stored).toHaveLength(0);

    const anfrage = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'abus-magtec', bestellung: KURZ, consent: true });
    expect(anfrage.ok).toBe(true);
    expect(stored[0].payload).toMatchObject({ preisAufAnfrage: 1, richtwertCents: 0, preiseBestaetigt: true });
    expect(JSON.stringify(stored[0].summary)).toContain('Preis auf Anfrage');
    expect(String(stored[0].payload.details)).toContain('außen 28 mm / innen 32 mm');
  });

  it('Sondermaß BKS PZ 88: Die Anfrage nimmt die eingegebenen Maße an (REQ-25)', async () => {
    const sonder: SystemBestellung = { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 85, innenMm: 90, menge: 1, schluessel: 3 }] };
    const anfrage = await anfragen({ quelle: SYSTEM_ANFRAGE_QUELLE, system: 'bks-pz88', bestellung: sonder, consent: true });
    expect(anfrage.error).toBeUndefined();
    expect(stored[0].payload).toMatchObject({ system: 'bks-pz88', productId: 'bks-pz88-einzel', preisAufAnfrage: 1 });
    expect(String(stored[0].payload.details)).toContain('außen 85 mm / innen 90 mm · Sondermaß, Preis auf Anfrage');
  });

  it('lehnt Maße neben dem Raster, zu wenige Schlüssel und unbekannte Ausführungen, Modelle und Schlösser ab', async () => {
    const faelle: Array<[SystemBestellung, string]> = [
      [{ weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 12, innenMm: 30, menge: 1, schluessel: 3 }] }, 'Das Außenmaß 12'],
      [{ weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-ng', aussenMm: 30, innenMm: 32, menge: 1, schluessel: 3 }] }, 'Für Sondermaße (30/32)'],
      [{ weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 80, innenMm: 30, menge: 1, schluessel: 3 }] }, 'Für Sondermaße (80/30)'],
      [{ weg: 'sperr', gruppen: [{ ...HAUS, schluessel: 8 }] }, 'zwischen 9 und 150 Schlüssel'],
      [{ weg: 'sperr', gruppen: [HAUS, { ...HAUS, uid: 'gruppe-2' }] }, 'immer genau eine Schließung'],
      [{ weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-messing', aussenMm: 30, innenMm: 30, menge: 1, schluessel: 3 }] }, 'gibt es bei ABUS Magtec 1500 nicht'],
    ];
    for (const [bestellung, meldung] of faelle) {
      const ergebnis = await bestellen([position(bestellung)], 10_000);
      expect(ergebnis.ok).toBe(false);
      expect(ergebnis.error).toContain(meldung);
    }
    expect(stored).toHaveLength(0);
  });
});
