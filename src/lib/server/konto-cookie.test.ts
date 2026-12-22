import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* Cookie des Kundenkontos (E-14): alle Schutzmerkmale in der Produktion, Ausweichname nur lokal. */

const glas = vi.hoisted(() => ({ set: vi.fn(), get: vi.fn() }));
vi.mock('next/headers', () => ({ cookies: async () => glas }));

const { kontoCookieLesen, kontoCookieLoeschen, kontoCookieName, kontoCookieSetzen } = await import('./konto-cookie');

beforeEach(() => {
  for (const name of ['VERCEL', 'VERCEL_ENV', 'SM24_DATA', 'DATABASE_URL']) vi.stubEnv(name, undefined);
  glas.set.mockReset();
  glas.get.mockReset();
});
afterEach(() => vi.unstubAllEnvs());

describe('Cookie des Kundenkontos', () => {
  it.each(['production', 'preview'])('auf Vercel (%s): __Host-, Secure, HttpOnly, SameSite=Lax, Pfad /, ohne Domain, 14 Tage', async (umgebung) => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', umgebung);
    await kontoCookieSetzen('wert');
    expect(glas.set).toHaveBeenCalledExactlyOnceWith('__Host-sm24-kunde', 'wert', {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 14 * 24 * 60 * 60,
    });
    // Der lokale Name zählt hier nicht, auch wenn der Browser ihn mitschickt.
    await kontoCookieLesen();
    expect(glas.get.mock.calls).toEqual([['__Host-sm24-kunde']]);
  });

  it('lokal ohne HTTPS: anderer Name ohne Secure, sonst gleich geschützt', async () => {
    expect(kontoCookieName()).toBe('sm24-kunde-lokal');
    await kontoCookieSetzen('wert');
    expect(glas.set.mock.calls[0][2]).toMatchObject({ httpOnly: true, secure: false, sameSite: 'lax', path: '/' });
  });

  it('löscht mit denselben Merkmalen, sonst nimmt der Browser ein __Host-Cookie nicht zurück', async () => {
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('VERCEL_ENV', 'production');
    await kontoCookieLoeschen();
    expect(glas.set).toHaveBeenCalledExactlyOnceWith('__Host-sm24-kunde', '', expect.objectContaining({ secure: true, path: '/', maxAge: 0 }));
  });
});
