// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { LiveSchluessel } from './live-schluessel';

describe('LiveSchluessel', () => {
  it('zeigt ohne Code den Rohling, passend zur Beschriftung', () => {
    const html = renderToStaticMarkup(<LiveSchluessel code="" />);
    expect(html).toContain('Profil erscheint nach Eingabe des Codes');
    expect(html).toContain('stroke-dasharray="4 3"');
    expect(html).not.toContain('class="sm24-draw stroke-area"');
  });

  it('zeigt mit Code das abgeleitete Profil und den Hinweis auf die Darstellung', () => {
    const html = renderToStaticMarkup(<LiveSchluessel code="0812" />);
    expect(html).toContain('class="sm24-draw stroke-area"');
    expect(html).toContain('Darstellung zum Code – keine echte Schließung');
    expect(html).not.toContain('sm24-ruhig');
  });
});

describe('LiveSchluessel (Messstrahl, K-007)', () => {
  it('legt die Laserlinie als Hülle an: unsichtbar für Hilfstechnik, die Linie steckt darin', async () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<LiveSchluessel code="" verzoegerung={0} />));
    await act(async () => {
      root.render(<LiveSchluessel code="0812" verzoegerung={0} />);
    });
    // Der Wechsel wartet auf den Zeitgeber der Eingabe; er läuft erst nach dem Einhängen der Effekte.
    await act(async () => {
      await new Promise((warte) => setTimeout(warte, 10));
    });

    const huelle = container.querySelector('.sm24-laser');
    expect(huelle).not.toBeNull();
    expect(huelle?.getAttribute('aria-hidden')).toBe('true');
    expect(huelle?.children).toHaveLength(1);
    expect(huelle?.firstElementChild?.tagName).toBe('SPAN');

    act(() => root.unmount());
    container.remove();
  });
});
