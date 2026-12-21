// @vitest-environment happy-dom
import { act, useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi, type MockInstance } from 'vitest';

import type { RubrikSchritt } from '@/lib/types';

import { FraesSzene } from './fraes-szene';

/*
 * Bühne der Fräs-Szene im DOM (happy-dom): Bei Bewegung „an“ und ab 1024 px zeichnet sie das Motiv des
 * Schritts an der Leselinie nach dem Scrollweg; das Orange erscheint nur, solange der Fräser schneidet.
 * Gemessen wird nur beim Start und bei Größenänderungen, je Bild nur Scrollstand und Fensterhöhe gelesen.
 * Bei „ruhig“ und unter 1024 px schreibt sie nichts und hört nicht aufs Scrollen. Lagen, Bilder,
 * Medienabfrage, Größenbeobachter und Schriften sind nachgestellt.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SCHRITTE: RubrikSchritt[] = [
  { titel: 'Code finden', text: 'Erster Text.', icon: 'schluessel-nach-code' },
  { titel: 'Fertigung', text: 'Zweiter Text.', icon: 'werkstatt' },
];

/** Lagen ab Seitenanfang (Oberkante, Höhe); `getBoundingClientRect` liefert sie relativ zum Scrollstand. */
const SZENE = { oben: 0, hoehe: 2000 };
const SCHRITT_LAGEN = [{ oben: 300, hoehe: 600 }, { oben: 900, hoehe: 600 }];
/** Je Messung: die Szene und jeder Schritt. */
const JE_MESSUNG = 1 + SCHRITTE.length;

class GroessenBeobachter {
  static alle: GroessenBeobachter[] = [];
  rueckruf: () => void;
  beobachtet: Element[] = [];
  constructor(rueckruf: () => void) {
    this.rueckruf = rueckruf;
    GroessenBeobachter.alle.push(this);
  }
  observe(element: Element) {
    this.beobachtet.push(element);
  }
  unobserve() {}
  disconnect() {
    this.beobachtet = [];
  }
}

let wurzel: Root | null = null;
let behaelter: HTMLDivElement;
let bilder: FrameRequestCallback[] = [];
let breit = true;
let schriftenFertig: () => void = () => {};
let messung: MockInstance;
let hoererAn: MockInstance;
let hoererAb: MockInstance;
const medienHoerer = new Set<() => void>();
const ursprung = {
  bildAnfrage: window.requestAnimationFrame,
  bildAbbruch: window.cancelAnimationFrame,
  medienAbfrage: window.matchMedia,
  groessenBeobachter: globalThis.ResizeObserver,
};

/** Führt anstehende Bilder aus, höchstens `max`; gibt zurück, wie viele liefen. */
function bilderAusfuehren(max = 1, jeBild?: () => void): number {
  let gelaufen = 0;
  while (bilder.length && gelaufen < max) {
    const anstehend = bilder;
    bilder = [];
    anstehend.forEach((rueckruf) => rueckruf(0));
    gelaufen += 1;
    jeBild?.();
  }
  return gelaufen;
}

function scrolle(y: number) {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y });
  window.dispatchEvent(new Event('scroll'));
}

function breiteWechseln(wert: boolean) {
  breit = wert;
  medienHoerer.forEach((hoerer) => hoerer());
}

const scrollHoerer = (spion: MockInstance) => spion.mock.calls.filter(([art]) => art === 'scroll').length;

/** Steht hinter der Szene: Sein Layout-Effekt läuft nach dem der Bühne und sieht, was vor dem ersten Malen steht. */
function Nachher({ danach }: { danach: () => void }) {
  useLayoutEffect(() => {
    danach();
  });
  return null;
}

async function zeige(bewegung: 'an' | 'ruhig', vorDemMalen?: () => void) {
  document.documentElement.setAttribute('data-bewegung', bewegung);
  behaelter = document.createElement('div');
  document.body.append(behaelter);
  wurzel = createRoot(behaelter);
  let erstesMal = true;
  const einmal = () => {
    if (erstesMal) vorDemMalen?.();
    erstesMal = false;
  };
  await act(async () => {
    wurzel!.render(
      <>
        <FraesSzene schritte={SCHRITTE} />
        <Nachher danach={einmal} />
      </>,
    );
  });
}

