import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAenderung } from '@/lib/data';
import { defaults } from '@/lib/data/defaults';
import { MAIL_NICHT_EINGERICHTET, MAIL_NICHT_VERSENDET } from '@/lib/mail/hinweise';
import { SCHLIESSPLAN_KOPIE_HOECHSTENS } from '@/lib/pdf/schliessplan-kopie';
import { SCHLIESSANLAGE_QUELLE } from '@/lib/projektanfrage/schliessanlage-daten';
import { ZUTRITT_QUELLE } from '@/lib/projektanfrage/zutritt';
import type { BusinessRecord, Settings } from '@/lib/types';
import { FORM, SCHLIESSANLAGE_EINGABE, SCHLIESSANLAGE_UPLOADS, ZUTRITT_EINGABE } from '@/test/projektanfrage-eingaben';

/* Benachrichtigungen mit ersetztem fetch (Resend) und ersetzter Datenschicht. */

let gespeichert: BusinessRecord;
const aenderungen: VorgangsAenderung[] = [];

const ECHTE_FIRMA: Settings = {
  ...defaults.settings(),
  company: { ...defaults.settings().company, email: 'info@schluesselmacher24.de', isPlaceholder: false },
};

vi.mock('@/lib/data', () => ({
  getSettings: async () => ECHTE_FIRMA,
  vorgangAendern: async (_id: string, aendern: (v: BusinessRecord) => VorgangsAenderung | null) => {
    const aenderung = aendern(gespeichert);
    if (aenderung) {
      aenderungen.push(aenderung);
      gespeichert = { ...gespeichert, ...aenderung };
    }
    return gespeichert;
  },
}));

// Echter Renderer; einzelne Prüfungen lassen ihn einmal scheitern oder zu viel liefern.
vi.mock('@/lib/pdf/erzeuge-pdf', async (original) => {
  const echt = await original<typeof import('@/lib/pdf/erzeuge-pdf')>();
  return { ...echt, erzeugePdf: vi.fn(echt.erzeugePdf) };
});
const { erzeugePdf } = await import('@/lib/pdf/erzeuge-pdf');

const { benachrichtigeNachweis, benachrichtigeNeuerVorgang, benachrichtigeZahlung, sendeWiderrufBetrieb, sendeWiderrufEingang } = await import(
  './benachrichtigungen'
);

function vorgang(): BusinessRecord {
  return {
    id: '42',
    reference: 'SM24-T-2026-0007',
    kind: 'termin',
    area: 'autoschluessel',
    process: 'termin-mit-anzahlung',
    status: 'neu',
    createdAt: '2026-10-24T10:00:00.000Z',
    updatedAt: '2026-10-24T10:00:00.000Z',
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: {},
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
    appointment: { date: '2026-11-02', time: '09:30', durationMinutes: 60, location: 'werkstatt' },
    payment: { scope: 'anzahlung', amountCents: 6990, status: 'offen', checkoutSessionId: 'cs_1', expiresAt: '2026-10-24T10:31:00.000Z' },
  };
}

type Aufruf = {
  an: string[];
  betreff: string;
  antwortAn?: string[];
  schluessel?: string;
  anhaenge?: Array<{ filename: string; content: string; content_type?: string }>;
  text?: string;
  html?: string;
};
const aufrufe: Aufruf[] = [];
let antworten: Array<{ status: number; body: unknown }> = [];

function fetchErsatz() {
  return vi.fn(async (_url: string, init: RequestInit) => {
    const body = JSON.parse(init.body as string);
    aufrufe.push({
      an: body.to,
      betreff: body.subject,
      antwortAn: body.reply_to,
      schluessel: (init.headers as Record<string, string>)['Idempotency-Key'],
      anhaenge: body.attachments,
      text: body.text,
      html: body.html,
    });
    const naechste = antworten.shift() ?? { status: 200, body: { id: `re_${aufrufe.length}` } };
    return new Response(JSON.stringify(naechste.body), { status: naechste.status });
  });
}

