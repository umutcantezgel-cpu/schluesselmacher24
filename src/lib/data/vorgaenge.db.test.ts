import { sql } from '@payloadcms/db-postgres';
import { getPayload, type Payload } from 'payload';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import config from '@payload-config';
import { submitOrder } from '@/lib/actions/orders';
import { fetchSlots } from '@/lib/actions/booking';
import { submitRecord } from '@/lib/actions/records';
import { terminBuchen } from '@/lib/actions/termin-buchung';
import { buildReference } from '@/lib/reference';
import { createRecord, verifyCarKeyBooking, type TrustedRecordInput } from '@/lib/server/create-record';
import { createAccessToken, verifyAccessToken } from '@/lib/server/access-token';
import { erkenneDateityp } from '@/lib/server/datei-pruefung';
import { speichereKundendatei } from '@/lib/server/kundendateien';
import sharp from 'sharp';
import { startSignieren } from '@/lib/server/formular-schutz';
import { resetRateLimits } from '@/lib/server/rate-limit';
import type { PriceQuote, UploadRef, UploadSteckplatz } from '@/lib/types';
import { AnlageAbgelehntFehler } from './anlage-abgelehnt';
import {
  TerminVergebenFehler,
  ZuVieleOffeneTermineFehler,
  getAppointments,
  getRecord,
  getRecordByReference,
  getSettings,
  terminVerschieben,
  updateRecord,
  vorgangAendern,
  vorgangAnlegen,
  type AusgangsBindung,
  type NeuerVorgang,
} from './index';

/* Gegen die Testdatenbank (siehe src/test/db-global-setup.ts): Vorgänge
 * werden atomar angelegt — lückenlose Nummern, kein Termin doppelt, Positionen
 * festgeschrieben, Artikel mit Bestellbezug nicht endgültig löschbar. */

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '198.51.100.24' }),
}));

let payload: Payload;
const context = { disableRevalidate: true };

const contact = {
  firstName: 'Erika',
  lastName: 'Muster',
  email: 'erika@example.org',
  phone: '0301234567',
  country: 'Deutschland',
};

/** Bot-Schutz wie aus dem Browser: Formular vor 10 Sekunden geöffnet. */
const schutz = () => ({ start: startSignieren(Date.now() - 10_000), website: '' });

function anfrage(overrides: Partial<NeuerVorgang> = {}): () => NeuerVorgang {
  return () => {
    const jetzt = new Date().toISOString();
    return {
      area: 'service-und-termin',
      process: 'gefuehrte-anfrage',
      status: 'neu',
      createdAt: jetzt,
      updatedAt: jetzt,
      contact,
      payload: {},
      summary: [],
      uploads: [],
      internalNotes: [],
      timeline: [],
      ...overrides,
    };
  };
}

async function zaehlerstand(schluessel: string): Promise<number> {
  const db = (payload.db as unknown as { drizzle: { execute: (q: ReturnType<typeof sql>) => Promise<{ rows: { wert: number }[] }> } }).drizzle;
  const { rows } = await db.execute(sql`SELECT wert FROM sm24_zaehler WHERE schluessel = ${schluessel}`);
  return rows[0]?.wert ?? 0;
}

async function nummernMitPraefix(praefix: string): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'vorgaenge',
    where: { nummer: { like: praefix } },
    pagination: false,
    depth: 0,
  });
  return docs.map((d) => d.nummer).filter((n) => n.startsWith(praefix)).sort();
}

let png: Uint8Array;

beforeAll(async () => {
  payload = await getPayload({ config });
  png = new Uint8Array(
    await sharp({ create: { width: 12, height: 8, channels: 3, background: { r: 90, g: 90, b: 90 } } }).png().toBuffer(),
  );
});

/**
 * Pflichtunterlagen eines Termins (FA-KERN-02) als echte Kundendateien mit Steckplatz: Fahrzeugschein und die
 * drei Schlüsselfotos. Mit eingerichteter Ablage zählt nur, was der Server gespeichert hat.
 */
