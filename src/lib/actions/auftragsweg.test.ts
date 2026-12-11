import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAnlage } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { buildReference } from '@/lib/reference';
import type { BusinessRecord } from '@/lib/types';

/* FA-KERN-03, A-049: Der Server setzt Auftragsweg und Zahlungsumfang selbst. Seit B28-AUTO-01 entsteht ein
 * Termin nur über die Buchung nach der Freigabe: kostenlose Anfrage (`submitRecord`), Freigabe durch das Team
 * (hier im Speicher nachgestellt) und Buchung über den persönlichen Link (`terminBuchen`). Die Tests rufen die
 * Aktionen so auf, wie es ein Browser (auch ein manipulierter) täte. Partner und Schalter kommen aus `partner`,
 * der Rest der Datenschicht wie in security.test.ts aus den Standardwerten. */

const stored: BusinessRecord[] = [];
const partner = {
  aktiv: false,
  liste: [] as Array<{ id: string; status: 'freigeschaltet' | 'pausiert'; postleitzahlen: string[]; auftragsarten: string[]; abrechnungsmodell: 'A' | 'B' }>,
};

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }),
}));

vi.mock('@/lib/data', () => {
  class TerminVergebenFehler extends Error {}
  class ZuVieleOffeneTermineFehler extends Error {}
  const termine = (von: string, bis: string) =>
    stored.filter((r) => r.appointment && r.appointment.date >= von && r.appointment.date <= bis && r.status !== 'storniert');
  return {
    TerminVergebenFehler,
    ZuVieleOffeneTermineFehler,
    getSettings: async () => defaults.settings(),
    getCollection: async (name: keyof typeof defaults) => defaults[name](),
    getRubrik: async (id: string) => defaults.rubriken().find((x) => x.id === id) ?? null,
    getAppointments: async (von: string, bis: string) => termine(von, bis),
    getRecord: async (id: string) => stored.find((r) => r.id === id) ?? null,
    getRecordByReference: async (nummer: string) => stored.find((r) => r.reference === nummer) ?? null,
    // Wie die Datenschicht: Bindung an die Anfrage prüfen und verknüpfen (B28-AUTO-01B), Termin frisch prüfen.
    vorgangAnlegen: async ({ art, jahr, aufbauen, termin, ausgang }: VorgangsAnlage) => {
      const quelle = ausgang ? (stored.find((r) => r.id === ausgang.vorgangId) ?? null) : null;
      if (ausgang) await ausgang.pruefen(quelle, async (nummer) => stored.find((r) => r.reference === nummer) ?? null);
      if (termin && !termin.istFrei(termine(termin.datum, termin.datum))) throw new TerminVergebenFehler(termin.datum);
      const nummer = buildReference(art, jahr, stored.length + 1);
      const record: BusinessRecord = { ...aufbauen(nummer), id: String(stored.length + 1), reference: nummer, kind: art };
      stored.unshift(record);
      const verknuepfung = ausgang && quelle ? ausgang.verknuepfen(quelle, record) : null;
      if (quelle && verknuepfung) {
        const index = stored.findIndex((r) => r.id === quelle.id);
        stored[index] = { ...stored[index], ...verknuepfung };
      }
      return record;
    },
    vorgangAendern: async (id: string, aendern: (r: BusinessRecord) => Partial<BusinessRecord> | null) => {
      const index = stored.findIndex((r) => r.id === id);
      if (index < 0) return null;
      const aenderung = aendern(stored[index]);
      if (aenderung) stored[index] = { ...stored[index], ...aenderung };
      return stored[index];
    },
  };
});

// Partnerbetriebe und Schalter aus dem Test; die Ermittlung selbst ist die echte (src/lib/auftragsweg-partner.ts).
vi.mock('@/lib/partner/partnerweg-daten', async () => {
  const { terminstandorte } = await import('@/lib/auftragsweg-partner');
  return {
    partnerFuerAuftragsweg: async () => (partner.aktiv ? partner.liste : []),
    standorteErmitteln: async (eingabe: { postleitzahl: string; land?: string; leistung?: string }) =>
      terminstandorte({
        ...eingabe,
        eigenbereich: defaults.settings().booking.ownArea,
        partner: partner.aktiv ? partner.liste : [],
        partnerwegAktiv: partner.aktiv,
      }),
  };
});