function mailEinrichten() {
  vi.stubEnv('MAIL_PROVIDER', 'resend');
  vi.stubEnv('MAIL_API_KEY', 're_test');
  vi.stubEnv('MAIL_FROM_ADDRESS', 'info@schluesselmacher24.de');
  vi.stubEnv('MAIL_TEAM_ADDRESS', 'team@schluesselmacher24.de, inhaber@schluesselmacher24.de');
  vi.stubEnv('MAIL_REPLY_TO', '');
  vi.stubEnv('VERCEL_ENV', '');
  vi.stubGlobal('fetch', fetchErsatz());
}

beforeEach(() => {
  gespeichert = vorgang();
  aenderungen.length = 0;
  aufrufe.length = 0;
  antworten = [];
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('benachrichtigeNeuerVorgang', () => {
  it('meldet ohne Einrichtung nur den Hinweis und versendet nichts', async () => {
    const fetchSpion = vi.fn();
    vi.stubGlobal('fetch', fetchSpion);
    expect(await benachrichtigeNeuerVorgang({ saved: vorgang(), token: 't', settings: ECHTE_FIRMA })).toEqual([MAIL_NICHT_EINGERICHTET]);
    expect(fetchSpion).not.toHaveBeenCalled();
    expect(aenderungen).toHaveLength(0);
  });

  it('schreibt Kunde und Betrieb an und protokolliert beide Mails am Vorgang', async () => {
    mailEinrichten();
    const hinweise = await benachrichtigeNeuerVorgang({ saved: vorgang(), token: 'tok', settings: ECHTE_FIRMA });
    expect(hinweise).toEqual([]);

    const kunde = aufrufe.find((a) => a.an.includes('erika@example.org'));
    const team = aufrufe.find((a) => a.an.includes('team@schluesselmacher24.de'));
    expect(kunde?.betreff).toBe('Autoschlüssel: Terminbuchung eingegangen (SM24-T-2026-0007)');
    expect(kunde?.antwortAn).toEqual(['info@schluesselmacher24.de']);
    expect(kunde?.schluessel).toBe('lokal-SM24-T-2026-0007-eingang-kunde');
    expect(team?.an).toEqual(['team@schluesselmacher24.de', 'inhaber@schluesselmacher24.de']);
    expect(team?.schluessel).toBe('lokal-SM24-T-2026-0007-eingang-team');
    /* G-37: Vorgangsblatt als PDF nur an den Betrieb */
    expect(kunde?.anhaenge).toBeUndefined();
    expect(team?.anhaenge).toHaveLength(1);
    expect(team?.anhaenge?.[0]).toMatchObject({ filename: 'Vorgangsblatt-SM24-T-2026-0007.pdf', content_type: 'application/pdf' });
    expect(Buffer.from(team?.anhaenge?.[0].content ?? '', 'base64').subarray(0, 5).toString('latin1')).toBe('%PDF-');
    /* Die Betriebsmail sagt, dass das Blatt anhängt (Erzeugung gelungen). */
    expect(team?.text).toContain('Das Vorgangsblatt mit allen Angaben hängt als PDF an.');
    expect(team?.text).not.toContain('konnte nicht als PDF erzeugt werden');

    expect(gespeichert.mailLog?.map((m) => [m.kind, m.result])).toEqual([
      ['eingang-kunde', 'gesendet'],
      ['eingang-team', 'gesendet'],
    ]);
    expect(gespeichert.mailLog?.[0].providerId).toMatch(/^re_/);
    expect(gespeichert.timeline.at(-1)?.message).toBe('Eingangsbestätigung per E-Mail versendet.');
  });

  it('speichert die Eingangsbestätigung im Verlauf ohne den persönlichen Link (FA-KERN-05)', async () => {
    mailEinrichten();
    await benachrichtigeNeuerVorgang({ saved: vorgang(), token: 'geheimes-token-123', settings: ECHTE_FIRMA });
    const kunde = aufrufe.find((a) => a.an.includes('erika@example.org'));
    // Hinaus geht der Link mit Token.
    expect(kunde?.text).toContain('?t=geheimes-token-123');
    const eintrag = gespeichert.mailLog?.find((m) => m.kind === 'eingang-kunde');
    expect(eintrag?.body).toBeTruthy();
    expect(eintrag?.body).not.toContain('geheimes-token-123');
    expect(eintrag?.body).not.toMatch(/[?&]t=/);
    expect(eintrag?.body).toContain('[persönlicher Link, nicht gespeichert]');
  });

  it('meldet eine gescheiterte Kundenmail als Hinweis — die Betriebsmail geht trotzdem', async () => {
    mailEinrichten();
    // Kunde zuerst gesendet: 422; Betrieb: 200
    antworten = [{ status: 422, body: { name: 'validation_error' } }];
    const hinweise = await benachrichtigeNeuerVorgang({ saved: vorgang(), token: 'tok', settings: ECHTE_FIRMA });
    expect(hinweise).toEqual([MAIL_NICHT_VERSENDET]);
    expect(gespeichert.mailLog?.find((m) => m.kind === 'eingang-kunde')).toMatchObject({ result: 'fehlgeschlagen', error: 'HTTP 422 (validation_error)' });
    expect(gespeichert.mailLog?.find((m) => m.kind === 'eingang-team')?.result).toBe('gesendet');
    expect(gespeichert.timeline).toHaveLength(0);
  });

  it('schickt ohne Team-Adresse und mit Platzhalter-Firma keine Betriebsmail', async () => {
    mailEinrichten();
    vi.stubEnv('MAIL_TEAM_ADDRESS', '');
    await benachrichtigeNeuerVorgang({ saved: vorgang(), token: 'tok', settings: defaults.settings() });
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0].antwortAn).toBeUndefined();
  });
});

