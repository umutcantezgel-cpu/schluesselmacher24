// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Kasse im Schaufenster (A-119, V-10): Die Seite lehnt jede Bestellung beim Absenden mit OHNE_SPEICHER ab. Das steht
 * jetzt vorher über der Kasse, mit Anruf und E-Mail als Weg. Der Satz „Sie können trotzdem bestellen“ zur fehlenden
 * Online-Zahlung entfällt dann, weil er nicht stimmt. Absenden, Prüfungen und Zahlung bleiben unverändert (G8, G9).
 * Erfundener Testkorb (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/kasse',
  useSearchParams: () => new URLSearchParams(),
}));

// Server-Aktion: Die Kasse rendert nur; gesendet wird hier nichts.
vi.mock('@/lib/actions/orders', () => ({ submitOrder: vi.fn() }));

const zustand = vi.hoisted(() => ({ annehmen: true }));

vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenvorgaengeAnnehmen: () => zustand.annehmen,
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => defaults.settings(),
    getCodeLines: async () => [],
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
  };
});

const { defaults } = await import('@/lib/data/defaults');
const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');
const { OHNE_ANNAHME_TITEL } = await import('@/components/shop/ohne-annahme-hinweis');
const { useCartStore } = await import('@/lib/store/cart');
const { KasseFormular } = await import('./kasse-formular');
const { default: Seite } = await import('./page');

const ZAHLUNG_FEHLT = 'Online bezahlen geht zurzeit nicht';

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  zustand.annehmen = true;
  window.localStorage.clear();
  useCartStore.getState().clear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  useCartStore.getState().clear();
});

/** Kasse mit einer Position BKS PZ 88 im Browser, wie nach dem Hydrieren. */
function kasse(nimmtAn: boolean | undefined) {
  useCartStore.getState().addPz88(
    { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-standard', aussenMm: 31, innenMm: 31, menge: 1, schluessel: 3 }] },
    2990,
  );
  const settings = defaults.settings();
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <KasseFormular
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
        paymentConfigured={false}
        zahlarten={null}
        {...(nimmtAn === undefined ? {} : { nimmtAn })}
      />,
    );
  });
  return behaelter.textContent ?? '';
}

describe('/kasse: Hinweis vor dem Absenden (A-119, V-10)', () => {
  it('nimmt die Seite nichts an, steht der Hinweis im Wortlaut der Ablehnung über der Kasse', async () => {
    zustand.annehmen = false;
    const html = renderToStaticMarkup(await Seite());
    expect(html).toContain(OHNE_ANNAHME_TITEL);
    expect(html).toContain(OHNE_SPEICHER);
    expect(html.indexOf(OHNE_SPEICHER)).toBeLessThan(html.indexOf('Rechtliche Hinweise'));
  });

  it('im vollen Betrieb ohne Hinweis', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain(OHNE_ANNAHME_TITEL);
    expect(html).not.toContain(OHNE_SPEICHER);
  });

  it('ohne Annahme entfällt der Satz „Sie können trotzdem bestellen“; Knopf und Pflichtangaben bleiben', () => {
    const text = kasse(false);
    expect(text).not.toContain(ZAHLUNG_FEHLT);
    expect(text).not.toContain('Sie können trotzdem bestellen');
    expect(text).toContain('Zahlungspflichtig bestellen');
    expect(text).toContain('Mit * gekennzeichnete Felder sind Pflichtangaben.');
  });

  it('im vollen Betrieb und ohne Angabe bleibt der Hinweis zur fehlenden Online-Zahlung wie bisher', () => {
    expect(kasse(true)).toContain(ZAHLUNG_FEHLT);
    act(() => wurzel?.unmount());
    wurzel = null;
    useCartStore.getState().clear();
    expect(kasse(undefined)).toContain(ZAHLUNG_FEHLT);
  });
});
