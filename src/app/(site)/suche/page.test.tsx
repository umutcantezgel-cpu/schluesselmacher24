import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';

/* Ergebnisseite „/suche“ (Paket S1): Treffer gruppiert, Leerzustand mit Kontakt, noindex. Erfundene Musterdaten (G4). */

vi.mock('@/lib/data', async () => {
  const { defaults: d } = await import('@/lib/data/defaults');
  return {
    getRubriken: async () => d.rubriken(),
    getKategorien: async () => d.kategorien(),
    getCodeLines: async () => d.codeLines(),
    getGuides: async () => d.guides(),
  };
});

const { default: Seite, metadata } = await import('./page');

async function seite(q?: string | string[]): Promise<string> {
  const jsx = await Seite({ searchParams: Promise.resolve({ q }) });
  return renderToStaticMarkup(jsx);
}

describe('Ergebnisseite /suche', () => {
  it('ist für Suchmaschinen gesperrt', () => {
    expect(metadata.title).toBe('Suche');
    expect(metadata.robots).toMatchObject({ index: false });
  });

  it('zeigt einen Hinweis ohne Begriff', async () => {
    const html = await seite();
    expect(html).toContain('<h1');
    expect(html).toContain('Geben Sie oben einen Begriff ein.');
    expect(html).not.toContain('Treffer für');
  });

  it('zeigt Treffer gruppiert mit Links', async () => {
    const rubrik = defaults.rubriken().find((r) => r.status === 'live')!;
    const html = await seite(rubrik.name);
    expect(html).toContain('Treffer für');
    expect(html).toContain(`href="${rubrik.ziel}"`);
    expect(html).toContain('>Leistungen<');
  });

  it('nimmt den ersten Wert, wenn q mehrfach vorkommt', async () => {
    const rubrik = defaults.rubriken().find((r) => r.status === 'live')!;
    const html = await seite([rubrik.name, 'egal']);
    expect(html).toContain(`href="${rubrik.ziel}"`);
  });

  it('zeigt bei keinem Treffer den Leerzustand mit Link zu Kontakt', async () => {
    const html = await seite('Fahrradschloss');
    expect(html).toContain('haben wir keine Seite gefunden');
    expect(html).toContain('href="/service-und-termin/kontakt"');
    expect(html).toContain('>Kontakt<');
    expect(html).not.toMatch(/\d{3,}[\s/-]\d{3,}/);
  });

  it('bietet das Suchformular oben an', async () => {
    const html = await seite();
    expect(html).toContain('role="search"');
    expect(html).toContain('action="/suche"');
  });
});
