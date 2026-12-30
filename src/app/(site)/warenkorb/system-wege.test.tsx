// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';

/*
 * Warenkorb (A-119): Positionen BKS PZ 88 und ABUS Magtec zeigen ohne Produktfoto ihr Formbild K19 bzw. K20 mit der
 * Zeile „Symbolbild“, wie die Position „Gleichschließende Zylinder“ (K07). Leerzustand und „Weiter einkaufen“ nennen
 * BKS PZ 88 und seit A-121 auch ABUS Magtec, beide nur mit freigegebenen Preisen (V-02). Erfundene Testkörbe (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { bildAusRegister } = await import('@/bilder/register');
const { SYSTEM_BILD } = await import('@/lib/shop/kategorie-bild');
const { useCartStore } = await import('@/lib/store/cart');
const { warenkorbSymbolbilder } = await import('./symbolbilder');
const { WarenkorbAnsicht, bksWeg, magtecWeg } = await import('./warenkorb-ansicht');

const settings = defaults.settings();
const GRUPPE: SystemBestellung = {
  weg: 'sperr',
  gruppen: [
    { uid: 'g1', name: 'Haus', schluessel: 6, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, tuer: 'Haustür', menge: 1 }] },
  ],
};

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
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

/** Magtec mit Freigabe, wie nach der Bestätigung durch den Inhaber (A-202). */
const magtecFrei = (): AbusMagtecDaten => ({ ...defaults.abusMagtec(), preiseBestaetigt: true });
/** Magtec ohne Freigabe: so prüfen die BKS-Fälle den Weg allein. */
const magtecGesperrt = (): AbusMagtecDaten => ({ ...defaults.abusMagtec(), preiseBestaetigt: false });

function rendern(pz88: BksPz88Daten = defaults.bksPz88(), magtec: AbusMagtecDaten = magtecGesperrt()) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <WarenkorbAnsicht
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[]}
        registerbilder={warenkorbSymbolbilder([])}
        catalog={defaults.cylinderCatalog()}
        pz88={pz88}
        magtec={magtec}
      />,
    );
  });
}

/** Bild mit dem Alt-Text des Registereintrags und die Zeile darunter. */
function bildMitZeile(id: string) {
  const eintrag = bildAusRegister(id);
  expect(eintrag, `${id} liegt im Bildregister`).toBeDefined();
  const bild = [...behaelter.querySelectorAll('img')].find((img) => img.getAttribute('alt') === eintrag?.alt);
  return { bild, zeile: bild?.closest('figure')?.querySelector('figcaption')?.textContent };
}

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');

describe('bksWeg', () => {
  it('führt mit freigegebenen Preisen zur Systemseite, ohne Freigabe gibt es keinen Weg', () => {
    expect(bksWeg(defaults.bksPz88())).toEqual({ href: '/bks-pz-88', label: 'BKS PZ 88' });
    expect(bksWeg({ preiseBestaetigt: false })).toBeNull();
    // Ohne Feld gelten die Preise als freigegeben (preiseBestaetigt, BKS PZ 88).
    expect(bksWeg({})).not.toBeNull();
  });
});

describe('magtecWeg (A-121)', () => {
  it('führt mit freigegebenen Preisen zur Systemseite, ohne Freigabe oder ohne Daten gibt es keinen Weg', () => {
    expect(magtecWeg(magtecFrei())).toEqual({ href: '/abus-magtec', label: 'ABUS Magtec' });
    expect(magtecWeg({ preiseBestaetigt: false })).toBeNull();
    expect(magtecWeg(undefined)).toBeNull();
  });
});