async function terminUnterlagen(): Promise<Array<Omit<UploadRef, 'id' | 'uploadedAt'>>> {
  const plaetze: Array<[UploadSteckplatz, UploadRef['category']]> = [
    ['fahrzeugschein', 'fahrzeugschein'],
    ['schluessel-vorderseite', 'schluesselfoto'],
    ['schluessel-rueckseite', 'schluesselfoto'],
    ['schluessel-spitze', 'schluesselfoto'],
  ];
  return Promise.all(
    plaetze.map(async ([steckplatz, kategorie]) => {
      const { token, hash } = createAccessToken();
      const datei = await speichereKundendatei({
        payload,
        daten: png,
        typ: erkenneDateityp(png)!,
        dateiname: `${steckplatz}.png`,
        kategorie,
        steckplatz,
        aufbewahrenBis: new Date(Date.now() + 86_400_000),
        uploadSchluesselHash: hash,
      });
      return { fileName: datei.fileName, sizeBytes: datei.sizeBytes, mimeType: datei.mimeType, category: kategorie, steckplatz, storageKey: datei.id, uploadToken: token };
    }),
  );
}

beforeEach(() => {
  resetRateLimits();
});

describe('Vorgangsnummern', () => {
  it('vergibt lückenlos und je Art und Jahr getrennt', async () => {
    const nummern: string[] = [];
    for (const [art, jahr] of [
      ['anfrage', 2091],
      ['anfrage', 2091],
      ['projekt', 2091],
      ['anfrage', 2092],
      ['anfrage', 2091],
    ] as const) {
      nummern.push((await vorgangAnlegen({ art, jahr, aufbauen: anfrage() })).reference);
    }
    expect(nummern).toEqual([
      'SM24-A-2091-0001',
      'SM24-A-2091-0002',
      'SM24-P-2091-0001',
      'SM24-A-2092-0001',
      'SM24-A-2091-0003',
    ]);
    expect(await zaehlerstand('A-2091')).toBe(3);
  });

  it('vergibt die Kennung in der Datenbank und findet Vorgänge gezielt wieder', async () => {
    const angelegt = await vorgangAnlegen({ art: 'anfrage', jahr: 2090, aufbauen: anfrage() });
    expect(angelegt.id).toMatch(/^\d+$/);
    expect((await getRecord(angelegt.id))?.reference).toBe(angelegt.reference);
    expect((await getRecordByReference(` ${angelegt.reference.toLowerCase()} `))?.id).toBe(angelegt.id);
    expect(await getRecord('sm24-a-2090-0001')).toBeNull();
    expect(await getRecord('999999999')).toBeNull();
    expect(await getRecordByReference('SM24-A-2090-9999')).toBeNull();
  });

  it('vergibt bei 5 gleichzeitigen Anlagen 5 verschiedene, fortlaufende Nummern', async () => {
    const angelegt = await Promise.all(
      Array.from({ length: 5 }, () => vorgangAnlegen({ art: 'anfrage', jahr: 2093, aufbauen: anfrage() })),
    );
    expect(angelegt.map((r) => r.reference).sort()).toEqual([1, 2, 3, 4, 5].map((n) => buildReference('anfrage', 2093, n)));
    expect(new Set(angelegt.map((r) => r.id)).size).toBe(5);
    expect(await zaehlerstand('A-2093')).toBe(5);
  });

  it('verbraucht bei einem Abbruch keine Nummer', async () => {
    await vorgangAnlegen({ art: 'anfrage', jahr: 2094, aufbauen: anfrage() });

    // Abbruch nach dem Hochzählen im eigenen Code …
    await expect(
      vorgangAnlegen({
        art: 'anfrage',
        jahr: 2094,
        aufbauen: () => {
          throw new Error('Abbruch beim Aufbauen');
        },
      }),
    ).rejects.toThrow('Abbruch beim Aufbauen');
    // … und in Payload (Prüfung beim Speichern schlägt fehl).
    await expect(
      vorgangAnlegen({
        art: 'anfrage',
        jahr: 2094,
        aufbauen: anfrage({ contact: { ...contact, email: 'keine-adresse' } }),
      }),
    ).rejects.toThrow();
    expect(await zaehlerstand('A-2094')).toBe(1);

    const weiter = await vorgangAnlegen({ art: 'anfrage', jahr: 2094, aufbauen: anfrage() });
    expect(weiter.reference).toBe('SM24-A-2094-0002');
    expect(await nummernMitPraefix('SM24-A-2094-')).toEqual(['SM24-A-2094-0001', 'SM24-A-2094-0002']);
  });

  it('bleibt lückenlos, wenn gleichzeitige Anlagen teils scheitern', async () => {
    const kaputt = anfrage({ contact: { ...contact, email: 'keine-adresse' } });
    const ergebnisse = await Promise.allSettled(
      [anfrage(), kaputt, anfrage(), kaputt, anfrage()].map((aufbauen) =>
        vorgangAnlegen({ art: 'projekt', jahr: 2095, aufbauen }),
      ),
    );
    expect(ergebnisse.filter((e) => e.status === 'rejected')).toHaveLength(2);
    expect(await nummernMitPraefix('SM24-P-2095-')).toEqual([
      'SM24-P-2095-0001',
      'SM24-P-2095-0002',
      'SM24-P-2095-0003',
    ]);
    expect(await zaehlerstand('P-2095')).toBe(3);
  });
});