describe('Schließplan-Kopie an der Eingangsbestätigung (REQ-37)', () => {
  const ANHANG_SATZ = 'Ihr Schließplan hängt als PDF an dieser E-Mail';

  /** Projektanfrage aus einem Konfigurator, mit hochgeladenen Dateien. */
  function projekt(teil: Partial<BusinessRecord> = {}): BusinessRecord {
    return {
      ...vorgang(),
      reference: 'SM24-P-2026-0004',
      kind: 'projekt',
      area: 'schliessanlagen',
      process: 'projektkonfigurator',
      payload: { ...SCHLIESSANLAGE_EINGABE, quelle: SCHLIESSANLAGE_QUELLE, bauformen: { [FORM.id]: FORM.label } },
      uploads: SCHLIESSANLAGE_UPLOADS.map((u, i) => ({ ...u, id: `datei-${i}`, uploadedAt: '2026-10-24T10:00:00.000Z' })),
      appointment: undefined,
      payment: undefined,
      ...teil,
    };
  }

  async function senden(saved: BusinessRecord) {
    mailEinrichten();
    gespeichert = saved;
    const hinweise = await benachrichtigeNeuerVorgang({ saved, token: 'tok', settings: ECHTE_FIRMA });
    const an = (adresse: string) => aufrufe.find((a) => a.an.includes(adresse))!;
    return { hinweise, kunde: an('erika@example.org'), team: an('team@schluesselmacher24.de') };
  }

  it('der Kunde bekommt genau das selbst erzeugte PDF, die Mail nennt es in HTML und Klartext', async () => {
    const { hinweise, kunde, team } = await senden(projekt());
    expect(hinweise).toEqual([]);
    // Zwei hochgeladene Dateien, aber nur ein Anhang: Hochgeladenes geht nie zurück.
    expect(kunde.anhaenge?.map((a) => [a.filename, a.content_type])).toEqual([['Schliessplan-SM24-P-2026-0004.pdf', 'application/pdf']]);
    const pdf = Buffer.from(kunde.anhaenge![0].content, 'base64');
    expect(pdf.subarray(0, 5).toString('latin1')).toBe('%PDF-');
    expect(pdf.byteLength).toBeLessThan(SCHLIESSPLAN_KOPIE_HOECHSTENS);
    for (const fassung of [kunde.text, kunde.html]) {
      expect(fassung).toContain(ANHANG_SATZ);
      // Die Bezeichnungen stehen im Anhang; „wiederholen wir nicht“ gilt nur noch für den Rest.
      expect(fassung).toContain('Hinweise und Dateinamen wiederholen wir in dieser E-Mail nicht.');
      expect(fassung).not.toContain('Bezeichnungen, Hinweise und Dateinamen');
      expect(fassung).not.toContain('Haustür Test');
    }
    // Betriebsmail wie bisher: nur das Vorgangsblatt, kein Wort zur Kopie.
    expect(team.anhaenge?.map((a) => a.filename)).toEqual(['Vorgangsblatt-SM24-P-2026-0004.pdf']);
    expect(team.text).not.toContain(ANHANG_SATZ);
    expect(gespeichert.mailLog?.map((m) => [m.kind, m.result])).toEqual([['eingang-kunde', 'gesendet'], ['eingang-team', 'gesendet']]);
  });

  it.each([
    ['scheitert das PDF', () => vi.mocked(erzeugePdf).mockRejectedValueOnce(new Error('Schrift fehlt für Haustür Test'))],
    ['wird das PDF zu groß', () => vi.mocked(erzeugePdf).mockResolvedValueOnce(Buffer.alloc(SCHLIESSPLAN_KOPIE_HOECHSTENS + 1))],
  ])('%s, geht die Mail ohne Anhang und ohne den Satz hinaus, das Protokoll ohne Kundendaten', async (_fall, stoeren) => {
    const zeilen: unknown[][] = [];
    const spione = (['error', 'warn'] as const).map((art) => vi.spyOn(console, art).mockImplementation((...teile) => void zeilen.push(teile)));
    stoeren();
    const { hinweise, kunde, team } = await senden(projekt());
    spione.forEach((spion) => spion.mockRestore());
    expect(hinweise).toEqual([]);
    expect(kunde.anhaenge).toBeUndefined();
    for (const fassung of [kunde.text, kunde.html]) {
      expect(fassung).not.toContain(ANHANG_SATZ);
      expect(fassung).toContain('Bezeichnungen, Hinweise und Dateinamen wiederholen wir in dieser E-Mail nicht.');
    }
    expect(team.anhaenge?.map((a) => a.filename)).toEqual(['Vorgangsblatt-SM24-P-2026-0004.pdf']);
    expect(zeilen).toHaveLength(1);
    expect(String(zeilen[0][0])).toContain('Schließplan-Kopie');
    expect(JSON.stringify(zeilen)).not.toMatch(/Haustür|Erika|example\.org|SM24-P/);
  });

  it.each([
    ['Zutrittslösung', { area: 'elektronische-zutrittsloesungen' as const, payload: { ...ZUTRITT_EINGABE, quelle: ZUTRITT_QUELLE } }],
    ['Anfrage mit gleicher Quelle, aber kein Projekt', { kind: 'anfrage' as const }],
    ['Projekt ohne lesbaren Plan', { payload: { quelle: SCHLIESSANLAGE_QUELLE, doors: 'kaputt' } }],
  ])('andere Vorgänge bleiben ohne Anhang: %s', async (_fall, teil) => {
    const { kunde } = await senden(projekt(teil));
    expect(kunde.anhaenge).toBeUndefined();
    expect(kunde.text).not.toContain(ANHANG_SATZ);
  });
});

