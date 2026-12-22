// @vitest-environment happy-dom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Vorgangsnummer } from './vorgangsnummer';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/* Erfundene Nummer (G4). */
const NUMMER = 'SM24-A-2026-0042';

describe('Vorgangsnummer kopieren (REQ-11)', () => {
  let ansicht: HTMLElement;
  let wurzel: Root;

  /** Zwischenablage des Browsers; `undefined` steht für eine Seite ohne sichere Verbindung. */
  const zwischenablage = (wert: Partial<Clipboard> | undefined) =>
    vi.stubGlobal('navigator', { ...globalThis.navigator, clipboard: wert });
  const status = () => ansicht.querySelector('[role="status"]');
  const kopieren = () =>
    act(async () => {
      [...ansicht.querySelectorAll('button')].find((b) => b.textContent === 'Nummer kopieren')?.click();
    });

  beforeEach(() => {
    ansicht = document.createElement('div');
    document.body.appendChild(ansicht);
    wurzel = createRoot(ansicht);
    act(() => wurzel.render(createElement(Vorgangsnummer, { reference: NUMMER }, createElement('a', { href: '/' }, 'Stand ansehen'))));
  });

  afterEach(() => {
    act(() => wurzel.unmount());
    ansicht.remove();
    vi.unstubAllGlobals();
  });

  it('kopiert genau die Nummer und meldet es Vorleseprogrammen', async () => {
    const writeText = vi.fn(async () => {});
    zwischenablage({ writeText });
    // Der Platz der Meldung steht schon vorher da, sonst sagte ihn niemand an
    const vorher = status();
    expect(vorher?.getAttribute('aria-live')).toBe('polite');
    expect(vorher?.textContent).toBe('');
    await kopieren();
    expect(writeText).toHaveBeenCalledExactlyOnceWith(NUMMER);
    expect(status()).toBe(vorher);
    expect(vorher?.textContent).toBe('Die Nummer ist kopiert.');
  });

  it('sagt bei gesperrter Zwischenablage, wie es von Hand geht', async () => {
    zwischenablage({ writeText: async () => Promise.reject(new DOMException('gesperrt', 'NotAllowedError')) });
    await kopieren();
    expect(status()?.textContent).toBe('Kopieren hat nicht geklappt. Bitte markieren Sie die Nummer und kopieren Sie sie von Hand.');
    zwischenablage(undefined);
    await kopieren();
    expect(status()?.textContent).toContain('von Hand');
    expect(ansicht.querySelector('.select-all')?.textContent).toBe(NUMMER);
  });

  it('nimmt weitere Wege neben dem Knopf auf und nennt ohne Angabe den Statusabruf', () => {
    expect(ansicht.querySelector('button + a')?.textContent).toBe('Stand ansehen');
    expect(ansicht.textContent).toContain('Mit ihr und Ihrer E-Mail-Adresse sehen Sie jederzeit den Stand nach.');
  });
});
