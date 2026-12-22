// @vitest-environment happy-dom
import { act, Children, isValidElement, useState, type ChangeEvent, type InputHTMLAttributes, type PropsWithChildren } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { QuantityInput, Select, TextArea, TextInput } from './controls';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('TextInput', () => {
  it('ist 48 px hoch mit Radius feld und Kontur input', () => {
    const k = klassen(renderToStaticMarkup(<TextInput name="x" />));
    expect(k).toContain('h-12');
    expect(k).toContain('rounded-feld');
    expect(k).toContain('border');
    expect(k).toContain('border-input');
    expect(k).toContain('text-eingabe');
    expect(k).toContain('placeholder:text-foreground-subtle');
    expect(k).toContain('zeiger:hover:border-foreground-muted');
    expect(k).not.toContain('rounded-lg');
  });

  it('zeigt den Fehlerzustand mit 2 px Rand in danger und aria-invalid', () => {
    const html = renderToStaticMarkup(<TextInput name="x" invalid />);
    const k = klassen(html);
    expect(k).toContain('border-2');
    expect(k).toContain('border-danger');
    expect(k).not.toContain('border-input');
    expect(html).toContain('aria-invalid="true"');
  });

  it('zeigt im Ruhezustand kein aria-invalid', () => {
    expect(renderToStaticMarkup(<TextInput name="x" />)).not.toContain('aria-invalid');
  });

  it('setzt im gesperrten Zustand Grund surface-muted und den Cursor', () => {
    const k = klassen(renderToStaticMarkup(<TextInput name="x" disabled />));
    expect(k).toContain('disabled:bg-surface-muted');
    expect(k).toContain('disabled:cursor-not-allowed');
  });
});

describe('TextArea', () => {
  it('hat Mindesthöhe 32 und Innenabstand oben und unten, ohne feste Höhe 48', () => {
    const k = klassen(renderToStaticMarkup(<TextArea name="t" />));
    expect(k).toContain('min-h-32');
    expect(k).toContain('py-3');
    expect(k).toContain('rounded-feld');
    expect(k).toContain('border-input');
    expect(k).not.toContain('h-12');
  });
});

describe('Select', () => {
  it('zeigt rechts den Winkel nach unten als dekorative Glyphe', () => {
    const html = renderToStaticMarkup(
      <Select name="s">
        <option value="a">A</option>
      </Select>,
    );
    const k = /<select[^>]*class="([^"]*)"/.exec(html)![1].split(' ');
    expect(k).toContain('appearance-none');
    expect(k).toContain('pr-11');
    expect(k).toContain('h-12');
    expect(html).toContain('<div class="relative w-full">');
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"[^>]*class="[^"]*pointer-events-none absolute right-3\.5/);
    expect(html).toContain('M13.5 19L24 29.5L34.5 19');
    expect(html).toContain('<option value="a">A</option>');
  });

  it('setzt den Fehlerzustand wie das Textfeld', () => {
    const html = renderToStaticMarkup(
      <Select name="s" invalid>
        <option value="a">A</option>
      </Select>,
    );
    expect(/<select[^>]*class="([^"]*)"/.exec(html)![1].split(' ')).toContain('border-danger');
    expect(html).toContain('aria-invalid="true"');
  });
});

