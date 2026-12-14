// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { ERREICHBARKEIT_STANDARD } from '@/lib/erreichbarkeit';
import { navigationsGruppen, shopMenue } from '@/lib/navigation';
import { useCartStore } from '@/lib/store/cart';
import { useWarenkorbSchublade } from '@/lib/store/schublade';
import type { CartItem } from '@/lib/types';

import { SiteHeader, TERMIN_HREF } from './site-header';

const nav = vi.hoisted(() => ({ pfad: '/' }));

vi.mock('next/navigation', () => ({
  usePathname: () => nav.pfad,
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: ComponentProps<'a'> & { href: string; prefetch?: boolean }) => {
    const attribute = { ...rest };
    delete attribute.prefetch;
    return (
      <a href={href} {...attribute}>
        {children}
      </a>
    );
  },
}));
vi.mock('@/lib/spaet-vorladen', () => ({ useSpaetVorladen: () => undefined }));
// Die Suche ist ein eigenes Paket (S1); hier zählt, wo sie steht.
vi.mock('@/components/suche/seitensuche', () => ({
  Seitensuche: ({ variante }: { variante: string }) => (
    <form role="search" data-variante={variante}>
      <input type="search" aria-label="Suchbegriff" />
    </form>
  ),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const QUELLE = readFileSync(path.join(process.cwd(), 'src/components/layout/site-header.tsx'), 'utf8');
const gruppen = navigationsGruppen(defaults.rubriken());

/* Erfundene Testdaten (G4) */
const TELEFON = { anzeige: '01234 567890', href: 'tel:+491234567890' };
const ERREICHBARKEIT = { kernaussage: ERREICHBARKEIT_STANDARD.kernaussage, zeilen: ERREICHBARKEIT_STANDARD.zeilen };

function artikel(menge: number): CartItem {
  return {
    kind: 'standard',
    uid: `test-${menge}`,
    productId: 'test-artikel',
    label: 'Testartikel',
    shippingClass: 'zubehoer',
    qty: menge,
    unitPriceCents: 500,
  };
}

let behaelter: HTMLDivElement;
let wurzel: Root;

function zeichnen(props: Partial<ComponentProps<typeof SiteHeader>> = {}) {
  act(() =>
    wurzel.render(<SiteHeader gruppen={gruppen} telefon={TELEFON} erreichbarkeit={ERREICHBARKEIT} {...props} />),
  );
}

const kopf = () => document.querySelector('header')!;
const benannt = (name: string) => document.querySelector<HTMLElement>(`[aria-label="${name}"]`);
const menueKnoepfe = () => Array.from(document.querySelectorAll<HTMLButtonElement>('header button[aria-controls="menue"]'));
const menue = () => document.getElementById('menue')!;
const klassen = (element: Element | null) => (element?.getAttribute('class') ?? '').split(/\s+/);

beforeEach(() => {
  nav.pfad = '/';
  localStorage.clear();
  useCartStore.setState({ items: [], shippingOptionId: undefined });
  useWarenkorbSchublade.setState({ offen: false });
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (anfrage: string) =>
      ({ matches: false, media: anfrage, addEventListener: () => {}, removeEventListener: () => {} }) as unknown as MediaQueryList,
  );
  vi.stubGlobal('requestAnimationFrame', (rueckruf: FrameRequestCallback) => {
    rueckruf(0);
    return 1;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  wurzel = createRoot(behaelter);
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
  document.body.style.overflow = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Kopf: Aufbau (Dokument 07, Abschnitt 2)', () => {
  it('ist die Landmarke <header>, hell, klebend statt fixiert, Zustand voll', () => {
    zeichnen();
    expect(kopf().getAttribute('data-kopf')).toBe('voll');
    const k = klassen(kopf());
    expect(k).toEqual(expect.arrayContaining(['sticky', 'top-0', 'z-header', 'border-b', 'border-border', 'bg-surface']));
    expect(k).not.toContain('fixed');
    expect(k).not.toContain('relative');
    expect(kopf().querySelector('.shell')?.className).toContain('h-16');
    expect(kopf().querySelector('.shell')?.className).toContain('md:h-24');
  });

  it('Wortmarke unverändert als Link zur Startseite', () => {
    zeichnen();
    const marke = benannt('SCHLÜSSELMACHER24, zur Startseite')!;
    expect(marke.getAttribute('href')).toBe('/');
    expect(marke.textContent?.replace(/\s+/g, '')).toBe('SCHLÜSSELMACHER24');
    expect(marke.className).toContain('min-h-touch');
    expect(marke.lastElementChild?.className).toBe('font-display text-title-sm font-bold tracking-tight text-wortmarke-24 md:text-wortmarke');
  });

  it('Suchfeld ab 768 px im Kopf; am Telefon als eigene Zeile außerhalb des <header>', () => {
    zeichnen();
    expect(kopf().querySelector('form[role="search"]')?.getAttribute('data-variante')).toBe('kopf');
    expect(kopf().querySelector('form[role="search"]')?.parentElement?.className).toContain('hidden min-w-0 flex-1 justify-center md:flex');
    const zeile = document.querySelector('[data-kopf-suche]')!;
    expect(kopf().contains(zeile)).toBe(false);
    expect(zeile.className).toContain('md:hidden');
    expect(zeile.querySelector('form[role="search"]')?.getAttribute('data-variante')).toBe('mobil');
    expect(zeile.hasAttribute('data-nicht-drucken')).toBe(true);
  });

  it('auf /suche ohne eigene Suchzeile am Telefon, das Feld der Seite genügt (A-177)', () => {
    nav.pfad = '/suche';
    try {
      zeichnen();
      expect(document.querySelector('[data-kopf-suche]')).toBeNull();
      // Ab 768 px bleibt das Feld im Kopf
      expect(kopf().querySelector('form[role="search"]')?.getAttribute('data-variante')).toBe('kopf');
    } finally {
      nav.pfad = '/';
    }
  });

  it('drei beschriftete Symbolknöpfe ab 768 px: Anrufen, Termin, Warenkorb; Zielgrößen 44, 48 und 64 px', () => {
    zeichnen();
    const anrufen = benannt(`Anrufen: ${TELEFON.anzeige}`)!;
    const termin = benannt('Termin anfragen')!;
    const korb = benannt('Warenkorb, leer')!;
    expect(anrufen.getAttribute('href')).toBe(TELEFON.href);
    expect(termin.getAttribute('href')).toBe(TERMIN_HREF);
    expect(TERMIN_HREF).toBe('/autoschluessel/anfrage');
    expect(termin.hasAttribute('data-kopfknopf')).toBe(true);
    expect(korb.getAttribute('href')).toBe('/warenkorb');
    for (const [knopf, beschriftung] of [
      [anrufen, 'Anrufen'],
      [termin, 'Termin'],
      [korb, 'Warenkorb'],
    ] as const) {
      expect(klassen(knopf)).toEqual(
        expect.arrayContaining(['h-11', 'w-11', 'md:h-12', 'md:w-12', 'lg:h-16', 'lg:w-20', 'rounded-knopf', 'zeiger:hover:bg-surface-muted', 'active:bg-secondary']),
      );
      expect(knopf.className).not.toMatch(/primary/);
      expect(knopf.querySelector('svg')?.getAttribute('width')).toBe('24');
      expect(knopf.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      const text = Array.from(knopf.querySelectorAll('span')).find((s) => s.className === 'hidden text-caption font-medium lg:block');
      expect(text?.textContent).toBe(beschriftung);
    }
    // Am Telefon nur Warenkorb und Menü in Zeile 1
    expect(klassen(anrufen)).toEqual(expect.arrayContaining(['hidden', 'md:inline-flex']));
    expect(klassen(termin)).toEqual(expect.arrayContaining(['hidden', 'md:inline-flex']));
    expect(klassen(korb)).not.toContain('hidden');
  });

  it('ohne veröffentlichte Nummer entfällt „Anrufen“', () => {
    zeichnen({ telefon: null });
    expect(document.querySelector('header a[href^="tel:"]')).toBeNull();
    expect(Array.from(document.querySelectorAll('header [aria-label]')).some((e) => e.getAttribute('aria-label')?.startsWith('Anrufen'))).toBe(false);
  });

  it('keine Handlungsfarbe im Kopf: die Hauptaktion bleibt den Knöpfen der Seite vorbehalten', () => {
    expect(QUELLE).not.toMatch(/-primary\b/);
    expect(QUELLE).not.toMatch(/fach-icon|bereich-icon|area-scope|rubrikIcons|font-mono/);
  });
});

describe('Kopf: Warenkorb', () => {
  it('zählt die Artikel im Namen und im Kreis 22 px in Akzentfarbe, Plex Sans mit tabular-nums', () => {
    useCartStore.setState({ items: [artikel(2)], shippingOptionId: undefined });
    zeichnen();
    const korb = benannt('Warenkorb, 2 Artikel')!;
    const zaehler = korb.querySelector('span[aria-hidden="true"]')!;
    expect(zaehler.textContent).toBe('2');
    expect(klassen(zaehler)).toEqual(
      expect.arrayContaining(['h-[22px]', 'min-w-[22px]', 'rounded-full', 'bg-accent', 'text-accent-foreground', 'font-sans', 'text-caption', 'font-semibold', 'tabular-nums']),
    );
    expect(zaehler.className).not.toMatch(/font-mono/);
  });

  it('zeigt bei leerem Korb keinen Zähler und kappt bei 99+', () => {
    zeichnen();
    expect(benannt('Warenkorb, leer')?.querySelector('span[aria-hidden="true"]')).toBeNull();
    act(() => useCartStore.setState({ items: [artikel(120)], shippingOptionId: undefined }));
    expect(benannt('Warenkorb, 120 Artikel')?.querySelector('span[aria-hidden="true"]')?.textContent).toBe('99+');
  });

  it('öffnet mit JavaScript die Schublade statt die Seite; Strg-Klick bleibt dem Browser', () => {
    zeichnen();
    const korb = benannt('Warenkorb, leer')!;
    const klick = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    act(() => {
      korb.dispatchEvent(klick);
    });
    expect(klick.defaultPrevented).toBe(true);
    expect(useWarenkorbSchublade.getState().offen).toBe(true);

    act(() => useWarenkorbSchublade.getState().schliessen());
    const neuerTab = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ctrlKey: true });
    neuerTab.preventDefault = vi.fn(neuerTab.preventDefault.bind(neuerTab));
    act(() => {
      korb.dispatchEvent(neuerTab);
    });
    expect(neuerTab.preventDefault).not.toHaveBeenCalled();
    expect(useWarenkorbSchublade.getState().offen).toBe(false);
  });
});

describe('Kopf: Menüknopf und Menü', () => {
  it('zwei Menüknöpfe (links ab 768 px, rechts außen am Telefon) steuern das Menü', () => {
    zeichnen();
    const [breit, schmal] = menueKnoepfe();
    expect(menueKnoepfe()).toHaveLength(2);
    expect(klassen(breit)).toEqual(expect.arrayContaining(['hidden', 'md:inline-flex', 'mr-4']));
    expect(klassen(schmal)).toContain('md:hidden');
    expect(schmal.parentElement?.lastElementChild).toBe(schmal);
    for (const knopf of menueKnoepfe()) {
      expect(knopf.getAttribute('aria-label')).toBe('Menü öffnen');
      expect(knopf.getAttribute('aria-expanded')).toBe('false');
      expect(knopf.getAttribute('aria-controls')).toBe('menue');
      expect(klassen(knopf)).toEqual(expect.arrayContaining(['h-11', 'w-11', 'md:h-12', 'md:w-12', 'lg:h-16', 'lg:w-20']));
    }
    expect(breit.textContent).toBe('Menü');
  });

  it('öffnet das Menü; der Knopf wird zu „Schließen“; Escape gibt den Fokus an ihn zurück', () => {
    zeichnen();
    const [breit] = menueKnoepfe();
    act(() => breit.focus());
    act(() => breit.click());
    expect(menue().hasAttribute('inert')).toBe(false);
    expect(breit.getAttribute('aria-expanded')).toBe('true');
    expect(breit.getAttribute('aria-label')).toBe('Menü schließen');
    expect(breit.textContent).toBe('Schließen');
    // Der letzte Knopf „Menü schließen“ ist das Kreuz im Panel (funktionsliste.mjs, F-11).
    const schliessen = Array.from(document.querySelectorAll('[aria-label="Menü schließen"]'));
    expect(menue().contains(schliessen[schliessen.length - 1])).toBe(true);
    expect(document.activeElement).toBe(schliessen[schliessen.length - 1]);
    act(() => {
      document.activeElement!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    });
    expect(menue().hasAttribute('inert')).toBe(true);
    expect(breit.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(breit);
  });

  it('schließt beim Seitenwechsel', () => {
    zeichnen();
    act(() => menueKnoepfe()[1].click());
    expect(menue().hasAttribute('inert')).toBe(false);
    nav.pfad = '/autoschluessel';
    zeichnen();
    expect(menue().hasAttribute('inert')).toBe(true);
  });

  it('das Menü liegt außerhalb des <header> (der gleitende Kopf darf es nicht mitnehmen)', () => {
    zeichnen();
    expect(kopf().contains(menue())).toBe(false);
    expect(document.querySelector('header')?.nextElementSibling?.hasAttribute('data-kopf-suche')).toBe(true);
  });
});

describe('Kopf: Shop-Einstieg und Block im Menü (A-110)', () => {
  const SHOP = shopMenue([
    { key: 'code', label: 'Schlüssel nach Code', href: '/schluessel-nach-code', anzahl: 12 },
    { key: 'zylinder', label: 'Zylinder', href: '/gleichschliessende-zylinder/konfigurator', anzahl: 3 },
  ]);

  it('steht zwischen „Termin“ und „Warenkorb“ und führt zu /shop', () => {
    zeichnen();
    const shop = benannt('Shop, alle Kategorien')!;
    expect(shop.tagName).toBe('A');
    expect(shop.getAttribute('href')).toBe('/shop');
    expect(shop.hasAttribute('data-kopfknopf')).toBe(false);
    const reihe = Array.from(kopf().querySelectorAll('a')).map((a) => a.getAttribute('aria-label'));
    expect(reihe.indexOf('Termin anfragen')).toBeLessThan(reihe.indexOf('Shop, alle Kategorien'));
    expect(reihe.indexOf('Shop, alle Kategorien')).toBeLessThan(reihe.indexOf('Warenkorb, leer'));
  });

  it('hat den Symbolknopf-Aufbau: ab 768 px sichtbar, Glyphe mit Formsystem, Beschriftung erst ab 1024 px', () => {
    zeichnen();
    const shop = benannt('Shop, alle Kategorien')!;
    expect(klassen(shop)).toEqual(
      expect.arrayContaining(['hidden', 'md:inline-flex', 'h-11', 'w-11', 'md:h-12', 'md:w-12', 'lg:h-16', 'lg:w-20', 'rounded-knopf']),
    );
    expect(shop.className).not.toMatch(/primary/);
    const svg = shop.querySelector('svg')!;
    expect(svg.getAttribute('width')).toBe('24');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('data-sm24-icon')).toBe('');
    const text = Array.from(shop.querySelectorAll('span')).find((s) => s.className === 'hidden text-caption font-medium lg:block');
    expect(text?.textContent).toBe('Shop');
  });

  it('der zugängliche Name enthält die sichtbare Beschriftung „Shop“', () => {
    zeichnen();
    const name = benannt('Shop, alle Kategorien')!.getAttribute('aria-label') ?? '';
    expect(name).toContain('Shop');
    expect(name).toBe('Shop, alle Kategorien');
  });

  it('Warenkorb bleibt bei leerem Korb ohne Zahl; mit Artikeln zählt er die Stücke', () => {
    zeichnen();
    expect(benannt('Warenkorb, leer')?.querySelector('span[aria-hidden="true"]')).toBeNull();
    act(() => useCartStore.setState({ items: [artikel(3)], shippingOptionId: undefined }));
    expect(benannt('Warenkorb, 3 Artikel')?.querySelector('span[aria-hidden="true"]')?.textContent).toBe('3');
  });

  it('zeigt im schmalen Menü den Block Shop mit den Kategorien, wenn Daten da sind', () => {
    zeichnen({ shop: SHOP });
    act(() => menueKnoepfe()[1].click());
    const abschnitt = menue().querySelector('section[aria-labelledby]')!;
    expect(abschnitt.querySelector('h3')?.textContent).toBe('Shop');
    expect(abschnitt.querySelector('a[href="/shop"]')?.textContent).toBe('Alle Kategorien');
    expect(abschnitt.querySelector('a[href="/schluessel-nach-code"]')?.textContent).toContain('(12)');
  });

  it('ohne Daten entfällt der Block im Menü', () => {
    zeichnen({ shop: null });
    act(() => menueKnoepfe()[1].click());
    expect(menue().querySelector('section[aria-labelledby]')).toBeNull();
  });

  it('die Kopfzeile lädt /shop vor, ohne den Kopf zu verändern', () => {
    expect(QUELLE).toContain('SHOP_HREF');
    expect(QUELLE).toMatch(/const KOPF_ZIELE = \['\/', '\/warenkorb', TERMIN_HREF, SHOP_HREF\] as const;/);
  });
});