const { submitRecord: submit } = await import('./records');
const { terminBuchen } = await import('./termin-buchung');
const { fetchQuote, fetchSlots, fetchTerminstandorte } = await import('./booking');
const { resetRateLimits } = await import('@/lib/server/rate-limit');
const { startSignieren } = await import('@/lib/server/formular-schutz');
const { createAccessToken } = await import('@/lib/server/access-token');

type Eingabe = Parameters<typeof submit>[0];
type Buchung = Parameters<typeof terminBuchen>[0];
const schutz = () => ({ start: startSignieren(Date.now() - 10_000), website: '' });
const submitRecord = (input: Eingabe) => submit({ schutz: schutz(), ...input });

const kontakt = (postalCode: string) => ({
  firstName: 'Erika',
  lastName: 'Muster',
  email: `erika-${postalCode}@example.org`,
  phone: '0301234567',
  street: 'Musterweg 1',
  postalCode,
  city: 'Musterstadt',
  country: 'Deutschland',
});
/** Zustimmungen der Buchung; die Berechtigung bestätigt der Kunde schon in der Anfrage. */
const zustimmungen = { terms: true, deposit: true, earlyStart: true };
/** Verbindlicher Gesamtpreis, den das Team bei der Freigabe einträgt (erfunden). */
const GESAMTPREIS = 34_900;
const fahrzeugschein = { fileName: 'fs.jpg', sizeBytes: 120_000, mimeType: 'image/jpeg', category: 'fahrzeugschein' as const, steckplatz: 'fahrzeugschein' as const };
const foto = (steckplatz: 'schluessel-vorderseite' | 'schluessel-rueckseite' | 'schluessel-spitze') => ({
  fileName: `${steckplatz}.jpg`, sizeBytes: 120_000, mimeType: 'image/jpeg', category: 'schluesselfoto' as const, steckplatz,
});
const unterlagen = [fahrzeugschein, foto('schluessel-vorderseite'), foto('schluessel-rueckseite'), foto('schluessel-spitze')];

/** VW Golf, Zweitschlüssel: Festpreis; ohne funktionierenden Schlüssel nur Preisrahmen. */
const verify = { kind: 'autoschluessel' as const, makeSlug: 'volkswagen', modelSlug: 'golf', serviceId: 'zweitschluessel', keyKind: 'klappschluessel' as const, workingKeys: 1 };

async function freiesFenster() {
  const quote = await fetchQuote(verify);
  const slots = await fetchSlots(quote.quote!.slotMinutes, quote.quote!.leadTimeDays);
  const slot = slots.days[0].slots.find((s) => s.available)!;
  return { date: slot.date, time: slot.time };
}

/** Kostenlose Anfrage aus dem Assistenten (B28-AUTO-01). */
function anfragen(plz: string, anpassen: Partial<Eingabe> = {}) {
  const { payload, ...rest } = anpassen;
  return submitRecord({
    kind: 'anfrage',
    area: 'autoschluessel',
    process: 'gefuehrte-anfrage',
    contact: kontakt(plz),
    payload: { quelle: 'autoschluessel-anfrage', note: 'Zweitschlüssel gewünscht, bitte Rückmeldung.', entitlementConfirmed: true, year: '2018', ...payload },
    summary: [],
    uploads: unterlagen,
    verify,
    ...rest,
  });
}

/** Freigabe durch das Team (Admin): Gesamtpreis, Status „Freigegeben“, neuer persönlicher Link. */
function freigeben(reference: string): { recordId: string; token: string } {
  const { token, hash } = createAccessToken();
  const index = stored.findIndex((r) => r.reference === reference);
  stored[index] = { ...stored[index], status: 'freigegeben', terminFreigabe: { totalCents: GESAMTPREIS }, accessTokenHash: hash };
  return { recordId: stored[index].id, token };
}

/** Anfrage, Freigabe und Buchung über den Link. */
async function buchen(plz: string, anpassen: Partial<Eingabe> = {}, buchung: Partial<Buchung> = {}) {
  const fenster = await freiesFenster();
  const anfrage = await anfragen(plz, anpassen);
  if (!anfrage.ok || !anfrage.reference) return { ok: false, notices: [], error: anfrage.error, redirectUrl: undefined };
  return terminBuchen({ schutz: schutz(), ...freigeben(anfrage.reference), appointment: fenster, consents: zustimmungen, ...buchung });
}

