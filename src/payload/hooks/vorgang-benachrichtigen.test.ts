import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { einstellungenZuPayload } from '../../lib/data/payload-mapping';
import { formatCents } from '../../lib/format';
import { einstellungenMitWerkstatt } from '../../lib/rechtliches/test-hilfen';
import { hashToken } from '../../lib/server/access-token';
import { SCHLIESSANLAGE_QUELLE } from '../../lib/projektanfrage/schliessanlage-daten';
import type { Vorgaenge } from '../../payload-types';
import { SCHLIESSANLAGE_EINGABE } from '@/test/projektanfrage-eingaben';
import { bestaetigungSendenHandler } from './bestaetigung-senden';
import {
  MELDUNG_TERMIN_FREIGEGEBEN,
  MELDUNG_ZAHLUNG_EINGEGANGEN,
  SYSTEM_AENDERUNG,
  vorgangNachAenderung,
  vorgangVermerken,
  vorgangVorAenderung,
} from './vorgang-benachrichtigen';

/* Hooks und Endpunkt der Sammlung Vorgänge mit nachgebildetem `req`.
 * Resend ist über fetch ersetzt. */

const TEAM = { id: 1, email: 'mina@schluesselmacher24.de', name: 'Mina Saad', rollen: ['inhaber'] };

function doc(teil: Partial<Vorgaenge> = {}): Vorgaenge {
  return {
    id: 42,
    nummer: 'SM24-B-2026-0007',
    art: 'bestellung',
    bereich: 'schluessel-nach-code',
    prozess: 'direktkauf',
    status: 'in-pruefung',
    kundeInformieren: true,
    nachrichtAnKunde: 'Ihr Schlüssel ist unterwegs.',
    kontakt: { vorname: 'Erika', nachname: 'Muster', email: 'erika@example.org', telefon: '0301234567', land: 'Deutschland' },
    zahlung: { umfang: 'gesamt', betragCent: 3070, status: 'offen' },
    versand: { dienstleister: 'dhl', sendungsnummer: '00340434161234567890' },
    notizen: [],
    verlauf: [],
    mails: [],
    updatedAt: '2026-10-24T12:00:00.000Z',
    createdAt: '2026-10-24T10:00:00.000Z',
    ...teil,
  } as Vorgaenge;
}

const update = vi.fn();
function req(user: unknown = TEAM) {
  return {
    user,
    context: {} as Record<string, unknown>,
    routeParams: {} as Record<string, unknown>,
    payload: {
      update,
      findByID: vi.fn(),
      findGlobal: vi.fn(async () => {
        throw new Error('keine Einstellungen im Test');
      }),
      logger: { warn: vi.fn(), error: vi.fn() },
    },
  };
}

const vor = (args: Record<string, unknown>) => vorgangVorAenderung(args as never) as Partial<Vorgaenge>;
const nach = (args: Record<string, unknown>) => vorgangNachAenderung(args as never) as Promise<Vorgaenge>;

const gesendet: Array<{ an: string[]; betreff: string; schluessel?: string; text: string; anhaenge?: string[] }> = [];

