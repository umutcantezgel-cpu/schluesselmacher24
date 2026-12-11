import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAenderung } from '@/lib/data';
import { createAccessToken } from '@/lib/server/access-token';
import type { BusinessRecord, PaymentInfo } from '@/lib/types';

/* „Jetzt bezahlen“ auf der Bestellseite — Stripe und Datenschicht ersetzt. */

const { token, hash } = createAccessToken();
let gespeichert: BusinessRecord | null = null;
/** Weitere Vorgänge, etwa die freigegebene Anfrage zu einem Termin (B28-AUTO-01B). */
let weitere: BusinessRecord[] = [];

vi.mock('@/lib/server/rate-limit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/rate-limit')>()),
  allowRequest: vi.fn(async () => true),
}));
vi.mock('@/lib/data', () => ({
  getRecord: async (id: string) => (gespeichert?.id === id ? gespeichert : null),
  getRecordByReference: async (nummer: string) => weitere.find((r) => r.reference === nummer) ?? null,
  vorgangAendern: async (id: string, aendern: (v: BusinessRecord) => VorgangsAenderung | null) => {
    if (!gespeichert || gespeichert.id !== id) return null;
    const aenderung = aendern(gespeichert);
    if (aenderung) gespeichert = { ...gespeichert, ...aenderung };
    return gespeichert;
  },
}));

const zahlungStarten = vi.fn();
vi.mock('@/lib/integrations', () => ({
  paymentStatus: () => ({ configured: true }),
  createPayment: (...args: unknown[]) => zahlungStarten(...args),
}));
const abrufen = vi.fn();
vi.mock('@/lib/integrations/stripe', () => ({ checkoutAbrufen: (id: string) => abrufen(id) }));
const verbuchen = vi.fn(async () => ({ ergebnis: 'bezahlt' }));
vi.mock('@/lib/zahlung/verbuchen', () => ({ sitzungVerbuchen: (...args: unknown[]) => verbuchen(...(args as [])) }));

const { zahlungFortsetzen } = await import('./zahlung');

function vorgang(teil: Partial<BusinessRecord> = {}, zahlung: Partial<PaymentInfo> = {}): BusinessRecord {
  return {
    id: '42',
    reference: 'SM24-B-2026-0007',
    kind: 'bestellung',
    area: 'schluessel-nach-code',
    process: 'direktkauf',
    status: 'neu',
    createdAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    updatedAt: new Date().toISOString(),
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: {},
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
    lines: [{ kind: 'standard', productId: 'a', label: 'Artikel', details: 'Code 4711', qty: 1, unitPriceCents: 2580, totalCents: 2580, vatPercent: 19 }],
    totals: { itemsCents: 2580, shippingCents: 490, totalCents: 3070, vatCents: 490, shippingLabel: 'Brief' },
    payment: { scope: 'gesamt', amountCents: 3070, status: 'offen', checkoutSessionId: 'cs_alt', ...zahlung },
    accessTokenHash: hash,
    ...teil,
  };
}

beforeEach(() => {
  gespeichert = vorgang();
  weitere = [];
  zahlungStarten.mockReset();
  abrufen.mockReset();
  verbuchen.mockClear();
});

