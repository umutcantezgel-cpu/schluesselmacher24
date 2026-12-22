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
const submitOrder = vi.hoisted(() => vi.fn());
vi.mock('@/lib/actions/orders', () => ({ submitOrder }));
// Ohne Startzeitpunkt wartet der Formularschutz beim Absenden nicht.
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => Promise.reject(new Error('Attrappe')) }));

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
    { weg: 'einzel', zylinder: [{ uid: 'z', ausfuehrung: 'doppel-gf-beidseitig', aussenMm: 31, innenMm: 31, menge: 1, schluessel: 3 }] },
    3490,
  );
  return zeigen(nimmtAn);
}

/** Kasse mit dem aktuellen Korb. */
function zeigen(nimmtAn?: boolean) {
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

/* Die Schublade führt direkt zur Kasse: Eine gesperrte Position steht vor dem Ausfüllen da (REQ-18, REQ-24). */
describe('/kasse: gesperrte Position im Korb', () => {
  const hinweis = () => [...behaelter.querySelectorAll('[role="note"]')].find((n) => n.textContent?.includes('Eine Position ist so nicht bestellbar'));

  it('nennt sie vor den Kontaktdaten und führt in den Warenkorb', () => {
    useCartStore.getState().addCylinderOrder(
      { items: [{ uid: 'z', form: 'doppelzylinder', measureAMm: 27, measureBMm: 30, functionId: 'standard', qty: 1 }], keyCount: 3, extraIds: [], expandable: false, herstellerAngabe: 'ABUS' },
      5100,
    );
    const text = zeigen(true);
    expect(hinweis()?.querySelector('a[href="/warenkorb"]')).not.toBeNull();
    expect(text.indexOf('Eine Position ist so nicht bestellbar')).toBeLessThan(text.indexOf('Kontaktdaten'));
  });

  it('bestellbare Positionen bleiben ohne Hinweis', () => {
    kasse(true);
    expect(hinweis()).toBeUndefined();
  });
});

/* Maße prüfen (REQ-34): freiwilliges Kästchen nur bei Zylindern nach Maß. Gesendet wird an eine Attrappe (G5). */
describe('/kasse: Maße noch einmal prüfen', () => {
  const kaestchen = () => {
    const label = [...behaelter.querySelectorAll('label')].find((l) => l.textContent?.includes('Bitte sofort bearbeiten.'));
    return label?.querySelector<HTMLInputElement>('input[type="checkbox"]') ?? null;
  };
  const feld = (name: string, wert: string) => {
    const label = [...behaelter.querySelectorAll('label')].find((l) => l.textContent?.startsWith(name))!;
    const eingabe = behaelter.querySelector<HTMLInputElement>(`#${CSS.escape(label.htmlFor)}`)!;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(eingabe, wert);
      eingabe.dispatchEvent(new Event('input', { bubbles: true }));
    });
  };
  const senden = () =>
    act(async () => {
      behaelter.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
  async function absenden() {
    act(() => useCartStore.getState().setShipping('paket-versichert'));
    for (const [name, wert] of [
      ['Vorname', 'Erika'],
      ['Nachname', 'Muster'],
      ['E-Mail', 'erika@example.org'],
      ['Telefon', '0301234567'],
      ['Straße', 'Musterweg 1'],
      ['Postleitzahl', '35576'],
      ['Ort', 'Wetzlar'],
    ]) feld(name, wert);
    // Nur die Pflichtbestätigungen, nicht das freiwillige Kästchen.
    act(() => {
      for (const box of behaelter.querySelectorAll<HTMLInputElement>('[aria-describedby="bestaetigung-fehler"]')) box.click();
    });
    await senden();
  }

  beforeEach(() => {
    submitOrder.mockReset().mockResolvedValue({ ok: false, error: 'Attrappe', notices: [] });
  });

  it('steht bei Zylindern nach Maß da, ist nicht vorausgewählt und nennt die 48 Stunden', () => {
    const text = kasse(true).replace(/\u00a0/g, ' ');
    expect(text).toContain('Maße noch einmal prüfen (freiwillig)');
    expect(text).toContain('Bitte prüfen Sie Ihre Maße innerhalb von 48 Stunden, falls etwas zu ändern ist.');
    expect(kaestchen()?.checked).toBe(false);
  });

  it('fehlt bei Lagerware nach Größe', () => {
    useCartStore.getState().addStandard({ productId: 'lager', variantId: 'v', label: 'Testlagerware', shippingClass: 'zylinder', qty: 1, unitPriceCents: 2290 });
    expect(zeigen(true)).not.toContain('Maße noch einmal prüfen');
    expect(kaestchen()).toBeNull();
  });

  it('blockiert das Absenden nicht: ohne Häkchen geht „abwarten“ mit, mit Häkchen „sofort“', async () => {
    kasse(true);
    await absenden();
    expect(submitOrder).toHaveBeenCalledTimes(1);
    expect(submitOrder.mock.calls[0][0]).toMatchObject({ massePruefung: 'abwarten', acceptedTerms: true, acceptedCustomMade: true });
    act(() => kaestchen()!.click());
    await senden();
    expect(submitOrder.mock.calls[1][0]).toMatchObject({ massePruefung: 'sofort' });
  });
});