describe('QuantityInput', () => {
  it('hat Rahmen feld, 48 px Höhe und beschriftete Schaltflächen', () => {
    const html = renderToStaticMarkup(<QuantityInput value={2} onChange={() => {}} label="Schlüssel" />);
    expect(html).toContain('h-12');
    expect(html).toContain('rounded-feld');
    expect(html).not.toContain('font-mono');
    expect(html).toContain('Schlüssel verringern');
    expect(html).toContain('Schlüssel erhöhen');
    expect(html).toContain('aria-label="Schlüssel"');
  });

  it('zentriert Minus und Plus in gleich breiten Knöpfen (REQ-17)', () => {
    const html = renderToStaticMarkup(<QuantityInput value={2} onChange={() => {}} label="Schlüssel" />);
    const knoepfe = html.match(/<button[^>]*>/g) ?? [];
    expect(knoepfe).toHaveLength(2);
    // Der Rahmen endet am Plus, auch in der gestreckten Spalte eines Formularfelds.
    expect(klassen(html)).toContain('w-fit');
    for (const knopf of knoepfe) {
      for (const klasse of ['inline-flex', 'items-center', 'justify-center', 'w-12', 'min-h-touch', 'min-w-touch']) expect(klassen(knopf)).toContain(klasse);
    }
  });

  it('legt den Fokusring nach innen, weil der Rahmen Überstehendes abschneidet', () => {
    const html = renderToStaticMarkup(<QuantityInput value={2} onChange={() => {}} label="Schlüssel" />);
    expect(klassen(html)).toContain('overflow-hidden');
    const teile = html.match(/<(?:button|input)[^>]*>/g) ?? [];
    expect(teile).toHaveLength(3);
    for (const teil of teile) {
      for (const klasse of ['focus-visible:ring-inset', 'focus-visible:ring-offset-0', 'focus-visible:-outline-offset-2']) expect(klassen(teil)).toContain(klasse);
    }
  });

  it.each([
    ['1.5', 1],
    ['2.99', 2],
    ['', 0],
    ['-3', 0],
    ['abc', 0],
    ['7', 7],
    ['1000', 500],
  ])('übernimmt nur ganze Zahlen zwischen Mindest- und Höchstwert: „%s“ wird %i', (eingabe, erwartet) => {
    let wert = -1;
    const huelle = QuantityInput({ value: 5, onChange: (neu) => { wert = neu; }, min: 0, max: 500, label: 'Türen' });
    const feld = Children.toArray((huelle.props as PropsWithChildren).children).find(
      (kind) => isValidElement<InputHTMLAttributes<HTMLInputElement>>(kind) && kind.type === 'input',
    );
    if (!isValidElement<InputHTMLAttributes<HTMLInputElement>>(feld)) throw new Error('Eingabefeld fehlt');
    feld.props.onChange?.({ target: { value: eingabe } } as ChangeEvent<HTMLInputElement>);
    expect(wert).toBe(erwartet);
  });
});

describe('QuantityInput: über der Höchstzahl (REQ-30) und Markieren beim Fokus (REQ-27)', () => {
  let behaelter: HTMLDivElement;
  let wurzel: Root;
  const ueber = vi.fn<(wunsch: number) => void>();

  beforeEach(() => {
    ueber.mockClear();
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    wurzel = createRoot(behaelter);
  });
  afterEach(() => {
    act(() => wurzel.unmount());
    behaelter.remove();
  });

  function Probe({ mitMeldung }: { mitMeldung: boolean }) {
    const [menge, setMenge] = useState(1);
    return <QuantityInput id="menge" label="Stückzahl" value={menge} max={20} onChange={setMenge} {...(mitMeldung ? { onUeberMax: ueber } : {})} />;
  }
  const rendern = (mitMeldung: boolean) => act(() => wurzel.render(<Probe mitMeldung={mitMeldung} />));
  const feld = () => behaelter.querySelector('input')!;
  const plus = () => behaelter.querySelectorAll('button')[1];
  function tippen(wert: string) {
    const setzen = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    act(() => {
      setzen.call(feld(), wert);
      feld().dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  it('meldet den getippten Wunsch und bleibt auf der Höchstzahl', () => {
    rendern(true);
    tippen('20');
    expect(ueber).not.toHaveBeenCalled();
    tippen('200');
    expect(ueber).toHaveBeenCalledExactlyOnceWith(200);
    expect(feld().value).toBe('20');
    expect(plus().disabled).toBe(false);
    act(() => plus().click());
    expect(ueber).toHaveBeenLastCalledWith(21);
    expect(feld().value).toBe('20');
  });

  it('ohne Meldung bleibt alles wie bisher: Wert gekappt, Plus gesperrt', () => {
    rendern(false);
    tippen('200');
    expect(feld().value).toBe('20');
    expect(plus().disabled).toBe(true);
    tippen('');
    expect(feld().value).toBe('1');
  });

  it('markiert den Inhalt beim Fokus, damit eine neue Zahl die alte ersetzt', () => {
    rendern(false);
    const markieren = vi.spyOn(feld(), 'select');
    act(() => feld().focus());
    expect(markieren).toHaveBeenCalled();
  });

  it('markiert auch beim Klick in das schon aktive Feld: aus 10 und einem Klick wird 1, nicht 101', () => {
    rendern(false);
    act(() => feld().focus());
    const markieren = vi.spyOn(feld(), 'select');
    act(() => feld().click());
    expect(markieren).toHaveBeenCalledTimes(1);
  });
});
