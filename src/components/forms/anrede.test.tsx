// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AnredeFeld } from './anrede';

/* Anrede als eine Auswahl für alle Formulare (REQ-58), im DOM bedient. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let behaelter: HTMLDivElement;
let wurzel: Root;
const geaendert = vi.fn();

beforeEach(() => {
  geaendert.mockReset();
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});
afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
});

function zeigen(wert: string): HTMLSelectElement {
  act(() => wurzel.render(<AnredeFeld wert={wert} onAendern={geaendert} />));
  return behaelter.querySelector('select')!;
}
const optionen = (feld: HTMLSelectElement) => [...feld.options].map((o) => [o.value, o.textContent]);

const STANDARD = [
  ['', 'Keine Angabe'],
  ['Herr', 'Herr'],
  ['Frau', 'Frau'],
  ['Divers', 'Divers'],
];

describe('AnredeFeld (REQ-58)', () => {
  it('bietet „Keine Angabe“, Herr, Frau und Divers in dieser Reihenfolge, vorgewählt ist „Keine Angabe“', () => {
    const feld = zeigen('');
    expect(optionen(feld)).toEqual(STANDARD);
    expect(feld.value).toBe('');
  });

  it('ist freiwillig, beschriftet und mindestens 44 px hoch', () => {
    const feld = zeigen('');
    const beschriftung = behaelter.querySelector('label')!;
    expect(beschriftung.textContent).toBe('Anrede (freiwillig)');
    expect(beschriftung.htmlFor).toBe(feld.id);
    expect(feld.required).toBe(false);
    expect(feld.classList).toContain('min-h-touch');
    expect(feld.getAttribute('autocomplete')).toBe('honorific-prefix');
  });

  it('meldet die Wahl und das Zurücknehmen', () => {
    const feld = zeigen('Herr');
    for (const wert of ['Divers', '']) {
      act(() => {
        feld.value = wert;
        feld.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(geaendert).toHaveBeenLastCalledWith(wert);
    }
  });

  it('zeigt freien Text aus einem älteren Zwischenstand, solange er gilt', () => {
    const feld = zeigen('Dr.');
    expect(feld.value).toBe('Dr.');
    expect(optionen(feld)).toEqual([...STANDARD, ['Dr.', 'Dr.']]);
    expect(optionen(zeigen('Frau'))).toEqual(STANDARD);
  });
});
