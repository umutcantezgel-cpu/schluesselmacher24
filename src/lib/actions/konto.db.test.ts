import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { sql } from '@payloadcms/db-postgres';
import { vorgangAnlegen, type NeuerVorgang } from '@/lib/data';
import { resetRateLimits } from '@/lib/server/rate-limit';
import { startSignieren } from '@/lib/server/formular-schutz';
import { sqlDatenbank } from '@/lib/server/sql-datenbank';

/* Kundenkonto von der Anforderung bis zur Löschung, über Server-Aktionen und Seiten gegen die Testdatenbank (E-14).
 * Ersetzt sind Cookies, Weiterleitung, `after` und Resend. Erfundene Adressen je Testlauf. */

const LAUF = `ablauf${process.pid}`;
const adresse = (name: string) => `${name}.${LAUF}@example.com`;

let anschluss = '203.0.113.1';
const cookies = new Map<string, { value: string; options?: Record<string, unknown> }>();
let danach: Array<() => Promise<void>> = [];

vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': anschluss }),
  cookies: async () => ({
    get: (name: string) => cookies.get(name),
    set: (name: string, value: string, options?: Record<string, unknown>) =>
      options?.maxAge === 0 ? cookies.delete(name) : cookies.set(name, { value, options }),
  }),
}));
vi.mock('next/server', () => ({ after: (aufgabe: () => Promise<void>) => danach.push(aufgabe), connection: async () => {} }));
vi.mock('next/navigation', () => ({
  redirect: (ziel: string) => {
    throw new Error(`WEITER ${ziel}`);
  },
  notFound: () => {
    throw new Error('NICHT GEFUNDEN');
  },
  usePathname: () => '/konto',
  useRouter: () => ({}),
}));

const { kontoAbmelden, kontoAnmelden, kontoLinkAnfordern, kontoLoeschen } = await import('./konto');
const { default: AnmeldenSeite } = await import('@/app/(site)/konto/anmelden/page');
const { default: KontoVorgangSeite } = await import('@/app/(site)/konto/vorgang/[nummer]/page');
const { kontoZugang } = await import('@/app/(site)/konto/zugang');

const mails: Array<{ to: string[]; subject: string; text: string; html: string }> = [];
const protokoll: string[] = [];