describe('Termine', () => {
  const verify = {
    kind: 'autoschluessel' as const,
    makeSlug: 'volkswagen',
    modelSlug: 'golf',
    serviceId: 'zweitschluessel',
    keyKind: 'klappschluessel' as const,
    workingKeys: 1,
  };

  async function angebot(): Promise<PriceQuote> {
    const geprueft = await verifyCarKeyBooking(verify, undefined);
    if (!geprueft.ok) throw new Error(geprueft.error);
    return geprueft.quote;
  }

  async function freiesFenster(quote: PriceQuote) {
    const { days } = await fetchSlots(quote.slotMinutes, quote.leadTimeDays);
    const slot = days.flatMap((d) => d.slots).find((s) => s.available);
    expect(slot).toBeDefined();
    return { date: slot!.date, time: slot!.time };
  }

  /**
   * Kostenlose Anfrage, Freigabe und Buchung über den persönlichen Link (B28-AUTO-01). Die Freigabe stellt der
   * Test über die Datenschicht nach (Status, verbindlicher Preis, Link-Schlüssel).
   */
  async function buchen(wunsch: { date: string; time: string }) {
    const anfrage = await submitRecord({
      kind: 'anfrage',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      contact,
      payload: { quelle: 'autoschluessel-anfrage', note: 'Zweitschlüssel gewünscht, Testangabe.', entitlementConfirmed: true, year: '2018' },
      summary: [],
      // Pflichtunterlagen (FA-KERN-02): echte Kundendateien mit Steckplatz, je Anfrage neu.
      uploads: await terminUnterlagen(),
      verify,
      schutz: schutz(),
    });
    expect(anfrage.ok, anfrage.error).toBe(true);
    const { token, hash } = createAccessToken();
    await vorgangAendern(anfrage.recordId!, () => ({ status: 'freigegeben', accessTokenHash: hash, terminFreigabe: { totalCents: 34_900 } }));
    return terminBuchen({
      recordId: anfrage.recordId!,
      token,
      appointment: wunsch,
      consents: { terms: true, deposit: true, earlyStart: true },
      schutz: schutz(),
    });
  }

  it('bucht bei zwei gleichzeitigen Anfragen dasselbe Zeitfenster genau einmal', async () => {
    const wunsch = await freiesFenster(await angebot());
    const [a, b] = await Promise.all([buchen(wunsch), buchen(wunsch)]);

    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    const abgelehnt = a.ok ? b : a;
    expect(abgelehnt.error).toContain('nicht mehr frei');
    // Steckplätze aus der Ablage stehen am Vorgang (FA-KERN-02).
    const gebucht = await getRecordByReference((a.ok ? a : b).reference!);
    expect(gebucht?.uploads.map((u) => u.steckplatz)).toEqual(['fahrzeugschein', 'schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']);
    expect(gebucht?.uploads.every((u) => u.storageKey)).toBe(true);
    // Preis und Anzahlung aus der Freigabe (B28-AUTO-01); der Termin verweist auf die Anfrage und ihre Kundendateien.
    expect(gebucht?.payment).toMatchObject({ scope: 'anzahlung', amountCents: (await getSettings()).booking.depositCents, status: 'offen' });
    expect(gebucht?.quote).toMatchObject({ mode: 'fest', priceCents: 34_900 });
    const anfrage = await getRecordByReference(String(gebucht?.payload.anfrageNummer));
    expect(anfrage?.terminFreigabe).toMatchObject({ totalCents: 34_900, bookedReference: gebucht?.reference, bookedAt: expect.any(String) });
    const termindoc = await payload.findByID({ collection: 'vorgaenge', id: Number(gebucht!.id), depth: 0, overrideAccess: true });
    expect((termindoc.dateien ?? []).map(Number).sort()).toEqual(gebucht!.uploads.map((u) => Number(u.storageKey)).sort());

    const belegt = (await getAppointments(wunsch.date, wunsch.date)).filter(
      (r) => r.appointment?.time === wunsch.time,
    );
    expect(belegt).toHaveLength(1);
    // Das belegte Fenster wird nicht mehr angeboten.
    const { days } = await fetchSlots(belegt[0].appointment!.durationMinutes, belegt[0].quote?.leadTimeDays);
    const fenster = days.flatMap((d) => d.slots).find((s) => s.date === wunsch.date && s.time === wunsch.time);
    expect(fenster?.available ?? false).toBe(false);
  });

  /**
   * Kostenlose Anfrage mit Freigabe (B28-AUTO-01B), mit eigener E-Mail-Adresse: Die Höchstzahl offener Termine
   * je Adresse ist hier nicht Gegenstand.
   */
  async function freigegebeneAnfrage() {
    const email = `freigabe-${process.pid}-${Date.now()}@example.org`;
    const anfrage = await submitRecord({
      kind: 'anfrage',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      contact: { ...contact, email },
      payload: { quelle: 'autoschluessel-anfrage', note: 'Zweitschlüssel gewünscht, Testangabe.', entitlementConfirmed: true, year: '2018' },
      summary: [],
      uploads: await terminUnterlagen(),
      verify,
      schutz: schutz(),
    });
    expect(anfrage.ok, anfrage.error).toBe(true);
    const { token, hash } = createAccessToken();
    await vorgangAendern(anfrage.recordId!, () => ({ status: 'freigegeben', accessTokenHash: hash, terminFreigabe: { totalCents: 34_900 } }));
    return { recordId: anfrage.recordId!, token, reference: anfrage.reference!, email };
  }

  /** Je Tag ein freies Fenster — so entscheidet nicht die Tagessperre, sondern die Bindung an die Anfrage. */
  async function freieFenster(anzahl: number) {
    const quote = await angebot();
    const { days } = await fetchSlots(quote.slotMinutes, quote.leadTimeDays);
    const fenster = days.flatMap((d) => d.slots.filter((s) => s.available).slice(0, 1)).slice(0, anzahl);
    expect(fenster).toHaveLength(anzahl);
    return fenster.map((s) => ({ date: s.date, time: s.time }));
  }

  it('bucht über denselben Link bei zwei gleichzeitigen Buchungen höchstens einen Termin (B28-AUTO-01B)', async () => {
    const [erstes, zweites, drittes] = await freieFenster(3);
    const link = await freigegebeneAnfrage();
    const zustimmungen = { terms: true, deposit: true, earlyStart: true };
    const buchung = (appointment: { date: string; time: string }) =>
      terminBuchen({ recordId: link.recordId, token: link.token, appointment, consents: zustimmungen, schutz: schutz() });

    const [a, b] = await Promise.all([buchung(erstes), buchung(zweites)]);
    expect([a.ok, b.ok].filter(Boolean)).toHaveLength(1);
    const gebucht = a.ok ? a : b;
    expect((a.ok ? b : a).error).toContain(`bereits der Termin ${gebucht.reference}`);
    const termin = await getRecordByReference(gebucht.reference!);
    const anfrage = await getRecordByReference(link.reference);
    expect(anfrage?.terminFreigabe?.bookedReference).toBe(gebucht.reference);
    expect(anfrage?.timeline.map((e) => e.message)).toContain(`Termin gebucht: ${gebucht.reference}.`);
    const termineDerAnfrage = await payload.find({
      collection: 'vorgaenge',
      where: { and: [{ art: { equals: 'termin' } }, { 'kontakt.email': { equals: link.email } }] },
      depth: 0,
      overrideAccess: true,
    });
    expect(termineDerAnfrage.docs.map((d) => d.nummer)).toEqual([gebucht.reference]);
    // Derselbe persönliche Link wie die Anfrage: „Neu buchen“ führt von der Terminseite dorthin zurück.
    expect(verifyAccessToken(link.token, termin?.accessTokenHash)).toBe(true);

    // Anzahlung nicht eingegangen, Termin storniert: Der Link gilt wieder, der neue Termin verweist auf den alten.
    await updateRecord(termin!.id, { status: 'storniert' });
    const neu = await buchung(drittes);
    expect(neu.ok, neu.error).toBe(true);
    expect((await getRecordByReference(link.reference))?.terminFreigabe?.bookedReference).toBe(neu.reference);
    expect((await getRecordByReference(neu.reference!))?.internalNotes.map((n) => n.message)).toContain(
      `Folgetermin zu ${gebucht.reference}: Die Anzahlung dort ist nicht eingegangen.`,
    );
  });

  it('sperrt die Anfrage beim Anlegen: drei gleichzeitige gebundene Anlagen ergeben einen Termin und eine Nummer', async () => {
    const ausgang = await vorgangAnlegen({ art: 'anfrage', jahr: 2095, aufbauen: anfrage({ terminFreigabe: { totalCents: 34_900 } }) });
    // Ohne Vorabprüfung: Alle drei lesen die Anfrage erst unter der Sperre.
    const bindung: AusgangsBindung = {
      vorgangId: ausgang.id,
      pruefen: async (aktuell, nachNummer) => {
        if (!aktuell) throw new AnlageAbgelehntFehler('Anfrage fehlt.');
        const nummer = aktuell.terminFreigabe?.bookedReference;
        const gebucht = nummer ? await nachNummer(nummer) : null;
        if (gebucht && gebucht.status !== 'storniert') throw new AnlageAbgelehntFehler(`Schon gebucht: ${gebucht.reference}.`);
      },
      verknuepfen: (aktuell, neu) => ({ terminFreigabe: { ...aktuell.terminFreigabe, bookedReference: neu.reference } }),
    };
    const anlegen = () =>
      vorgangAnlegen({ art: 'termin', jahr: 2095, aufbauen: anfrage({ area: 'autoschluessel', process: 'termin-mit-anzahlung' }), ausgang: bindung });

    const ergebnisse = await Promise.allSettled([anlegen(), anlegen(), anlegen()]);
    expect(ergebnisse.filter((e) => e.status === 'fulfilled')).toHaveLength(1);
    const abgelehnt = ergebnisse.filter((e): e is PromiseRejectedResult => e.status === 'rejected');
    expect(abgelehnt.map((e) => e.reason)).toEqual([expect.any(AnlageAbgelehntFehler), expect.any(AnlageAbgelehntFehler)]);
    expect(abgelehnt.every((e) => String(e.reason.message) === 'Schon gebucht: SM24-T-2095-0001.')).toBe(true);
    // Termin und Verweis in einer Transaktion; die Ablehnungen verbrauchen keine Nummer.
    expect(await zaehlerstand('T-2095')).toBe(1);
    expect((await getRecord(ausgang.id))?.terminFreigabe?.bookedReference).toBe('SM24-T-2095-0001');

    // Eine Ablehnung rollt alles zurück, auch ohne Ausgangsvorgang.
    await expect(
      vorgangAnlegen({ art: 'termin', jahr: 2095, aufbauen: anfrage(), ausgang: { ...bindung, vorgangId: '999999999' } }),
    ).rejects.toThrow('Anfrage fehlt.');
    expect(await zaehlerstand('T-2095')).toBe(1);
  });

  it('prüft unter Sperre, auch ohne Vorabprüfung — und verbraucht dabei keine Nummer', async () => {
    const quote = await angebot();
    const wunsch = await freiesFenster(quote);
    const jahr = new Date().getFullYear();
    const vorher = await zaehlerstand(`T-${jahr}`);

    const input: TrustedRecordInput = {
      kind: 'termin',
      area: 'autoschluessel',
      process: 'termin-mit-anzahlung',
      // Eigene Adresse: Die Höchstzahl offener Termine je E-Mail ist hier nicht Gegenstand.
      contact: { ...contact, email: `sperre-${process.pid}-${Date.now()}@example.org` },
      payload: {},
      summary: [],
      uploads: [],
      quote,
      appointment: { ...wunsch, durationMinutes: quote.slotMinutes, location: 'werkstatt' },
      payment: { scope: 'anzahlung', amountCents: quote.depositCents, description: 'Anzahlung' },
    };
    const ergebnisse = await Promise.all([createRecord(input), createRecord(input), createRecord(input)]);

    const erfolgreich = ergebnisse.filter((e) => e.ok);
    expect(erfolgreich).toHaveLength(1);
    expect(ergebnisse.filter((e) => !e.ok).every((e) => e.error?.includes('nicht mehr frei'))).toBe(true);
    expect(erfolgreich[0].reference).toBe(buildReference('termin', jahr, vorher + 1));
    expect(await zaehlerstand(`T-${jahr}`)).toBe(vorher + 1);

    // Zahlung wird mit der endgültigen Kennung gestartet und festgehalten.
    const gespeichert = await getRecord(erfolgreich[0].recordId!);
    expect(gespeichert?.payment).toMatchObject({ scope: 'anzahlung', amountCents: quote.depositCents, status: 'offen' });
    expect(gespeichert?.timeline.map((t) => t.message)).toContain('Zahlung offen: kein Zahlungsdienstleister angebunden.');
  });

  it('meldet einen belegten Termin als eigenen Fehler und gibt stornierte Fenster wieder frei', async () => {
    const quote = await angebot();
    const wunsch = await freiesFenster(quote);
    const termin = {
      datum: wunsch.date,
      istFrei: (tag: { appointment?: { time: string } }[]) => !tag.some((r) => r.appointment?.time === wunsch.time),
    };
    const aufbauen = anfrage({
      area: 'autoschluessel',
      process: 'termin-mit-anzahlung',
      appointment: { ...wunsch, durationMinutes: quote.slotMinutes, location: 'werkstatt' },
    });

    const erster = await vorgangAnlegen({ art: 'termin', jahr: 2096, aufbauen, termin });
    await expect(vorgangAnlegen({ art: 'termin', jahr: 2096, aufbauen, termin })).rejects.toBeInstanceOf(
      TerminVergebenFehler,
    );

    await updateRecord(erster.id, { status: 'storniert' });
    const zweiter = await vorgangAnlegen({ art: 'termin', jahr: 2096, aufbauen, termin });
    expect(zweiter.reference).toBe('SM24-T-2096-0002');
  });

  it('verschiebt Termine unter der Tagessperre und nie in einen belegten Zeitraum', async () => {
    const tag = '2098-06-03';
    const frei = (zeit: string) => (termine: { id: string; appointment?: { time: string } }[], eigener: { id: string }) =>
      !termine.some((r) => r.id !== eigener.id && r.appointment?.time === zeit);
    const anlegen = (zeit: string) =>
      vorgangAnlegen({
        art: 'termin',
        jahr: 2098,
        termin: { datum: tag, istFrei: () => true },
        aufbauen: anfrage({
          area: 'autoschluessel',
          process: 'termin-mit-anzahlung',
          appointment: { date: tag, time: zeit, durationMinutes: 60, location: 'werkstatt' },
        }),
      });
    const a = await anlegen('09:00');
    const b = await anlegen('11:00');

    await expect(
      terminVerschieben({
        vorgangId: b.id,
        neu: { date: tag, time: '09:00', durationMinutes: 60, location: 'werkstatt' },
        istFrei: frei('09:00'),
        aendern: () => ({}),
      }),
    ).rejects.toBeInstanceOf(TerminVergebenFehler);

    const verschoben = await terminVerschieben({
      vorgangId: a.id,
      neu: { date: '2098-06-04', time: '10:00', durationMinutes: 90, location: 'vor-ort' },
      istFrei: frei('10:00'),
      aendern: (v) => ({ status: 'terminiert', timeline: [...v.timeline, { at: new Date().toISOString(), actor: 'team', message: 'verlegt' }] }),
    });
    expect(verschoben?.appointment).toEqual({ date: '2098-06-04', time: '10:00', durationMinutes: 90, location: 'vor-ort' });
    expect(verschoben?.status).toBe('terminiert');
    expect((await getRecord(a.id))?.timeline.at(-1)?.message).toBe('verlegt');
    expect(await getAppointments(tag, tag)).toHaveLength(1);
    expect(await terminVerschieben({ vorgangId: '999999999', neu: verschoben!.appointment!, istFrei: () => true, aendern: () => ({}) })).toBeNull();
  });

  it('lässt je E-Mail-Adresse höchstens zwei offene, unbezahlte Termine zu (unter Sperre)', async () => {
    const email = `Offen-${process.pid}-${Date.now()}@Example.org`;
    const kunde = { email: email.toLowerCase(), hoechstensOffen: 2, abDatum: '2000-01-01' };
    const termin = { datum: '2097-03-03', istFrei: () => true, kunde };
    const aufbauen = (zeit: string, status: 'offen' | 'bezahlt' = 'offen') =>
      anfrage({
        area: 'autoschluessel',
        process: 'termin-mit-anzahlung',
        contact: { ...contact, email },
        appointment: { date: '2097-03-03', time: zeit, durationMinutes: 60, location: 'werkstatt' },
        payment: { scope: 'anzahlung', amountCents: 6990, status },
      });

    // Ein bezahlter Termin zählt nicht mit.
    await vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('08:00', 'bezahlt'), termin });
    const erster = await vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('09:00'), termin });
    await vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('10:00'), termin });
    await expect(
      vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('11:00'), termin }),
    ).rejects.toBeInstanceOf(ZuVieleOffeneTermineFehler);
    // Die Ablehnung verbraucht keine Nummer.
    expect(await zaehlerstand('T-2097')).toBe(3);
    // Ohne Online-Zahlung (E-08) zählen nur Termine, die das Team noch nicht bearbeitet hat.
    const ohneOnline = { ...termin, kunde: { ...kunde, nurUnbearbeitete: true } };
    await expect(
      vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('11:00'), termin: ohneOnline }),
    ).rejects.toBeInstanceOf(ZuVieleOffeneTermineFehler);
    await updateRecord(erster.id, { status: 'terminiert' });
    await expect(
      vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('11:00'), termin }),
    ).rejects.toBeInstanceOf(ZuVieleOffeneTermineFehler);
    const trotzBestaetigtem = await vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('12:00'), termin: ohneOnline });
    await updateRecord(trotzBestaetigtem.id, { status: 'storniert' });

    await updateRecord(erster.id, { status: 'storniert' });
    const vierter = await vorgangAnlegen({ art: 'termin', jahr: 2097, aufbauen: aufbauen('11:00'), termin });
    expect(vierter.reference).toBe('SM24-T-2097-0005');
  });
});

