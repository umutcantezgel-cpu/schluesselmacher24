import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../../../content/code-lines.json';
import type { CodeLine, Verfuegbarkeit } from '@/lib/types';

/* Herstellerseite (M3-T04): Fundstelle, Berechtigungsnachweis (R13) und Bestellweg nach Zustand.
 * Erfundene Testdaten aus den Musterlinien (G4). */

vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('notFound');
  },
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code/hersteller/testwerk',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { lines: CodeLine[] } = { lines: [] };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getRubrik: async (id: string) => defaults.rubriken().find((r) => r.id === id) ?? null,
    getCodeLines: async () => zustand.lines,
    getSettings: async () => defaults.settings(),
    getGuide: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getKategorien: async () => defaults.kategorien(),
  };
});

const { default: Seite } = await import('./page');

const MUSTER = (codeLinesJson as CodeLine[]).slice(0, 2);
const mit = (...staende: Verfuegbarkeit[]): CodeLine[] =>
  staende.map((availability, i) => ({ ...MUSTER[i], example: false, manufacturer: 'Testwerk', system: 'Alpha', availability }));

async function seite(): Promise<string> {
  const html = renderToStaticMarkup(await Seite({ params: Promise.resolve({ hersteller: 'testwerk' }) }));
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

describe('Herstellerseite: Weg zum Schlüssel', () => {
  beforeEach(() => {
    zustand.lines = [];
  });

  it('mit lieferbarem Produkt: Fundstelle, Nachweis und Kaufschritte', async () => {
    zustand.lines = mit('lieferbar', 'auf-anfrage');
    const text = await seite();
    expect(text).toContain('Vor der Bestellung bei Testwerk');
    expect(text).toContain('Wo steht der Code?');
    expect(text).toContain('Nachweis der Berechtigung');
    expect(text).toContain('Wir fertigen nur nach dem Code');
    expect(text).toContain('Vom Code zum fertigen Schlüssel');
  });

  it('ohne lieferbares Produkt: Anfrage statt Kauf, Bestätigung in der Anfrage (R13)', async () => {
    zustand.lines = mit('auf-anfrage', 'nicht-lieferbar');
    const text = await seite();
    expect(text).toContain('In Ihrer Anfrage bestätigen Sie, dass Sie den Schlüssel nachmachen lassen dürfen.');
    expect(text).toContain('Vom Code zur Anfrage');
    expect(text).not.toContain('Vom Code zum fertigen Schlüssel');
  });
});
