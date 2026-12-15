// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { SeitenUebergang, VERLAUF_SOFORT_MS } from './seiten-uebergang';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({ usePathname: () => '/shop' }));

const css = readFileSync(join(__dirname, '..', '..', '..', 'app', '(site)', 'globals.css'), 'utf8');

describe('SeitenUebergang (A-176)', () => {
  it('zeichnet nichts Sichtbares', () => {
    expect(renderToStaticMarkup(<SeitenUebergang />)).toMatch(/^(<span hidden=""><\/span>)?$/);
  });

  it('blendet die Seite weich über und hält Topbar, Kopf, Aktionsleiste und Schwebeknöpfe fest', () => {
    expect(css).toContain('::view-transition-old(root) {');
    expect(css).toContain('::view-transition-new(root) {');
    for (const name of ['topbar', 'kopf', 'aktionsleiste', 'whatsapp-knopf', 'berater-knopf']) {
      expect(css).toContain(`view-transition-name: ${name};`);
      expect(css).toContain(`::view-transition-old(${name})`);
    }
  });

  it('springt bei Zurück und Vor sofort an die alte Stelle, ohne über die Seite zu gleiten (A-177)', () => {
    vi.useFakeTimers();
    const behaelter = document.createElement('div');
    const wurzel = createRoot(behaelter);
    act(() => wurzel.render(createElement(SeitenUebergang)));
    const html = document.documentElement;
    expect(html.style.scrollBehavior).toBe('');
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    expect(html.style.scrollBehavior).toBe('auto');
    act(() => vi.advanceTimersByTime(VERLAUF_SOFORT_MS - 1));
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    act(() => vi.advanceTimersByTime(VERLAUF_SOFORT_MS - 1));
    expect(html.style.scrollBehavior).toBe('auto');
    act(() => vi.advanceTimersByTime(1));
    expect(html.style.scrollBehavior).toBe('');
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    act(() => wurzel.unmount());
    expect(html.style.scrollBehavior).toBe('');
    vi.useRealTimers();
  });

  it('steht bei ruhiger Darstellung still', () => {
    expect(css).toMatch(/:where\(:root:not\(\[data-bewegung='an'\]\)\)::view-transition-old\(\*\)[^{]*\{\n {2}animation: none !important;/);
  });
});