beforeEach(() => {
  mails.length = 0;
  protokoll.length = 0;
  danach = [];
  cookies.clear();
  resetRateLimits();
  anschluss = `203.0.113.${Math.floor(Math.random() * 200) + 1}:${Math.random()}`;
  for (const art of ['log', 'info', 'warn', 'error'] as const) {
    vi.spyOn(console, art).mockImplementation((...teile: unknown[]) => void protokoll.push(teile.map(String).join(' ')));
  }
  vi.stubEnv('MAIL_PROVIDER', 'resend');
  vi.stubEnv('MAIL_API_KEY', 're_test');
  vi.stubEnv('MAIL_FROM_ADDRESS', 'info@schluesselmacher24.de');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (!String(url).startsWith('https://api.resend.com/')) return new Response(null, { status: 204 });
      mails.push(JSON.parse(init.body as string));
      return new Response(JSON.stringify({ id: `re_${mails.length}` }), { status: 200 });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function vorgang(email: string) {
  const jetzt = new Date().toISOString();
  return vorgangAnlegen({
    art: 'anfrage',
    jahr: 2086,
    aufbauen: (): NeuerVorgang => ({
      area: 'schluessel-nach-vorlage',
      process: 'gefuehrte-anfrage',
      status: 'neu',
      createdAt: jetzt,
      updatedAt: jetzt,
      contact: { firstName: 'Erika', lastName: 'Muster', email, phone: '0301234567', country: 'Deutschland' },
      payload: {},
      summary: [{ title: 'Anliegen', rows: [{ label: 'Thema', value: 'Testanliegen' }] }],
      uploads: [],
      internalNotes: [],
      timeline: [],
    }),
  });
}

const anfordern = (email: string, mehr: { ziel?: string; website?: string } = {}) =>
  kontoLinkAnfordern({ email, ziel: mehr.ziel, schutz: { start: startSignieren(Date.now() - 10_000), website: mehr.website ?? '' } });
const versenden = async () => {
  for (const aufgabe of danach.splice(0)) await aufgabe();
};
const formular = (felder: Record<string, string>) => {
  const daten = new FormData();
  for (const [name, wert] of Object.entries(felder)) daten.set(name, wert);
  return daten;
};
const token = (text: string) => /\/konto\/anmelden\?t=([A-Za-z0-9_-]{43})/.exec(text)?.[1] ?? '';

async function angemeldet(email: string) {
  await vorgang(email);
  await anfordern(email);
  await versenden();
  await expect(kontoAnmelden(null, formular({ t: token(mails.at(-1)!.text) }))).rejects.toThrow('WEITER /konto');
  return [...cookies.values()][0].value;
}

describe('Link anfordern', () => {
  it('antwortet mit und ohne Vorgang gleich, bevor überhaupt gesucht wird, und schreibt nur an die gespeicherte Adresse', async () => {
    await vorgang(`Erika.${LAUF}@Example.com`);
    const mit = await anfordern(`ERIKA.${LAUF}@example.com`);
    const ohne = await anfordern(adresse('niemand'));
    const bot = await anfordern(adresse('niemand'), { website: 'https://spam.example' });
    expect(mit).toEqual({ ok: true, meldung: expect.stringContaining('Gibt es zu dieser Adresse Vorgänge, schicken wir Ihnen jetzt einen Link.') });
    expect(ohne).toEqual(mit);
    expect(bot).toEqual(mit);
    expect(mails).toHaveLength(0);
    expect(danach).toHaveLength(2);
    await versenden();
    expect(mails.map((m) => m.to)).toEqual([[`Erika.${LAUF}@Example.com`]]);
  });

  it('weist ungültige Eingaben und zu schnelles Absenden ab', async () => {
    for (const email of ['', 'kein-at', `${'x'.repeat(250)}@example.com`, 7 as unknown as string]) {
      expect((await anfordern(email)).ok).toBe(false);
    }
    const schnell = await kontoLinkAnfordern({ email: adresse('schnell'), schutz: { start: startSignieren() } });
    expect(schnell).toMatchObject({ ok: false, schutzNeu: true });
    expect(danach).toHaveLength(0);
  });

  it('begrenzt je Adresse auf 5 in der Stunde und je Anschluss auf 10 in 15 Minuten', async () => {
    const jeAdresse = [];
    for (let i = 0; i < 6; i += 1) {
      anschluss = `198.51.100.${i}`;
      jeAdresse.push((await anfordern(i % 2 ? adresse('grenze') : adresse('GRENZE'))).ok);
    }
    expect(jeAdresse).toEqual([true, true, true, true, true, false]);
    anschluss = '198.51.100.77';
    const jeAnschluss = [];
    for (let i = 0; i < 11; i += 1) jeAnschluss.push((await anfordern(adresse(`viele${i}`))).ok);
    expect(jeAnschluss.lastIndexOf(true)).toBe(9);
    expect(jeAnschluss[10]).toBe(false);
  });

  it('schreibt weder Schlüssel noch Adresse ins Protokoll und vermerkt am Link nur den Versand', async () => {
    const wert = await angemeldet(adresse('protokoll'));
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ message: 'nein' }), { status: 422 })));
    await anfordern(adresse('protokoll'));
    await versenden();
    const schluessel = token(mails[0].text);
    expect(protokoll.join('\n')).toContain('[konto] Anmeldelink');
    for (const geheim of [schluessel, wert, adresse('protokoll')]) expect(protokoll.join('\n')).not.toContain(geheim);
    const { rows } = await (await sqlDatenbank()).execute(sql`SELECT * FROM "kundenlinks" WHERE "email_schluessel" = ${adresse('protokoll')} ORDER BY "id"`);
    expect(rows.map((r) => r.versand)).toEqual(['gesendet', 'fehlgeschlagen']);
    expect(JSON.stringify(rows)).not.toContain(schluessel);
  });
});

