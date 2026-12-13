// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import type { CodeLine, ShopHersteller } from '@/lib/types';

/* Umschalter Liste/Galerie und Sortierung in der Codelinien-Liste (M3-T02, M3-T03). Erfundene Testdaten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code',
  useSearchParams: () => new URLSearchParams(),
}));

const { ShopListe } = await import('./shop-liste');

const LINIEN = codeLinesJson as CodeLine[];
const STAMM: ShopHersteller[] = [
  { id: 'testwerk', slug: 'testwerk', name: 'Testwerk', einsatz: '', angeboten: true, reihenfolge: 10 },
  { id: 'musterbau', slug: 'musterbau', name: 'Musterbau', einsatz: '', angeboten: true, reihenfolge: 20 },
];
const linie = (id: string, felder: Partial<CodeLine>): CodeLine => ({ ...LINIEN.find((l) => l.id === id)!, example: false, ...felder });
const TESTDATEN = [
  linie('ms-01', { manufacturerId: 'testwerk', system: 'T 1', name: 'Zylinder Zeta', availability: 'lieferbar', priceCents: 1290 }),
  linie('ms-02', { manufacturerId: 'musterbau', system: 'M 2', name: 'Briefkasten Alpha', availability: 'auf-anfrage' }),
];

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

const knopf = (text: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim() === text)!;
const auswahl = () => [...behaelter.querySelectorAll('select')].find((s) => [...s.options].some((o) => o.value === 'empfohlen'))!;
const titel = () => [...behaelter.querySelectorAll('a[href^="/schluessel-nach-code/"]')]
  .map((a) => a.textContent ?? '')
  .filter((t) => t.includes('Zeta') || t.includes('Alpha'));

beforeEach(() => {
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<ShopListe lines={TESTDATEN} hersteller={STAMM} />);
  });
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
});

describe('Ansicht und Sortierung der Trefferliste', () => {
  it('startet als Liste; Galerie zeigt Kacheln mit Hersteller und System, Liste bleibt umschaltbar', () => {
    expect(knopf('Liste').getAttribute('aria-pressed')).toBe('true');
    expect(behaelter.textContent).not.toContain('Testwerk · System T 1');
    act(() => knopf('Galerie').click());
    expect(knopf('Galerie').getAttribute('aria-pressed')).toBe('true');
    expect(behaelter.textContent).toContain('Testwerk · System T 1');
    expect(behaelter.textContent).toMatch(/12,90\s€/);
    act(() => knopf('Liste').click());
    expect(behaelter.textContent).not.toContain('Testwerk · System T 1');
  });

  it('ohne Anlagedatum kein „Neueste zuerst“; Name A–Z hebt die Gruppen auf', () => {
    const select = auswahl();
    expect([...select.options].map((o) => o.textContent)).toEqual(['Empfohlen', 'Name A–Z', 'Hersteller A–Z']);
    // Empfohlen: Testwerk zuerst (Reihenfolge der Stammliste)
    expect(titel()[0]).toContain('Zeta');
    act(() => {
      select.value = 'name';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(titel()[0]).toContain('Alpha');
    expect(behaelter.querySelector('nav[aria-label="Hersteller"]')).toBeNull();
  });
});