describe('benachrichtigeZahlung', () => {
  it('informiert bei Zahlungseingang Kunde und Betrieb und bestätigt den Vertrag', async () => {
    mailEinrichten();
    await benachrichtigeZahlung({ vorgang: vorgang(), mail: { art: 'bezahlt' }, ereignisId: 'evt_1' });
    expect(aufrufe.map((a) => a.betreff)).toEqual([
      'Autoschlüssel: Zahlung erhalten (SM24-T-2026-0007)',
      'Autoschlüssel: Termin bezahlt (SM24-T-2026-0007)',
      'Autoschlüssel: Vertragsbestätigung (SM24-T-2026-0007)',
    ]);
    expect(aufrufe[2]).toMatchObject({ an: ['erika@example.org'], schluessel: 'lokal-SM24-T-2026-0007-vertrag' });
    expect(gespeichert.mailLog?.map((m) => m.kind)).toEqual(['zahlung-erhalten', 'zahlung-erhalten', 'vertrag']);
  });

  it('sendet die Vertragsbestätigung nur einmal', async () => {
    mailEinrichten();
    const schonBestaetigt: BusinessRecord = {
      ...vorgang(),
      mailLog: [{ kind: 'vertrag', to: 'erika@example.org', at: '2026-10-24T10:05:00.000Z', result: 'gesendet' }],
    };
    gespeichert = schonBestaetigt;
    await benachrichtigeZahlung({ vorgang: schonBestaetigt, mail: { art: 'bezahlt' }, ereignisId: 'evt_9' });
    expect(aufrufe.map((a) => a.betreff)).not.toContain('Autoschlüssel: Vertragsbestätigung (SM24-T-2026-0007)');
    expect(gespeichert.mailLog?.filter((m) => m.kind === 'vertrag')).toHaveLength(1);
  });

  it('meldet einen verfallenen Termin dem Kunden und empfiehlt dem Team einen Rückruf', async () => {
    mailEinrichten();
    await benachrichtigeZahlung({ vorgang: vorgang(), mail: { art: 'nicht-abgeschlossen', terminFreigegeben: true }, ereignisId: 'evt_2' });
    expect(aufrufe).toHaveLength(2);
    expect(aufrufe[0].an).toEqual(['erika@example.org']);
    expect(aufrufe[0].schluessel).toBe('lokal-SM24-T-2026-0007-zahlung-nicht-abgeschlossen-evt_2');
    expect(aufrufe[1]).toMatchObject({
      an: ['team@schluesselmacher24.de', 'inhaber@schluesselmacher24.de'],
      betreff: 'Autoschlüssel: Rückruf empfohlen, Anzahlung nicht eingegangen (SM24-T-2026-0007)',
      schluessel: 'lokal-SM24-T-2026-0007-team-hinweis-rueckruf',
    });
    expect(gespeichert.mailLog?.map((m) => m.kind)).toEqual(['zahlung-nicht-abgeschlossen', 'team-hinweis']);
  });

  it('meldet dem Team eine ausgebliebene Anzahlung zu einem bleibenden Termin, ohne Mail an den Kunden (E-60)', async () => {
    mailEinrichten();
    await benachrichtigeZahlung({ vorgang: vorgang(), mail: { art: 'team-anzahlung-offen' }, ereignisId: 'evt_4' });
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0]).toMatchObject({
      an: ['team@schluesselmacher24.de', 'inhaber@schluesselmacher24.de'],
      betreff: 'Autoschlüssel: Anzahlung nicht eingegangen, Termin bleibt (SM24-T-2026-0007)',
      schluessel: 'lokal-SM24-T-2026-0007-team-hinweis-anzahlung-offen:evt_4',
    });
    expect(gespeichert.mailLog?.map((m) => m.kind)).toEqual(['team-hinweis']);
  });

  it('empfiehlt keinen Rückruf, solange der Termin bestehen bleibt', async () => {
    mailEinrichten();
    await benachrichtigeZahlung({ vorgang: vorgang(), mail: { art: 'nicht-abgeschlossen', terminFreigegeben: false }, ereignisId: 'evt_3' });
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0].an).toEqual(['erika@example.org']);
  });
});