describe('Bestellungen', () => {
  /** Angelegte Testartikel — danach in den Papierkorb, damit andere Tests den Shop unverändert sehen. */
  const angelegt: number[] = [];

  afterAll(async () => {
    for (const id of angelegt) {
      await payload
        .update({ collection: 'produkte', id, data: { deletedAt: new Date().toISOString() }, trash: true, context })
        .catch(() => undefined);
    }
  });

  const artikel = {
    typ: 'code_key' as const,
    beschreibung: 'Testartikel für Bestellungen',
    maxMenge: 10,
    versandklasse: 'code-schluessel' as const,
    codeFormat: '4 Ziffern',
    codeMuster: '^[0-9]{4}$',
    codeBeispiel: '1234',
    system: 'Testsystem',
    // Pflicht beim Veröffentlichen echter Codeprodukte (FA-SHOP-05).
    hersteller: 'Testhersteller',
    codebereich: '0001 bis 9999',
    _status: 'published' as const,
  };

  async function bestellen(kennung: string, qty: number, einzelCent: number) {
    const settings = await getSettings();
    const versand = settings.shipping.find((s) => s.productClasses.includes('code-schluessel'))!;
    const ergebnis = await submitOrder({
      items: [{ kind: 'code-schluessel', uid: 'a', codeLineId: kennung, code: '0812', qty, unitPriceCents: 1, photoRefs: [], sicherungskarte: 'nein' }],
      shippingOptionId: versand.id,
      contact: { ...contact, street: 'Musterweg 1', postalCode: '35576', city: 'Wetzlar' },
      acceptedTerms: true,
      acceptedCustomMade: true,
      expectedTotalCents: qty * einzelCent + versand.priceCents,
      schutz: schutz(),
    });
    return { ergebnis, versand };
  }

  it('schreibt Positionen fest — spätere Preis- und Namensänderungen ändern die Bestellung nicht', async () => {
    const doc = await payload.create({
      collection: 'produkte',
      data: { ...artikel, name: 'Schnappschuss', slug: 'test-schnappschuss', preis: 12.5 },
      context,
    });
    angelegt.push(doc.id);
    const { ergebnis, versand } = await bestellen('test-schnappschuss', 2, 1250);
    expect(ergebnis.ok).toBe(true);
    expect(ergebnis.reference).toMatch(/^SM24-B-\d{4}-\d{4}$/);

    await payload.update({
      collection: 'produkte',
      id: doc.id,
      data: { preis: 99, name: 'Umbenannt' },
      context,
    });

    const gespeichert = await getRecord(ergebnis.recordId!);
    expect(gespeichert?.lines).toEqual([
      {
        kind: 'code-schluessel',
        productId: 'test-schnappschuss',
        label: 'Schnappschuss',
        details: 'Code 0812',
        qty: 2,
        unitPriceCents: 1250,
        totalCents: 2500,
        vatPercent: 19,
      },
    ]);
    expect(gespeichert?.totals).toMatchObject({
      itemsCents: 2500,
      shippingCents: versand.priceCents,
      totalCents: 2500 + versand.priceCents,
      shippingLabel: versand.label,
    });
    expect(gespeichert?.payment?.amountCents).toBe(2500 + versand.priceCents);
  });

  it('sperrt das endgültige Löschen von Artikeln mit Bestellbezug, der Papierkorb bleibt möglich', async () => {
    const doc = await payload.create({
      collection: 'produkte',
      data: { ...artikel, name: 'Gesperrt', slug: 'test-loeschsperre', preis: 8 },
      context,
    });
    angelegt.push(doc.id);
    expect((await bestellen('test-loeschsperre', 1, 800)).ergebnis.ok).toBe(true);

    await expect(
      payload.delete({ collection: 'produkte', id: doc.id, trash: true, context }),
    ).rejects.toMatchObject({ status: 409, message: expect.stringContaining('in Bestellungen') });

    // Papierkorb = deletedAt setzen.
    await payload.update({ collection: 'produkte', id: doc.id, data: { deletedAt: new Date().toISOString() }, context });
    const imPapierkorb = await payload.findByID({ collection: 'produkte', id: doc.id, trash: true, depth: 0 });
    expect(imPapierkorb.deletedAt).toBeTruthy();

    // Auch aus dem Papierkorb nicht endgültig, auch nicht über eine Mehrfachlöschung.
    await expect(
      payload.delete({ collection: 'produkte', id: doc.id, trash: true, context }),
    ).rejects.toThrow(/in Bestellungen/);
    const mehrfach = await payload.delete({
      collection: 'produkte',
      where: { id: { equals: doc.id } },
      trash: true,
      context,
    });
    expect(mehrfach.docs).toHaveLength(0);
    expect(mehrfach.errors).toHaveLength(1);
    expect(await payload.findByID({ collection: 'produkte', id: doc.id, trash: true, depth: 0 })).toBeTruthy();
  });

  it('löscht Artikel ohne Bestellbezug weiterhin endgültig', async () => {
    const doc = await payload.create({
      collection: 'produkte',
      data: { ...artikel, name: 'Ohne Bestellung', slug: 'test-ohne-bestellung', preis: 5 },
      context,
    });
    await payload.delete({ collection: 'produkte', id: doc.id, trash: true, context });
    const weg = await payload.findByID({
      collection: 'produkte',
      id: doc.id,
      trash: true,
      depth: 0,
      disableErrors: true,
    });
    expect(weg).toBeNull();
  });
});
