import { sql } from '@payloadcms/db-postgres';
import { ValidationError, getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import config from '@payload-config';
import { submitOrder } from '@/lib/actions/orders';
import { heuteInBerlin } from '@/lib/berliner-zeit';
import { getAbusMagtec, getBksPz88, getRecord, getSettings } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { PayloadAdapter } from '@/lib/data/payload-adapter';
import { zylindersystemeZuPayload } from '@/lib/data/zylindersysteme';
import { startSignieren } from '@/lib/server/formular-schutz';
import { resetRateLimits } from '@/lib/server/rate-limit';
import type { CartItem } from '@/lib/types';
import { preisAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemPflege } from '@/lib/zylindersystem/pflege';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';
import type { Zylindersysteme } from '@/payload-types';
import { inhalteUebernehmen } from '@/payload/seed';

/* Global „Zylindersysteme (PZ 88, Magtec)“ (Paket B28-PZ88-02) gegen die Testdatenbank (siehe
 * src/test/db-global-setup.ts): Migration angelegt, Startwert vom Seed exakt aus content/*.json, Lesen über
 * die Datenschicht, Speicherprüfung im Klartext, nur die Inhaberin speichert, die Kasse rechnet nach einer
 * Änderung neu und ältere Vorgänge behalten ihre Positionen. Erfundene Testdaten (G4). */

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '198.51.100.88' }),
}));

let payload: Payload;
let original: Zylindersysteme;
const adapter = new PayloadAdapter();
const context = { disableRevalidate: true };
const INHABER = { id: 1, collection: 'benutzer', rollen: ['inhaber'], email: 'inhaber@example.org', name: 'Test Inhaber' };
const TEAM = { id: 2, collection: 'benutzer', rollen: ['mitarbeiter'], email: 'team@example.org', name: 'Test Team' };

const START = zylindersystemeZuPayload({ bksPz88: defaults.bksPz88(), abusMagtec: defaults.abusMagtec() });

/** Das Global ohne Verwaltungsfelder (Kennungen der Zeilen, Zeitstempel). */
function ohneVerwaltung(doc: Zylindersysteme): Record<'bksPz88' | 'abusMagtec', SystemPflege> {
  const block = (b: SystemPflege) => {
    const zeilen = (b.ausfuehrungen ?? []).map((zeile) => {
      const kopie: Record<string, unknown> = { ...zeile };
      delete kopie.id;
      if (kopie.innenMm === null) delete kopie.innenMm;
      return kopie;
    });
    const kopie: Record<string, unknown> = { ...b, ausfuehrungen: zeilen };
    return kopie as SystemPflege;
  };
  return { bksPz88: block(doc.bksPz88), abusMagtec: block(doc.abusMagtec) };
}

async function lesen(): Promise<Zylindersysteme> {
  return (await payload.findGlobal({ slug: 'zylindersysteme', depth: 0 })) as Zylindersysteme;
}

async function speichern(data: Record<string, unknown>, user: Record<string, unknown> = INHABER) {
  return payload.updateGlobal({ slug: 'zylindersysteme', data: data as never, depth: 0, user: user as never, overrideAccess: false, context });
}

/** Meldungen der Speicherprüfung; ohne Ablehnung schlägt der Test fehl. */
async function meldungen(vorgang: Promise<unknown>): Promise<string[]> {
  try {
    await vorgang;
  } catch (fehler) {
    expect(fehler).toBeInstanceOf(ValidationError);
    return ((fehler as ValidationError).data.errors ?? []).map((e) => `${e.path}: ${e.message}`);
  }
  throw new Error('Die Prüfung hat nicht angeschlagen.');
}

beforeAll(async () => {
  payload = await getPayload({ config });
  original = await lesen();
});

beforeEach(() => resetRateLimits());

afterAll(async () => {
  // Andere Testdateien teilen sich die Datenbank: Seed-Stand wiederherstellen.
  await payload.updateGlobal({ slug: 'zylindersysteme', data: ohneVerwaltung(original) as never, depth: 0, context });
});