describe('benachrichtigeNachweis (E-07)', () => {
  it('sagt dem Team mit Link ins Backend Bescheid, ohne Dateinamen, und protokolliert die Mail', async () => {
    mailEinrichten();
    await benachrichtigeNachweis({ vorgang: vorgang(), art: 'Fahrzeugschein', kennung: '71' });
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0].an).toEqual(['team@schluesselmacher24.de', 'inhaber@schluesselmacher24.de']);
    expect(aufrufe[0].betreff).toBe('Autoschlüssel: Nachweis hochgeladen, bitte prüfen (SM24-T-2026-0007)');
    expect(aufrufe[0].schluessel).toBe('lokal-SM24-T-2026-0007-team-hinweis-nachweis:71');
    expect(aufrufe[0].text).toContain('Nachweis: Fahrzeugschein');
    expect(aufrufe[0].text).toContain('/admin/collections/vorgaenge/42');
    expect(aufrufe[0].text).not.toMatch(/\?t=/);
    expect(gespeichert.mailLog?.map((m) => [m.kind, m.result])).toEqual([['team-hinweis', 'gesendet']]);
  });

  it('versendet ohne Einrichtung nichts', async () => {
    const fetchSpion = vi.fn();
    vi.stubGlobal('fetch', fetchSpion);
    await benachrichtigeNachweis({ vorgang: vorgang(), art: 'Fahrzeugschein', kennung: '71' });
    expect(fetchSpion).not.toHaveBeenCalled();
  });
});