describe('Anmelden', () => {
  it('verbraucht den Link erst mit dem Knopf und setzt ein geschütztes Cookie', async () => {
    await vorgang(adresse('knopf'));
    await anfordern(adresse('knopf'));
    await versenden();
    const t = token(mails[0].text);
    for (let i = 0; i < 3; i += 1) {
      const seite = renderToStaticMarkup(await AnmeldenSeite({ searchParams: Promise.resolve({ t }) }));
      expect(seite).toContain('Jetzt anmelden');
    }
    expect(cookies.size).toBe(0);
    await expect(kontoAnmelden(null, formular({ t }))).rejects.toThrow('WEITER /konto');
    expect([...cookies.values()][0].options).toMatchObject({ httpOnly: true, sameSite: 'lax', path: '/', maxAge: 14 * 24 * 60 * 60 });
    expect(await kontoZugang()).toMatchObject({ emailSchluessel: adresse('knopf') });

    const nochmal = await kontoAnmelden(null, formular({ t }));
    const falsch = await kontoAnmelden(null, formular({ t: `${t.slice(1)}A` }));
    expect(nochmal).toEqual(falsch);
    expect(nochmal).toMatchObject({ ok: false, meldung: expect.stringContaining('gilt nicht mehr') });
  });

  it('nimmt als Ziel nur Namen aus der festen Liste', async () => {
    await vorgang(adresse('ziel'));
    for (const [ziel, erwartet] of [['https://boese.example', '/konto'], ['//boese.example', '/konto'], ['loeschen', '/konto/loeschen']]) {
      await anfordern(adresse('ziel'), { ziel });
      await versenden();
      await expect(kontoAnmelden(null, formular({ t: token(mails.at(-1)!.text) }))).rejects.toThrow(new Error(`WEITER ${erwartet}`));
    }
  });

  it('begrenzt das Einlösen je Anschluss auf 20 in 15 Minuten', async () => {
    const meldungen = [];
    for (let i = 0; i < 21; i += 1) meldungen.push((await kontoAnmelden(null, formular({ t: 'x' }))).meldung);
    expect(new Set(meldungen.slice(0, 20)).size).toBe(1);
    expect(meldungen[20]).toContain('Zu viele Anfragen');
  });
});

describe('Angemeldet', () => {
  it('zeigt den eigenen Vorgang; ein fremder und ein erfundener geben dieselbe Antwort', async () => {
    const fremd = await vorgang(adresse('andere'));
    await angemeldet(adresse('eigene'));
    const eigener = await vorgang(adresse('eigene'));
    const seite = (nummer: string) => KontoVorgangSeite({ params: Promise.resolve({ nummer }) });
    expect(renderToStaticMarkup(await seite(eigener.reference))).toContain('Testanliegen');
    await expect(seite(fremd.reference)).rejects.toThrow('NICHT GEFUNDEN');
    await expect(seite('SM24-A-2086-999999')).rejects.toThrow('NICHT GEFUNDEN');
    cookies.clear();
    await expect(seite(eigener.reference)).rejects.toThrow('WEITER /konto');
  });

  it('meldet hier oder überall ab und lässt die Anmeldung des Teams im selben Browser bestehen', async () => {
    const name = (await angemeldet(adresse('abmelden')), [...cookies.keys()][0]);
    const andereSitzung = await angemeldet(adresse('abmelden'));
    cookies.set('payload-token', { value: 'team' });
    // Die zweite Anmeldung im selben Browser hat die erste beendet; hier dritte dazu, als anderes Gerät.
    cookies.delete(name);
    await angemeldet(adresse('abmelden'));
    await expect(kontoAbmelden(null, formular({}))).rejects.toThrow('WEITER /konto?meldung=abgemeldet');
    expect([...cookies.keys()]).toEqual(['payload-token']);
    cookies.set(name, { value: andereSitzung });
    expect(await kontoZugang()).toMatchObject({ emailSchluessel: adresse('abmelden') });
    await expect(kontoAbmelden(null, formular({ umfang: 'ueberall' }))).rejects.toThrow('WEITER /konto?meldung=ueberall');
    cookies.set(name, { value: andereSitzung });
    expect(await kontoZugang()).toBe('abgemeldet');
    // Ohne gültige Anmeldung behauptet die Meldung nicht, überall abgemeldet zu haben.
    await expect(kontoAbmelden(null, formular({ umfang: 'ueberall' }))).rejects.toThrow('WEITER /konto?meldung=abgemeldet');
  });

  it('löscht das Konto nur mit Bestätigung und nur angemeldet', async () => {
    await angemeldet(adresse('weg'));
    expect(await kontoLoeschen(null, formular({}))).toMatchObject({ ok: false, meldung: expect.stringContaining('bestätigen') });
    expect(await kontoZugang()).toMatchObject({ emailSchluessel: adresse('weg') });
    const [[name, eintrag]] = [...cookies.entries()];
    await expect(kontoLoeschen(null, formular({ bestaetigt: 'ja' }))).rejects.toThrow('WEITER /konto?meldung=geloescht');
    expect(cookies.size).toBe(0);
    cookies.set(name, eintrag);
    expect(await kontoZugang()).toBe('abgemeldet');
    await expect(kontoLoeschen(null, formular({ bestaetigt: 'ja' }))).rejects.toThrow('WEITER /konto?ziel=loeschen');
  });
});