const buehnenBilder = () => [...behaelter.querySelectorAll<HTMLElement>('[data-fraes-bild]')];
const linien = (bild: Element) => [...bild.querySelectorAll<SVGElement>('[data-strich]')];
const kontakt = () => behaelter.querySelector<SVGElement>('[data-kontakt]')!;

beforeEach(() => {
  bilder = [];
  breit = true;
  medienHoerer.clear();
  GroessenBeobachter.alle = [];
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 1000 });
  Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
  const bereit = new Promise<void>((erfuellen) => {
    schriftenFertig = erfuellen;
  });
  Object.defineProperty(document, 'fonts', { configurable: true, value: { ready: bereit } });
  window.requestAnimationFrame = (rueckruf) => bilder.push(rueckruf);
  window.cancelAnimationFrame = () => {
    bilder = [];
  };
  window.matchMedia = ((anfrage: string) => ({
    get matches() {
      return anfrage === '(min-width: 1024px)' && breit;
    },
    media: anfrage,
    addEventListener: (_: string, hoerer: () => void) => medienHoerer.add(hoerer),
    removeEventListener: (_: string, hoerer: () => void) => medienHoerer.delete(hoerer),
  })) as unknown as typeof window.matchMedia;
  globalThis.ResizeObserver = GroessenBeobachter as unknown as typeof ResizeObserver;
  messung = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
    const index = this.parentElement ? [...this.parentElement.children].indexOf(this) : -1;
    const lage = this.hasAttribute('data-fraes-szene')
      ? SZENE
      : this.hasAttribute('data-fraes-schritt')
        ? SCHRITT_LAGEN[index]
        : { oben: 0, hoehe: 0 };
    const oben = lage.oben - window.scrollY;
    return { top: oben, bottom: oben + lage.hoehe, height: lage.hoehe, left: 0, right: 800, width: 800, x: 0, y: oben, toJSON: () => ({}) };
  });
  hoererAn = vi.spyOn(window, 'addEventListener');
  hoererAb = vi.spyOn(window, 'removeEventListener');
});