describe('Zylindersysteme in der Datenbank (B28-PZ88-02)', () => {
  it('die Migration legt das Global und die Ausführungen an (nur additiv)', async () => {
    const { rows } = await payload.db.drizzle.execute(sql`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name LIKE 'zylindersysteme%'
      ORDER BY table_name;`);
    expect((rows as Array<{ table_name: string }>).map((r) => r.table_name)).toEqual([
      'zylindersysteme',
      'zylindersysteme_abus_magtec_ausfuehrungen',
      'zylindersysteme_bks_pz88_ausfuehrungen',
    ]);
    const { rows: migration } = await payload.db.drizzle.execute(sql`SELECT name FROM payload_migrations WHERE name = '20261128_193139_b28_zylindersysteme';`);
    expect(migration).toHaveLength(1);
  });

  it('der Seed hat den Startwert exakt aus content/*.json übernommen; die Datenschicht liest ihn unverändert', async () => {
    expect(ohneVerwaltung(original)).toEqual(JSON.parse(JSON.stringify(START)));
    expect(await adapter.read('bksPz88')).toEqual(defaults.bksPz88());
    expect(await adapter.read('abusMagtec')).toEqual(defaults.abusMagtec());
    // Seit A-121 steht der Haken im Bestand (content/abus-magtec.json); der Seed übernimmt ihn unverändert.
    expect((await getAbusMagtec()).preiseBestaetigt).toBe(true);
  });

  it('ohne Anmeldung nicht lesbar, die Seite liest trotzdem; speichern darf nur die Inhaberin', async () => {
    await expect(payload.findGlobal({ slug: 'zylindersysteme', overrideAccess: false })).rejects.toThrow();
    await expect(getBksPz88()).resolves.toBeDefined();
    await expect(speichern({ bksPz88: { doppelzylinder: 1 } }, TEAM)).rejects.toThrow();
    expect((await lesen()).bksPz88.doppelzylinder).toBe(29.9);
  });

  it('lehnt ungültige Werte mit Klartext ab und lässt den Stand unverändert', async () => {
    const zeilen = original.bksPz88.ausfuehrungen!.map((z) => (z.kennung === 'knauf' ? { ...z, aussenMm: '27, 35, 31' } : z));
    expect(await meldungen(speichern({ bksPz88: { ...original.bksPz88, doppelzylinder: -1, schluesselMin: 7, schluesselMax: 3, ausfuehrungen: zeilen } }))).toEqual([
      'bksPz88.doppelzylinder: Negative Preise gibt es nicht. Bitte einen Betrag ab 0 eintragen.',
      'bksPz88.schluesselMax: „Schlüssel höchstens“ (3) liegt unter „Schlüssel mindestens“ (7). Bitte die Höchstzahl erhöhen oder die Mindestzahl senken.',
      'bksPz88.ausfuehrungen.3.aussenMm: Bitte die Maße aufsteigend eintragen: 31 mm steht hinter 35 mm.',
    ]);
    const keine = original.abusMagtec.ausfuehrungen!.map((z) => ({ ...z, angeboten: false }));
    expect(await meldungen(speichern({ abusMagtec: { ausfuehrungen: keine } }))).toEqual([
      'abusMagtec.ausfuehrungen: Mindestens eine Ausführung muss angeboten sein. Bitte bei mindestens einer Ausführung den Haken „Angeboten“ setzen.',
    ]);
    const doppelt = original.abusMagtec.ausfuehrungen!.map((z) => (z.kennung === 'halb' ? { ...z, aussenMm: '30, 35, 35' } : z));
    expect(await meldungen(speichern({ abusMagtec: { ausfuehrungen: doppelt } }))).toEqual([
      'abusMagtec.ausfuehrungen.3.aussenMm: 35 mm steht doppelt in der Liste. Bitte jedes Maß nur einmal eintragen.',
    ]);
    expect(ohneVerwaltung(await lesen())).toEqual(ohneVerwaltung(original));
  });

  it('die Kasse rechnet nach einer Änderung neu; der ältere Vorgang behält seine Positionen', async () => {
    const settings = await getSettings();
    const versand = settings.shipping.find((s) => s.productClasses.includes('zylinder'))!;
    const bestellung: SystemBestellung = {
      weg: 'einzel',
      zylinder: [{ uid: 'z1', ausfuehrung: 'knauf', aussenMm: 45, innenMm: 45, tuer: 'Bürotür', menge: 1, schluessel: 4 }],
    };
    const item: CartItem = { kind: 'bks-pz88', uid: 'pz-db', bestellung, unitPriceCents: 1, qty: 1 };
    const bestellen = (expectedTotalCents: number) =>
      submitOrder({
        items: [item],
        shippingOptionId: versand.id,
        contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', street: 'Musterweg 1', postalCode: '35576', city: 'Wetzlar', country: 'Deutschland' },
        acceptedTerms: true,
        acceptedCustomMade: true,
        expectedTotalCents,
        schutz: { start: startSignieren(Date.now() - 10_000), website: '' },
      });

    // Knauf 45/45 = 44,90 + 6 × 3,00 + 1 weiterer Schlüssel 14,90 (Preisliste).
    const vorher = preisAufstellung(await getBksPz88(), bestellung).summeCents;
    expect(vorher).toBe(4490 + 6 * 300 + 1490);
    const erste = await bestellen(vorher + versand.priceCents);
    expect(erste.ok).toBe(true);
    const alt = await getRecord(erste.recordId!);
    expect(alt?.lines?.[0]).toMatchObject({ productId: 'bks-pz88-einzel', unitPriceCents: vorher, totalCents: vorher });

    // Die Inhaberin ändert im Admin Knaufzylinder, Zuschlag und Schlüsselpreis; der Preisstand zieht nach.
    await speichern({ bksPz88: { knaufzylinder: 46.9, verlaengerungJeStufeUndSeite: 3.5, schluesselPreis: 15.9 } });
    const gepflegt = await getBksPz88();
    expect(gepflegt.regeln).toMatchObject({ knaufzylinderCents: 4690, verlaengerungJeStufeUndSeiteCents: 350, schluesselCents: 1590 });
    expect(gepflegt.preisstand).toBe(heuteInBerlin());
    const nachher = preisAufstellung(gepflegt, bestellung).summeCents;
    expect(nachher).toBe(4690 + 6 * 350 + 1590);

    const mitAltemBetrag = await bestellen(vorher + versand.priceCents);
    expect(mitAltemBetrag.ok).toBe(false);
    expect(mitAltemBetrag.priceChanged).toEqual({ expectedCents: vorher + versand.priceCents, actualCents: nachher + versand.priceCents });

    const neu = await bestellen(nachher + versand.priceCents);
    expect(neu.ok).toBe(true);
    expect((await getRecord(neu.recordId!))?.lines?.[0]).toMatchObject({ unitPriceCents: nachher, totalCents: nachher });
    // Festgeschrieben: Der ältere Vorgang bleibt, wie er war.
    expect(await getRecord(erste.recordId!)).toEqual(alt);
  });

  it('ein erneuter Seed überschreibt die im Admin gepflegten Werte nicht', async () => {
    // Gegen den Bestand gesetzt (dort seit A-121 true): Der Seed darf den Admin-Wert nicht zurückdrehen.
    await speichern({ abusMagtec: { preiseBestaetigt: false, halbzylinder: 41.9 } });
    await inhalteUebernehmen(payload, { ortsstamm: 'aus' });
    const nachSeed = await lesen();
    expect(nachSeed.abusMagtec.preiseBestaetigt).toBe(false);
    expect(nachSeed.abusMagtec.halbzylinder).toBe(41.9);
    expect(nachSeed.bksPz88.knaufzylinder).toBe(46.9);
    expect((await getAbusMagtec()).regeln.halbzylinderCents).toBe(4190);
  }, 120_000);
});

