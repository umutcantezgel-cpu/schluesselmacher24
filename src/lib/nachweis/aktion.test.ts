import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { VorgangsAenderung } from '@/lib/data';
import { DateienNichtZugeordnetFehler } from '@/lib/data/dateien-nicht-zugeordnet';
import { createAccessToken } from '@/lib/server/access-token';
import type { BusinessRecord, UploadRef } from '@/lib/types';

import { DATEIEN_JE_VORGANG, NACHWEIS_MELDUNG, NACHWEIS_NOTIZ } from './arten';

/* Nachweis nachreichen über den persönlichen Link (E-07); Datenschicht, Ablage und Mail ersetzt, erfundene Testdaten (G4). */

const eigener = createAccessToken();
const fremder = createAccessToken();
const TOKEN = 'u'.repeat(43);
const vorgaenge = new Map<string, BusinessRecord>();
let erlaubt = true;
let ablage = true;
let fehlerBeimSpeichern: Error | null = null;
/** Ändert den Vorgang zwischen erster Prüfung und Sperre. */
let dazwischen: (() => void) | null = null;
/** Was der Server beim Hochladen gespeichert hat, je Dateikennung. */
const gespeichert = new Map<string, { kategorie: UploadRef['category']; steckplatz: UploadRef['steckplatz'] }>();
const benachrichtigt = vi.fn<(daten: { vorgang: BusinessRecord; art: string; kennung: string }) => Promise<void>>(async () => {});

vi.mock('server-only', () => ({}));
vi.mock('@/lib/server/rate-limit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/rate-limit')>()),
  allowRequest: vi.fn(async () => erlaubt),
}));
vi.mock('@/lib/integrations', () => ({ storageStatus: () => ({ configured: ablage }) }));
vi.mock('@/lib/server/kundendateien', () => ({
  kundendateienPruefen: async ({ uploads }: { uploads: Array<{ id: string; uploadToken: string }> }) =>
    uploads.map(({ id, uploadToken }) => (uploadToken === TOKEN ? (gespeichert.get(id) ?? null) : null)),
}));
vi.mock('@/lib/server/benachrichtigungen', () => ({ benachrichtigeNachweis: benachrichtigt }));
vi.mock('@/lib/data', () => ({
  getRecord: async (id: string) => vorgaenge.get(id) ?? null,
  vorgangDateienNachreichen: async (id: string, _dateien: unknown, aendern: (v: BusinessRecord) => VorgangsAenderung | null) => {
    dazwischen?.();
    const v = vorgaenge.get(id);
    const aenderung = v ? aendern(v) : null;
    if (!v || !aenderung) return null;
    if (fehlerBeimSpeichern) throw fehlerBeimSpeichern;
    vorgaenge.set(id, { ...v, ...aenderung });
    return vorgaenge.get(id)!;
  },
}));

const { nachweisNachreichen } = await import('./aktion');

