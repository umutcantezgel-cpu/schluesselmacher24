// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/* Wahl von BKS im allgemeinen Konfigurator (E-03): Verweis mit Knopf auf den eigenen Konfigurator, die Wahl bleibt möglich. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { systemeFuerSperrschliessung } = await import('@/lib/konfigurator');
const { Konfigurator } = await import('./konfigurator');

const SYSTEME = systemeFuerSperrschliessung(defaults.hersteller());
const BKS_KATALOG = {
  id: 'bks', name: 'BKS', active: true, description: '', surchargeCentsPerCylinder: 0, forms: [], components: [],
};

let behaelter: HTMLDivElement;
let wurzel: Root;

function zeigen(manufacturers = defaults.cylinderCatalog().manufacturers) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Konfigurator catalog={{ ...defaults.cylinderCatalog(), manufacturers }} systeme={SYSTEME} bksAbCents={1234} />);
  });
}
beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});
afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  window.localStorage.clear();
});

const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const verweis = () => behaelter.querySelector<HTMLAnchorElement>('a[href="/bks-pz-88/gleichschliessend"]');
const weiter = () => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Weiter')!;
const waehlen = (wert: string) => act(() => behaelter.querySelector<HTMLInputElement>(`input[name="hersteller"][value="${wert}"]`)!.click());

describe('Verweis auf BKS PZ 88', () => {
  it('erscheint in der angesagten Zeile erst nach der Wahl von BKS; die Wahl bleibt möglich', () => {
    zeigen();
    expect(verweis()).toBeNull();
    waehlen(SYSTEME.find((s) => s.name === 'BKS')!.id);
    expect(verweis()?.closest('[aria-live="polite"]')).not.toBeNull();
    expect(text()).toContain('Ein Zylinder kostet ab 12,34 €.');
    // Die Auswahl bleibt möglich: Der nächste Schritt ist offen.
    expect(weiter().disabled).toBe(false);
    act(() => weiter().click());
    expect(text()).toContain('Weitere Tür hinzufügen');
    expect(verweis()).toBeNull();
  });

  it('gilt auch, wenn der Zylinderkatalog BKS mit eigener Preisregel führt', () => {
    zeigen([BKS_KATALOG]);
    waehlen('bks');
    expect(verweis()).not.toBeNull();
    waehlen('bks');
    expect(weiter().disabled).toBe(false);
  });

  it('bei ABUS und ohne Vorgabe steht kein Verweis', () => {
    zeigen();
    waehlen(SYSTEME.find((s) => s.name === 'BKS')!.id);
    waehlen(SYSTEME.find((s) => s.name === 'ABUS')!.id);
    expect(verweis()).toBeNull();
  });
});