describe('zahlungFortsetzen', () => {
  it('startet in der Vorschau mit Verwaltung keine Zahlung und ändert nichts am Vorgang', async () => {
    const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgres://pooler/db');
    vi.stubEnv('SM24_DATA', undefined);
    vi.stubEnv('SM24_SCHAUFENSTER', '1');
    try {
      abrufen.mockResolvedValue({ id: 'cs_alt', status: 'expired', url: null });
      const vorher = gespeichert;
      expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: false, meldung: OHNE_SPEICHER });
      expect(abrufen).not.toHaveBeenCalled();
      expect(zahlungStarten).not.toHaveBeenCalled();
      expect(gespeichert).toBe(vorher);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('lehnt einen falschen Link-Schlüssel ab', async () => {
    expect(await zahlungFortsetzen({ recordId: '42', token: 'falsch' })).toMatchObject({ ok: false });
    expect(abrufen).not.toHaveBeenCalled();
  });

  it('nutzt eine offene Zahlungsseite weiter, statt eine zweite anzulegen', async () => {
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'open', url: 'https://checkout.stripe.com/c/pay/cs_alt' });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: true, url: 'https://checkout.stripe.com/c/pay/cs_alt' });
    expect(zahlungStarten).not.toHaveBeenCalled();
  });

  it('startet bei abgelaufener Bestellung eine neue Sitzung und speichert sie', async () => {
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'expired', url: null });
    zahlungStarten.mockResolvedValue({
      status: 'offen',
      checkoutSessionId: 'cs_neu',
      expiresAt: '2026-10-25T10:00:00.000Z',
      redirectUrl: 'https://checkout.stripe.com/c/pay/cs_neu',
      message: '',
    });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: true, url: 'https://checkout.stripe.com/c/pay/cs_neu' });
    expect(zahlungStarten.mock.calls[0][0]).toMatchObject({
      recordId: '42',
      reference: 'SM24-B-2026-0007',
      recordKind: 'bestellung',
      amountCents: 3070,
      accessToken: token,
      shipping: { label: 'Brief', cents: 490 },
    });
    expect(gespeichert?.payment).toMatchObject({ checkoutSessionId: 'cs_neu', expiresAt: '2026-10-25T10:00:00.000Z', status: 'offen' });
    expect(gespeichert?.timeline.at(-1)?.message).toBe('Online-Zahlung erneut gestartet.');
  });

  it('verlangt beim abgelaufenen Termin eine neue Buchung', async () => {
    gespeichert = vorgang({ kind: 'termin', reference: 'SM24-T-2026-0001', lines: undefined, totals: undefined }, { scope: 'anzahlung' });
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'expired', url: null });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({
      ok: false,
      meldung: 'Die Reservierung ist abgelaufen – bitte buchen Sie den Termin neu.',
      // Mit der alten Nummer, damit der neue Termin auf den alten verweist (E-120).
      neuBuchen: '/autoschluessel/anfrage?vorher=SM24-T-2026-0001',
    });
    expect(zahlungStarten).not.toHaveBeenCalled();
  });

  it('bietet bei einem schon bearbeiteten Termin keine Neubuchung an (E6-OPUS-04)', async () => {
    gespeichert = vorgang({ kind: 'termin', status: 'terminiert', reference: 'SM24-T-2026-0001', lines: undefined, totals: undefined }, { scope: 'anzahlung' });
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'expired', url: null });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({
      ok: false,
      meldung: 'Ihr Termin wird bereits bearbeitet. Zur Anzahlung melden wir uns bei Ihnen.',
    });
    expect(zahlungStarten).not.toHaveBeenCalled();
  });

  it('startet beim frischen Termin ohne Sitzung die Zahlung', async () => {
    gespeichert = vorgang({ kind: 'termin', lines: undefined, totals: undefined }, { scope: 'anzahlung', checkoutSessionId: undefined });
    zahlungStarten.mockResolvedValue({ status: 'offen', checkoutSessionId: 'cs_t', redirectUrl: 'https://checkout.stripe.com/c/pay/cs_t', message: '' });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toMatchObject({ ok: true });
  });

  it('meldet „bereits bezahlt“ und verbucht eine abgeschlossene Sitzung', async () => {
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'complete', payment_status: 'paid', url: null });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: false, meldung: 'Ihre Zahlung ist bereits eingegangen.' });
    expect(verbuchen).toHaveBeenCalledWith('rueckkehr:cs_alt', 'checkout.session.completed', expect.anything());

    gespeichert = vorgang({}, { status: 'bezahlt' });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: false, meldung: 'Das ist bereits bezahlt. Sie müssen nichts mehr tun.' });
  });

  it('startet nach gescheiterter Lastschrift eine neue Sitzung, statt „eingeleitet“ zu melden', async () => {
    // Stripe lässt die Sitzung nach async_payment_failed auf complete/unpaid stehen.
    gespeichert = vorgang({}, { status: 'fehlgeschlagen' });
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'complete', payment_status: 'unpaid', url: null });
    zahlungStarten.mockResolvedValue({ status: 'offen', checkoutSessionId: 'cs_neu', redirectUrl: 'https://checkout.stripe.com/c/pay/cs_neu', message: '' });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: true, url: 'https://checkout.stripe.com/c/pay/cs_neu' });
    expect(verbuchen).not.toHaveBeenCalled();
    expect(gespeichert?.payment).toMatchObject({ status: 'offen', checkoutSessionId: 'cs_neu' });

    // Ein Termin muss dagegen neu gebucht werden.
    gespeichert = vorgang({ kind: 'termin', lines: undefined, totals: undefined }, { scope: 'anzahlung', status: 'fehlgeschlagen' });
    zahlungStarten.mockClear();
    expect(await zahlungFortsetzen({ recordId: '42', token })).toMatchObject({ ok: false, neuBuchen: expect.stringMatching(/^\/autoschluessel\/anfrage(\?|$)/) });
    expect(zahlungStarten).not.toHaveBeenCalled();
  });

  it('bietet bei stornierten Vorgängen keine Zahlung an', async () => {
    gespeichert = vorgang({ status: 'storniert' });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toMatchObject({ ok: false, meldung: 'Das ist storniert. Eine Zahlung ist nicht mehr möglich.' });
    expect(abrufen).not.toHaveBeenCalled();
  });
});

