// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Zahlarten nur mit Freischaltung (REQ-50): Ohne vollständige Stripe-Anbindung nennt keine Seite im Kaufweg eine
 * Online-Zahlart; PayPal und Klarna erscheinen nur, wenn sie in PAYMENT_METHODS stehen. Geprüft von der Umgebung bis
 * zum sichtbaren Text, mit erfundenen Schlüsseln (G3, G4); nichts wird gesendet. Dazu DHL in der Kasse (REQ-49).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/kasse',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/actions/orders', () => ({ submitOrder: vi.fn() }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => defaults.settings(),
    getCodeLines: async () => [],
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    getBildstellen: async () => ({}),
    getRubriken: async () => [],
  };
});

const { ZAHLART_TEXTE, ZAHLUNG_OHNE_ONLINE } = await import('@/lib/rechtliches/zahlarten');
const { useCartStore } = await import('@/lib/store/cart');
const { default: KassePage } = await import('./page');
const { default: WarenkorbPage } = await import('../warenkorb/page');
const { default: ZahlungPage } = await import('../kundenservice/zahlung/page');
const { default: FragenPage } = await import('../kundenservice/haeufige-fragen/page');
const { default: VersandPage } = await import('../rechtliches/versand-und-zahlung/page');

const SEITEN = {
  kasse: KassePage,
  warenkorb: WarenkorbPage,
  zahlung: ZahlungPage,
  fragen: FragenPage,
  versand: VersandPage,
};

/** Vollständige Anbindung mit erfundenen Werten; `methoden` leer heißt: keine Zahlart eigens freigeschaltet. */
function stripe(methoden: string) {
  vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
  vi.stubEnv('PAYMENT_API_KEY', 'sk_test_erfunden');
  vi.stubEnv('PAYMENT_WEBHOOK_SECRET', 'whsec_erfunden');
  vi.stubEnv('PAYMENT_METHODS', methoden);
  vi.stubEnv('DATABASE_URL', 'postgres://localhost/erfunden');
  vi.stubEnv('SM24_DATA', '');
}

/** Sichtbarer Text der Seite im Browser, mit einer Position BKS PZ 88 im Warenkorb. */
async function text(seite: keyof typeof SEITEN): Promise<string> {
  const element = await SEITEN[seite]();
  const behaelter = document.createElement('div');
  const wurzel = createRoot(behaelter);
  await act(async () => wurzel.render(element));
  const ergebnis = behaelter.textContent ?? '';
  act(() => wurzel.unmount());
  return ergebnis;
}

beforeEach(() => {
  window.localStorage.clear();
  useCartStore.getState().clear();
  useCartStore.getState().addPz88(
    { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, menge: 1, schluessel: 3 }] },
    2990,
  );
  for (const name of ['PAYMENT_PROVIDER', 'PAYMENT_API_KEY', 'PAYMENT_WEBHOOK_SECRET', 'PAYMENT_METHODS']) vi.stubEnv(name, '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  useCartStore.getState().clear();
});

const ONLINE_ZAHLART = /PayPal|Klarna|Kredit- und Debitkarte|Apple Pay|Google Pay|SEPA/;

describe('Zahlarten im Kaufweg (REQ-50)', () => {
  it.each(Object.keys(SEITEN) as (keyof typeof SEITEN)[])('%s: ohne Stripe-Konfiguration keine Online-Zahlart', async (seite) => {
    const inhalt = await text(seite);
    expect(inhalt).not.toMatch(ONLINE_ZAHLART);
    expect(inhalt).not.toContain('Stripe');
    expect(inhalt).not.toContain('Online bezahlen mit');
  });

  it('eine halbe Konfiguration reicht nicht: Zahlarten allein schalten nichts frei', async () => {
    vi.stubEnv('PAYMENT_METHODS', 'card,paypal,klarna');
    expect(await text('kasse')).not.toMatch(ONLINE_ZAHLART);
    vi.stubEnv('PAYMENT_PROVIDER', 'stripe');
    vi.stubEnv('PAYMENT_API_KEY', 'sk_test_erfunden');
    expect(await text('zahlung')).toContain(ZAHLUNG_OHNE_ONLINE);
    expect(await text('kasse')).not.toMatch(ONLINE_ZAHLART);
  });

  it.each(Object.keys(SEITEN) as (keyof typeof SEITEN)[])('%s: PayPal und Klarna nur mit Freischaltung', async (seite) => {
    stripe('');
    const nurKarte = await text(seite);
    expect(nurKarte).toContain(ZAHLART_TEXTE.card);
    expect(nurKarte).not.toMatch(/paypal|klarna/i);

    stripe('card,paypal');
    const mitPaypal = await text(seite);
    expect(mitPaypal).toContain('PayPal');
    expect(mitPaypal).not.toMatch(/klarna/i);

    stripe('card,paypal,klarna');
    expect(await text(seite)).toContain('Klarna');
  });
});

describe('Kasse: Versandpartner DHL (REQ-49)', () => {
  const DHL_SATZ = 'Wir versenden Ihre Bestellung mit DHL.';

  it('steht bei einer Lieferung über dem Bestellknopf, bei Abholung und ohne Versandart nicht', async () => {
    expect(await text('kasse')).not.toContain(DHL_SATZ);

    useCartStore.getState().setShipping('paket-versichert');
    const lieferung = await text('kasse');
    expect(lieferung).toContain(DHL_SATZ);
    expect(lieferung.indexOf(DHL_SATZ)).toBeLessThan(lieferung.indexOf('Zahlungspflichtig bestellen'));

    useCartStore.getState().setShipping('abholung');
    expect(await text('kasse')).not.toContain(DHL_SATZ);
  });
});
