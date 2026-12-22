// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { wacheEinrichten, type WachFenster } from '@/lib/flow/verlassen-warnung';
import { BLENDEN_ZEITEN, UEBERGAENGE } from '@/lib/uebergang';

import { BLENDE_ZEICHNUNG } from './blende-zeichnungen';
import { SeitenUebergang, VERLAUF_SOFORT_MS } from './seiten-uebergang';
import { BLENDE_FRIST_MS } from './uebergang-blende';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const navigation = vi.hoisted(() => ({ pfad: '/shop', router: { push: vi.fn(), prefetch: vi.fn() } }));
vi.mock('next/navigation', () => ({ usePathname: () => navigation.pfad, useRouter: () => navigation.router }));

const css = readFileSync(join(__dirname, '..', '..', '..', 'app', '(site)', 'globals.css'), 'utf8');

describe('SeitenUebergang (A-176, A-187)', () => {
  it('zeichnet ohne Seitenwechsel nichts', () => {
    expect(renderToStaticMarkup(<SeitenUebergang />)).toBe('');
  });

  it('blendet bei Wechseln mit gemeinsamem Element die Seite weich über und hält Topbar, Kopf, Aktionsleiste und Schwebeknöpfe fest', () => {
    expect(css).toContain('::view-transition-old(root) {');
    expect(css).toContain('::view-transition-new(root) {');
    for (const name of ['topbar', 'kopf', 'aktionsleiste', 'whatsapp-knopf', 'berater-knopf']) {
      expect(css).toContain(`view-transition-name: ${name};`);
      expect(css).toContain(`::view-transition-old(${name})`);
    }
  });

  it('springt bei Zurück und Vor sofort an die alte Stelle, ohne über die Seite zu gleiten (A-177)', () => {
    vi.useFakeTimers();
    const behaelter = document.createElement('div');
    const wurzel = createRoot(behaelter);
    act(() => wurzel.render(createElement(SeitenUebergang)));
    const html = document.documentElement;
    expect(html.style.scrollBehavior).toBe('');
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    expect(html.style.scrollBehavior).toBe('auto');
    act(() => vi.advanceTimersByTime(VERLAUF_SOFORT_MS - 1));
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    act(() => vi.advanceTimersByTime(VERLAUF_SOFORT_MS - 1));
    expect(html.style.scrollBehavior).toBe('auto');
    act(() => vi.advanceTimersByTime(1));
    expect(html.style.scrollBehavior).toBe('');
    act(() => window.dispatchEvent(new PopStateEvent('popstate')));
    act(() => wurzel.unmount());
    expect(html.style.scrollBehavior).toBe('');
    vi.useRealTimers();
  });

  it('schließt beim Klick die Blende der Zielrubrik, navigiert und öffnet sie auf dem neuen Pfad (A-187)', () => {
    vi.useFakeTimers();
    const { push, prefetch } = navigation.router;
    push.mockClear();
    prefetch.mockClear();
    const behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    const wurzel = createRoot(behaelter);
    const zeichnen = () => act(() => wurzel.render(createElement(SeitenUebergang)));
    zeichnen();
    const html = document.documentElement;
    html.dataset.bewegung = 'an';
    window.history.replaceState(null, '', '/shop');
    const link = (href: string, eigen?: (e: MouseEvent) => void) => {
      const a = document.createElement('a');
      a.setAttribute('href', href);
      if (eigen) a.addEventListener('click', eigen);
      behaelter.appendChild(a);
      return a;
    };
    const blende = () => behaelter.querySelector<HTMLElement>('.sm24-blende');
    const zeiten = BLENDEN_ZEITEN.scan;

    act(() => link('/elektronische-zutrittsloesungen').click());
    act(() => vi.advanceTimersByTime(0));
    expect(blende()?.dataset.typ).toBe('scan');
    expect(blende()?.dataset.phase).toBe('zu');
    expect(blende()?.getAttribute('aria-hidden')).toBe('true');
    expect(blende()?.textContent).toContain('Elektronische Zutrittslösungen');
    expect(html.dataset.blende).toBe('scan');
    expect(prefetch).toHaveBeenCalledWith('/elektronische-zutrittsloesungen');
    // Erst die geschlossene Blende navigiert; ein zweiter Klick währenddessen startet nichts
    expect(push).not.toHaveBeenCalled();
    act(() => link('/sicherheitstechnik').click());
    act(() => vi.advanceTimersByTime(zeiten.zu));
    expect(push).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledWith('/elektronische-zutrittsloesungen');
    navigation.pfad = '/elektronische-zutrittsloesungen';
    zeichnen();
    act(() => vi.advanceTimersByTime(zeiten.halten));
    expect(blende()?.dataset.phase).toBe('auf');
    act(() => vi.advanceTimersByTime(zeiten.auf));
    expect(blende()).toBeNull();
    expect(html.dataset.blende).toBeUndefined();

    // Übernimmt ein eigener Handler den Klick (Warenkorb-Schublade), bleibt die Blende weg
    act(() => link('/warenkorb', (e) => e.preventDefault()).click());
    act(() => vi.advanceTimersByTime(0));
    expect(blende()).toBeNull();
    // Kein Seitenwechsel: gleicher Pfad, Modifikator
    window.history.replaceState(null, '', '/elektronische-zutrittsloesungen');
    act(() => link('/elektronische-zutrittsloesungen?seite=2').click());
    act(() => link('/autoschluessel').dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true })));
    act(() => vi.advanceTimersByTime(0));
    expect(blende()).toBeNull();

    // Ohne eigenen Typ: die Marke; kommt keine neue Seite, öffnet die Frist
    act(() => link('/standorte/beispiel').click());
    act(() => vi.advanceTimersByTime(0));
    expect(blende()?.dataset.typ).toBe('start');
    expect(blende()?.textContent).toContain('SCHLÜSSELMACHER24');
    act(() => vi.advanceTimersByTime(BLENDE_FRIST_MS));
    expect(blende()?.dataset.phase).toBe('auf');
    act(() => vi.advanceTimersByTime(BLENDEN_ZEITEN.start.auf));
    expect(blende()).toBeNull();

    // Ruhig: der Link navigiert selbst, ohne Blende
    html.dataset.bewegung = 'ruhig';
    let abgewehrt = true;
    act(() =>
      link('/sicherheitstechnik', (e) => {
        abgewehrt = e.defaultPrevented;
        e.preventDefault();
      }).click(),
    );
    act(() => vi.advanceTimersByTime(0));
    expect(abgewehrt).toBe(false);
    expect(blende()).toBeNull();

    act(() => wurzel.unmount());
    expect(html.dataset.blende).toBeUndefined();
    delete html.dataset.bewegung;
    navigation.pfad = '/shop';
    behaelter.remove();
    vi.useRealTimers();
  });

  it.each(['an', 'ruhig'])('lädt das Ziel bei gewählten Dateien neu, damit der Browser nachfragt (Bewegung „%s“)', (bewegung) => {
    vi.useFakeTimers();
    const { push } = navigation.router;
    push.mockClear();
    const laden = vi.spyOn(window.location, 'assign').mockImplementation(() => {});
    window.history.replaceState(null, '', '/service-und-termin/kontakt');
    const html = document.documentElement;
    html.dataset.bewegung = bewegung;
    const behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    const wurzel = createRoot(behaelter);
    act(() => wurzel.render(createElement(SeitenUebergang)));
    // Der Testbrowser soll nirgends hinladen; an der Blende vorbei, damit der Klick nicht als übernommen gilt
    const halt = (e: Event) => Event.prototype.preventDefault.call(e);
    window.addEventListener('click', halt);
    // Meldet, ob das Ereignis beim Link schon abgewehrt war: Nur dann wechselt `<Link>` nicht selbst in der App.
    const klick = (href: string, uebernehmen = false) => {
      let abgewehrt = false;
      const a = document.createElement('a');
      a.setAttribute('href', href);
      a.addEventListener('click', (e) => {
        abgewehrt = e.defaultPrevented;
        if (uebernehmen) e.preventDefault();
      });
      behaelter.appendChild(a);
      act(() => a.click());
      act(() => vi.advanceTimersByTime(BLENDEN_ZEITEN.kasse.zu));
      return abgewehrt;
    };

    const aufheben = wacheEinrichten(window as unknown as WachFenster, undefined, { wache: false });
    expect(klick('/beratung#rueckruf')).toBe(true);
    expect(laden).toHaveBeenCalledExactlyOnceWith('/beratung#rueckruf');
    expect(push).not.toHaveBeenCalled();
    expect(behaelter.querySelector('.sm24-blende')).toBeNull();
    // Übernimmt ein eigener Handler den Klick (Warenkorb-Schublade), bleibt die Seite stehen
    klick('/warenkorb', true);
    // Gleicher Pfad: Die Seite wird nicht verlassen
    expect(klick('/service-und-termin/kontakt?thema=schluessel')).toBe(false);
    expect(laden).toHaveBeenCalledTimes(1);

    // Dateien entfernt oder abgesendet: wieder der gewohnte Wechsel
    aufheben();
    expect(klick('/shop')).toBe(bewegung === 'an');
    expect(laden).toHaveBeenCalledTimes(1);
    expect(push).toHaveBeenCalledTimes(bewegung === 'an' ? 1 : 0);

    act(() => wurzel.unmount());
    window.removeEventListener('click', halt);
    delete html.dataset.bewegung;
    behaelter.remove();
    laden.mockRestore();
    vi.useRealTimers();
  });

  it('hat für jede Rubrik eine Zeichnung', () => {
    for (const typ of UEBERGAENGE) expect(BLENDE_ZEICHNUNG[typ], typ).toBeTruthy();
  });

  it('steht bei ruhiger Darstellung still', () => {
    expect(css).toMatch(/:where\(:root:not\(\[data-bewegung='an'\]\)\)::view-transition-old\(\*\)[^{]*\{\n {2}animation: none !important;/);
  });
});
