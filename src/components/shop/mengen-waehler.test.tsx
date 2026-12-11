// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MengenWaehler } from './mengen-waehler';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];


describe('MengenWaehler (Markup)', () => {
  it('ist eine Gruppe mit Knöpfen und Zahlfeld, alle mit Namen', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={2} beiAenderung={() => {}} />);
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Menge verringern"');
    expect(html).toContain('aria-label="Menge erhöhen"');
    expect(html).toContain('aria-label="Menge"');
    expect(html).toContain('inputMode="numeric"');
  });

  it('hat Knöpfe mit 44 × 44 px und lg 48 × 48 px sowie Token-Klassen', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={2} beiAenderung={() => {}} />);
    const knoepfe = html.match(/<button[^>]*>/g) ?? [];
    expect(knoepfe).toHaveLength(2);
    for (const knopf of knoepfe) {
      const k = klassen(knopf);
      expect(k).toContain('h-11');
      expect(k).toContain('w-11');
      expect(k).toContain('lg:h-12');
      expect(k).toContain('lg:w-12');
      expect(k).toContain('rounded-knopf');
    }
  });

  it('deaktiviert Minus an der Untergrenze und Plus an der Obergrenze', () => {
    const untergrenze = renderToStaticMarkup(<MengenWaehler wert={1} beiAenderung={() => {}} />);
    const knopfTag = (html: string, name: string) => html.match(new RegExp(`<button[^>]*aria-label="${name}"[^>]*>`))?.[0] ?? '';
    expect(knopfTag(untergrenze, 'Menge verringern')).toContain('disabled=""');
    expect(knopfTag(untergrenze, 'Menge erhöhen')).not.toContain('disabled=""');

    const obergrenze = renderToStaticMarkup(<MengenWaehler wert={5} max={5} beiAenderung={() => {}} />);
    expect(knopfTag(obergrenze, 'Menge erhöhen')).toContain('disabled=""');
    expect(knopfTag(obergrenze, 'Menge verringern')).not.toContain('disabled=""');
  });

  it('zeigt den Wert im Zahlfeld und die Zahlfeldklassen', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={7} beiAenderung={() => {}} />);
    expect(html).toContain('value="7"');
    const feld = klassen(html.match(/<input[^>]*>/)?.[0] ?? '');
    expect(feld).toContain('tabular-nums');
    expect(feld).toContain('w-14');
    expect(feld).toContain('text-center');
  });
});

describe('MengenWaehler (Bedienung)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  function knopf(name: string) {
    return container.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
  }

  function tippen(feld: HTMLInputElement, text: string) {
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(feld, text);
    feld.dispatchEvent(new Event('input', { bubbles: true }));
  }

  it('erhöht und verringert um eins und meldet die neue Menge', () => {
    const aenderung = vi.fn();
    act(() => root.render(<MengenWaehler wert={3} beiAenderung={aenderung} />));
    act(() => knopf('Menge erhöhen').click());
    expect(aenderung).toHaveBeenLastCalledWith(4);
    act(() => knopf('Menge verringern').click());
    expect(aenderung).toHaveBeenLastCalledWith(2);
  });

  it('begrenzt die Eingabe auf Mindest- und Höchstmenge', () => {
    const aenderung = vi.fn();
    act(() => root.render(<MengenWaehler wert={2} min={1} max={10} beiAenderung={aenderung} />));
    const feld = container.querySelector<HTMLInputElement>('input[aria-label="Menge"]')!;
    act(() => tippen(feld, '99'));
    expect(aenderung).toHaveBeenLastCalledWith(10);
    act(() => tippen(feld, '0'));
    expect(aenderung).toHaveBeenLastCalledWith(1);
  });

  it('lässt keine Buchstaben in das Zahlfeld und ruft bei leerem Feld nichts auf', () => {
    const aenderung = vi.fn();
    act(() => root.render(<MengenWaehler wert={2} beiAenderung={aenderung} />));
    const feld = container.querySelector<HTMLInputElement>('input[aria-label="Menge"]')!;
    act(() => tippen(feld, 'abc'));
    expect(aenderung).not.toHaveBeenCalled();
  });
});

describe('MengenWaehler (Beschriftung, A-110)', () => {
  it('nennt das Zahlfeld „Menge“, wenn keine Bezeichnung gegeben ist', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={1} beiAenderung={() => {}} />);
    expect(html).toContain('aria-label="Menge"');
  });

  it('gibt dem Zahlfeld die übergebene Bezeichnung und verknüpft den Hinweis', () => {
    const html = renderToStaticMarkup(
      <MengenWaehler wert={1} beiAenderung={() => {}} bezeichnung="Stückzahl" beschreibtVon="hinweis-1" id="feld-1" />,
    );
    const feld = html.match(/<input[^>]*>/)?.[0] ?? '';
    expect(feld).toContain('aria-label="Stückzahl"');
    expect(feld).toContain('aria-describedby="hinweis-1"');
    expect(feld).toContain('id="feld-1"');
  });
});
