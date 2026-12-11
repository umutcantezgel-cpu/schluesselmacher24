// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Verfuegbarkeit } from './verfuegbarkeit';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/*
 * Verfügbarkeit mit Erklärung und Kasten (A-110, E1-13). Erklärtexte stehen nur, wenn die Daten sie tragen; hier
 * sind es erfundene Testtexte (G4).
 */

describe('Verfuegbarkeit mit Erklärung (Markup)', () => {
  it('zeigt ohne Erklärung kein Symbol und bleibt ein Element mit role="status"', () => {
    const html = renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" />);
    expect(html).toMatch(/^<p[^>]*role="status"/);
    expect(html).not.toContain('aria-expanded');
  });

  it('zeigt mit Erklärung ein Info-Symbol mit 44 px Trefferfläche neben der Statuszeile', () => {
    const html = renderToStaticMarkup(<Verfuegbarkeit wert="auf-anfrage" erklaerung="Erfundener Testtext." />);
    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>/);
    expect(html).toMatch(/<button[^>]*min-h-11[^>]*min-w-11/);
    // Die Statuszeile bleibt für Bildschirmleser allein; das Symbol liegt daneben.
    expect(html.match(/<p[^>]*role="status"[\s\S]*?<\/p>/)?.[0]).not.toContain('<button');
  });

  it('zeigt die Darstellung „kasten“ nur für nicht lieferbar, mit Glyphe, Satz und Platz für eine Handlung', () => {
    const html = renderToStaticMarkup(
      <Verfuegbarkeit wert="nicht-lieferbar" darstellung="kasten" handlung={<button type="button">Anfragen</button>} />,
    );
    expect(html).toContain('bg-danger-soft');
    expect(html).toContain('Derzeit nicht lieferbar');
    expect(html).toContain('<circle');
    expect(html).toContain('<button type="button">Anfragen</button>');
  });

  it('bleibt bei anderen Ständen in der Zeile, auch mit „kasten“', () => {
    const html = renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" darstellung="kasten" />);
    expect(html).not.toContain('bg-danger-soft');
    expect(html).toMatch(/^<p[^>]*role="status"/);
  });
});

describe('Verfuegbarkeit mit Erklärung (Bedienung)', () => {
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

  it('öffnet die Erklärung per Klick, nicht schon beim Darüberfahren', () => {
    act(() => root.render(<Verfuegbarkeit wert="auf-anfrage" erklaerung="Erfundener Testtext." />));
    const knopf = container.querySelector<HTMLButtonElement>('button')!;
    act(() => knopf.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })));
    expect(container.querySelector('[role="note"]')).toBeNull();
    act(() => knopf.click());
    expect(container.querySelector('[role="note"]')?.textContent).toContain('Erfundener Testtext.');
    expect(knopf.getAttribute('aria-expanded')).toBe('true');
  });
});
