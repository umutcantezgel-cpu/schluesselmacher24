// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Warenkorbseite (A-119): „Passend dazu“ führt zuerst die Wege in den Warenkorb, und im Schaufenster steht vor dem
 * Weg zur Kasse der Hinweis im Wortlaut der Ablehnung (V-10). Daten aus den Vorgaben, Abweichungen erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand = vi.hoisted(() => ({ annehmen: true, artikel: [] as unknown[] }));

vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenvorgaengeAnnehmen: () => zustand.annehmen,
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => defaults.settings(),
    getCodeLines: async () => [],
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : zustand.artikel),
    getBksPz88: async () => defaults.bksPz88(),
    getAbusMagtec: async () => defaults.abusMagtec(),
    getBildstellen: async () => ({}),
  };
});

const { OHNE_SPEICHER } = await import('@/lib/server/ohne-speicher');
const { PZ88_POSITION } = await import('@/lib/bks-pz88/kern');
const { OHNE_ANNAHME_TITEL } = await import('@/components/shop/ohne-annahme-hinweis');
const { CODE_ANFRAGE_PFAD } = await import('@/lib/wege/code-anfrage');
const { bildAusRegister } = await import('@/bilder/register');
const { BKS_PZ88_ARTIKEL_ID, FESTARTIKEL } = await import('@/lib/festartikel');
const { useCartStore } = await import('@/lib/store/cart');
const { default: Seite } = await import('./page');

/** Ziele der Liste „Passend dazu“ in ihrer Reihenfolge. */
function passendDazu(html: string): string[] {
  const start = html.indexOf('Passend dazu');
  expect(start).toBeGreaterThan(-1);
  return [...html.slice(start).matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
}

beforeEach(() => {
  zustand.annehmen = true;
  zustand.artikel = [];
});

describe('/warenkorb: „Passend dazu“ (REQ-36)', () => {
  it('nennt die Zylinderwege, danach Schlüssel nach Code; Schließanlagen haben keinen Warenkorb', async () => {
    const ziele = passendDazu(renderToStaticMarkup(await Seite()));
    expect(ziele.slice(0, 4)).toEqual([
      PZ88_POSITION.einzel.konfigurator,
      PZ88_POSITION.sperr.konfigurator,
      '/gleichschliessende-zylinder/konfigurator',
      CODE_ANFRAGE_PFAD,
    ]);
    expect(ziele.filter((ziel) => ziel.startsWith('/schliessanlagen'))).toEqual([]);
  });
});

describe('/warenkorb: Hinweis vor dem Absenden im Schaufenster (A-119, V-10)', () => {
  it('nimmt die Seite nichts an, steht der Hinweis mit dem Wortlaut der Ablehnung über dem Warenkorb', async () => {
    zustand.annehmen = false;
    const html = renderToStaticMarkup(await Seite());
    expect(html).toContain(OHNE_ANNAHME_TITEL);
    expect(html).toContain(OHNE_SPEICHER);
    expect(html.indexOf(OHNE_SPEICHER)).toBeLessThan(html.indexOf('Passend dazu'));
  });

  it('im vollen Betrieb ohne Hinweis', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain(OHNE_ANNAHME_TITEL);
    expect(html).not.toContain(OHNE_SPEICHER);
  });
});

describe('/warenkorb: Symbolbilder der Positionen (M-2112c)', () => {
  it('die Seite reicht dem Warenkorb die Bilder aus dem Register: kein grauer Platzhalter', async () => {
    const pz88 = FESTARTIKEL.find((a) => a.id === BKS_PZ88_ARTIKEL_ID)!;
    const variante = pz88.varianten![0];
    zustand.artikel = [pz88];
    const korb = useCartStore.getState();
    korb.addStandard({ productId: pz88.id, variantId: variante.id, label: pz88.name, shippingClass: pz88.shippingClass, qty: 1, unitPriceCents: variante.priceCents });
    korb.addCylinderOrder({ items: [{ uid: 'z-1', form: 'doppelzylinder', measureAMm: 30, measureBMm: 30, qty: 2 }], keyCount: 3, extraIds: [], expandable: false }, 4900);
    const gruppe = { uid: 'g1', name: 'Haus', schluessel: 6, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, tuer: 'Haustür', menge: 1 }] };
    korb.addPz88({ weg: 'sperr', gruppen: [gruppe] }, 1);
    korb.addMagtec({ weg: 'sperr', gruppen: [gruppe] }, 1);

    const behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    const wurzel = createRoot(behaelter);
    const seite = await Seite();
    act(() => wurzel.render(seite));

    const alt = [...behaelter.querySelectorAll('img')].map((img) => img.getAttribute('alt'));
    for (const id of [pz88.image.bildId!, 'K07', 'K19', 'K20']) expect(alt, id).toContain(bildAusRegister(id)!.alt);
    expect(behaelter.querySelector('[data-bild-id]')).toBeNull();

    act(() => wurzel.unmount());
    behaelter.remove();
    korb.clear();
  });
});