describe('zahlungFortsetzen: Fotoanfrage', () => {
  const foto = (status: BusinessRecord['status']) =>
    vorgang(
      { reference: 'SM24-A-2026-0011', kind: 'anfrage', area: 'schluessel-nach-vorlage', process: 'gefuehrte-anfrage', status, lines: undefined, totals: undefined },
      { amountCents: 2490, checkoutSessionId: undefined },
    );

  it('startet nach der Freigabe die Zahlung als Anfertigung nach Vorlage', async () => {
    gespeichert = foto('freigegeben');
    zahlungStarten.mockResolvedValue({
      status: 'offen',
      checkoutSessionId: 'cs_foto',
      expiresAt: '2026-10-26T10:00:00.000Z',
      redirectUrl: 'https://checkout.stripe.com/c/pay/cs_foto',
      message: '',
    });
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({ ok: true, url: 'https://checkout.stripe.com/c/pay/cs_foto' });
    expect(zahlungStarten).toHaveBeenCalledWith(
      expect.objectContaining({ recordKind: 'anfrage', amountCents: 2490, description: 'Anfertigung Schlüssel nach Vorlage' }),
    );
    expect(gespeichert?.payment).toMatchObject({ checkoutSessionId: 'cs_foto', status: 'offen' });
  });

  it('lehnt die Zahlung ab, solange die Anfrage nicht freigegeben ist', async () => {
    for (const status of ['in-pruefung', 'wartet-auf-kunde', 'nicht-moeglich'] as const) {
      gespeichert = foto(status);
      expect(await zahlungFortsetzen({ recordId: '42', token })).toMatchObject({ ok: false, meldung: expect.stringContaining('keine Zahlung möglich') });
    }
    expect(zahlungStarten).not.toHaveBeenCalled();
  });
});

/*
 * Termin aus der Freigabe einer kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01B): „Neu buchen“ führt zurück auf
 * die Buchungsseite der Freigabe, solange deren persönlicher Link gilt (der Termin trägt denselben Link-Schlüssel),
 * sonst zum Kontakt — nie in den Assistenten.
 */