beforeEach(() => {
  stored.length = 0;
  partner.aktiv = false;
  // Zweitschlüssel gehört zur Leistung „Autoschlüssel nachmachen“ (FA-PLATTFORM-01B, Zusatz 7).
  partner.liste = [{ id: '7', status: 'freigeschaltet', postleitzahlen: ['60*'], auftragsarten: ['schluessel-nachmachen'], abrechnungsmodell: 'B' }];
  resetRateLimits();
});

describe('Auftragsweg bei der Buchung (FA-KERN-03)', () => {
  it('Eigenbereich: Werkstatttermin mit Anzahlung wie bisher, Weg und Rest am Vorgang', async () => {
    const result = await buchen('35576');
    expect(result.ok, result.error).toBe(true);
    const v = stored[0];
    expect(v.kind).toBe('termin');
    expect(v.auftragsweg).toBe('eigenbereich');
    expect(v.payload.auftragsweg).toBe('eigenbereich');
    expect(v.appointment?.location).toBe('werkstatt');
    // Anzahlung aus der Freigabe, ohne Angabe des Teams der Vorschlag aus den Einstellungen (49,90 €, B28-AUTO-01).
    expect(v.payment).toMatchObject({ scope: 'anzahlung', amountCents: defaults.settings().booking.depositCents, status: 'offen' });
    expect(v.payment?.amountCents).toBe(4_990);
    expect(v.quote).toMatchObject({ mode: 'fest', priceCents: GESAMTPREIS, depositCents: 4_990, remainderCents: GESAMTPREIS - 4_990 });
    // Restbetrag: Angerechnet wird erst die eingegangene Anzahlung; vorher ist der Rest der Gesamtpreis.
    expect(v.remainder).toEqual({ totalCents: v.quote!.priceCents, remainderCents: v.quote!.priceCents });
    expect(v.summary.map((s) => s.title).slice(0, 2)).toEqual(['Leistung und Fahrzeug', 'Terminstandort']);
  });

  it('außerhalb ohne Partner: Hauptzentrale mit Anzahlung, auch wenn der Browser den Partner wählt', async () => {
    partner.aktiv = true;
    partner.liste = [];
    const result = await buchen('60311', {}, { terminstandort: 'partner' });
    expect(result.ok).toBe(true);
    expect(stored[0]).toMatchObject({ kind: 'termin', auftragsweg: 'hauptzentrale', payment: { scope: 'anzahlung' } });
    expect((await fetchTerminstandorte({ postleitzahl: '60311' })).ohnePartner).toBe(true);
  });

  it('ohne Schalter kein Partner-Terminstandort, auch mit freigeschaltetem Partner', async () => {
    expect((await fetchTerminstandorte({ postleitzahl: '60311' })).standorte.map((s) => s.standort)).toEqual(['werkstatt']);
    const result = await buchen('60311', {}, { terminstandort: 'partner' });
    expect(result.ok).toBe(true);
    expect(stored[0]).toMatchObject({ kind: 'termin', auftragsweg: 'hauptzentrale', payment: { scope: 'anzahlung' } });
  });

  it('mit pausiertem Partner kein Partnerweg', async () => {
    partner.aktiv = true;
    partner.liste = [{ ...partner.liste[0], status: 'pausiert' }];
    expect((await fetchTerminstandorte({ postleitzahl: '60311' })).standorte.map((s) => s.standort)).toEqual(['werkstatt']);
    await buchen('60311', {}, { terminstandort: 'partner' });
    expect(stored[0].auftragsweg).toBe('hauptzentrale');
  });

  it('Partnerweg mit Festpreis: Gesamtbetrag sofort, nie nur die Anzahlung, kein Zeitfenster der Werkstatt', async () => {
    partner.aktiv = true;
    expect((await fetchTerminstandorte({ postleitzahl: '60311' })).standorte.map((s) => s.standort)).toEqual(['werkstatt', 'partner']);
    // Der Browser schickt ein Zeitfenster; im Partnerweg nimmt der Server es nicht.
    const result = await buchen('60311', {}, { terminstandort: 'partner' });
    expect(result.ok).toBe(true);
    const v = stored[0];
    expect(v.kind).toBe('termin');
    expect(v.auftragsweg).toBe('partner');
    expect(v.payment).toMatchObject({ scope: 'gesamt', amountCents: GESAMTPREIS, status: 'offen' });
    expect(v.payment!.amountCents).toBeGreaterThan(v.quote!.depositCents);
    expect(v.appointment).toBeUndefined();
    // Vor dem Zahlungseingang ist nichts angerechnet; der Rest fällt erst mit der Zahlung auf null.
    expect(v.remainder).toEqual({ totalCents: v.quote!.priceCents, remainderCents: v.quote!.priceCents });
  });

  it('die kostenlose Anfrage legt nie Zahlung, Termin oder Weg an, auch im Partnergebiet; Unterlagen bleiben Pflicht', async () => {
    partner.aktiv = true;
    const ohneSchluessel = { ...verify, workingKeys: 0 };
    const ohneFahrzeugschein = await anfragen('60311', { terminstandort: 'partner', verify: ohneSchluessel, uploads: unterlagen.slice(1) });
    expect(ohneFahrzeugschein.ok).toBe(false);
    expect(stored).toHaveLength(0);

    // Der Browser schickt wie früher Anzahlung, Termin und Standort mit; der Server nimmt nichts davon.
    const fenster = await freiesFenster();
    const result = await anfragen('60311', {
      terminstandort: 'partner',
      verify: ohneSchluessel,
      appointment: { ...fenster, durationMinutes: 60, location: 'werkstatt' },
      payment: { scope: 'anzahlung', amountCents: 6_990, description: 'Anzahlung' },
      consents: { terms: true, deposit: true, authorization: true, earlyStart: true },
    });
    expect(result.ok).toBe(true);
    expect(result.redirectUrl).toBeUndefined();
    const v = stored[0];
    expect(v.kind).toBe('anfrage');
    expect(v.area).toBe('autoschluessel');
    expect(v.process).toBe('gefuehrte-anfrage');
    expect(v.auftragsweg).toBeUndefined();
    expect(v.payload).not.toHaveProperty('auftragsweg');
    expect(v.payment).toBeUndefined();
    expect(v.appointment).toBeUndefined();
    expect(v.quote).toBeUndefined();
    expect(v.remainder).toBeUndefined();
    // Nur die Berechtigung als Nachweis; AGB, Anzahlung und vorzeitiger Beginn gehören zur Buchung.
    expect(v.consents).toMatchObject({ authorization: true });
    expect(v.consents?.terms).toBeUndefined();
    expect(v.consents?.deposit).toBeUndefined();
    expect(v.consents?.earlyStart).toBeUndefined();
    // Der Preis aus den Preisregeln steht nur als unverbindliche Orientierung in der Zusammenfassung.
    const orientierung = v.summary.find((a) => a.title === 'Preis (unverbindliche Orientierung)');
    expect(orientierung?.rows).toContainEqual({ label: 'Verbindlicher Preis', value: 'Den verbindlichen Preis nennen wir nach Prüfung.' });
  });

  it('ein Termin direkt aus dem Browser wird nicht angelegt, auch mit Prüfangaben, Unterlagen und Zustimmungen', async () => {
    const fenster = await freiesFenster();
    const result = await submitRecord({
      kind: 'termin',
      area: 'autoschluessel',
      process: 'termin-mit-anzahlung',
      contact: kontakt('35576'),
      payload: { note: 'Zweitschlüssel gewünscht, bitte Rückmeldung.' },
      summary: [],
      uploads: unterlagen,
      appointment: { ...fenster, durationMinutes: 60, location: 'werkstatt' },
      verify,
      consents: { terms: true, deposit: true, authorization: true, earlyStart: true },
      payment: { scope: 'anzahlung', amountCents: 6_990, description: 'Anzahlung' },
    });
    expect(result.ok).toBe(false);
    expect(result.error).toContain('persönlichen Link');
    expect(stored).toHaveLength(0);
  });

  it('übernimmt keinen Auftragsweg aus den Daten des Browsers', async () => {
    const anfrage = await submitRecord({
      kind: 'anfrage',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      contact: kontakt('60311'),
      // Die allgemeine Anfrage im Bereich Autoschlüssel ist nur als Frage zulässig (FA-06-U2).
      payload: { anliegenArt: 'frage', auftragsweg: 'partner' },
      summary: [],
      uploads: [],
    });
    expect(anfrage.ok).toBe(true);
    expect(stored[0].payload).not.toHaveProperty('auftragsweg');
    expect(stored[0].auftragsweg).toBeUndefined();

    await buchen('35576', { payload: { auftragsweg: 'partner' } });
    expect(stored[0].kind).toBe('termin');
    expect(stored[0].payload.auftragsweg).toBe('eigenbereich');
  });
});