afterEach(async () => {
  await act(async () => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
  vi.restoreAllMocks();
  document.documentElement.removeAttribute('data-bewegung');
  delete (document as { fonts?: unknown }).fonts;
  window.requestAnimationFrame = ursprung.bildAnfrage;
  window.cancelAnimationFrame = ursprung.bildAbbruch;
  window.matchMedia = ursprung.medienAbfrage;
  globalThis.ResizeObserver = ursprung.groessenBeobachter;
});

describe('Bühne der Fräs-Szene', () => {
  it('zeichnet das Motiv des Schritts an der Leselinie so weit wie sein Scrollweg, schon vor dem ersten Malen', async () => {
    let vorDemMalen: { aktiv?: string; strich?: string } = {};
    await zeige('an', () => {
      const [code] = buehnenBilder();
      vorDemMalen = { aktiv: code.dataset.aktiv, strich: linien(code)[0].style.strokeDashoffset };
    });
    expect(vorDemMalen).toEqual({ aktiv: 'true', strich: '0.000' });
    const [code, fraesen] = buehnenBilder();
    expect(code.dataset.aktiv).toBe('true');
    expect(fraesen.dataset.aktiv).toBe('false');
    // Leselinie 600 px, Schritt ab 300 px, 600 px hoch: halber Schrittweg (z ≈ 0,83)
    const werte = linien(code).map((linie) => Number(linie.style.strokeDashoffset));
    expect(werte[0]).toBe(0);
    expect(werte[werte.length - 1]).toBeGreaterThan(0);
    expect(code.style.transform).toMatch(/^translate\(.+\) scale\(1\.0\d+\)$/);
  });

  it('steht beim Laden mitten in der Szene sofort beim richtigen Schritt (Layout-Effekt, nicht erst nach dem Malen)', async () => {
    Object.defineProperty(window, 'scrollY', { configurable: true, value: 800 });
    let aktivVorDemMalen: (string | undefined)[] = [];
    await zeige('an', () => {
      aktivVorDemMalen = buehnenBilder().map((bild) => bild.dataset.aktiv);
    });
    expect(aktivVorDemMalen).toEqual(['false', 'true']);
    expect(linien(buehnenBilder()[1]).every((linie) => linie.style.strokeDashoffset === '0.000')).toBe(true);
  });

  it('wechselt zum nächsten Schritt, zeichnet ihn mit Trägheit und zeigt Orange nur beim Schnitt', async () => {
    await zeige('an');
    scrolle(800);
    const orange: string[] = [];
    const gelaufen = bilderAusfuehren(300, () => orange.push(kontakt().style.opacity));
    const [code, fraesen] = buehnenBilder();
    expect(code.dataset.aktiv).toBe('false');
    expect(fraesen.dataset.aktiv).toBe('true');
    expect(gelaufen).toBeGreaterThan(10);
    expect(gelaufen).toBeLessThan(300);
    expect(orange).toContain('1');
    expect(orange[orange.length - 1]).toBe('0');
    expect(linien(fraesen).every((linie) => linie.style.strokeDashoffset === '0.000')).toBe(true);
  });

  it('misst nur beim Start und bei Größenänderungen; Scroll- und Trägheitsbilder lesen kein Layout', async () => {
    await zeige('an');
    expect(messung).toHaveBeenCalledTimes(JE_MESSUNG);
    scrolle(400);
    bilderAusfuehren(5);
    scrolle(800);
    expect(bilderAusfuehren(300)).toBeGreaterThan(10);
    expect(messung).toHaveBeenCalledTimes(JE_MESSUNG);

    window.dispatchEvent(new Event('resize'));
    expect(messung).toHaveBeenCalledTimes(2 * JE_MESSUNG);
    const [beobachter] = GroessenBeobachter.alle;
    expect(beobachter.beobachtet).toContain(behaelter.querySelector('[data-fraes-szene]'));
    beobachter.rueckruf();
    expect(messung).toHaveBeenCalledTimes(3 * JE_MESSUNG);
    await act(async () => schriftenFertig());
    expect(messung).toHaveBeenCalledTimes(4 * JE_MESSUNG);
    bilderAusfuehren(300);
    expect(messung).toHaveBeenCalledTimes(4 * JE_MESSUNG);
  });

  it('hört unter 1024 px nicht aufs Scrollen und misst nicht; beim Wechsel der Breite an- und abgemeldet', async () => {
    breit = false;
    await zeige('an');
    expect(scrollHoerer(hoererAn)).toBe(0);
    expect(messung).not.toHaveBeenCalled();
    scrolle(800);
    expect(bilder).toHaveLength(0);
    expect(linien(buehnenBilder()[0]).every((linie) => linie.style.strokeDashoffset === '')).toBe(true);

    breiteWechseln(true);
    expect(scrollHoerer(hoererAn)).toBe(1);
    expect(messung).toHaveBeenCalledTimes(JE_MESSUNG);
    expect(buehnenBilder()[1].dataset.aktiv).toBe('true');

    breiteWechseln(false);
    expect(scrollHoerer(hoererAb)).toBe(1);
    expect(GroessenBeobachter.alle[0].beobachtet).toHaveLength(0);
    scrolle(0);
    window.dispatchEvent(new Event('resize'));
    expect(bilder).toHaveLength(0);
    expect(messung).toHaveBeenCalledTimes(JE_MESSUNG);
  });

  it('schreibt bei „ruhig“ nichts und hört nicht aufs Scrollen: Die Zeichnungen stehen, wie der Server sie liefert', async () => {
    await zeige('ruhig');
    scrolle(800);
    bilderAusfuehren(10);
    expect(scrollHoerer(hoererAn)).toBe(0);
    expect(messung).not.toHaveBeenCalled();
    for (const bild of buehnenBilder()) {
      expect(bild.style.transform).toBe('');
      expect(linien(bild).every((linie) => linie.style.strokeDashoffset === '')).toBe(true);
    }
    expect(behaelter.querySelectorAll('[data-strich]').length).toBeGreaterThan(0);
  });

  it('meldet beim Abbau alles ab', async () => {
    await zeige('an');
    await act(async () => wurzel?.unmount());
    wurzel = null;
    expect(scrollHoerer(hoererAb)).toBe(1);
    expect(medienHoerer.size).toBe(0);
    expect(GroessenBeobachter.alle[0].beobachtet).toHaveLength(0);
    await act(async () => schriftenFertig());
    expect(messung).toHaveBeenCalledTimes(JE_MESSUNG);
  });
});
