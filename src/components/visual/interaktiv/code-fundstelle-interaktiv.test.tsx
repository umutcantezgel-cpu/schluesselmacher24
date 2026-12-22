// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { CodeFundstelleInteraktiv } from './code-fundstelle-interaktiv';

const FLAECHE = 'rounded-lg bg-area-soft/40 p-4 sm:p-6 lg:max-w-lg';

describe('CodeFundstelleInteraktiv', () => {
  it('zeigt drei Registerkarten als Segmentleiste, die erste ist gewählt', () => {
    const html = renderToStaticMarkup(<CodeFundstelleInteraktiv />);
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    expect(html).toContain('>Am Schlüsselkopf</button>');
    expect(html).toContain('role="tabpanel"');
    expect(html).not.toContain('rounded-full');
  });

  it('setzt die Zeichenfläche ohne Kartenrahmen auf den Bereichston', () => {
    const html = renderToStaticMarkup(<CodeFundstelleInteraktiv />);
    // Motion-Paket M3: „relative overflow-hidden“ hält die Scannerlinie in der Fläche.
    expect(html).toContain(`class="${FLAECHE} relative overflow-hidden"`);
    expect(html).not.toContain('border border-border bg-surface p-4');
  });

  it('zeigt ein gereichtes Foto statt der Zeichnung seines Orts, ohne Foto bleibt die Zeichnung (REQ-64)', () => {
    const mitFoto = renderToStaticMarkup(<CodeFundstelleInteraktiv fotos={{ schluesselkopf: <b>Foto</b> }} texte={{ schluesselkopf: 'Satz' }} />);
    expect(mitFoto).toContain('<b>Foto</b>');
    expect(mitFoto).not.toContain('<svg');
    expect(mitFoto).toContain('Satz');
    expect(renderToStaticMarkup(<CodeFundstelleInteraktiv fotos={{ schluesselkopf: undefined }} />)).toContain('<svg');
  });
});

describe('CodeFundstelleInteraktiv (Scannerlinie, K-007)', () => {
  it('legt nach dem Wechsel die Scannerlinie als Hülle über die Fläche, die Linie steckt oben darin', () => {
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);
    act(() => root.render(<CodeFundstelleInteraktiv />));
    expect(container.querySelector('.sm24-scanlinie')).toBeNull();

    const zweiter = container.querySelectorAll<HTMLButtonElement>('[role="tab"]')[1];
    act(() => zweiter.click());
    const huelle = container.querySelector('.sm24-scanlinie');
    expect(huelle?.getAttribute('aria-hidden')).toBe('true');
    expect(huelle?.children).toHaveLength(1);
    expect(huelle?.firstElementChild?.tagName).toBe('SPAN');

    act(() => root.unmount());
    container.remove();
  });
});