beforeEach(() => {
  gesendet.length = 0;
  update.mockReset();
  update.mockImplementation(async ({ data }: { data: Partial<Vorgaenge> }) => ({ ...doc(), ...data }));
  vi.stubEnv('MAIL_PROVIDER', 'resend');
  vi.stubEnv('MAIL_API_KEY', 're_test');
  vi.stubEnv('MAIL_FROM_ADDRESS', 'info@schluesselmacher24.de');
  vi.stubEnv('VERCEL_ENV', '');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_url: string, init: RequestInit) => {
      const body = JSON.parse(init.body as string);
      gesendet.push({
        an: body.to,
        betreff: body.subject,
        schluessel: (init.headers as Record<string, string>)['Idempotency-Key'],
        text: body.text,
        anhaenge: body.attachments?.map((a: { filename: string }) => a.filename),
      });
      return new Response(JSON.stringify({ id: 're_1' }), { status: 200 });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('vorgangVorAenderung', () => {
  it('merkt einen Statuswechsel für die Mail vor, übernimmt die Nachricht und leert das Feld', () => {
    const r = req();
    const data = vor({ data: { ...doc(), status: 'versendet' }, originalDoc: doc(), operation: 'update', req: r });
    expect(data.nachrichtAnKunde).toBe('');
    expect(data.kundeInformieren).toBe(true);
    expect(r.context['sm24Vorhaben:42']).toEqual({
      statusMail: { status: 'versendet', nachricht: 'Ihr Schlüssel ist unterwegs.' },
      vertrag: true,
    });
  });

  it('schickt ohne Haken keine Mail und setzt den Haken zurück', () => {
    const r = req();
    const data = vor({ data: { ...doc(), status: 'terminiert', kundeInformieren: false }, originalDoc: doc(), operation: 'update', req: r });
    // Keine Statusmail — die Vertragsbestätigung ist Pflicht und hängt nicht am Haken.
    expect(r.context['sm24Vorhaben:42']).toEqual({ vertrag: true });
    expect(data.kundeInformieren).toBe(true);
    expect(data.nachrichtAnKunde).toBe('Ihr Schlüssel ist unterwegs.');
  });

  it('setzt bei Zahlung von Hand Datum und Notiz mit Benutzer', () => {
    const r = req();
    const data = vor({
      data: { ...doc(), zahlung: { ...doc().zahlung, status: 'bezahlt' } },
      originalDoc: doc(),
      operation: 'update',
      req: r,
    });
    expect(data.zahlung?.bezahltAm).toEqual(expect.any(String));
    expect(data.notizen?.at(-1)).toMatchObject({ von: 'team', text: expect.stringContaining('von „Offen“ auf „Bezahlt“ gesetzt (Mina Saad)') });
    expect(r.context['sm24Vorhaben:42']).toEqual({ zahlungsMail: true, vertrag: true });
  });

  it('merkt beim Stornieren die offene Checkout-Sitzung vor', () => {
    const r = req();
    const original = doc({ zahlung: { umfang: 'gesamt', betragCent: 3070, status: 'offen', checkoutSitzung: 'cs_offen' } });
    vor({ data: { ...original, status: 'storniert' }, originalDoc: original, operation: 'update', req: r });
    expect(r.context['sm24Vorhaben:42']).toMatchObject({ sitzungBeenden: 'cs_offen', statusMail: { status: 'storniert' } });
  });

  describe('veraltetes Formular', () => {
    const fehlerVon = (aufruf: () => unknown) => {
      try {
        aufruf();
      } catch (error) {
        return error as { status?: number; message: string };
      }
      return undefined;
    };

    it('dreht eine über Stripe eingegangene Zahlung nicht zurück (409)', () => {
      const gespeichert = doc({ zahlung: { umfang: 'gesamt', betragCent: 3070, status: 'bezahlt', anbieterRef: 'pi_1', bezahltAm: '2026-10-24T12:05:00.000Z' } });
      for (const status of ['offen', 'fehlgeschlagen'] as const) {
        const r = req();
        const fehler = fehlerVon(() =>
          vor({ data: { ...doc({ status: 'in-pruefung' }), zahlung: { ...doc().zahlung, status } }, originalDoc: gespeichert, operation: 'update', req: r }),
        );
        expect(fehler).toMatchObject({ status: 409, message: MELDUNG_ZAHLUNG_EINGEGANGEN });
        expect(r.context).toEqual({});
      }
      // Erstatten bleibt möglich, ebenso das Zurücksetzen einer Zahlung von Hand (ohne Stripe-Kennung).
      expect(fehlerVon(() => vor({ data: { ...gespeichert, zahlung: { ...gespeichert.zahlung, status: 'erstattet' } }, originalDoc: gespeichert, operation: 'update', req: req() }))).toBeUndefined();
      const vonHand = doc({ zahlung: { umfang: 'gesamt', betragCent: 3070, status: 'bezahlt' } });
      expect(fehlerVon(() => vor({ data: doc(), originalDoc: vonHand, operation: 'update', req: req() }))).toBeUndefined();
    });

    it('belebt einen automatisch freigegebenen Termin nicht wieder (409)', () => {
      const freigegeben = doc({ art: 'termin', status: 'storniert', zahlung: { umfang: 'anzahlung', betragCent: 6990, status: 'fehlgeschlagen' } });
      const formular = doc({ art: 'termin', status: 'neu', zahlung: { umfang: 'anzahlung', betragCent: 6990, status: 'offen' } });
      expect(fehlerVon(() => vor({ data: formular, originalDoc: freigegeben, operation: 'update', req: req() }))).toMatchObject({
        status: 409,
        message: MELDUNG_TERMIN_FREIGEGEBEN,
      });
      // Bewusst wieder aufnehmen (Zahlungsstand bleibt) geht weiter.
      const bewusst = { ...freigegeben, status: 'in-pruefung' as const };
      expect(fehlerVon(() => vor({ data: bewusst, originalDoc: freigegeben, operation: 'update', req: req() }))).toBeUndefined();
    });

    it('führt die Notizen zusammen, statt inzwischen ergänzte oder gelöschte zu verlieren', () => {
      const team = { id: 'a', am: '2026-10-24T11:00:00.000Z', von: 'team' as const, text: 'Rückruf vereinbart.' };
      const system = { id: 'b', am: '2026-10-24T12:05:00.000Z', von: 'system' as const, text: 'Streitfall eröffnet.' };
      const neu = { am: '2026-10-24T12:10:00.000Z', von: 'team' as const, text: 'Kunde informiert.' };
      const gespeichert = doc({ notizen: [team, system] });

      const data = vor({ data: { ...doc(), notizen: [team, neu] }, originalDoc: gespeichert, operation: 'update', req: req() });
      expect(data.notizen).toEqual([team, neu, { am: system.am, von: 'system', text: system.text }]);

      // Gelöschte Notizen kommen wieder; gleiche Einträge werden nicht verdoppelt.
      const geloescht = vor({ data: { ...doc(), notizen: [] }, originalDoc: gespeichert, operation: 'update', req: req() });
      expect(geloescht.notizen?.map((n) => n.text)).toEqual(['Rückruf vereinbart.', 'Streitfall eröffnet.']);
      const unveraendert = vor({ data: { ...doc(), notizen: [team, system] }, originalDoc: gespeichert, operation: 'update', req: req() });
      expect(unveraendert.notizen).toEqual([team, system]);
    });
  });

  it('greift nicht bei Änderungen ohne Benutzer oder vom Server selbst', () => {
    const ohne = req(null);
    vor({ data: { ...doc(), status: 'versendet' }, originalDoc: doc(), operation: 'update', req: ohne });
    expect(ohne.context).toEqual({});
    const system = req();
    system.context[SYSTEM_AENDERUNG] = true;
    const data = vor({ data: { ...doc(), status: 'versendet' }, originalDoc: doc(), operation: 'update', req: system });
    expect(data.nachrichtAnKunde).toBe('Ihr Schlüssel ist unterwegs.');
  });
});

describe('vorgangNachAenderung', () => {
  it('sendet die Statusmail mit Sendungsnummer und protokolliert sie als Systemänderung', async () => {
    const r = req();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'versendet', nachricht: 'Viel Freude!' } };
    let systemBeimSpeichern: unknown;
    update.mockImplementation(async ({ data, req: innen }: { data: Partial<Vorgaenge>; req: { context: Record<string, unknown> } }) => {
      systemBeimSpeichern = innen.context[SYSTEM_AENDERUNG];
      return { ...doc({ status: 'versendet' }), ...data };
    });
    const ergebnis = await nach({ doc: doc({ status: 'versendet' }), operation: 'update', req: r });

    expect(gesendet).toHaveLength(1);
    expect(gesendet[0]).toMatchObject({ an: ['erika@example.org'], betreff: 'Schlüssel nach Code: Sendung unterwegs (SM24-B-2026-0007)' });
    expect(gesendet[0].schluessel).toBe('lokal-SM24-B-2026-0007-status-versendet-2026-10-24T12:00:00.000Z');
    expect(systemBeimSpeichern).toBe(true);
    expect(r.context[SYSTEM_AENDERUNG]).toBeUndefined();
    expect(ergebnis.mails?.[0]).toMatchObject({ art: 'status', an: 'erika@example.org', ergebnis: 'gesendet', anbieterId: 're_1' });
    // Nur einmal je Speichern
    await nach({ doc: doc({ status: 'versendet' }), operation: 'update', req: r });
    expect(gesendet).toHaveLength(1);
  });

  it('schickt bei „Wartet auf Kunde“ und fehlendem Nachweis einen neuen Link zum Hochladen, sonst keinen (E-07)', async () => {
    const r = req();
    const senden = async (teil: Partial<Vorgaenge>) => {
      gesendet.length = 0;
      update.mockClear();
      r.context['sm24Vorhaben:42'] = { statusMail: { status: 'wartet-auf-kunde' } };
      await nach({ doc: doc({ status: 'wartet-auf-kunde', nachrichtAnKunde: null, ...teil }), operation: 'update', req: r });
      return { text: gesendet[0].text, daten: update.mock.calls[0][0].data as Partial<Vorgaenge> };
    };
    const mit = await senden({ nachweis: 'fehlt', zugriffsHash: 'alt' });
    const link = /\/bestellung\/42\?t=([\w-]+)/.exec(mit.text);
    expect(link).not.toBeNull();
    expect(mit.text).toContain('Nachweis hochladen');
    expect(mit.daten.zugriffsHash).toBe(hashToken(link![1]));
    expect(mit.daten.notizen?.at(-1)?.text).toContain('neuem persönlichem Link zum Hochladen des Nachweises');
    for (const nachweis of [null, 'liegt-vor', 'geprueft'] as const) {
      const ohne = await senden({ nachweis });
      expect(ohne.text, String(nachweis)).not.toMatch(/\?t=|Nachweis hochladen/);
      expect(ohne.daten.zugriffsHash, String(nachweis)).toBeUndefined();
    }
  });

  it('sendet beim Annehmen die Vertragsbestätigung genau einmal', async () => {
    const r = req();
    r.payload.findGlobal = vi.fn(async () => einstellungenZuPayload(einstellungenMitWerkstatt()) as never);
    r.context['sm24Vorhaben:42'] = { vertrag: true };
    const ergebnis = await nach({ doc: doc({ status: 'geprueft' }), operation: 'update', req: r });
    expect(gesendet).toHaveLength(1);
    expect(gesendet[0]).toMatchObject({ an: ['erika@example.org'], betreff: 'Schlüssel nach Code: Vertragsbestätigung (SM24-B-2026-0007)', schluessel: 'lokal-SM24-B-2026-0007-vertrag' });
    expect(ergebnis.mails?.[0]).toMatchObject({ art: 'vertrag', ergebnis: 'gesendet' });

    // Steht sie im Protokoll, geht sie nicht noch einmal hinaus.
    r.context['sm24Vorhaben:42'] = { vertrag: true };
    await nach({ doc: doc({ status: 'versendet', mails: ergebnis.mails }), operation: 'update', req: r });
    expect(gesendet).toHaveLength(1);
  });

  it('sendet für Anfragen keine Vertragsbestätigung', async () => {
    const r = req();
    r.payload.findGlobal = vi.fn(async () => einstellungenZuPayload(einstellungenMitWerkstatt()) as never);
    r.context['sm24Vorhaben:42'] = { vertrag: true };
    await nach({ doc: doc({ art: 'anfrage', status: 'geprueft' }), operation: 'update', req: r });
    expect(gesendet).toHaveLength(0);
    expect(update).not.toHaveBeenCalled();
  });

  it('sendet ohne Mail-Einrichtung nichts', async () => {
    vi.stubEnv('MAIL_API_KEY', '');
    const r = req();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'storniert' } };
    await nach({ doc: doc(), operation: 'update', req: r });
    expect(gesendet).toHaveLength(0);
    expect(update).not.toHaveBeenCalled();
  });
});

