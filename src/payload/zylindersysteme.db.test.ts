import { sql } from '@payloadcms/db-postgres';
import { ValidationError, getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import config from '@payload-config';
import { submitOrder } from '@/lib/actions/orders';
import { heuteInBerlin } from '@/lib/berliner-zeit';
import { getAbusMagtec, getBksPz88, getRecord, getSettings } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { JsonFileAdapter } from '@/lib/data/json-adapter';
import { PayloadAdapter } from '@/lib/data/payload-adapter';
import { zylindersystemeZuPayload } from '@/lib/data/zylindersysteme';
import { startSignieren } from '@/lib/server/formular-schutz';
import { resetRateLimits } from '@/lib/server/rate-limit';
import type { CartItem } from '@/lib/types';
import { preisAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemPflege } from '@/lib/zylindersystem/pflege';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';
import type { Zylindersysteme } from '@/payload-types';
import { gleichBisAufFreigabe, inhalteUebernehmen, seitSeedUngespeichert, type InhaltsQuelle } from '@/payload/seed';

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
    // Neue Preise vom 30.12.2026: Der Haken bleibt aus, bis der Inhaber sie bestätigt (A-202).
    expect((await getAbusMagtec()).preiseBestaetigt).toBe(false);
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
      'bksPz88.ausfuehrungen.2.aussenMm: Bitte die Maße aufsteigend eintragen: 31 mm steht hinter 35 mm.',
    ]);
    const keine = original.abusMagtec.ausfuehrungen!.map((z) => ({ ...z, angeboten: false }));
    expect(await meldungen(speichern({ abusMagtec: { ausfuehrungen: keine } }))).toEqual([
      'abusMagtec.ausfuehrungen: Mindestens eine Ausführung muss angeboten sein. Bitte bei mindestens einer Ausführung den Haken „Angeboten“ setzen.',
    ]);
    const doppelt = original.abusMagtec.ausfuehrungen!.map((z) => (z.kennung === 'halb' ? { ...z, aussenMm: '30, 35, 35' } : z));
    expect(await meldungen(speichern({ abusMagtec: { ausfuehrungen: doppelt } }))).toEqual([
      'abusMagtec.ausfuehrungen.4.aussenMm: 35 mm steht doppelt in der Liste. Bitte jedes Maß nur einmal eintragen.',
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

    // Knauf 45/45 = 44,90 + 6 × 3,00 + 1 weiterer Schlüssel 7,90 (Preisliste vom 11.12.2026, REQ-26).
    const vorher = preisAufstellung(await getBksPz88(), bestellung).summeCents;
    expect(vorher).toBe(4490 + 6 * 300 + 790);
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
    // Gegen den Bestand gesetzt (dort seit A-202 false): Der Seed darf den Admin-Wert nicht zurückdrehen.
    await speichern({ abusMagtec: { preiseBestaetigt: true, halbzylinder: 41.9 } });
    await inhalteUebernehmen(payload, { ortsstamm: 'aus' });
    const nachSeed = await lesen();
    expect(nachSeed.abusMagtec.preiseBestaetigt).toBe(true);
    expect(nachSeed.abusMagtec.halbzylinder).toBe(41.9);
    expect(nachSeed.bksPz88.knaufzylinder).toBe(46.9);
    expect((await getAbusMagtec()).regeln.halbzylinderCents).toBe(4190);
  }, 120_000);
});

/*
 * Startwert-Abgleich des Schalters „Preise bestätigt (bestellbar)“ (A-121, A-122): Eine Datenbank aus der Zeit vor
 * A-121 trägt bei ABUS Magtec noch den Startwert `false`. Der Seed zieht den neuen Bestand (`true`) nur nach, solange
 * niemand das Global seit dem letzten Schreiben des Seeds gespeichert hat und der Block sonst dem Bestand gleicht.
 * Jedes Speichern im Admin friert den Schalter ein; eine Sperre im Admin hält den Seed an.
 * Seit A-202 steht der Bestand selbst auf `false`; die Quelle mit Haken stellt den Bestand nach, der freigibt.
 */
