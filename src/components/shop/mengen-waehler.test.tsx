// @vitest-environment happy-dom
import { act, useState } from 'react';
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
    expect(feld).toContain('text-center');
  });

  it('legt Rand, Hintergrund, Maße und Rundung auf den Rahmen, das Zahlfeld bleibt randlos', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={7} beiAenderung={() => {}} />);
    const rahmen = klassen(html.match(/<span[^>]*>/)?.[0] ?? '');
    for (const k of ['h-11', 'w-14', 'lg:h-12', 'rounded-feld', 'border', 'border-input', 'bg-surface']) {
      expect(rahmen).toContain(k);
    }
    const feld = klassen(html.match(/<input[^>]*>/)?.[0] ?? '');
    expect(feld).toContain('border-0');
    expect(feld).toContain('bg-transparent');
    expect(feld).not.toContain('border-input');
    expect(feld).not.toContain('bg-surface');
  });

  it('steht symmetrisch: gleich breite Knöpfe um das Zahlfeld, am Telefon über die ganze Zeile (REQ-17)', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={7} beiAenderung={() => {}} />);
    const [minus, plus] = (html.match(/<button[^>]*>/g) ?? []).map(klassen);
    expect(minus).toEqual(plus);
    // Reihenfolge Minus, Zahlfeld, Plus; der Abstand kommt für beide Seiten aus derselben Lücke.
    expect(html.search(/verringern/)).toBeLessThan(html.indexOf('<input'));
    expect(html.indexOf('<input')).toBeLessThan(html.search(/erhöhen/));
    // Unter 454 px füllt die Gruppe ihre Zeile, und nur das Zahlfeld wächst: Mitte der Zahl = Mitte der Spalte.
    const gruppe = klassen(html);
    expect(gruppe).toEqual(expect.arrayContaining(['items-center', 'gap-2', 'max-[454px]:w-full']));
    expect(klassen(html.match(/<span[^>]*>/)?.[0] ?? '')).toContain('max-[454px]:flex-1');
    for (const k of minus) expect(k).not.toMatch(/^(?:max-\[454px\]:)?(?:flex-1|grow|w-full)$/);
  });

  it('zeigt den Tastaturfokus am Rahmen: als Ring und als Kontur für den Kontrastmodus', () => {
    const html = renderToStaticMarkup(<MengenWaehler wert={7} beiAenderung={() => {}} />);
    const rahmen = klassen(html.match(/<span[^>]*>/)?.[0] ?? '');
    for (const k of ['ring-2', 'ring-ring', 'ring-offset-2', 'outline-2', 'outline-offset-2', 'outline-transparent']) {
      expect(rahmen).toContain(`has-[:focus-visible]:${k}`);
    }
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

  it('markiert die Zahl beim Fokus und bei jedem Klick: 1 anklicken, 10 tippen ergibt 10, nicht 110 (REQ-27)', () => {
    function Probe() {
      const [menge, setMenge] = useState(1);
      return <MengenWaehler wert={menge} max={20} beiAenderung={setMenge} />;
    }
    act(() => root.render(<Probe />));
    const feld = container.querySelector<HTMLInputElement>('input[aria-label="Menge"]')!;
    // Wie der Browser: Ein Zeichen ersetzt die Markierung, danach steht die Schreibmarke dahinter.
    const taste = (zeichen: string) => {
      const von = feld.selectionStart ?? feld.value.length;
      const bis = feld.selectionEnd ?? feld.value.length;
      act(() => tippen(feld, feld.value.slice(0, von) + zeichen + feld.value.slice(bis)));
      feld.setSelectionRange(von + 1, von + 1);
    };
    const klicken = () =>
      act(() => {
        feld.setSelectionRange(feld.value.length, feld.value.length);
        feld.focus();
        feld.click();
      });
    klicken();
    taste('1');
    taste('0');
    expect(feld.value).toBe('10');
    // Zweiter Klick in das schon aktive Feld: Auch dann ersetzt die neue Zahl die alte.
    klicken();
    taste('2');
    expect(feld.value).toBe('2');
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

describe('MengenWaehler (Walze, B-75)', () => {
  let container: HTMLDivElement;
  let root: Root;
  let animiert: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    document.documentElement.dataset.bewegung = 'an';
    animiert = vi.fn();
    act(() => root.render(<MengenWaehler wert={3} beiAenderung={() => {}} />));
    const feld = container.querySelector<HTMLInputElement>('input[aria-label="Menge"]')!;
    feld.animate = animiert as unknown as HTMLInputElement['animate'];
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    delete document.documentElement.dataset.bewegung;
  });

  function knopf(name: string) {
    return container.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
  }

  it('rollt beim Erhöhen von unten, per transform von 9 px auf 0, in 240 ms', () => {
    act(() => knopf('Menge erhöhen').click());
    expect(animiert).toHaveBeenCalledTimes(1);
    const [schritte, optionen] = animiert.mock.calls[0];
    expect(schritte).toEqual([{ transform: 'translateY(9px)' }, { transform: 'translateY(0px)' }]);
    expect(optionen).toMatchObject({ duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  });

  it('rollt beim Verringern von oben', () => {
    act(() => knopf('Menge verringern').click());
    expect(animiert.mock.calls[0][0]).toEqual([{ transform: 'translateY(-9px)' }, { transform: 'translateY(0px)' }]);
  });

  it('animiert kein Innenmaß und keine Position (K-007)', () => {
    act(() => knopf('Menge erhöhen').click());
    const schritte = JSON.stringify(animiert.mock.calls[0][0]);
    expect(schritte).not.toMatch(/padding|top|left|height|width/);
  });

  it('bewegt nichts bei „ruhig“', () => {
    document.documentElement.dataset.bewegung = 'aus';
    act(() => knopf('Menge erhöhen').click());
    expect(animiert).not.toHaveBeenCalled();
  });

  it('schneidet die Walze im Rahmen ab, das Zahlfeld sitzt darin', () => {
    const feld = container.querySelector<HTMLInputElement>('input[aria-label="Menge"]')!;
    const rahmen = feld.parentElement!;
    expect(rahmen.className).toContain('overflow-hidden');
    expect(rahmen.className.split(' ')).toContain('border');
    expect(rahmen.children).toHaveLength(1);
  });
});