describe('Statusverlauf und Foto-Freigabe', () => {
  const foto = (teil: Partial<Vorgaenge> = {}) =>
    doc({
      nummer: 'SM24-A-2026-0011',
      art: 'anfrage',
      bereich: 'schluessel-nach-vorlage',
      prozess: 'gefuehrte-anfrage',
      status: 'geprueft',
      nachrichtAnKunde: null,
      zahlung: { umfang: null, betragCent: null, status: null },
      versand: null,
      freigabe: { preisCent: 2490, einsendenNoetig: true, hinweis: 'Rohling BKS.' },
      ...teil,
    } as Partial<Vorgaenge>);

  it('schreibt jeden Statuswechsel mit altem und neuem Status und Bearbeiter in die Notizen', () => {
    const data = vor({ data: { ...doc(), status: 'versendet' }, originalDoc: doc(), operation: 'update', req: req() });
    expect(data.notizen?.at(-1)).toMatchObject({
      von: 'team',
      am: expect.any(String),
      text: 'Status von „In Prüfung“ auf „Versendet“ geändert (Mina Saad).',
    });
    // Kundensichtbar in einfacher Sprache (E6-OPUS-04, E-58, G-25), mit Zeit und Team als Urheber.
    expect(data.verlauf).toEqual([{ am: expect.any(String), von: 'team', text: expect.stringMatching(/^Versendet: /) }]);
  });

  it('schreibt beim Zurücksetzen auf „Neu“ keinen Kundeneintrag, wohl aber die Notiz', () => {
    const data = vor({ data: { ...doc(), status: 'neu' }, originalDoc: doc(), operation: 'update', req: req() });
    expect(data.notizen?.at(-1)?.text).toBe('Status von „In Prüfung“ auf „Neu“ geändert (Mina Saad).');
    expect(data.verlauf).toEqual([]);
  });

  it('legt bei „Freigegeben“ mit Preis die Zahlung an und merkt die Freigabe-Mail vor', () => {
    const r = req();
    const original = foto({ zahlung: { umfang: 'gesamt', betragCent: 1990, status: 'offen', checkoutSitzung: 'cs_alt' } });
    const data = vor({ data: { ...original, status: 'freigegeben' }, originalDoc: original, operation: 'update', req: r });
    expect(data.zahlung).toMatchObject({ umfang: 'gesamt', betragCent: 2490, status: 'offen', checkoutSitzung: null, ablaufAm: null });
    expect(data.notizen?.map((n) => n.text)).toEqual([
      'Status von „Geprüft“ auf „Freigegeben“ geändert (Mina Saad).',
      `Betrag zur Freigabe von ${formatCents(1990)} auf ${formatCents(2490)} geändert (Mina Saad).`,
    ]);
    expect(data.verlauf?.at(-1)?.text).toContain('Den Auftrag erteilen Sie mit der Zahlung');
    expect(data.freigabe?.freigegebenAm).toEqual(expect.any(String));
    expect(r.context['sm24Vorhaben:42']).toEqual({ statusMail: { status: 'freigegeben' }, sitzungBeenden: 'cs_alt' });
  });

  it('schickt die Freigabe mit Zahlungslink, wenn der Preis nachgetragen wird', () => {
    const r = req();
    const original = foto({ status: 'freigegeben', freigabe: { preisCent: null, einsendenNoetig: false }, nachrichtAnKunde: 'Preis wie besprochen.' });
    const data = vor({ data: { ...original, freigabe: { preisCent: 2490, einsendenNoetig: false } }, originalDoc: original, operation: 'update', req: r });
    expect(data.zahlung).toMatchObject({ umfang: 'gesamt', betragCent: 2490, status: 'offen' });
    expect(data.nachrichtAnKunde).toBe('');
    expect(r.context['sm24Vorhaben:42']).toEqual({ statusMail: { status: 'freigegeben', nachricht: 'Preis wie besprochen.' } });

    // Unverändert gespeichert: keine zweite Zahlung, keine zweite Mail.
    const angelegt = foto({ status: 'freigegeben', zahlung: { umfang: 'gesamt', betragCent: 2490, status: 'offen' } });
    const r2 = req();
    vor({ data: { ...angelegt }, originalDoc: angelegt, operation: 'update', req: r2 });
    expect(r2.context).toEqual({});
  });

  it('setzt eine freigegebene Fotoanfrage nach Zahlung von Hand auf „In Fertigung“', () => {
    const r = req();
    const original = foto({ status: 'freigegeben', zahlung: { umfang: 'gesamt', betragCent: 2490, status: 'offen' } });
    const data = vor({ data: { ...original, zahlung: { ...original.zahlung, status: 'bezahlt' } }, originalDoc: original, operation: 'update', req: r });
    expect(data.status).toBe('in-fertigung');
    expect(data.verlauf?.at(-1)?.text).toContain('Auftrag erteilt');
    expect(data.notizen?.map((n) => n.text)).toEqual([
      'Zahlungsstand von Hand von „Offen“ auf „Bezahlt“ gesetzt (Mina Saad).',
      'Status von „Freigegeben“ auf „In Fertigung“ geändert (Mina Saad).',
    ]);
    expect(r.context['sm24Vorhaben:42']).toEqual({ zahlungsMail: true, vertrag: true });
  });

  it('sendet die Freigabe mit neuem persönlichem Zahlungslink und ersetzt den Hash erst nach dem Versand', async () => {
    vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
    vi.stubEnv('PAYMENT_API_KEY', 'sk_test_x');
    vi.stubEnv('PAYMENT_WEBHOOK_SECRET', 'whsec_x');
    const texte: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_url: string, init: RequestInit) => {
        texte.push(JSON.parse(init.body as string).text);
        return new Response(JSON.stringify({ id: 're_2' }), { status: 200 });
      }),
    );
    const r = req();
    r.payload.findGlobal = vi.fn(async () => einstellungenZuPayload(einstellungenMitWerkstatt()) as never);
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'freigegeben' } };
    const gespeichert = foto({
      status: 'freigegeben',
      zahlung: { umfang: 'gesamt', betragCent: 2490, status: 'offen' },
      zugriffsHash: 'alt',
    });
    await nach({ doc: gespeichert, operation: 'update', req: r });

    expect(texte).toHaveLength(1);
    const link = texte[0].match(/https?:\/\/\S+\/bestellung\/42\?t=([\w-]+)/);
    expect(link).not.toBeNull();
    expect(texte[0]).toContain('Werkstattweg 7');
    const daten = update.mock.calls[0][0].data as Partial<Vorgaenge>;
    expect(daten.zugriffsHash).toBe(hashToken(link![1]));
    expect(daten.mails?.[0]).toMatchObject({ art: 'freigabe', ergebnis: 'gesendet' });
    expect(daten.notizen?.at(-1)?.text).toContain('neuem persönlichem Zahlungslink');

    // Scheitert die Mail, bleibt der bisherige Link gültig.
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ name: 'validation_error' }), { status: 422 })));
    update.mockClear();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'freigegeben' } };
    await nach({ doc: gespeichert, operation: 'update', req: r });
    expect((update.mock.calls[0][0].data as Partial<Vorgaenge>).zugriffsHash).toBeUndefined();
  });

  it('sendet ohne Online-Zahlung die Freigabe ohne Link und ohne neuen Hash', async () => {
    const r = req();
    r.context['sm24Vorhaben:42'] = { statusMail: { status: 'freigegeben' } };
    await nach({ doc: foto({ status: 'freigegeben', zahlung: { umfang: 'gesamt', betragCent: 2490, status: 'offen' } }), operation: 'update', req: r });
    expect(gesendet).toHaveLength(1);
    expect(gesendet[0].betreff).toBe('Schlüssel nach Vorlage: Anfrage freigegeben (SM24-A-2026-0011)');
    expect((update.mock.calls[0][0].data as Partial<Vorgaenge>).zugriffsHash).toBeUndefined();
  });
});

