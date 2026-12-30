// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { SystemBestellung } from '@/lib/zylindersystem/typen';

/*
 * Warenkorb mit einer Position ABUS Magtec (Paket B28-MAGTEC-01): Preis aus den Daten statt aus dem
 * Browser, alle Zylinder mit Maßen und Schlüsseln, Versandklasse wie Zylinder. Solange die Preise in
 * Abstimmung sind, sperrt eine solche Position den Weg zur Kasse; mit freigegebenen Preisen nicht.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/warenkorb',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { availableShipping } = await import('@/lib/pricing');
const { useCartStore } = await import('@/lib/store/cart');
const { WarenkorbAnsicht } = await import('./warenkorb-ansicht');

const settings = defaults.settings();
const GLEICH: SystemBestellung = {
  weg: 'sperr',
  gruppen: [
    { uid: 'g1', name: 'Haus', schluessel: 8, zylinder: [{ uid: 'z1', ausfuehrung: 'doppel-standard', aussenMm: 30, innenMm: 30, tuer: 'Haustür', menge: 2 }] },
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

function rendern(bestaetigt: boolean | null) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(
      <WarenkorbAnsicht
        shipping={settings.shipping}
        codeLines={[]}
        standardArticles={[]}
        catalog={defaults.cylinderCatalog()}
        pz88={defaults.bksPz88()}
        magtec={bestaetigt === null ? undefined : { ...defaults.abusMagtec(), preiseBestaetigt: bestaetigt }}
      />,
    );
  });
}

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const euro = (cents: number) => formatCents(cents).replace(/\s+/g, ' ');

describe('Warenkorb mit ABUS Magtec', () => {
  it('mit freigegebenen Preisen: Zusammenstellung mit dem Preis aus den Daten, Weg zur Kasse offen', () => {
    useCartStore.getState().addMagtec(GLEICH, 1);
    rendern(true);
    expect(text()).toContain('ABUS Magtec 1500 Sperrschließung');
    expect(text()).toContain('2 Zylinder · alle mit demselben Schlüssel · 8 Schlüssel');
    expect(text()).toContain('Haus · Haustür');
    expect(text()).toContain('außen 30 mm / innen 30 mm');
    expect(text()).toContain('8 für alle Zylinder: 6 enthalten, 2 zusätzlich');
    expect(text()).toContain(euro(2 * 4490 + 2 * 890));
    expect(text()).not.toContain('Servicetyp');
    expect(behaelter.querySelector('a[href="/abus-magtec/sperrschliessung"]')).not.toBeNull();
    expect(behaelter.querySelector('a[href="/kasse"]')).not.toBeNull();
  });

  it('Preise in Abstimmung: die Position sperrt den Weg zur Kasse und nennt die Anfrage', () => {
    useCartStore.getState().addMagtec(GLEICH, 1);
    rendern(false);
    expect(text()).toContain('Diese Zusammenstellung ist so nicht bestellbar: Die Preise für ABUS Magtec sind noch in Abstimmung');
    expect(text()).toContain('kostenlose Anfrage');
    expect(behaelter.querySelector('a[href="/kasse"]')).toBeNull();
  });

  it('28 mm und andere Sondermaße sperren die Kasse und nennen die Anfrage, das Maß bleibt stehen (A-202)', () => {
    if (GLEICH.weg !== 'sperr') throw new Error('Testkorb');
    const [gruppe] = GLEICH.gruppen;
    useCartStore.getState().addMagtec(
      { weg: 'sperr', gruppen: [{ ...gruppe, zylinder: [{ ...gruppe.zylinder[0], ausfuehrung: 'doppel-ng', aussenMm: 28, innenMm: 32 }] }] },
      1,
    );
    rendern(true);
    expect(text()).toContain('Für Sondermaße (28/32) nennen wir den Preis auf Anfrage.');
    expect(text()).toContain('außen 28 mm / innen 32 mm');
    expect(behaelter.querySelector('a[href="/kasse"]')).toBeNull();
  });

  it('Knaufzylinder 30/55 und 55/30 stehen im Warenkorb genau so, mit dem Modell im Namen (Abnahmepunkt 04, A-202)', () => {
    if (GLEICH.weg !== 'sperr') throw new Error('Testkorb');
    const [gruppe] = GLEICH.gruppen;
    const knauf = (uid: string, aussenMm: number, innenMm: number) => ({ ...gruppe.zylinder[0], uid, ausfuehrung: 'knauf', aussenMm, innenMm, tuer: `Tür ${uid}`, menge: 1 });
    useCartStore.getState().addMagtec({ weg: 'sperr', modell: 'magtec-2500', gruppen: [{ ...gruppe, zylinder: [knauf('1', 30, 55), knauf('2', 55, 30)] }] }, 1);
    rendern(true);
    expect(text()).toContain('ABUS Magtec 2500 Sperrschließung');
    expect(text()).toContain('außen 30 mm / innen 55 mm');
    expect(text()).toContain('außen 55 mm / innen 30 mm');
    expect(text()).toContain(euro(2 * (5490 + 5 * 390) + 2 * 890));
  });

  it('ohne Daten des Systems ist die Position nicht bestellbar', () => {
    useCartStore.getState().addMagtec(GLEICH, 1);
    rendern(null);
    expect(text()).toContain('Die Angaben zu diesem System sind gerade nicht verfügbar.');
    expect(behaelter.querySelector('a[href="/kasse"]')).toBeNull();
  });

  it('Versandklasse wie Zylinder', () => {
    const item = { kind: 'abus-magtec' as const, uid: 'm', bestellung: GLEICH, unitPriceCents: 0, qty: 1 as const };
    const zylinder = { kind: 'zylinder-schliessung' as const, uid: 'z', unitPriceCents: 0, qty: 1 as const, draft: { items: [], keyCount: 3, extraIds: [], expandable: false } };
    expect(availableShipping([item], settings.shipping).map((s) => s.id)).toEqual(availableShipping([zylinder], settings.shipping).map((s) => s.id));
  });
});