/*
 * Startwert-Abgleich des Schalters „Preise bestätigt (bestellbar)“ (A-121, A-122): Eine Datenbank aus der Zeit vor
 * A-121 trägt bei ABUS Magtec noch den Startwert `false`. Der Seed zieht den neuen Bestand (`true`) nur nach, wenn
 * der Block sonst dem Bestand gleicht und das Global seit seiner Anlage nie gespeichert wurde; gepflegte Werte, ein
 * gesetzter und wieder herausgenommener Haken und ein später herausgenommener Haken bleiben.
 */
describe('Zylindersysteme: Startwert-Abgleich des Schalters (A-121, A-122)', () => {
  const STAND = 'sm24:seed-stand:zylindersysteme';
  const seed = () => inhalteUebernehmen(payload, { ortsstamm: 'aus' });
  let vermerkVorher: unknown;

  /** Wie vom Seed angelegt und nie gespeichert: `updatedAt` gleich `createdAt`. */
  async function nieGespeichert() {
    await payload.db.drizzle.execute(sql`UPDATE "zylindersysteme" SET "updated_at" = "created_at";`);
  }

  /** Stand einer Live-Datenbank vor A-121: Bestand mit Schalter „aus“, nie gespeichert, kein Vermerk des Abgleichs. */
  async function standVorA121(magtec: Record<string, unknown> = {}) {
    const alt = ohneVerwaltung(original);
    await payload.updateGlobal({
      slug: 'zylindersysteme',
      data: { ...alt, abusMagtec: { ...START.abusMagtec, preiseBestaetigt: false, ...magtec } } as never,
      depth: 0,
      context,
    });
    await nieGespeichert();
    await payload.kv.delete(STAND);
  }

  beforeAll(async () => {
    vermerkVorher = await payload.kv.get(STAND);
  });

  afterAll(async () => {
    await payload.updateGlobal({ slug: 'zylindersysteme', data: ohneVerwaltung(original) as never, depth: 0, context });
    if (vermerkVorher === null || vermerkVorher === undefined) await payload.kv.delete(STAND);
    else await payload.kv.set(STAND, vermerkVorher);
  });

  it('unberührter, nie gespeicherter Block mit dem früheren Startwert: der Seed setzt den Haken wie im Bestand und merkt ihn sich', async () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    await standVorA121();
    const vorher = await lesen();
    expect(vorher.updatedAt).toBe(vorher.createdAt);
    expect((await getAbusMagtec()).preiseBestaetigt).toBe(false);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(true);
    // Sonst ändert der Abgleich nichts: Block gleich dem Bestand (auch der Preisstand), BKS unverändert.
    expect(ohneVerwaltung(nachher)).toEqual(JSON.parse(JSON.stringify(START)));
    expect(nachher.abusMagtec.preisstand).toBe(vorher.abusMagtec.preisstand);
    expect((await getAbusMagtec()).preiseBestaetigt).toBe(true);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: { abusMagtec: true }, geschrieben: nachher.updatedAt });
  }, 120_000);

  it('ein im Admin geänderter Betrag zählt als gepflegt: der Schalter bleibt aus', async () => {
    await standVorA121({ halbzylinder: 41.9 });
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(false);
    expect(nachher.abusMagtec.halbzylinder).toBe(41.9);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: {} });
  }, 120_000);

  it('eine abgewählte Ausführung zählt als gepflegt, auch bei unverändertem Preisstand: der Schalter bleibt aus', async () => {
    const zeilen = (START.abusMagtec.ausfuehrungen ?? []).map((zeile, i) => ({ ...zeile, angeboten: i !== 0 }));
    await standVorA121({ ausfuehrungen: zeilen });
    const vorher = await lesen();
    expect(vorher.abusMagtec.preisstand).toBe(START.abusMagtec.preisstand);
    expect(vorher.updatedAt).toBe(vorher.createdAt);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(false);
    expect(nachher.abusMagtec.ausfuehrungen?.[0]?.angeboten).toBe(false);
    expect(nachher.updatedAt).toBe(vorher.updatedAt);
  }, 120_000);

  it('Haken gesetzt und wieder herausgenommen, Vermerk fehlt: das Global wurde gespeichert, der Schalter bleibt aus', async () => {
    await standVorA121();
    await speichern({ abusMagtec: { preiseBestaetigt: true } });
    await speichern({ abusMagtec: { preiseBestaetigt: false } });
    const vorher = await lesen();
    // Der Block gleicht wieder dem Stand vor A-121 — nur der Zeitstempel verrät das Speichern.
    expect(vorher.abusMagtec.preisstand).toBe(START.abusMagtec.preisstand);
    expect(vorher.updatedAt).not.toBe(vorher.createdAt);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(false);
    expect(nachher.updatedAt).toBe(vorher.updatedAt);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: {} });
  }, 120_000);

  it('Haken im Admin selbst gesetzt: der Seed schreibt nichts und übernimmt den Schalter nicht in seinen Stand', async () => {
    await standVorA121();
    await speichern({ abusMagtec: { preiseBestaetigt: true } });
    const vorher = await lesen();
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(true);
    expect(nachher.updatedAt).toBe(vorher.updatedAt);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: {} });
  }, 120_000);

  it('nimmt der Betrieb den Haken nach dem Abgleich heraus, bleibt er draußen; weitere Läufe ändern nichts', async () => {
    await standVorA121();
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
    const nachAbgleich = await payload.kv.get(STAND);
    await speichern({ abusMagtec: { preiseBestaetigt: false } });
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(false);
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(false);
    expect(await payload.kv.get(STAND)).toEqual(nachAbgleich);
  }, 180_000);

  it('wiederholbar: steht der Haken im nie gespeicherten Block schon wie im Bestand, merkt der Seed ihn sich und schreibt nichts', async () => {
    await standVorA121({ preiseBestaetigt: true });
    const vorher = await lesen();
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(true);
    expect(nachher.updatedAt).toBe(vorher.updatedAt);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: { abusMagtec: true } });
    await seed();
    expect((await lesen()).updatedAt).toBe(vorher.updatedAt);
  }, 180_000);
});
