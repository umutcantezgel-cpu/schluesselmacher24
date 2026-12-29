// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RUHE_VORLAUF } from './use-ruhe-bereit';

/*
 * Spätbühnen (A-194): Die Pakete der Hero- und der Bandbühne laden erst, wenn sie erscheinen dürfen
 * (Band nahe am Bild, dann Leerlauf; Hero im Leerlauf, ab 1024 px), nie bei „ruhig“ oder „Daten sparen“.
 * Die Bühnen selbst sind Attrappen; gezählt wird, wann `next/dynamic` ihr Modul anfordert. Der Hero setzt
 * seinen Pause-Knopf außerhalb des Bildgrunds und steuert die Schleife (B-78) über `useDauerschleife`.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const geladen = vi.hoisted(() => [] as string[]);

vi.mock('@/components/start/start-hero-motion', () => {
  geladen.push('hero');
  return { StartHeroMotion: ({ laeuft }: { laeuft: boolean }) => <div data-buehne="hero" data-laeuft={String(laeuft)} /> };
});
vi.mock('@/components/layout/band-dunkel-buehne', () => {
  geladen.push('band');
  return { BandDunkelBuehne: ({ dekor }: { dekor: string }) => <div data-buehne="band" data-dekor={dekor} /> };
});

class SichtBeobachter {
  static alle: SichtBeobachter[] = [];
  beobachtet: Element[] = [];
  constructor(
    public rueckruf: IntersectionObserverCallback,
    public optionen?: IntersectionObserverInit,
  ) {
    SichtBeobachter.alle.push(this);
  }
  observe(element: Element) {
    this.beobachtet.push(element);
  }
  disconnect() {
    this.beobachtet = [];
  }
  melden(sichtbar: boolean) {
    const eintraege = this.beobachtet.map((target) => ({ target, isIntersecting: sichtbar }) as IntersectionObserverEntry);
    this.rueckruf(eintraege, this as unknown as IntersectionObserver);
  }
}

const ursprung = {
  sicht: globalThis.IntersectionObserver,
  leerlauf: window.requestIdleCallback,
  leerlaufAbbruch: window.cancelIdleCallback,
  medien: window.matchMedia,
  verbindung: Object.getOwnPropertyDescriptor(navigator, 'connection'),
};
let leerlaeufe: Array<() => void> = [];
let breit = true;
let tab: DocumentVisibilityState = 'visible';
let wurzel: Root | null = null;
let behaelter: HTMLDivElement;
let modul: typeof import('./spaet-buehnen') & typeof import('@/components/start/start-hero-buehne');

async function zeige(bewegung: 'an' | 'ruhig', knoten: (m: typeof modul) => ReactNode) {
  document.documentElement.setAttribute('data-bewegung', bewegung);
  behaelter = document.createElement('div');
  document.body.append(behaelter);
  wurzel = createRoot(behaelter);
  await act(async () => wurzel!.render(knoten(modul)));
}

async function leerlaufAusfuehren() {
  const anstehend = leerlaeufe;
  leerlaeufe = [];
  await act(async () => anstehend.forEach((rueckruf) => rueckruf()));
}

/** Wartet, bis `next/dynamic` das angeforderte Modul eingesetzt hat. */
async function bisDa(selektor: string) {
  for (let i = 0; i < 20 && !behaelter.querySelector(selektor); i += 1) {
    await act(async () => new Promise((fertig) => setTimeout(fertig, 0)));
  }
  return behaelter.querySelector<HTMLElement>(selektor);
}

const knopf = () => behaelter.querySelector('button');