describe('vorgangVermerken', () => {
  it('kennzeichnet nur den eigenen Aufruf als Systemänderung, nicht das geteilte req (Sammelbearbeitung)', async () => {
    // Bei der Sammelbearbeitung teilen sich alle Vorgänge dieses req.
    const r = req();
    r.context['sm24Vorhaben:43'] = { statusMail: { status: 'versendet' } };
    let geteiltBeimSpeichern: unknown = 'nicht gespeichert';
    let eigenerKontext: Record<string, unknown> | undefined;
    update.mockImplementation(async ({ data, req: innen }: { data: Partial<Vorgaenge>; req: { context: Record<string, unknown> } }) => {
      geteiltBeimSpeichern = r.context[SYSTEM_AENDERUNG];
      eigenerKontext = innen.context;
      // Payload ersetzt dabei den Kontext des übergebenen req (createLocalReq).
      innen.context = { ...innen.context };
      return { ...doc(), ...data };
    });

    await vorgangVermerken(r as never, 42, { mailLog: [] });
    expect(geteiltBeimSpeichern).toBeUndefined();
    expect(eigenerKontext?.[SYSTEM_AENDERUNG]).toBe(true);
    expect(eigenerKontext?.['sm24Vorhaben:43']).toEqual({ statusMail: { status: 'versendet' } });
    expect(r.context).toEqual({ 'sm24Vorhaben:43': { statusMail: { status: 'versendet' } } });
  });
});