describe('zahlungFortsetzen: Termin aus einer Freigabe', () => {
  const ANFRAGE = 'SM24-A-2026-0042';

  function freigabeTermin(teil: Partial<BusinessRecord> = {}, zahlung: Partial<PaymentInfo> = {}): BusinessRecord {
    return vorgang(
      {
        kind: 'termin',
        area: 'autoschluessel',
        process: 'termin-mit-anzahlung',
        reference: 'SM24-T-2026-0005',
        lines: undefined,
        totals: undefined,
        payload: { anfrageNummer: ANFRAGE, makeSlug: 'volkswagen', modelSlug: 'golf', workingKeys: 1 },
        ...teil,
      },
      { scope: 'anzahlung', amountCents: 4_990, ...zahlung },
    );
  }

  function anfrage(teil: Partial<BusinessRecord> = {}): BusinessRecord {
    return vorgang({
      id: '7',
      kind: 'anfrage',
      area: 'autoschluessel',
      process: 'gefuehrte-anfrage',
      reference: ANFRAGE,
      status: 'freigegeben',
      lines: undefined,
      totals: undefined,
      payment: undefined,
      payload: { quelle: 'autoschluessel-anfrage' },
      terminFreigabe: { totalCents: 34_900, depositCents: 4_990, bookedReference: 'SM24-T-2026-0005' },
      ...teil,
    });
  }

  it('führt einen stornierten Termin zurück auf die Buchungsseite der Freigabe', async () => {
    gespeichert = freigabeTermin({ status: 'storniert' }, { status: 'fehlgeschlagen' });
    weitere = [anfrage()];
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({
      ok: false,
      meldung: 'Dieser Termin ist storniert.',
      neuBuchen: `/autoschluessel/termin-buchen/7?t=${encodeURIComponent(token)}`,
    });
  });

  it('führt bei abgelaufener Reservierung ebenfalls zur Freigabe, nicht in den Assistenten', async () => {
    gespeichert = freigabeTermin();
    weitere = [anfrage()];
    abrufen.mockResolvedValue({ id: 'cs_alt', status: 'expired', url: null });
    const ergebnis = await zahlungFortsetzen({ recordId: '42', token });
    expect(ergebnis).toEqual({
      ok: false,
      meldung: 'Die Reservierung ist abgelaufen – bitte buchen Sie den Termin neu.',
      neuBuchen: `/autoschluessel/termin-buchen/7?t=${encodeURIComponent(token)}`,
    });
    expect(ergebnis.neuBuchen).not.toContain('/autoschluessel/anfrage');
    expect(zahlungStarten).not.toHaveBeenCalled();
  });

  it.each([
    ['die Freigabe neu gesendet wurde (neuer Link)', () => anfrage({ accessTokenHash: createAccessToken().hash })],
    ['die Anfrage nicht mehr freigegeben ist', () => anfrage({ status: 'nicht-moeglich' })],
    ['die Anfrage fehlt', () => null],
  ])('nennt den Kontakt statt eines Links, wenn %s', async (_fall, bauen) => {
    gespeichert = freigabeTermin({ status: 'storniert' }, { status: 'fehlgeschlagen' });
    const quelle = bauen();
    weitere = quelle ? [quelle] : [];
    const ergebnis = await zahlungFortsetzen({ recordId: '42', token });
    expect(ergebnis).toMatchObject({ ok: false, kontakt: '/service-und-termin/kontakt' });
    expect(ergebnis.neuBuchen).toBeUndefined();
    expect(ergebnis.meldung).toContain('Dieser Termin ist storniert.');
    expect(ergebnis.meldung).toContain(`Der persönliche Link zur Terminbuchung Ihrer Anfrage ${ANFRAGE} gilt nicht mehr.`);
  });

  it('lässt Termine aus dem früheren Assistenten beim alten Weg', async () => {
    gespeichert = freigabeTermin({ status: 'storniert', payload: { makeSlug: 'volkswagen', modelSlug: 'golf', workingKeys: 1 } }, { status: 'fehlgeschlagen' });
    weitere = [anfrage()];
    expect(await zahlungFortsetzen({ recordId: '42', token })).toEqual({
      ok: false,
      meldung: 'Dieser Termin ist storniert.',
      neuBuchen: '/autoschluessel/anfrage?marke=volkswagen&modell=golf&vorhanden=1&vorher=SM24-T-2026-0005',
    });
  });
});
