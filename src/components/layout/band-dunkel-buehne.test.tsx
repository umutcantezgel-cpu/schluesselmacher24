// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { BandDunkelBuehne } from './band-dunkel-buehne';

/*
 * Bühne des dunklen Bandes (B-44) im DOM: Lichtpunkte und Oszilloskop sind Dauerschleifen mit sichtbarem
 * Pause-Knopf außerhalb der schmückenden Ebene. Sie laufen nur bei „an“, im Bild, im sichtbaren Tab und
 * ohne Pause; bei „ruhig“ gibt es weder Bühne noch Knopf. Beobachter und Tab-Zustand sind nachgestellt.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({ usePathname: () => '/elektronische-zutrittsloesungen' }));

class SichtBeobachter {
  static alle: SichtBeobachter[] = [];
  beobachtet: Element[] = [];
  constructor(public rueckruf: IntersectionObserverCallback) {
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

const ursprungSicht = globalThis.IntersectionObserver;
let tab: DocumentVisibilityState = 'visible';
let wurzel: Root | null = null;
let behaelter: HTMLDivElement;

async function zeige(bewegung: 'an' | 'ruhig') {
  document.documentElement.setAttribute('data-bewegung', bewegung);
  behaelter = document.createElement('div');
  document.body.append(behaelter);
  wurzel = createRoot(behaelter);
  await act(async () => wurzel!.render(<BandDunkelBuehne dekor="signal" />));
}

const ebene = () => behaelter.querySelector<HTMLElement>('[data-motion="B-44"]');
const knopf = () => behaelter.querySelector('button');
const sichtDerEbene = () => SichtBeobachter.alle.find((b) => b.beobachtet.includes(ebene()!))!;

beforeEach(() => {
  SichtBeobachter.alle = [];
  tab = 'visible';
  globalThis.IntersectionObserver = SichtBeobachter as unknown as typeof IntersectionObserver;
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => tab });
});

afterEach(async () => {
  await act(async () => wurzel?.unmount());
  wurzel = null;
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-bewegung');
  globalThis.IntersectionObserver = ursprungSicht;
  delete (document as { visibilityState?: unknown }).visibilityState;
});

describe('BandDunkelBuehne (B-44)', () => {
  it('trägt ihre Kennung und die der Teile; der Pause-Knopf steht bedienbar neben der schmückenden Ebene', async () => {
    await zeige('an');
    const wurzelEbene = ebene()!;
    expect(wurzelEbene.getAttribute('aria-hidden')).toBe('true');
    expect(wurzelEbene.className).toContain('-z-10');
    expect(wurzelEbene.className).toContain('mix-blend-lighten');
    expect(wurzelEbene.querySelector('[data-motion="B-43"]')).not.toBeNull();
    expect(wurzelEbene.querySelector('[data-motion="B-45"]')).not.toBeNull();

    const pause = knopf()!;
    expect(pause.getAttribute('aria-label')).toBe('Animation im Band anhalten');
    expect(wurzelEbene.contains(pause)).toBe(false);
    expect(pause.closest('[aria-hidden="true"]')).toBeNull();
    expect(pause.className).toContain('pointer-events-auto');
    expect(pause.className).toContain('min-h-touch');
    expect(pause.className).toContain('min-w-touch');
    // Dunkle Fläche: Rahmen in `border-strong` (≥ 3:1), keine Rohfarben.
    expect(pause.className).toContain('border-border-strong');
  });

  it('zeigt bei „ruhig“ weder Bühne noch Knopf', async () => {
    await zeige('ruhig');
    expect(behaelter.innerHTML).toBe('');
  });

  it('lässt die Schleife nur im Bild, im sichtbaren Tab und ohne Pause laufen', async () => {
    await zeige('an');
    expect(ebene()!.getAttribute('data-schleife')).toBe('aus');
    await act(async () => sichtDerEbene().melden(true));
    expect(ebene()!.getAttribute('data-schleife')).toBe('an');

    await act(async () => knopf()!.click());
    expect(knopf()!.getAttribute('aria-label')).toBe('Animation im Band fortsetzen');
    expect(ebene()!.getAttribute('data-schleife')).toBe('aus');
    await act(async () => knopf()!.click());
    expect(knopf()!.getAttribute('aria-label')).toBe('Animation im Band anhalten');
    expect(ebene()!.getAttribute('data-schleife')).toBe('an');

    await act(async () => sichtDerEbene().melden(false));
    expect(ebene()!.getAttribute('data-schleife')).toBe('aus');
    await act(async () => sichtDerEbene().melden(true));

    tab = 'hidden';
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(ebene()!.getAttribute('data-schleife')).toBe('aus');
    tab = 'visible';
    await act(async () => document.dispatchEvent(new Event('visibilitychange')));
    expect(ebene()!.getAttribute('data-schleife')).toBe('an');
  });
});
