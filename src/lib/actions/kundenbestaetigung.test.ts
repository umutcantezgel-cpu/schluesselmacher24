import { afterEach, describe, expect, it, vi } from 'vitest';

/* Bestätigung der Ausführung (FA-KERN-04) in der Vorschau mit Verwaltung (FA-VORSCHAU-ADMIN): Der Link ändert
 * nichts am Vorgang. Datenschicht und Zählung ersetzt; erfundene Testdaten (G4). */

const daten = vi.hoisted(() => ({ getRecord: vi.fn(), vorgangAendern: vi.fn() }));

vi.mock('@/lib/server/rate-limit', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/server/rate-limit')>()),
  allowRequest: vi.fn(async () => true),
}));
vi.mock('@/lib/data', () => ({ getRecord: daten.getRecord, vorgangAendern: daten.vorgangAendern }));

const { ausfuehrungBestaetigen } = await import('./kundenbestaetigung');
const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');

afterEach(() => {
  vi.unstubAllEnvs();
  daten.getRecord.mockReset();
  daten.vorgangAendern.mockReset();
});

describe('ausfuehrungBestaetigen', () => {
  it('ändert in der Vorschau mit Verwaltung nichts und sagt es ehrlich', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgres://pooler/db');
    vi.stubEnv('SM24_DATA', undefined);
    vi.stubEnv('SM24_SCHAUFENSTER', '1');
    expect(await ausfuehrungBestaetigen({ recordId: '42', key: 'erfundener-schluessel' })).toEqual({ ok: false, meldung: OHNE_SPEICHER });
    expect(daten.getRecord).not.toHaveBeenCalled();
    expect(daten.vorgangAendern).not.toHaveBeenCalled();
  });

  it('prüft im vollen Betrieb wie bisher den Vorgang', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    vi.stubEnv('DATABASE_URL', 'postgres://pooler/db');
    vi.stubEnv('SM24_DATA', undefined);
    vi.stubEnv('SM24_SCHAUFENSTER', '0');
    daten.getRecord.mockResolvedValue(null);
    const antwort = await ausfuehrungBestaetigen({ recordId: '42', key: 'erfundener-schluessel' });
    expect(antwort.ok).toBe(false);
    expect(antwort.meldung).not.toBe(OHNE_SPEICHER);
    expect(daten.getRecord).toHaveBeenCalledWith('42');
  });
});
