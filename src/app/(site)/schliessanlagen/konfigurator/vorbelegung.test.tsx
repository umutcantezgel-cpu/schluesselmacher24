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
  ProjektKonfigurator: (props: { vorbelegung?: { objektart?: string }; doorTypes: Array<{ id: string }>; anfahrt?: { href: string } }) => (
    <div
      data-vorbelegung={props.vorbelegung?.objektart ?? 'keine'}
      data-bauformen={props.doorTypes.map((form) => form.id).join(' ')}
      data-anfahrt={props.anfahrt?.href ?? 'keine'}
    />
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

describe('Seite des Projektkonfigurators (REQ-36 bis REQ-38, REQ-45)', () => {
  it('führt nicht mehr zum alten Planer, bietet die Vorlage als PDF und zeigt das Beispiel zugeklappt über dem Ablauf', async () => {
    const html = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({}) }));
    expect(html).not.toMatch(/Schließplan selbst/);
    expect(html).not.toContain('/konfigurator/schliessplan');
    expect(html).toContain('href="/schliessanlagen/schliessplan-vorlage.pdf"');
    expect(html).toMatch(/<details class="[^"]*"><summary/);
    expect(html.indexOf('Beispiel ansehen: So sieht ein Schließplan aus')).toBeLessThan(html.indexOf('data-vorbelegung'));
  });

  it('gibt Bauformen mit Vorhangschloss mit und den Kartenlink nur bei veröffentlichten Firmendaten', async () => {
    const html = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({}) }));
    expect(html).toContain('data-bauformen="vorhangschloss"');
    const { defaults } = await import('@/lib/data/defaults');
    const { kartenLink } = await import('@/lib/kartenlink');
    const erwartet = (kartenLink(defaults.settings().company) ?? 'keine').replaceAll('&', '&amp;');
    expect(html).toContain(`data-anfahrt="${erwartet}"`);
  });
});