describe('Warenkorb: Formbilder der Systeme (A-119)', () => {
  it('BKS PZ 88: Symbolbild K19 mit der Zeile „Symbolbild“, kein leerer Platzhalter', () => {
    useCartStore.getState().addPz88(GRUPPE, 1);
    rendern();
    const { bild, zeile } = bildMitZeile(SYSTEM_BILD['bks-pz-88']);
    expect(bild, 'Bild K19 in der Position').toBeDefined();
    expect(zeile).toBe('Symbolbild');
    expect(behaelter.querySelector('[data-bild-id]')).toBeNull();
  });

  it('ABUS Magtec: Symbolbild K20 mit der Zeile „Symbolbild“', () => {
    useCartStore.getState().addMagtec(GRUPPE, 1);
    rendern();
    const { bild, zeile } = bildMitZeile(SYSTEM_BILD['abus-magtec']);
    expect(bild, 'Bild K20 in der Position').toBeDefined();
    expect(zeile).toBe('Symbolbild');
  });

  it('ein Produktfoto der Bildstelle geht vor, dann ohne Zeile „Symbolbild“', () => {
    useCartStore.getState().addPz88(GRUPPE, 1);
    act(() => {
      wurzel = createRoot(behaelter);
      wurzel.render(
        <WarenkorbAnsicht
          shipping={settings.shipping}
          codeLines={[]}
          standardArticles={[]}
          registerbilder={warenkorbSymbolbilder([])}
          catalog={defaults.cylinderCatalog()}
          pz88={defaults.bksPz88()}
          bildstellen={{ 'bks-pz-88-produkt': { url: '/api/medien/file/test-bks.png', alt: 'Erfundenes Testfoto BKS', width: 800, height: 800 } }}
        />,
      );
    });
    const foto = [...behaelter.querySelectorAll('img')].find((img) => img.getAttribute('alt') === 'Erfundenes Testfoto BKS');
    expect(foto).toBeDefined();
    expect(foto?.closest('figure')).toBeNull();
    expect(bildMitZeile(SYSTEM_BILD['bks-pz-88']).bild).toBeUndefined();
  });
});

describe('Warenkorb: BKS PZ 88 als weiterer Weg (A-119, V-02)', () => {
  it('Leerzustand: Knopf „BKS PZ 88“ zur Systemseite neben den bisherigen Wegen', () => {
    rendern();
    expect(text()).toContain('Ihr Warenkorb ist leer');
    expect(text()).toContain('Gleichschließende Zylinder und BKS PZ 88 stellen Sie selbst zusammen.');
    const links = [...behaelter.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(expect.arrayContaining(['/schluessel-nach-code', '/gleichschliessende-zylinder', '/bks-pz-88']));
  });

  it('Leerzustand mit freigegebenem ABUS Magtec (A-121): beide Systeme im Satz und als Knopf', () => {
    rendern(defaults.bksPz88(), magtecFrei());
    expect(text()).toContain('Gleichschließende Zylinder, BKS PZ 88 und ABUS Magtec stellen Sie selbst zusammen.');
    const links = [...behaelter.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(expect.arrayContaining(['/bks-pz-88', '/abus-magtec']));
  });

  it('Leerzustand ohne freigegebene Preise: kein BKS PZ 88', () => {
    rendern({ ...defaults.bksPz88(), preiseBestaetigt: false });
    expect(text()).not.toContain('BKS PZ 88');
    expect(behaelter.querySelector('a[href="/bks-pz-88"]')).toBeNull();
  });

  it('„Weiter einkaufen“ nennt BKS PZ 88 nur mit freigegebenen Preisen', () => {
    useCartStore.getState().addPz88(GRUPPE, 1);
    rendern();
    expect(text()).toContain('Weiter einkaufen: Schlüssel nach Code, Zylinder-Konfigurator oder BKS PZ 88.');

    act(() => wurzel?.unmount());
    wurzel = null;
    rendern({ ...defaults.bksPz88(), preiseBestaetigt: false });
    expect(text()).toContain('Weiter einkaufen: Schlüssel nach Code oder Zylinder-Konfigurator.');
  });

  it('„Weiter einkaufen“ nennt mit beiden Freigaben BKS PZ 88 und ABUS Magtec (A-121)', () => {
    useCartStore.getState().addMagtec(GRUPPE, 1);
    rendern(defaults.bksPz88(), magtecFrei());
    expect(text()).toContain('Weiter einkaufen: Schlüssel nach Code, Zylinder-Konfigurator, BKS PZ 88 oder ABUS Magtec.');
  });
});
