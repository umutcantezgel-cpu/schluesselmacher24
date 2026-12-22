import { sql } from '@payloadcms/db-postgres';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { LINK_GUELTIG_MS, SITZUNG_MS } from '@/lib/konto/regeln';

import { linkAnlegen, linkEinloesen, sitzungBeenden } from './konto';
import { kundenkontoAufraeumen } from './konto-aufraeumen';
import { sqlDatenbank } from './sql-datenbank';

/* Täglicher Lauf zum Kundenkonto gegen die Testdatenbank (E-14). Eigenes Jahr (2087), Resend ist ersetzt. */

const LAUF = new Date('2087-06-15T02:17:00.000Z');
const TAG = 24 * 60 * 60 * 1000;
const adresse = (name: string) => `${name}.frist${process.pid}@example.com`;
let mails: Array<{ to: string[]; text: string }> = [];
let antwort = 200;

beforeEach(async () => {
  mails = [];
  antwort = 200;
  vi.stubEnv('MAIL_PROVIDER', 'resend');
  vi.stubEnv('MAIL_API_KEY', 're_test');
  vi.stubEnv('MAIL_FROM_ADDRESS', 'info@schluesselmacher24.de');
  vi.stubGlobal(
    'fetch',
    vi.fn(async (url: string, init: RequestInit) => {
      if (!String(url).startsWith('https://api.resend.com/')) return new Response(null, { status: 204 });
      if (antwort === 200) mails.push(JSON.parse(init.body as string));
      return new Response(JSON.stringify({ id: 're_1' }), { status: antwort });
    }),
  );
  // Nur die Konten dieses Tests zählen.
  const db = await sqlDatenbank();
  await db.execute(sql`DELETE FROM "kundensitzungen"`);
  await db.execute(sql`DELETE FROM "kundenlinks"`);
  await db.execute(sql`DELETE FROM "kunden"`);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function konto(name: string, tageHer: number) {
  const am = new Date(LAUF.getTime() - tageHer * TAG);
  const { token } = await linkAnlegen(adresse(name), 'uebersicht', am);
  return (await linkEinloesen(token, am))!.sitzung;
}
const konten = async () =>
  (await (await sqlDatenbank()).execute(sql`SELECT "email", "erinnert_am" FROM "kunden" ORDER BY "email"`)).rows;

describe('kundenkontoAufraeumen', () => {
  it('löscht abgelaufene Links und Anmeldungen und lässt gültige stehen', async () => {
    await linkAnlegen(adresse('alt'), 'uebersicht', new Date(LAUF.getTime() - LINK_GUELTIG_MS));
    await linkAnlegen(adresse('frisch'), 'uebersicht', new Date(LAUF.getTime() - LINK_GUELTIG_MS + 60_000));
    await konto('abgelaufen', SITZUNG_MS / TAG);
    await sitzungBeenden(await konto('abgemeldet', 1), LAUF);
    await konto('angemeldet', 1);
    // Drei Links stammen aus den Anmeldungen und sind ebenfalls abgelaufen.
    expect(await kundenkontoAufraeumen(LAUF)).toEqual({ links: 4, anmeldungen: 2, konten: 0, erinnert: 0, fehlgeschlagen: 0 });
    expect(await konten()).toHaveLength(3);
  });

  it('erinnert 30 Tage vorher genau einmal und löscht nach 12 Monaten ohne Anmeldung', async () => {
    await konto('aktiv', 300);
    await konto('bald', 340);
    await konto('vorbei', 366);
    const erster = await kundenkontoAufraeumen(LAUF);
    expect(erster).toMatchObject({ konten: 1, erinnert: 1, fehlgeschlagen: 0 });
    expect(mails.map((m) => m.to)).toEqual([[adresse('bald')]]);
    // Letzte Anmeldung 340 Tage vor dem 15.06.2087 = 10.07.2086, Löschung ein Jahr danach.
    expect(mails[0].text).toContain('10.07.2086');
    expect(mails[0].text).toContain('10.07.2087');
    expect((await konten()).map((k) => k.email)).toEqual([adresse('aktiv'), adresse('bald')]);

    expect(await kundenkontoAufraeumen(new Date(LAUF.getTime() + TAG))).toMatchObject({ konten: 0, erinnert: 0 });
    expect(mails).toHaveLength(1);
    // Eine Anmeldung setzt die Frist und die Erinnerung zurück.
    await konto('bald', -2);
    expect((await konten())[1].erinnert_am).toBeNull();
    expect(await kundenkontoAufraeumen(new Date(LAUF.getTime() + 60 * TAG))).toMatchObject({ konten: 0, erinnert: 1 });
    expect((await konten()).map((k) => k.email)).toEqual([adresse('aktiv'), adresse('bald')]);
  });

  it('versucht eine gescheiterte Erinnerung am nächsten Tag wieder und meldet sie', async () => {
    const fehler = vi.spyOn(console, 'error').mockImplementation(() => {});
    await konto('bald', 340);
    antwort = 422;
    expect(await kundenkontoAufraeumen(LAUF)).toMatchObject({ erinnert: 0, fehlgeschlagen: 1 });
    expect(JSON.stringify(fehler.mock.calls)).not.toContain(adresse('bald'));
    antwort = 200;
    expect(await kundenkontoAufraeumen(new Date(LAUF.getTime() + TAG))).toMatchObject({ erinnert: 1, fehlgeschlagen: 0 });
  });

  it('schickt keine Erinnerung, wenn das Konto abgeschaltet ist, räumt aber weiter auf', async () => {
    vi.stubEnv('SM24_KUNDENKONTO', 'aus');
    await konto('bald', 340);
    await konto('vorbei', 366);
    expect(await kundenkontoAufraeumen(LAUF)).toMatchObject({ konten: 1, erinnert: 0 });
    expect(mails).toHaveLength(0);
  });
});
