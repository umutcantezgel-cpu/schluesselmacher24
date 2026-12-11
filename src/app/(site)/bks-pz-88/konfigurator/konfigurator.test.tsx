// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Konfiguratoren BKS PZ 88 im DOM (Paket B28-PZ88-01): Zylinder und Gruppen anlegen, Live-Preis, erst die
 * vollständige Übersicht und dann „In den Warenkorb“. Die Position im Warenkorb trägt die Zusammenstellung
 * und den Preis aus der Preisliste.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/bks-pz-88',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { formatCents } = await import('@/lib/format');
const { useCartStore } = await import('@/lib/store/cart');
const { SperrKonfigurator } = await import('./sperr');
const { EinzelKonfigurator } = await import('./einzel');

const daten = defaults.bksPz88();
const messhilfe = defaults.cylinderCatalog().measuringInfo;

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.history.replaceState(null, '');
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  useCartStore.getState().clear();
  push.mockClear();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  window.localStorage.clear();
});

function rendern(element: React.ReactElement) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(element);
  });
}

const leer = (s: string | null | undefined) => (s ?? '').replace(/\s+/g, ' ').trim();
const euro = (cents: number) => leer(formatCents(cents));

function knopf(name: string): HTMLButtonElement {
  const k = [...behaelter.querySelectorAll('button')].find((b) => leer(b.textContent) === name);
  if (!k) throw new Error(`Knopf „${name}“ fehlt`);
  return k;
}

function klicken(el: HTMLElement, mal = 1) {
  for (let i = 0; i < mal; i += 1) {
    act(() => {
      el.click();
    });
  }
}

const text = () => leer(behaelter.textContent);

describe('Sperrschließung', () => {
  it('Gruppe mit 2 Zylindern und 5 Schlüsseln, zweite Gruppe, Übersicht, dann Warenkorb', () => {
    rendern(<SperrKonfigurator daten={daten} messhilfe={messhilfe} />);
    expect(text()).toContain('Schließgruppe 1');
    // Der einzige Zylinder ist zum Bearbeiten offen.
    expect(text()).toContain('Maße dieses Zylinders');

    klicken(knopf('Schlüssel für Schließgruppe 1 erhöhen'), 2);
    klicken(knopf('Stückzahl Schließgruppe 1 · Zylinder 1 erhöhen'));
    // 2 × 29,90 € + 2 × 14,90 € für die zwei zusätzlichen Schlüssel der Gruppe
    expect(text()).toContain(euro(2 * 2990 + 2 * 1490));

    klicken(knopf('Weitere Schließgruppe anlegen'));
    expect(text()).toContain('Schließgruppe 2');
    expect(text()).toContain(euro(2 * 2990 + 2 * 1490 + 2990));

    // Erst die vollständige Übersicht, dann der Warenkorb.
    expect(() => knopf('In den Warenkorb')).toThrow();
    klicken(knopf('Weiter'));
    expect(text()).toContain('Schließgruppe: Schließgruppe 1');
    expect(text()).toContain('Schließgruppe: Schließgruppe 2');
    expect(text()).toContain('BKS-Servicetyp 8890');
    expect(text()).toContain('Lieferung ohne Sicherungskarte');
    expect(text()).toContain('Bruttopreis inkl. 19 % USt., zzgl. Versand.');

    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    expect(position.kind).toBe('bks-pz88');
    if (position.kind !== 'bks-pz88') return;
    expect(position.unitPriceCents).toBe(2 * 2990 + 2 * 1490 + 2990);
    expect(position.bestellung.weg).toBe('sperr');
    if (position.bestellung.weg !== 'sperr') return;
    expect(position.bestellung.gruppen.map((g) => [g.schluessel, g.zylinder.length])).toEqual([
      [5, 1],
      [3, 1],
    ]);
    expect(push).toHaveBeenCalledWith('/warenkorb');
  });
});

describe('Einzelschließung', () => {
  it('Schlüssel je Zylinder, Halbzylinder ohne Innenmaß, Übersicht, dann Warenkorb', () => {
    rendern(<EinzelKonfigurator daten={daten} messhilfe={messhilfe} />);
    klicken(knopf('Schlüssel für Zylinder 1 erhöhen'));
    expect(text()).toContain(euro(2990 + 1490));

    // Zweiter Zylinder, umgestellt auf den Halbzylinder: nur ein Maß, kein Innenmaß.
    klicken(knopf('Weiteren Zylinder hinzufügen'));
    const halb = [...behaelter.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
      (i) => i.value === 'halbzylinder' && i.name.includes('zylinder-2'),
    );
    if (!halb) throw new Error('Auswahl Halbzylinder fehlt');
    klicken(halb);
    expect(text()).toContain('Maß A (Schlüsselseite)');
    expect(text()).toContain(euro(2990 + 1490 + 1990));

    klicken(knopf('Weiter'));
    expect(text()).toContain('Halbzylinder, Standard · BKS-Servicetyp 8891 · 31 mm (Schlüsselseite)');
    klicken(knopf('In den Warenkorb'));
    const [position] = useCartStore.getState().items;
    if (position?.kind !== 'bks-pz88' || position.bestellung.weg !== 'einzel') throw new Error('Position fehlt');
    expect(position.unitPriceCents).toBe(2990 + 1490 + 1990);
    expect(position.bestellung.zylinder[1]).not.toHaveProperty('innenMm');
    expect(position.bestellung.zylinder.map((z) => z.schluessel)).toEqual([4, 3]);
  });
});
