import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Branchenseiten (M4): „Kostenlos anfragen“ führt mit `?objekt=…` in den Projektkonfigurator der Schließanlage;
 * die Seite reicht nur bekannte Objektarten weiter, „Anderes Objekt“ nicht (es verlangt eine Beschreibung).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schliessanlagen/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getPageContent: async () => null,
    getSettings: async () => defaults.settings(),
    getBildstellen: async () => ({}),
    getCollection: async () => ({ forms: [] }),
  };
});

vi.mock('./projekt-konfigurator', () => ({
  ProjektKonfigurator: (props: { vorbelegung?: { objektart?: string } }) => (
    <div data-vorbelegung={props.vorbelegung?.objektart ?? 'keine'} />
  ),
}));

const { OBJEKTARTEN, SCHLIESSANLAGE_ANFRAGE, objektartAusAdresse, schliessanlageAnfrageHref } = await import(
  '@/lib/projektanfrage/schliessanlage'
);
const { default: Seite } = await import('./page');

function vorbelegung(html: string): string {
  return /data-vorbelegung="([^"]*)"/.exec(html)?.[1] ?? '';
}

describe('Objektart aus der Adresse (Schließanlage, M4)', () => {
  it('nimmt nur bekannte Objektarten, ohne „Anderes Objekt“', () => {
    expect(objektartAusAdresse('schule')).toBe('');
    expect(objektartAusAdresse(' Praxis ')).toBe('praxis');
    expect(objektartAusAdresse(['handel', 'praxis'])).toBe('handel');
    expect(objektartAusAdresse('anderes')).toBe('');
    expect(objektartAusAdresse('<script>')).toBe('');
    expect(objektartAusAdresse(undefined)).toBe('');
    for (const art of OBJEKTARTEN.filter((o) => o.value !== 'anderes')) expect(objektartAusAdresse(art.value)).toBe(art.value);
  });

  it('baut den Link mit oder ohne Vorbelegung', () => {
    expect(schliessanlageAnfrageHref('oeffentlich')).toBe(`${SCHLIESSANLAGE_ANFRAGE}?objekt=oeffentlich`);
    expect(schliessanlageAnfrageHref()).toBe(SCHLIESSANLAGE_ANFRAGE);
    expect(schliessanlageAnfrageHref('anderes')).toBe(SCHLIESSANLAGE_ANFRAGE);
  });

  it('die Seite liest ?objekt= und reicht nur gültige Werte weiter', async () => {
    const mit = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({ objekt: 'mehrfamilienhaus' }) }));
    expect(vorbelegung(mit)).toBe('mehrfamilienhaus');
    const ungueltig = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({ objekt: 'anderes' }) }));
    expect(vorbelegung(ungueltig)).toBe('keine');
    const ohne = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({}) }));
    expect(vorbelegung(ohne)).toBe('keine');
  });
});
