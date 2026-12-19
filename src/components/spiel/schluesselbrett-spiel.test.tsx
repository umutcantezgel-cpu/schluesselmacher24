// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { RUNDEN } from '@/lib/spiel/runden';
import { gegenstaende } from '@/lib/spiel/schluesselbrett';

import { SchluesselbrettSpiel } from './schluesselbrett-spiel';

/*
 * Spiel am Schlüsselbrett (A-187) im DOM (happy-dom): Start, Antwort, Ansage, Fokus auf „Weiter“, Auswertung. Die
 * Tests spielen wie ein Mensch: Sie lesen den Alt-Text des Gegenstands und wählen danach.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LISTE = gegenstaende();
let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  window.localStorage.setItem('sm24-bewegung', 'ruhig');
  document.documentElement.dataset.bewegung = 'ruhig';
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<SchluesselbrettSpiel gegenstaende={LISTE} />);
  });
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  window.localStorage.clear();
});

function knopf(name: string): HTMLButtonElement {
  const k = [...behaelter.querySelectorAll('button')].find((b) => b.textContent?.trim().startsWith(name));
  if (!k) throw new Error(`Knopf „${name}“ fehlt`);
  return k;
}

function klicken(el: HTMLElement) {
  act(() => {
    el.focus();
    el.click();
  });
}

/** Der Gegenstand auf dem Tresen, gelesen aus seinem Alt-Text. */
function aufDemTresen() {
  const bild = behaelter.querySelector('[role="img"][aria-label^="Gegenstand"]');
  const label = bild?.getAttribute('aria-label') ?? '';
  const g = LISTE.find((x) => label.endsWith(`: ${x.merkmale}`));
  if (!g) throw new Error(`Unbekannter Gegenstand: ${label}`);
  return g;
}

function ansage() {
  return behaelter.querySelector('[aria-live="polite"]')?.textContent ?? '';
}

describe('SchluesselbrettSpiel (A-187)', () => {
  it('Server-HTML zeigt den Start ohne Zufall und ohne Ansage', () => {
    const html = renderToString(<SchluesselbrettSpiel gegenstaende={LISTE} />);
    expect(html).toContain('Spiel starten');
    expect(html).toContain('0:00');
    expect(html).not.toContain('Was liegt auf dem Tresen?');
  });

  it('richtig erkannt: Ansage mit Erklärung, Haken am Brett, Fokus auf „Weiter“', () => {
    klicken(knopf('Spiel starten'));
    expect(behaelter.textContent).toContain('Was liegt auf dem Tresen?');
    const g = aufDemTresen();
    expect(behaelter.querySelector('[role="img"][aria-label^="Gegenstand"]')?.getAttribute('aria-label')).not.toContain(g.name);
    klicken(knopf(g.name));
    expect(ansage()).toContain(`Richtig: ${g.name}.`);
    expect(ansage()).toContain(g.erklaerung[0]);
    expect(behaelter.textContent).toContain(`1/${RUNDEN}`);
    expect(document.activeElement?.textContent).toBe('Nächster Gegenstand');
  });

  it('falsch geraten: Ansage nennt den richtigen Namen, das Brett bleibt leer', () => {
    klicken(knopf('Spiel starten'));
    const g = aufDemTresen();
    const falsch = [...behaelter.querySelectorAll('fieldset button')].find((b) => b.textContent?.trim() !== g.name) as HTMLButtonElement;
    klicken(falsch);
    expect(ansage()).toContain(`Nicht ganz. Das ist ein ${g.name}.`);
    expect(behaelter.textContent).toContain(`0/${RUNDEN}`);
    // Nach der Antwort zählt kein zweiter Klick
    klicken(knopf(g.name));
    expect(ansage()).toContain('Nicht ganz.');
  });

  it('fünf Runden bis zur Auswertung, „Noch eine Runde“ beginnt neu', () => {
    klicken(knopf('Spiel starten'));
    for (let i = 0; i < RUNDEN; i++) {
      klicken(knopf(aufDemTresen().name));
      klicken(knopf(i + 1 < RUNDEN ? 'Nächster Gegenstand' : 'Zur Auswertung'));
    }
    expect(behaelter.textContent).toMatch(new RegExp(`Alle ${RUNDEN} erkannt, in \\d:\\d\\d Minuten\\. Das Brett ist voll\\.`));
    expect(document.activeElement?.textContent).toBe('Noch eine Runde');
    klicken(knopf('Noch eine Runde'));
    expect(behaelter.textContent).toContain('Was liegt auf dem Tresen?');
    expect(behaelter.textContent).toContain(`0/${RUNDEN}`);
  });
});