describe('sendeWiderrufEingang', () => {
  it('liefert das Ergebnis für die Ablage', async () => {
    mailEinrichten();
    const eintrag = await sendeWiderrufEingang({ an: 'erika@example.org', name: 'Erika Muster', eingegangenAm: '2026-10-24T10:00:00.000Z', vorgangsnummer: 'SM24-B-2026-0001' });
    expect(eintrag).toMatchObject({ kind: 'widerruf', to: 'erika@example.org', result: 'gesendet' });
    expect(aufrufe[0].betreff).toBe('Widerruf: Eingang Ihrer Widerrufserklärung (SM24-B-2026-0001)');
  });

  it('meldet ohne Einrichtung „nicht eingerichtet“', async () => {
    const eintrag = await sendeWiderrufEingang({ an: 'erika@example.org', name: 'Erika Muster', eingegangenAm: '2026-10-24T10:00:00.000Z' });
    expect(eintrag.result).toBe('nicht-eingerichtet');
  });
});

describe('sendeWiderrufBetrieb', () => {
  it('meldet den Widerruf an die Team-Adresse mit Link ins Backend', async () => {
    mailEinrichten();
    const eintrag = await sendeWiderrufBetrieb({
      widerrufId: 7,
      name: 'Erika Muster',
      email: 'erika@example.org',
      vorgangsnummer: 'SM24-B-2026-0042',
      eingegangenAm: '2026-10-24T12:30:05.000Z',
      zugeordnet: true,
      angaben: 'Bestellung vom 20.10.',
      settings: ECHTE_FIRMA,
    });
    expect(eintrag).toMatchObject({ kind: 'widerruf', result: 'gesendet' });
    expect(aufrufe).toHaveLength(1);
    expect(aufrufe[0]).toMatchObject({
      an: ['team@schluesselmacher24.de', 'inhaber@schluesselmacher24.de'],
      betreff: 'Widerruf eingegangen (SM24-B-2026-0042)',
    });
  });

  it('versendet ohne Einrichtung nichts', async () => {
    const fetchSpion = vi.fn();
    vi.stubGlobal('fetch', fetchSpion);
    expect(
      await sendeWiderrufBetrieb({ widerrufId: 1, name: 'A', email: 'a@example.org', eingegangenAm: '2026-10-24T12:30:05.000Z', zugeordnet: false }),
    ).toBeNull();
    expect(fetchSpion).not.toHaveBeenCalled();
  });
});