beforeEach(async () => {
  geladen.length = 0;
  SichtBeobachter.alle = [];
  leerlaeufe = [];
  breit = true;
  tab = 'visible';
  globalThis.IntersectionObserver = SichtBeobachter as unknown as typeof IntersectionObserver;
  window.requestIdleCallback = vi.fn((rueckruf: IdleRequestCallback) => leerlaeufe.push(() => rueckruf({} as IdleDeadline)));
  window.cancelIdleCallback = vi.fn();
  window.matchMedia = ((anfrage: string) => ({
    matches: anfrage.includes('1024px') ? breit : false,
    media: anfrage,
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => tab });
  vi.resetModules();
  modul = { ...(await import('./spaet-buehnen')), ...(await import('@/components/start/start-hero-buehne')) };
});

afterEach(async () => {
  await act(async () => wurzel?.unmount());
  wurzel = null;
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-bewegung');
  globalThis.IntersectionObserver = ursprung.sicht;
  window.requestIdleCallback = ursprung.leerlauf;
  window.cancelIdleCallback = ursprung.leerlaufAbbruch;
  window.matchMedia = ursprung.medien;
  if (ursprung.verbindung) Object.defineProperty(navigator, 'connection', ursprung.verbindung);
  else delete (navigator as { connection?: unknown }).connection;
  delete (document as { visibilityState?: unknown }).visibilityState;
});

describe('BandDunkelBuehneSpaet', () => {
  const band = (m: typeof modul) => (
    <div className="relative isolate">
      <m.BandDunkelBuehneSpaet dekor="signal" />
    </div>
  );

  it('lädt die Bühne erst, wenn das Band nahe am Bild ist und danach Leerlauf herrscht', async () => {
    await zeige('an', band);
    const messflaeche = behaelter.querySelector<HTMLElement>('.isolate > div')!;
    // Messfläche ohne eigenen Stapelkontext und ohne Layout: Die Bühne mischt später wie bisher mit dem Band.
    expect(messflaeche.getAttribute('aria-hidden')).toBe('true');
    expect(messflaeche.className).toBe('pointer-events-none absolute inset-0');
    const beobachter = SichtBeobachter.alle.find((b) => b.beobachtet.includes(messflaeche))!;
    expect(beobachter.optionen).toEqual({ rootMargin: RUHE_VORLAUF });

    await act(async () => beobachter.melden(false));
    expect(leerlaeufe).toHaveLength(0);
    await act(async () => beobachter.melden(true));
    expect(leerlaeufe).toHaveLength(1);
    expect(behaelter.querySelector('[data-buehne]')).toBeNull();
    expect(geladen).toEqual([]);

    await leerlaufAusfuehren();
    const buehne = await bisDa('[data-buehne="band"]');
    expect(buehne?.getAttribute('data-dekor')).toBe('signal');
    expect(geladen).toEqual(['band']);
    expect(behaelter.querySelector('.isolate > .pointer-events-none')).toBeNull();
  });

  it('lädt bei „ruhig“ nichts, auch wenn das Band im Bild ist', async () => {
    await zeige('ruhig', band);
    await act(async () => SichtBeobachter.alle[0].melden(true));
    await leerlaufAusfuehren();
    await bisDa('[data-buehne]');
    expect(behaelter.querySelector('[data-buehne]')).toBeNull();
    expect(geladen).toEqual([]);
  });

  it('lädt mit „Daten sparen“ nichts', async () => {
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
    await zeige('an', band);
    expect(SichtBeobachter.alle).toHaveLength(0);
    expect(leerlaeufe).toHaveLength(0);
    expect(geladen).toEqual([]);
  });
});

describe('StartHeroBuehne (B-78)', () => {
  const hero = (m: typeof modul) => (
    <m.StartHeroBuehne>
      <picture data-foto="ja" />
    </m.StartHeroBuehne>
  );

  it('zeigt das Foto sofort und lädt die Bühne erst im Leerlauf, mit Pause-Knopf außerhalb des Grunds', async () => {
    await zeige('an', hero);
    const grund = behaelter.firstElementChild as HTMLElement;
    expect(grund.className).toBe('absolute inset-0 -z-10');
    expect(grund.querySelector('[data-foto]')).not.toBeNull();
    expect(behaelter.querySelector('[data-buehne]')).toBeNull();
    expect(knopf()).toBeNull();
    expect(geladen).toEqual([]);

    await leerlaufAusfuehren();
    const buehne = await bisDa('[data-buehne="hero"]');
    expect(geladen).toEqual(['hero']);
    expect(grund.contains(buehne)).toBe(true);
    const pause = knopf()!;
    expect(pause.getAttribute('aria-label')).toBe('Animation im Kopfbild anhalten');
    expect(grund.contains(pause)).toBe(false);
    expect(pause.closest('[aria-hidden="true"]')).toBeNull();
    expect(pause.className).toContain('pointer-events-auto');
    expect(pause.className).toContain('border-border-strong');
    expect(pause.className).toContain('min-h-touch');
  });

  it('lädt unter 1024 px, bei „ruhig“ und mit „Daten sparen“ keine Bühne und zeigt keinen Knopf', async () => {
    breit = false;
    await zeige('an', hero);
    await leerlaufAusfuehren();
    await bisDa('[data-buehne]');
    expect(behaelter.querySelector('[data-buehne]')).toBeNull();
    expect(knopf()).toBeNull();
    await act(async () => wurzel!.unmount());

    breit = true;
    await zeige('ruhig', hero);
    await leerlaufAusfuehren();
    await bisDa('[data-buehne]');
    expect(behaelter.querySelector('[data-buehne]')).toBeNull();
    expect(knopf()).toBeNull();
    await act(async () => wurzel!.unmount());

    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
    await zeige('an', hero);
    expect(leerlaeufe).toHaveLength(0);
    expect(knopf()).toBeNull();
    expect(geladen).toEqual([]);
  });

  it('lässt die Schleife nur im Bild, im sichtbaren Tab und ohne Pause laufen', async () => {
    await zeige('an', hero);
    await leerlaufAusfuehren();
    const buehne = (await bisDa('[data-buehne="hero"]'))!;
    const [sicht] = SichtBeobachter.alle;
    // Vor der ersten Meldung des Beobachters gilt der Grund als außerhalb des Bildes.
    expect(buehne.getAttribute('data-laeuft')).toBe('false');
    await act(async () => sicht.melden(true));
    expect(buehne.getAttribute('data-laeuft')).toBe('true');

    await act(async () => knopf()!.click());
    expect(knopf()!.getAttribute('aria-label')).toBe('Animation im Kopfbild fortsetzen');
    expect(buehne.getAttribute('data-laeuft')).toBe('false');
    await act(async () => knopf()!.click());
    expect(buehne.getAttribute('data-laeuft')).toBe('true');

    await act(async () => sicht.melden(false));
    expect(buehne.getAttribute('data-laeuft')).toBe('false');
    await act(async () => sicht.melden(true));

    tab = 'hidden';
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(buehne.getAttribute('data-laeuft')).toBe('false');
    tab = 'visible';
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(buehne.getAttribute('data-laeuft')).toBe('true');
  });
});
