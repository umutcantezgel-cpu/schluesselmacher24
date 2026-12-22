// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Allgemeiner Konfigurator (REQ-23): 27 mm mit Gefahrenfunktion lässt sich nicht zusammenstellen. Die Auswahl nennt das
 * Maß dann nicht, ein schon gewähltes rückt sichtbar auf das nächste; ein Link mit so einer Tür wird nicht übernommen.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: () => {}, prefetch: () => {}, replace: () => {} }),
  usePathname: () => '/gleichschliessende-zylinder/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

const { defaults } = await import('@/lib/data/defaults');
const { KURZMASS_OHNE_GEFAHRENFUNKTION } = await import('@/lib/cylinder-rules');
const { Konfigurator } = await import('./konfigurator');
const { planZuPositionen, positionenZuPlan } = await import('./kern');

const katalog = defaults.cylinderCatalog();

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  window.localStorage.clear();
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<Konfigurator catalog={katalog} />);
  });
});
afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  window.localStorage.clear();
});

const masse = () => [...behaelter.querySelectorAll('select')];
const optionen = (el: HTMLSelectElement) => [...el.options].map((o) => Number(o.value));
const text = () => (behaelter.textContent ?? '').replace(/\s+/g, ' ');
const funktion = (id: string) => behaelter.querySelector<HTMLInputElement>(`input[name^="funktion-"][value="${id}"]`)!;
function waehlen(el: HTMLSelectElement, wert: string) {
  act(() => {
    el.value = wert;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('27 mm und Gefahrenfunktion', () => {
  it('mit Standardfunktion wählbar; die Gefahrenfunktion rückt das Maß auf 30 mm und sagt es', () => {
    expect(optionen(masse()[0])).toContain(27);
    waehlen(masse()[0], '27');
    act(() => funktion('not-gefahr').click());
    expect(masse()[0].value).toBe('30');
    for (const auswahl of masse().slice(0, 2)) expect(optionen(auswahl)).not.toContain(27);
    expect(text()).toContain(KURZMASS_OHNE_GEFAHRENFUNKTION);
    expect(text()).toContain('Wir haben das Maß auf 30 mm geändert.');

    act(() => funktion('standard').click());
    expect(optionen(masse()[0])).toContain(27);
    expect(text()).not.toContain(KURZMASS_OHNE_GEFAHRENFUNKTION);
  });

  it('ein Link mit 27 mm und Gefahrenfunktion wird nicht übernommen', () => {
    const position = { uid: 'position-1', form: 'doppelzylinder' as const, measureAMm: 27, measureBMm: 35, qty: 1 };
    expect(planZuPositionen(positionenZuPlan([{ ...position, functionId: 'standard' }], 3), katalog)).not.toBeNull();
    expect(planZuPositionen(positionenZuPlan([{ ...position, functionId: 'not-gefahr' }], 3), katalog)).toBeNull();
    expect(planZuPositionen(positionenZuPlan([{ ...position, measureAMm: 35, measureBMm: 27, functionId: 'not-gefahr' }], 3), katalog)).toBeNull();
  });
});
