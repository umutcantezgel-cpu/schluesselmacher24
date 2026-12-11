// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import type { CodeLine, ShopHersteller } from '@/lib/types';
import { codelinienPfad } from '@/lib/codelinie';

/* Code aus der Adresse im Browser (A-110, E1-10): `?code=` füllt das Suchfeld nach dem Hydrieren einmal,
 * die passenden Linien erscheinen. Die Seite bleibt statisch (kein useSearchParams); der Test prüft, dass
 * die Liste die Adresse selbst liest. Erfundene Testdaten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code',
  useSearchParams: () => new URLSearchParams(),
}));

const { ShopListe } = await import('./shop-liste');

const LINIEN = codeLinesJson as CodeLine[];
const linie = (id: string, felder: Partial<CodeLine> = {}): CodeLine => ({ ...LINIEN.find((l) => l.id === id)!, example: false, ...felder });
const STAMM: ShopHersteller[] = [
  { id: 'testwerk', slug: 'testwerk', name: 'Testwerk', einsatz: '', angeboten: true, reihenfolge: 10 },
  { id: 'musterbau', slug: 'musterbau', name: 'Musterbau', einsatz: '', angeboten: true, reihenfolge: 20 },
];
// Nur Musterbau hat eine Form, die zum Code 0812 passt; Testwerk nicht.
const LINIEN_TESTDATEN = [
  linie('ms-02', { manufacturerId: 'testwerk', system: 'T 1', codePattern: '^[A-Z]{2}[0-9]{2}$' }),
  linie('ms-01', { manufacturerId: 'musterbau', system: 'M 2', codePattern: '^[0-9]{4}$' }),
];

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

function rendern(lines: CodeLine[] = LINIEN_TESTDATEN) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<ShopListe lines={lines} hersteller={STAMM} />);
  });
}

const suchfeld = () => behaelter.querySelector<HTMLInputElement>('input[type="search"]')!;
const ankreuzfeld = () => behaelter.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
const knopf = (text: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.includes(text))!;
/** Die Linie ist genau einmal als Link zu ihrer Produktseite im Markup. */
const verlinkt = (line: CodeLine) => behaelter.querySelectorAll(`a[href="${codelinienPfad(line)}"]`).length;

beforeEach(() => {
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  window.history.replaceState(null, '', '/');
});

describe('Code aus der Adresse übernimmt die Liste (A-110, E1-10)', () => {
  it('ohne ?code= bleibt das Suchfeld leer und alle Linien stehen in der Hersteller-Reihenfolge', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code');
    rendern();
    expect(suchfeld().value).toBe('');
    expect(behaelter.textContent).toContain('2 Codelinien');
  });

  it('?code=0812 steht nach dem Laden im Suchfeld, und nur die passende Linie bleibt sichtbar', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code?code=0812#codelinien');
    rendern();
    expect(suchfeld().value).toBe('0812');
    // Die Codeprüfung hebt Musterbau hervor: der Hinweis zählt genau einen Treffer.
    expect(behaelter.textContent).toContain('hat die richtige Form für 1 Produkt');
    const oben = behaelter.querySelector('section[id^="hersteller-"]');
    expect(oben?.id).toBe('hersteller-musterbau');
    expect(behaelter.querySelectorAll('a[href^="/schluessel-nach-code/ms-01"]').length).toBeGreaterThan(0);
  });

  it('ein Code über 40 Zeichen wird nicht übernommen', () => {
    window.history.replaceState(null, '', `/schluessel-nach-code?code=${'A'.repeat(41)}`);
    rendern();
    expect(suchfeld().value).toBe('');
  });
});

describe('Schalter „Nur lieferbare“ blendet nicht lieferbare Linien aus (A-110, Befund Gegenprüfung)', () => {
  const LIEFERBAR = linie('ms-01', { manufacturerId: 'testwerk', system: 'A', availability: 'lieferbar' });
  const NICHT_LIEFERBAR = linie('ms-03', { manufacturerId: 'testwerk', system: 'B', availability: 'nicht-lieferbar' });
  const AUF_ANFRAGE = linie('ms-04', { manufacturerId: 'testwerk', system: 'C', availability: 'auf-anfrage' });
  const DREI = [LIEFERBAR, NICHT_LIEFERBAR, AUF_ANFRAGE];

  it('zunächst stehen alle drei Linien im Markup, das Ankreuzfeld ist leer', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code');
    rendern(DREI);
    expect(ankreuzfeld().checked).toBe(false);
    expect(behaelter.textContent).toContain('3 Codelinien');
    for (const line of DREI) expect(verlinkt(line)).toBe(1);
  });

  it('angekreuzt bleibt nur die lieferbare Linie verlinkt, und die Trefferzeile zählt „1 von 3“', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code');
    rendern(DREI);
    act(() => {
      ankreuzfeld().click();
    });
    expect(ankreuzfeld().checked).toBe(true);
    expect(behaelter.textContent).toContain('1 von 3 Codelinien');
    expect(verlinkt(LIEFERBAR)).toBe(1);
    expect(verlinkt(NICHT_LIEFERBAR)).toBe(0);
    expect(verlinkt(AUF_ANFRAGE)).toBe(0);
  });

  it('„Filter zurücksetzen“ leert das Ankreuzfeld und zeigt wieder alle „3 Codelinien“', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code');
    rendern(DREI);
    act(() => {
      ankreuzfeld().click();
    });
    act(() => {
      knopf('Filter zurücksetzen').click();
    });
    expect(ankreuzfeld().checked).toBe(false);
    expect(behaelter.textContent).toContain('3 Codelinien');
    expect(behaelter.textContent).not.toContain(' von 3 ');
    for (const line of DREI) expect(verlinkt(line)).toBe(1);
  });
});
