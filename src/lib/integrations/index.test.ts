import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const starteCheckout = vi.fn(async () => ({ status: 'offen', redirectUrl: 'https://checkout.example.com/', message: 'offen' }));
vi.mock('./stripe', () => ({ starteCheckout: () => starteCheckout() }));

const { createPayment, paymentStatus } = await import('./index');

const AUFTRAG = {
  recordId: '1',
  reference: 'SM24-B-2026-0001',
  recordKind: 'bestellung',
  amountCents: 2490,
  scope: 'gesamt',
  description: 'Bestellung',
  accessToken: 'x',
  customerEmail: 'erika@example.com',
} as const;

beforeEach(() => {
  starteCheckout.mockClear();
  vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
  vi.stubEnv('PAYMENT_API_KEY', 'sk_test_geheim');
  vi.stubEnv('PAYMENT_WEBHOOK_SECRET', 'whsec_x');
  vi.stubEnv('DATABASE_URL', 'postgres://localhost/x');
  vi.stubEnv('SM24_DATA', '');
  vi.stubEnv('VERCEL', '1');
  vi.stubEnv('VERCEL_ENV', 'production');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('Online-Zahlung mit Testschlüssel (E-08)', () => {
  it('Produktion: nicht eingerichtet, mit Grund fürs Team und ohne den Schlüssel zu nennen', () => {
    const stand = paymentStatus();
    expect(stand).toMatchObject({ configured: false, missingEnv: [] });
    expect(stand.hinweis).toMatch(/PAYMENT_API_KEY ist ein Testschlüssel/);
    expect(JSON.stringify(stand)).not.toContain('sk_test_geheim');
  });

  it('Produktion: Der Vorgang bleibt offen, es entsteht keine Zahlungsseite', async () => {
    const ergebnis = await createPayment(AUFTRAG);
    expect(ergebnis.status).toBe('offen');
    expect(ergebnis.redirectUrl).toBeUndefined();
    expect(starteCheckout).not.toHaveBeenCalled();
  });

  it('Produktion mit Live-Schlüssel und Vorschau mit Testschlüssel: Zahlungsseite wie bisher', async () => {
    vi.stubEnv('PAYMENT_API_KEY', 'sk_live_geheim');
    expect(paymentStatus()).toMatchObject({ configured: true });
    expect(paymentStatus().hinweis).toBeUndefined();
    expect((await createPayment(AUFTRAG)).redirectUrl).toBeDefined();

    vi.stubEnv('PAYMENT_API_KEY', 'sk_test_geheim');
    vi.stubEnv('VERCEL_ENV', 'preview');
    expect(paymentStatus()).toMatchObject({ configured: true });
    expect((await createPayment(AUFTRAG)).redirectUrl).toBeDefined();
  });
});
