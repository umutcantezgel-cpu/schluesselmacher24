import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Paket B28-OBJEKT-02: Die Objektseiten verlinken „Kostenlos anfragen“ mit `?objekt=…`; der Zutrittskonfigurator
 * belegt damit die Objektart vor. Nur bekannte Kennungen gelten, „Anderes Gebäude“ nicht (es verlangt eine
 * Beschreibung). Ein gespeicherter Zwischenstand liegt darüber; weicht er ab, fragt die Seite nach (wie die Suche
 * im Fahrzeugweg). Gesendet wird hier nichts.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen/konfigurator',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/actions/records', () => ({ submitRecord: vi.fn() }));
vi.mock('@/lib/actions/formular', () => ({ formularStarten: async () => ({ start: 'test' }) }));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getPageContent: async () => null,
    getSettings: async () => defaults.settings(),
  };
});

const { OBJEKT, ZUTRITT_ANFRAGE, objektAusAdresse, zutrittAnfrageHref } = await import('@/lib/projektanfrage/zutritt');
const { ZutrittKonfigurator } = await import('./zutritt-konfigurator');
const { default: Seite } = await import('./page');

/** Die gewählte Objektart im gerenderten ersten Schritt (Wert des angehakten Optionsfelds). */
function gewaehlt(html: string): string[] {
  return [...html.matchAll(/<input[^>]*type="radio"[^>]*>/g)]
    .map((m) => m[0])
    .filter((tag) => /name="objekt"/.test(tag) && /\schecked(=""|\s|>)/.test(tag))
    .map((tag) => /value="([^"]*)"/.exec(tag)?.[1] ?? '');
}

describe('Objektart aus der Adresse (B28-OBJEKT-02)', () => {
  it('nimmt nur bekannte Kennungen, ohne „Anderes Gebäude“', () => {
    expect(objektAusAdresse('hotel')).toBe('hotel');
    expect(objektAusAdresse(' Klinik ')).toBe('klinik');
    expect(objektAusAdresse(['behoerde', 'hotel'])).toBe('behoerde');
    expect(objektAusAdresse('anderes')).toBe('');
    expect(objektAusAdresse('schloss')).toBe('');
    expect(objektAusAdresse('<script>')).toBe('');
    expect(objektAusAdresse(undefined)).toBe('');
    expect(objektAusAdresse(42)).toBe('');
    for (const wahl of OBJEKT.filter((o) => o.id !== 'anderes')) expect(objektAusAdresse(wahl.id)).toBe(wahl.id);
  });

  it('baut den Link „Kostenlos anfragen“ mit oder ohne Vorbelegung', () => {
    expect(ZUTRITT_ANFRAGE).toBe('/elektronische-zutrittsloesungen/konfigurator');
    expect(zutrittAnfrageHref('gewerbe')).toBe('/elektronische-zutrittsloesungen/konfigurator?objekt=gewerbe');
    expect(zutrittAnfrageHref()).toBe(ZUTRITT_ANFRAGE);
    expect(zutrittAnfrageHref('unbekannt')).toBe(ZUTRITT_ANFRAGE);
  });

  it('die Wahl für die Objektseite „Klinik und Pflege“ heißt auch so', () => {
    expect(OBJEKT.find((o) => o.id === 'klinik')?.title).toBe('Klinik oder Pflege');
  });
});

describe('Zutrittskonfigurator mit Vorbelegung (B28-OBJEKT-02)', () => {
  const retention = { floorPlans: 30, objectPhotos: 30 };

  it('ohne Vorbelegung ist keine Objektart gewählt', () => {
    expect(gewaehlt(renderToStaticMarkup(<ZutrittKonfigurator retention={retention} />))).toEqual([]);
  });

  it('mit Vorbelegung ist die Objektart aus dem Link gewählt, ohne Rückfrage', () => {
    const html = renderToStaticMarkup(<ZutrittKonfigurator retention={retention} vorbelegung={{ objekt: 'hotel' }} />);
    expect(gewaehlt(html)).toEqual(['hotel']);
    expect(html).not.toContain('Andere Objektart aus dem Link');
  });

  it('die Seite liest ?objekt= und reicht nur gültige Werte weiter', async () => {
    const mit = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({ objekt: 'behoerde' }) }));
    expect(gewaehlt(mit)).toEqual(['behoerde']);
    const ungueltig = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({ objekt: 'anderes' }) }));
    expect(gewaehlt(ungueltig)).toEqual([]);
    const ohne = renderToStaticMarkup(await Seite({ searchParams: Promise.resolve({}) }));
    expect(gewaehlt(ohne)).toEqual([]);
  });
});