describe('POST /api/vorgaenge/:id/bestaetigung-senden', () => {
  const aufruf = (r: ReturnType<typeof req>, id = '42') => {
    r.routeParams = { id };
    return bestaetigungSendenHandler(r as never);
  };

  it('verlangt Anmeldung und Team-Rolle', async () => {
    expect((await aufruf(req(null))).status).toBe(401);
    expect((await aufruf(req({ id: 2, email: 'x@y.de', rollen: [] }))).status).toBe(403);
  });

  it('lehnt ab, solange eine Online-Zahlung offen ist', async () => {
    const r = req();
    r.payload.findByID.mockResolvedValue(
      doc({ zahlung: { umfang: 'gesamt', betragCent: 3070, status: 'offen', checkoutSitzung: 'cs_1', ablaufAm: new Date(Date.now() + 60_000).toISOString() } }),
    );
    const response = await aufruf(r);
    expect(response.status).toBe(409);
    expect(gesendet).toHaveLength(0);
  });

  it('sendet mit neuem Link und ersetzt den Hash erst nach erfolgreichem Versand', async () => {
    const r = req();
    r.payload.findByID.mockResolvedValue(doc({ zugriffsHash: 'alt' }));
    const response = await aufruf(r);
    expect(response.status).toBe(200);
    expect(gesendet).toHaveLength(1);
    expect(gesendet[0].schluessel).toMatch(/^lokal-SM24-B-2026-0007-eingang-kunde-\d+$/);

    const daten = update.mock.calls[0][0].data as Partial<Vorgaenge>;
    expect(daten.zugriffsHash).toMatch(/^[0-9a-f]{64}$/);
    expect(daten.zugriffsHash).not.toBe('alt');
    expect(daten.mails?.[0]).toMatchObject({ art: 'eingang-kunde', ergebnis: 'gesendet' });
    expect(daten.notizen?.at(-1)?.text).toContain('erneut gesendet (Mina Saad)');
    expect(hashToken('irgendwas')).not.toBe(daten.zugriffsHash);
  });

  it('hängt bei Schließanlagen den Schließplan wieder an, sonst nichts (REQ-37)', async () => {
    const r = req();
    r.payload.findByID.mockResolvedValueOnce(
      doc({
        nummer: 'SM24-P-2026-0004',
        art: 'projekt',
        bereich: 'schliessanlagen',
        prozess: 'projektkonfigurator',
        zahlung: undefined,
        daten: { ...SCHLIESSANLAGE_EINGABE, quelle: SCHLIESSANLAGE_QUELLE },
      } as Partial<Vorgaenge>),
    );
    expect((await aufruf(r)).status).toBe(200);
    r.payload.findByID.mockResolvedValueOnce(doc());
    expect((await aufruf(r)).status).toBe(200);
    expect(gesendet.map((mail) => mail.anhaenge)).toEqual([['Schliessplan-SM24-P-2026-0004.pdf'], undefined]);
    expect(gesendet.map((mail) => mail.text.includes('Ihr Schließplan hängt als PDF an dieser E-Mail'))).toEqual([true, false]);
  });

  it('behält den alten Link, wenn die Mail scheitert', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ name: 'validation_error' }), { status: 422 })));
    const r = req();
    r.payload.findByID.mockResolvedValue(doc({ zugriffsHash: 'alt' }));
    const response = await aufruf(r);
    expect(response.status).toBe(502);
    const daten = update.mock.calls[0][0].data as Partial<Vorgaenge>;
    expect(daten.zugriffsHash).toBeUndefined();
    expect(daten.mails?.[0]).toMatchObject({ ergebnis: 'fehlgeschlagen' });
  });
});