function vorgang(id: string, hash: string, teil: Partial<BusinessRecord> = {}): BusinessRecord {
  return {
    id,
    reference: `SM24-A-2026-000${id}`,
    kind: 'anfrage',
    area: 'autoschluessel',
    process: 'gefuehrte-anfrage',
    status: 'neu',
    createdAt: '2026-12-22T08:00:00.000Z',
    updatedAt: '2026-12-22T08:00:00.000Z',
    contact: { firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: { quelle: 'autoschluessel-anfrage', workingKeys: 1, unterlagenNachreichen: true },
    summary: [{ title: 'Unterlagen', rows: [{ label: 'Zulassungsbescheinigung Teil I', value: 'fehlt noch' }] }],
    uploads: [],
    internalNotes: [],
    timeline: [],
    nachweis: 'fehlt',
    accessTokenHash: hash,
    ...teil,
  };
}

/** Angabe des Browsers zu einer hochgeladenen Datei; `echt` ist, was der Server dazu gespeichert hat. */
function upload(id: string, category: UploadRef['category'] = 'fahrzeugschein', steckplatz: UploadRef['steckplatz'] = 'fahrzeugschein', echt = { kategorie: category, steckplatz }) {
  gespeichert.set(id, echt);
  return { fileName: 'schein.jpg', sizeBytes: 50_000, mimeType: 'image/jpeg', category, steckplatz, storageKey: id, uploadToken: TOKEN };
}

const sende = (teil: Partial<Parameters<typeof nachweisNachreichen>[0]> = {}) =>
  nachweisNachreichen({ recordId: '1', token: eigener.token, art: 'fahrzeugschein', uploads: [upload('71')], ...teil });

beforeEach(() => {
  erlaubt = true;
  ablage = true;
  fehlerBeimSpeichern = null;
  dazwischen = null;
  gespeichert.clear();
  benachrichtigt.mockClear();
  vorgaenge.clear();
  vorgaenge.set('1', vorgang('1', eigener.hash));
  vorgaenge.set('2', vorgang('2', fremder.hash));
});

describe('nachweisNachreichen', () => {
  it('speichert den Fahrzeugschein, setzt „liegt vor“ und sagt dem Team Bescheid', async () => {
    expect(await sende()).toEqual({ ok: true, meldung: NACHWEIS_MELDUNG.gespeichert });
    const neu = vorgaenge.get('1')!;
    expect(neu.nachweis).toBe('liegt-vor');
    expect(neu.uploads).toEqual([expect.objectContaining({ category: 'fahrzeugschein', steckplatz: 'fahrzeugschein', storageKey: '71' })]);
    // Der Einmal-Schlüssel des Uploads wird nie gespeichert.
    expect(JSON.stringify(neu)).not.toContain(TOKEN);
    expect(neu.timeline.at(-1)).toMatchObject({ actor: 'kunde', message: 'Nachweis hochgeladen: Fahrzeugschein.' });
    expect(neu.internalNotes.at(-1)?.message).toBe(`${NACHWEIS_NOTIZ}Der Kunde hat hochgeladen: Fahrzeugschein (1 Datei). Bitte prüfen.`);
    expect(neu.summary[0].rows[0].value).toMatch(/^nachgereicht am /);
    expect(benachrichtigt).toHaveBeenCalledExactlyOnceWith({ vorgang: neu, art: 'Fahrzeugschein', kennung: '71' });
  });

  it('fremder, unbekannter und falscher Zugang antworten gleich und ändern nichts', async () => {
    const zugang = { ok: false, meldung: NACHWEIS_MELDUNG.zugang };
    expect(await sende({ token: fremder.token })).toEqual(zugang);
    expect(await sende({ recordId: '2' })).toEqual(zugang);
    expect(await sende({ recordId: '99' })).toEqual(zugang);
    expect(await sende({ token: 'x'.repeat(43) })).toEqual(zugang);
    expect(await sende({ token: undefined as never })).toEqual(zugang);
    expect(await sende({ art: 'gewerbeschein' })).toEqual(zugang);
    // Auch bei einem abgeschlossenen fremden Vorgang verrät die Antwort nichts über seinen Zustand.
    vorgaenge.set('2', vorgang('2', fremder.hash, { status: 'storniert' }));
    expect(await sende({ recordId: '2' })).toEqual(zugang);
    expect([...vorgaenge.values()].every((v) => v.uploads.length === 0)).toBe(true);
    expect(benachrichtigt).not.toHaveBeenCalled();
  });

  it('nimmt an einem erledigten Vorgang und nach „geprüft“ nichts mehr an', async () => {
    for (const teil of [{ status: 'storniert' }, { status: 'versendet' }, { nachweis: 'geprueft' }] as Array<Partial<BusinessRecord>>) {
      vorgaenge.set('1', vorgang('1', eigener.hash, teil));
      expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.geschlossen });
    }
    // Eine Art, die zu diesem Vorgang nicht gehört.
    vorgaenge.set('1', vorgang('1', eigener.hash));
    expect(await sende({ art: 'sicherungskarte', uploads: [upload('81', 'sicherungskarte', 'sicherungskarte'), upload('82', 'sicherungskarte', 'sicherungskarte')] })).toEqual({
      ok: false,
      meldung: NACHWEIS_MELDUNG.geschlossen,
    });
  });

  it('prüft Schlüssel und Zustand unter der Sperre noch einmal', async () => {
    dazwischen = () => vorgaenge.set('1', { ...vorgaenge.get('1')!, status: 'storniert' });
    expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.geschlossen });
    vorgaenge.set('1', vorgang('1', eigener.hash));
    dazwischen = () => vorgaenge.set('1', { ...vorgaenge.get('1')!, accessTokenHash: fremder.hash });
    expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.zugang });
    expect(benachrichtigt).not.toHaveBeenCalled();
  });

  it('verlangt eine Datei, bei der Sicherungskarte beide Seiten', async () => {
    expect(await sende({ uploads: [] })).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.auswahl });
    vorgaenge.set('1', vorgang('1', eigener.hash, { kind: 'bestellung', area: 'schluessel-nach-code', payload: { items: [{ sicherungskarte: 'unklar' }] } }));
    const seite = (id: string) => upload(id, 'sicherungskarte', 'sicherungskarte');
    expect(await sende({ art: 'sicherungskarte', uploads: [seite('81')] })).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.karte });
    // Zweimal dieselbe Datei ist keine zweite Seite.
    expect((await sende({ art: 'sicherungskarte', uploads: [seite('81'), seite('81')] })).ok).toBe(false);
    expect((await sende({ art: 'sicherungskarte', uploads: [seite('81'), seite('82')] })).ok).toBe(true);
    expect(vorgaenge.get('1')?.uploads).toHaveLength(2);
  });

  it('nimmt nur Dateien, die der Server gespeichert hat, und nur mit ihrer gespeicherten Art', async () => {
    // Der Browser nennt ein Schlüsselfoto „Fahrzeugschein“.
    const umbenannt = upload('72', 'fahrzeugschein', 'fahrzeugschein', { kategorie: 'schluesselfoto', steckplatz: 'schluessel-vorderseite' });
    expect((await sende({ uploads: [umbenannt] })).ok).toBe(false);
    // Unbekannte Kennung und falscher Einmal-Schlüssel.
    expect(await sende({ uploads: [{ ...upload('73'), storageKey: '999' }] })).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.dateien });
    expect(await sende({ uploads: [{ ...upload('73'), uploadToken: 'f'.repeat(43) }] })).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.dateien });
    // Ohne Kennung hat die Datei die Ablage nie erreicht.
    expect(await sende({ uploads: [{ fileName: 'x.jpg', sizeBytes: 1, mimeType: 'image/jpeg', category: 'fahrzeugschein' }] })).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.dateien });
    // Gehört die Datei inzwischen zu einem anderen Vorgang, scheitert die Zuordnung.
    fehlerBeimSpeichern = new DateienNichtZugeordnetFehler();
    expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.dateien });
    expect(vorgaenge.get('1')?.uploads).toEqual([]);
    expect(vorgaenge.get('1')?.nachweis).toBe('fehlt');
  });

  it('begrenzt Dateien je Absenden und je Vorgang', async () => {
    expect((await sende({ uploads: ['1', '2', '3', '4', '5'].map((id) => upload(id)) })).ok).toBe(false);
    const viele = Array.from({ length: DATEIEN_JE_VORGANG }, (_, i) => ({ ...upload(`9${i}`), id: `d${i}`, uploadedAt: '2026-12-22T08:00:00.000Z', uploadToken: undefined }));
    vorgaenge.set('1', vorgang('1', eigener.hash, { uploads: viele }));
    expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.zuViele });
  });

  it('sagt ohne Dateiablage, bei zu vielen Versuchen und bei einem Fehler, wie es weitergeht', async () => {
    const { RATE_LIMIT_MESSAGE } = await import('@/lib/server/rate-limit');
    ablage = false;
    expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.ohneAblage });
    ablage = true;
    erlaubt = false;
    expect(await sende()).toEqual({ ok: false, meldung: RATE_LIMIT_MESSAGE });
    erlaubt = true;
    const protokoll = vi.spyOn(console, 'error').mockImplementation(() => {});
    fehlerBeimSpeichern = new Error('Datenbank nicht erreichbar');
    expect(await sende()).toEqual({ ok: false, meldung: NACHWEIS_MELDUNG.fehler });
    expect(protokoll).toHaveBeenCalled();
    protokoll.mockRestore();
    expect(benachrichtigt).not.toHaveBeenCalled();
  });

  it('speichert in der Vorschau mit Verwaltung nichts', async () => {
    const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgres://pooler/db');
    vi.stubEnv('SM24_DATA', undefined);
    vi.stubEnv('SM24_SCHAUFENSTER', '1');
    try {
      expect(await sende()).toEqual({ ok: false, meldung: OHNE_SPEICHER });
    } finally {
      vi.unstubAllEnvs();
    }
    expect(vorgaenge.get('1')?.uploads).toEqual([]);
  });
});
