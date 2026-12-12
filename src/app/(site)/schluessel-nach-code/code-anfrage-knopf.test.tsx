// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CODE_ANFRAGE_PFAD } from '@/lib/wege/code-anfrage';

/* „Code anfragen“ übernimmt den Code aus der Adresse (A-111, Folgepaket): Wer über den Code-Vorschlag der Suche
 * kommt, findet den Code in der Anfrage vorbelegt. Ohne Code und auf dem Server bleibt das Ziel die Anfrage ohne
 * Vorbelegung. Erfundene Codes (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code',
  useSearchParams: () => new URLSearchParams(),
}));

const { CodeAnfrageKnopf } = await import('./code-anfrage-knopf');

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

function ziel(): string | null {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<CodeAnfrageKnopf pfeil>Code anfragen</CodeAnfrageKnopf>);
  });
  return behaelter.querySelector('a')?.getAttribute('href') ?? null;
}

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

describe('CodeAnfrageKnopf (A-111)', () => {
  it('führt ohne ?code= zur Anfrage ohne Vorbelegung', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code');
    expect(ziel()).toBe(CODE_ANFRAGE_PFAD);
  });

  it('nimmt ?code= aus der Adresse in die Anfrage mit', () => {
    window.history.replaceState(null, '', '/schluessel-nach-code?code=C214#codelinien');
    expect(ziel()).toBe(`${CODE_ANFRAGE_PFAD}&code=C214`);
    expect(behaelter.textContent).toContain('Code anfragen');
  });

  it('kodiert Sonderzeichen und lässt zu lange Codes weg', () => {
    window.history.replaceState(null, '', `/schluessel-nach-code?code=${encodeURIComponent('AB 12&x')}`);
    expect(ziel()).toBe(`${CODE_ANFRAGE_PFAD}&code=${encodeURIComponent('AB 12&x')}`);
    act(() => wurzel?.unmount());
    wurzel = null;
    window.history.replaceState(null, '', `/schluessel-nach-code?code=${'X1'.repeat(30)}`);
    expect(ziel()).toBe(CODE_ANFRAGE_PFAD);
  });

  it('liefert auf dem Server die Anfrage ohne Vorbelegung (Seite bleibt statisch)', () => {
    const html = renderToStaticMarkup(<CodeAnfrageKnopf>Code anfragen</CodeAnfrageKnopf>);
    expect(html).toContain(`href="${CODE_ANFRAGE_PFAD.replace('&', '&amp;')}"`);
  });
});
