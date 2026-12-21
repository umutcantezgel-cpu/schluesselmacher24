// @vitest-environment happy-dom
import { act, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RUHE_FRIST_MS, RUHE_RUECKFALL_MS, RUHE_VORLAUF, useRuheBereit } from './use-ruhe-bereit';

/*
 * Ruhe-Helfer der Spätbühnen (A-194): erst nahe am Bild, dann im Leerlauf, einmalig; mit „Daten sparen“ nie.
 * Beobachter und Leerlauf sind nachgestellt, damit jeder Schritt einzeln ausgelöst werden kann.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

class SichtBeobachter {
  static alle: SichtBeobachter[] = [];
  beobachtet: Element[] = [];
  getrennt = false;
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
    this.getrennt = true;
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
  verbindung: Object.getOwnPropertyDescriptor(navigator, 'connection'),
};
let leerlaeufe: Array<{ id: number; rueckruf: () => void; optionen?: IdleRequestOptions }> = [];
let wurzel: Root | null = null;
let ergebnis: boolean[] = [];

function MitElement() {
  const ref = useRef<HTMLDivElement>(null);
  ergebnis.push(useRuheBereit(ref));
  return <div ref={ref} />;
}

function OhneElement() {
  ergebnis.push(useRuheBereit());
  return null;
}

async function zeige(knoten: React.ReactNode) {
  const behaelter = document.createElement('div');
  document.body.append(behaelter);
  wurzel = createRoot(behaelter);
  await act(async () => wurzel!.render(knoten));
}

async function leerlaufAusfuehren() {
  const anstehend = leerlaeufe;
  leerlaeufe = [];
  await act(async () => anstehend.forEach((eintrag) => eintrag.rueckruf()));
}

const zuletzt = () => ergebnis.at(-1);

beforeEach(() => {
  SichtBeobachter.alle = [];
  leerlaeufe = [];
  ergebnis = [];
  globalThis.IntersectionObserver = SichtBeobachter as unknown as typeof IntersectionObserver;
  let naechste = 0;
  window.requestIdleCallback = vi.fn((rueckruf: IdleRequestCallback, optionen?: IdleRequestOptions) => {
    naechste += 1;
    leerlaeufe.push({ id: naechste, rueckruf: () => rueckruf({} as IdleDeadline), optionen });
    return naechste;
  });
  window.cancelIdleCallback = vi.fn((id: number) => {
    leerlaeufe = leerlaeufe.filter((eintrag) => eintrag.id !== id);
  });
});

afterEach(async () => {
  await act(async () => wurzel?.unmount());
  wurzel = null;
  document.body.innerHTML = '';
  globalThis.IntersectionObserver = ursprung.sicht;
  window.requestIdleCallback = ursprung.leerlauf;
  window.cancelIdleCallback = ursprung.leerlaufAbbruch;
  if (ursprung.verbindung) Object.defineProperty(navigator, 'connection', ursprung.verbindung);
  else delete (navigator as { connection?: unknown }).connection;
  vi.useRealTimers();
});

describe('useRuheBereit', () => {
  it('wartet ohne Element nur auf den Leerlauf, mit Frist', async () => {
    await zeige(<OhneElement />);
    expect(zuletzt()).toBe(false);
    expect(leerlaeufe).toHaveLength(1);
    expect(leerlaeufe[0].optionen).toEqual({ timeout: RUHE_FRIST_MS });
    await leerlaufAusfuehren();
    expect(zuletzt()).toBe(true);
  });

  it('wartet mit Element erst auf die Nähe zum Bild, danach auf den Leerlauf', async () => {
    await zeige(<MitElement />);
    const [beobachter] = SichtBeobachter.alle;
    expect(beobachter.optionen).toEqual({ rootMargin: RUHE_VORLAUF });
    expect(beobachter.beobachtet).toHaveLength(1);
    expect(leerlaeufe).toHaveLength(0);

    await act(async () => beobachter.melden(false));
    expect(leerlaeufe).toHaveLength(0);
    expect(zuletzt()).toBe(false);

    await act(async () => beobachter.melden(true));
    expect(beobachter.getrennt).toBe(true);
    expect(leerlaeufe).toHaveLength(1);
    expect(zuletzt()).toBe(false);

    await leerlaufAusfuehren();
    expect(zuletzt()).toBe(true);
    // Einmalig: kein neuer Beobachter, kein neues Warten.
    expect(SichtBeobachter.alle).toHaveLength(1);
    expect(leerlaeufe).toHaveLength(0);
  });

  it('gilt ohne IntersectionObserver als sichtbar', async () => {
    delete (globalThis as { IntersectionObserver?: unknown }).IntersectionObserver;
    await zeige(<MitElement />);
    expect(leerlaeufe).toHaveLength(1);
    await leerlaufAusfuehren();
    expect(zuletzt()).toBe(true);
  });

  it('nimmt ohne requestIdleCallback eine kurze Wartezeit', async () => {
    vi.useFakeTimers();
    delete (window as { requestIdleCallback?: unknown }).requestIdleCallback;
    await zeige(<OhneElement />);
    await act(async () => vi.advanceTimersByTime(RUHE_RUECKFALL_MS - 1));
    expect(zuletzt()).toBe(false);
    await act(async () => vi.advanceTimersByTime(1));
    expect(zuletzt()).toBe(true);
  });

  it('bleibt mit „Daten sparen“ aus: kein Beobachter, kein Warten', async () => {
    Object.defineProperty(navigator, 'connection', { configurable: true, value: { saveData: true } });
    await zeige(<MitElement />);
    expect(SichtBeobachter.alle).toHaveLength(0);
    expect(leerlaeufe).toHaveLength(0);
    expect(zuletzt()).toBe(false);
  });

  it('räumt beim Aushängen Beobachter und Leerlauf ab', async () => {
    await zeige(<MitElement />);
    const [beobachter] = SichtBeobachter.alle;
    await act(async () => wurzel!.unmount());
    wurzel = null;
    expect(beobachter.getrennt).toBe(true);

    await zeige(<OhneElement />);
    expect(leerlaeufe).toHaveLength(1);
    const { id } = leerlaeufe[0];
    await act(async () => wurzel!.unmount());
    wurzel = null;
    expect(window.cancelIdleCallback).toHaveBeenCalledWith(id);
    expect(leerlaeufe).toHaveLength(0);
  });

  it('räumt die Ersatz-Wartezeit beim Aushängen ab', async () => {
    vi.useFakeTimers();
    delete (window as { requestIdleCallback?: unknown }).requestIdleCallback;
    await zeige(<OhneElement />);
    expect(vi.getTimerCount()).toBe(1);
    await act(async () => wurzel!.unmount());
    wurzel = null;
    expect(vi.getTimerCount()).toBe(0);
  });
});
