// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Hinweispunkte } from './hinweispunkte';
import type { Hinweispunkt } from './hinweispunkte-geometrie';

/*
 * Bedienung der Hinweispunkte (B-41) im DOM: Tastaturfokus öffnet, Mausfokus nicht; ein Klick öffnet, der zweite
 * schließt; Escape schließt; Verlassen der Gruppe schließt, ein Wechsel innerhalb nicht. Erfundene Punkte (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const PUNKTE: Hinweispunkt[] = [
  { id: 'a', x: 20, y: 30, titel: 'Erster', text: 'Ein Satz zum Ersten.' },
  { id: 'b', x: 70, y: 80, titel: 'Zweiter', text: 'Ein Satz zum Zweiten.' },
];

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  behaelter = document.createElement('div');
  document.body.append(behaelter);
  wurzel = createRoot(behaelter);
  act(() =>
    wurzel.render(
      <>
        <Hinweispunkte titel="Bauteile" punkte={PUNKTE} kennung="probe">
          <svg aria-label="Zeichnung" />
        </Hinweispunkte>
        <button type="button">Außerhalb</button>
      </>,
    ),
  );
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  vi.restoreAllMocks();
});

const knopf = (titel: string) => behaelter.querySelector<HTMLButtonElement>(`button[aria-label="${titel}"]`)!;
const aussen = () => [...behaelter.querySelectorAll('button')].find((b) => b.textContent === 'Außerhalb')!;
/** Offene Karte über der Zeichnung (aria-hidden, Titel fett). */
const offeneKarte = () => behaelter.querySelector('[role="group"] > div[aria-hidden] p.font-semibold')?.textContent ?? null;

/** Tastatur- oder Mausfokus: `:focus-visible` gilt nur nach Tastatur. */
function fokus(element: HTMLElement, tastatur: boolean) {
  const echtesMatches = element.matches.bind(element);
  vi.spyOn(element, 'matches').mockImplementation((s: string) => (s === ':focus-visible' ? tastatur : echtesMatches(s)));
  act(() => element.focus());
}

describe('Hinweispunkte: Bedienung', () => {
  it('verweist jeden Knopf auf seinen Eintrag der Liste', () => {
    expect(knopf('Erster').getAttribute('aria-describedby')).toBe('probe-a');
    expect(knopf('Erster').hasAttribute('aria-expanded')).toBe(false);
  });

  it('öffnet bei Tastaturfokus, nicht bei Mausfokus', () => {
    fokus(knopf('Erster'), false);
    expect(offeneKarte()).toBeNull();
    fokus(knopf('Zweiter'), true);
    expect(offeneKarte()).toBe('Zweiter');
  });

  it('öffnet mit dem ersten Klick und schließt mit dem zweiten', () => {
    act(() => knopf('Erster').click());
    expect(offeneKarte()).toBe('Erster');
    act(() => knopf('Erster').click());
    expect(offeneKarte()).toBeNull();
  });

  it('fokussiert den Knopf beim Klick, damit Escape auch ohne Klickfokus des Browsers wirkt', () => {
    act(() => knopf('Erster').click());
    expect(document.activeElement).toBe(knopf('Erster'));
    act(() => {
      knopf('Erster').dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    expect(offeneKarte()).toBeNull();
  });

  it('wechselt innerhalb der Gruppe den Punkt und schließt beim Verlassen der Gruppe', () => {
    fokus(knopf('Erster'), true);
    fokus(knopf('Zweiter'), true);
    expect(offeneKarte()).toBe('Zweiter');
    fokus(aussen(), false);
    expect(offeneKarte()).toBeNull();
  });
});