describe('Zylindersysteme: Startwert-Abgleich des Schalters (A-121, A-122)', () => {
  const STAND = 'sm24:seed-stand:zylindersysteme';
  const seed = (quelle: InhaltsQuelle = quelleMitFreigabe(true)) => inhalteUebernehmen(payload, { ortsstamm: 'aus', quelle });
  let vermerkVorher: unknown;

  /** Inhalte wie `content/*.json`, nur mit einem anderen Startwert des Magtec-Schalters. */
  function quelleMitFreigabe(wert: boolean): InhaltsQuelle {
    const basis = new JsonFileAdapter();
    const read = async (name: Parameters<InhaltsQuelle['read']>[0]) => {
      const daten = await basis.read(name);
      return name === 'abusMagtec' ? { ...(daten as object), preiseBestaetigt: wert } : daten;
    };
    return { read: read as InhaltsQuelle['read'] };
  }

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

  /** Gleicht der Magtec-Block bis auf den Schalter dem Bestand? (Vorbedingung der Tests zum Zeitstempel) */
  const sonstWieBestand = (doc: Zylindersysteme) =>
    gleichBisAufFreigabe(doc.abusMagtec as SystemPflege, START.abusMagtec as SystemPflege);

  beforeAll(async () => {
    vermerkVorher = await payload.kv.get(STAND);
  });

  afterAll(async () => {
    await payload.updateGlobal({ slug: 'zylindersysteme', data: ohneVerwaltung(original) as never, depth: 0, context });
    if (vermerkVorher === null || vermerkVorher === undefined) await payload.kv.delete(STAND);
    else await payload.kv.set(STAND, vermerkVorher);
  });

  it('unberührter, nie gespeicherter Block mit dem früheren Startwert: der Seed setzt den Haken wie im Bestand und merkt ihn sich', async () => {
    await standVorA121();
    const vorher = await lesen();
    expect(vorher.updatedAt).toBe(vorher.createdAt);
    expect(sonstWieBestand(vorher)).toBe(true);
    expect((await getAbusMagtec()).preiseBestaetigt).toBe(false);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(true);
    // Sonst ändert der Abgleich nichts: Block gleich dem Bestand (auch der Preisstand), BKS unverändert.
    expect(ohneVerwaltung(nachher)).toEqual(JSON.parse(JSON.stringify({ ...START, abusMagtec: { ...START.abusMagtec, preiseBestaetigt: true } })));
    expect(nachher.abusMagtec.preisstand).toBe(vorher.abusMagtec.preisstand);
    expect((await getAbusMagtec()).preiseBestaetigt).toBe(true);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: { abusMagtec: true }, geschrieben: nachher.updatedAt });
  }, 120_000);

  it('echter Anlagepfad ohne Angleichen der Zeitstempel: das vom Seed angelegte Global folgt', async () => {
    // Zeile entfernen (Ausführungen hängen per ON DELETE CASCADE daran), dann legt updateGlobal sie neu an —
    // wie der Seed am 28.11.2026 in der Live-Datenbank.
    await payload.db.drizzle.execute(sql`DELETE FROM "zylindersysteme";`);
    const alt = ohneVerwaltung(original);
    await payload.updateGlobal({
      slug: 'zylindersysteme',
      data: { ...alt, abusMagtec: { ...START.abusMagtec, preiseBestaetigt: false } } as never,
      depth: 0,
      context,
    });
    await payload.kv.delete(STAND);
    const vorher = await lesen();
    expect(Math.abs(Date.parse(vorher.createdAt ?? '') - Date.parse(vorher.updatedAt ?? ''))).toBeLessThan(1000);
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
  }, 120_000);

  it('bei der Anlage liegen die Zeitstempel bis zu einer Sekunde auseinander; ein späteres Speichern zählt', async () => {
    await standVorA121();
    await payload.db.drizzle.execute(sql`UPDATE "zylindersysteme" SET "created_at" = "updated_at" + interval '1 millisecond';`);
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);

    await standVorA121();
    await payload.db.drizzle.execute(sql`UPDATE "zylindersysteme" SET "updated_at" = "created_at" + interval '5 seconds';`);
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(false);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: {} });
  }, 180_000);

  it('ein im Admin geänderter Betrag zählt als gepflegt: der Schalter bleibt aus', async () => {
    await standVorA121({ halbzylinder: 41.9 });
    const vorher = await lesen();
    // Nur der Blockvergleich hält den Seed an, nicht der Zeitstempel.
    expect(vorher.updatedAt).toBe(vorher.createdAt);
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
    expect(sonstWieBestand(vorher)).toBe(true);
    expect(vorher.abusMagtec.preiseBestaetigt).toBe(false);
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
    expect(sonstWieBestand(vorher)).toBe(true);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(true);
    expect(nachher.updatedAt).toBe(vorher.updatedAt);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: {} });
  }, 120_000);

  it('ist das Global im Admin geöffnet (Sperre), schreibt der Seed nicht; ohne Sperre im nächsten Lauf', async () => {
    const nutzer = await payload.create({
      collection: 'benutzer',
      data: { email: `sperre-zylinder-${Date.now()}@example.org`, password: 'nur-fuer-tests-123456', rollen: ['inhaber'] } as never,
      overrideAccess: true,
    });
    try {
      await standVorA121();
      await payload.create({
        collection: 'payload-locked-documents',
        data: { globalSlug: 'zylindersysteme', user: { relationTo: 'benutzer', value: nutzer.id } } as never,
        overrideAccess: true,
      });
      const vorher = await lesen();
      await seed();
      const gesperrt = await lesen();
      expect(gesperrt.abusMagtec.preiseBestaetigt).toBe(false);
      expect(gesperrt.updatedAt).toBe(vorher.updatedAt);
      expect(await payload.kv.get(STAND)).toBeFalsy();

      await payload.delete({ collection: 'payload-locked-documents', where: { globalSlug: { equals: 'zylindersysteme' } }, overrideAccess: true });
      await seed();
      expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
    } finally {
      await payload.delete({ collection: 'payload-locked-documents', where: { globalSlug: { equals: 'zylindersysteme' } }, overrideAccess: true });
      await payload.delete({ collection: 'benutzer', id: nutzer.id, overrideAccess: true });
    }
  }, 180_000);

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

  it('Folgepfad: ein späterer Startwert folgt nur ungespeichert; nach jedem Speichern im Admin gilt der Admin', async () => {
    await standVorA121();
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);

    // Neuer Startwert „aus“ im Bestand, niemand hat gespeichert: der Schalter folgt, der Vermerk auch.
    await seed(quelleMitFreigabe(false));
    const zurueck = await lesen();
    expect(zurueck.abusMagtec.preiseBestaetigt).toBe(false);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: { abusMagtec: false }, geschrieben: zurueck.updatedAt });

    // Der Betrieb setzt den Haken bewusst wieder: kein späterer Startwert nimmt ihn heraus.
    await speichern({ abusMagtec: { preiseBestaetigt: true } });
    await seed(quelleMitFreigabe(false));
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
    await seed(quelleMitFreigabe(false));
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
  }, 240_000);

  it('Folgepfad: Speichern eines anderen Werts friert den Schalter ebenfalls ein', async () => {
    await standVorA121();
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
    // Nur ein BKS-Betrag geändert, der Magtec-Haken bleibt wie vom Seed gesetzt.
    await speichern({ bksPz88: { halbzylinder: START.bksPz88.halbzylinder } });
    await seed(quelleMitFreigabe(false));
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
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

/*
 * BKS PZ 88 nach dem Meeting vom 21.12.2026: Eine Datenbank aus der Zeit davor trägt 14,90 € je Zusatzschlüssel (REQ-26)
 * und die Zeile „doppel-standard“ ohne Gefahrenfunktion (REQ-23). Der Seed zieht beides nach, den Preis nur einmal.
 */
describe('Zylindersysteme: Abgleich BKS PZ 88 (REQ-23, REQ-26)', () => {
  const STAND = 'sm24:seed-stand:zylindersysteme';
  const PREIS = 'sm24:seed-einmal:zylindersysteme.bksPz88.schluesselPreis';
  const seed = () => inhalteUebernehmen(payload, { ortsstamm: 'aus' });
  const vermerke = new Map<string, unknown>();

  /** Block wie vor dem Meeting: fünf Ausführungen, 14,90 € je Zusatzschlüssel; `ausfuehrungen` am Kern vorbei geschrieben. */
  async function standVorher(schluesselPreis = 14.9) {
    await payload.updateGlobal({ slug: 'zylindersysteme', data: { ...ohneVerwaltung(original), bksPz88: { ...START.bksPz88, preisstand: '2026-11-28', schluesselPreis } } as never, depth: 0, context });
    const { rows } = await payload.db.drizzle.execute(sql`SELECT id FROM "zylindersysteme" LIMIT 1;`);
    const eltern = (rows as Array<{ id: number }>)[0].id;
    // Die Speicherprüfung lässt die entfallene Zeile nicht mehr zu, in der Datenbank der Produktion steht sie noch.
    await payload.db.drizzle.execute(sql`
      INSERT INTO "zylindersysteme_bks_pz88_ausfuehrungen" ("_order", "_parent_id", "id", "kennung", "bezeichnung", "angeboten", "aussen_mm", "innen_mm")
      VALUES (0, ${eltern}, 'alt-doppel-standard', 'doppel-standard', 'Doppelzylinder, Standard (BKS-Servicetyp 8890)', true, '27, 31', '27, 31');`);
    await payload.db.drizzle.execute(sql`UPDATE "zylindersysteme" SET "updated_at" = "created_at";`);
    await payload.kv.delete(STAND);
    await payload.kv.delete(PREIS);
  }

  beforeAll(async () => {
    for (const vermerk of [STAND, PREIS]) vermerke.set(vermerk, await payload.kv.get(vermerk));
  });

  afterAll(async () => {
    await payload.db.drizzle.execute(sql`DELETE FROM "zylindersysteme_bks_pz88_ausfuehrungen" WHERE "kennung" = 'doppel-standard';`);
    await payload.updateGlobal({ slug: 'zylindersysteme', data: ohneVerwaltung(original) as never, depth: 0, context });
    for (const [vermerk, wert] of vermerke) {
      if (wert === null || wert === undefined) await payload.kv.delete(vermerk);
      else await payload.kv.set(vermerk, wert);
    }
  });

  it('alter Stand: Seite zeigt vorher 14,90 €, nach dem Seed 7,90 € und keine Zeile ohne Gefahrenfunktion', async () => {
    await standVorher();
    const vorher = await getBksPz88();
    expect(vorher.regeln.schluesselCents).toBe(1490);
    // Schon vor dem Abgleich ist die entfallene Ausführung nicht mehr wählbar: Es zählt der Startbestand.
    expect(vorher.ausfuehrungen.map((a) => a.id)).not.toContain('doppel-standard');
    await seed();
    const nachher = await lesen();
    expect(nachher.bksPz88.schluesselPreis).toBe(7.9);
    expect(nachher.bksPz88.preisstand).toBe(heuteInBerlin());
    expect(nachher.bksPz88.ausfuehrungen?.map((z) => z.kennung)).toEqual(START.bksPz88.ausfuehrungen!.map((z) => z.kennung));
    expect((await getBksPz88()).regeln.schluesselCents).toBe(790);
    // Nichts anderes ändert sich, und der Admin lässt sich wieder speichern.
    expect(ohneVerwaltung(nachher)).toEqual({ ...JSON.parse(JSON.stringify(START)), bksPz88: { ...JSON.parse(JSON.stringify(START.bksPz88)), preisstand: heuteInBerlin() } });
    await expect(speichern({ bksPz88: { halbzylinder: 19.9 } })).resolves.toBeDefined();
  }, 120_000);

  it('das eigene Schreiben zählt nicht als Speichern im Admin: der Schalter von Magtec folgt weiter', async () => {
    await standVorher();
    await seed();
    const { updatedAt } = await lesen();
    expect(await payload.kv.get(STAND)).toMatchObject({ geschrieben: updatedAt });

    // Hatte der Admin gespeichert, bleibt es für den Schalter dabei (A-122).
    await standVorher();
    await payload.db.drizzle.execute(sql`UPDATE "zylindersysteme" SET "updated_at" = "created_at" + interval '5 seconds';`);
    await seed();
    expect((await lesen()).bksPz88.schluesselPreis).toBe(7.9);
    expect(await payload.kv.get(STAND)).toEqual({ systeme: {} });
  }, 180_000);

  it('ein anderer Preis des Inhabers bleibt; setzt er später wieder 14,90 €, auch', async () => {
    await standVorher(15.9);
    await seed();
    expect((await lesen()).bksPz88.schluesselPreis).toBe(15.9);
    expect((await lesen()).bksPz88.ausfuehrungen).toHaveLength(4);

    await standVorher();
    await seed();
    await speichern({ bksPz88: { schluesselPreis: 14.9 } });
    const gesetzt = await lesen();
    await seed();
    expect((await lesen()).bksPz88.schluesselPreis).toBe(14.9);
    expect((await lesen()).updatedAt).toBe(gesetzt.updatedAt);
  }, 180_000);
});

/*
 * ABUS Magtec nach dem Nachtrag vom 30.12.2026: Die Datenbank der Produktion trägt die Preise vom 28.11.2026, kein Modell
 * 2500, keinen Freilauf und den Haken „Preise bestätigt“. Der Seed zieht die Startwerte einmal nach und nimmt den Haken
 * heraus, bis der Inhaber die neuen Preise bestätigt.
 */
describe('Zylindersysteme: Abgleich ABUS Magtec 1500 und 2500 (A-202)', () => {
  const STAND = 'sm24:seed-stand:zylindersysteme';
  const VORGABE = 'sm24:seed-einmal:zylindersysteme.abusMagtec.vorgabe-2026-12-30';
  const seed = () => inhalteUebernehmen(payload, { ortsstamm: 'aus' });
  const vermerke = new Map<string, unknown>();

  /** Block wie vor A-202; die leeren neuen Spalten und die fehlende Zeile gehen nur am Kern vorbei. */
  async function standVorher(magtec: SystemPflege = {}) {
    const alt = { preiseBestaetigt: true, preisstand: '2026-11-28', doppelzylinder: 49.9, knaufzylinder: 54.9, halbzylinder: 39.9, gefahrenfunktionAufpreis: 5, verlaengerungJeStufeUndSeite: 4, schluesselPreis: 9.9 };
    await payload.updateGlobal({ slug: 'zylindersysteme', data: { ...ohneVerwaltung(original), abusMagtec: { ...START.abusMagtec, ...alt, ...magtec } } as never, depth: 0, context });
    await payload.db.drizzle.execute(sql`DELETE FROM "zylindersysteme_abus_magtec_ausfuehrungen" WHERE "kennung" = 'doppel-freilauf';`);
    await payload.db.drizzle.execute(sql`
      UPDATE "zylindersysteme" SET "updated_at" = "created_at", "abus_magtec_freilauf_aufpreis" = NULL, "abus_magtec_magtec2500_doppelzylinder" = NULL,
        "abus_magtec_magtec2500_knaufzylinder" = NULL, "abus_magtec_magtec2500_halbzylinder" = NULL;`);
    await payload.kv.delete(STAND);
    await payload.kv.delete(VORGABE);
  }

  beforeAll(async () => {
    for (const vermerk of [STAND, VORGABE]) vermerke.set(vermerk, await payload.kv.get(vermerk));
  });

  afterAll(async () => {
    await payload.updateGlobal({ slug: 'zylindersysteme', data: ohneVerwaltung(original) as never, depth: 0, context });
    for (const [vermerk, wert] of vermerke) {
      if (wert === null || wert === undefined) await payload.kv.delete(vermerk);
      else await payload.kv.set(vermerk, wert);
    }
  });

  it('die Migration ergänzt nur vier leere Spalten', async () => {
    const { rows } = await payload.db.drizzle.execute(sql`
      SELECT column_name, is_nullable FROM information_schema.columns
      WHERE table_name = 'zylindersysteme' AND (column_name LIKE 'abus_magtec_magtec2500_%' OR column_name = 'abus_magtec_freilauf_aufpreis')
      ORDER BY column_name;`);
    expect(rows).toEqual([
      { column_name: 'abus_magtec_freilauf_aufpreis', is_nullable: 'YES' },
      { column_name: 'abus_magtec_magtec2500_doppelzylinder', is_nullable: 'YES' },
      { column_name: 'abus_magtec_magtec2500_halbzylinder', is_nullable: 'YES' },
      { column_name: 'abus_magtec_magtec2500_knaufzylinder', is_nullable: 'YES' },
    ]);
  });

  it('alter Stand mit Haken: nach dem Seed gelten die neuen Preise, beide Modelle, der Freilauf und kein Haken', async () => {
    await standVorher();
    const vorher = await getAbusMagtec();
    expect(vorher.preiseBestaetigt).toBe(true);
    expect(vorher.regeln.doppelzylinderCents).toBe(4990);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec.preiseBestaetigt).toBe(false);
    const erwartet = JSON.parse(JSON.stringify(START)) as typeof START;
    expect(ohneVerwaltung(nachher).abusMagtec).toEqual({ ...erwartet.abusMagtec, preisstand: nachher.abusMagtec.preisstand });
    expect((await getAbusMagtec()).modelle).toEqual(defaults.abusMagtec().modelle);
    // Der Admin lässt sich speichern: Bestätigt der Inhaber die Preise, bleibt der Haken auch nach weiteren Läufen.
    await speichern({ abusMagtec: { preiseBestaetigt: true } });
    await seed();
    expect((await lesen()).abusMagtec.preiseBestaetigt).toBe(true);
  }, 180_000);

  it('ein im Admin gespeicherter eigener Preis bleibt, der Haken geht trotzdem einmal aus', async () => {
    await standVorher({ halbzylinder: 41.9 });
    await payload.db.drizzle.execute(sql`UPDATE "zylindersysteme" SET "updated_at" = "created_at" + interval '5 seconds';`);
    await seed();
    const nachher = await lesen();
    expect(nachher.abusMagtec).toMatchObject({ halbzylinder: 41.9, doppelzylinder: 44.9, magtec2500Halbzylinder: 39.9, freilaufAufpreis: 7.9, preiseBestaetigt: false });
    expect(nachher.abusMagtec.ausfuehrungen?.map((z) => z.kennung)).toEqual(START.abusMagtec.ausfuehrungen!.map((z) => z.kennung));
  }, 120_000);
});

describe('seitSeedUngespeichert (A-122)', () => {
  const t = '2026-11-28T19:00:00.000Z';
  it('Anlage: bis eine Sekunde Abstand zählt als ungespeichert, ein späteres Speichern nicht', () => {
    expect(seitSeedUngespeichert({ createdAt: t, updatedAt: t })).toBe(true);
    expect(seitSeedUngespeichert({ createdAt: '2026-11-28T19:00:00.001Z', updatedAt: t })).toBe(true);
    expect(seitSeedUngespeichert({ createdAt: t, updatedAt: '2026-11-28T19:00:05.000Z' })).toBe(false);
    expect(seitSeedUngespeichert({ createdAt: t })).toBe(false);
    expect(seitSeedUngespeichert({})).toBe(false);
  });
  it('nach eigenem Abgleich zählt genau dessen Zeitpunkt', () => {
    const geschrieben = '2026-12-09T10:00:00.123Z';
    expect(seitSeedUngespeichert({ createdAt: t, updatedAt: geschrieben }, geschrieben)).toBe(true);
    expect(seitSeedUngespeichert({ createdAt: t, updatedAt: '2026-12-09T10:00:00.124Z' }, geschrieben)).toBe(false);
  });
});
