// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AmbientParticles } from './ambient-particles';
import { OscilloscopeCanvas } from './oscilloscope-canvas';

/*
 * Dauerschleifen der Bandbühne auf Zeichenflächen (B-44, B-45): Lichtpunkte und Oszilloskop fordern nur
 * Bilder an, solange `laeuft` gilt. Angehalten steht ihr letztes Bild still (kein Leerbild, kein Sprung),
 * und beim Fortsetzen geht es von dort weiter. Zeichenfläche, Bildtakt und Beobachter sind nachgestellt.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Aufruf = [string, ...number[]];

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

class GroessenBeobachter {
  observe() {}
  disconnect() {}
}

const ursprung = {
  kontext: HTMLCanvasElement.prototype.getContext,
  masse: HTMLCanvasElement.prototype.getBoundingClientRect,
  bildAnfrage: window.requestAnimationFrame,
  bildAbbruch: window.cancelAnimationFrame,
  sicht: globalThis.IntersectionObserver,
  groesse: globalThis.ResizeObserver,
};
let aufrufe: Aufruf[] = [];
let bilder = new Map<number, FrameRequestCallback>();
let uhr = 0;
let wurzel: Root | null = null;

function zeichenKontext() {
  const notieren =
    (name: string) =>
    (...werte: unknown[]) =>
      aufrufe.push([name, ...werte.filter((w): w is number => typeof w === 'number')]);
  return {
    clearRect: notieren('clearRect'),
    setTransform: notieren('setTransform'),
    beginPath: notieren('beginPath'),
    arc: notieren('arc'),
    fill: notieren('fill'),
    moveTo: notieren('moveTo'),
    lineTo: notieren('lineTo'),
    stroke: notieren('stroke'),
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
  };
}

/** Führt die anstehenden Bilder aus (je 16 ms später). */
async function bildAusfuehren(anzahl = 1) {
  for (let i = 0; i < anzahl; i += 1) {
    const anstehend = [...bilder.values()];
    bilder.clear();
    uhr += 16;
    await act(async () => anstehend.forEach((rueckruf) => rueckruf(uhr)));
  }
}

async function zeige(knoten: ReactNode) {
  if (!wurzel) {
    const behaelter = document.createElement('div');
    document.body.append(behaelter);
    wurzel = createRoot(behaelter);
  }
  await act(async () => wurzel!.render(knoten));
}

/** Kreise des zuletzt gezeichneten Bildes: alles nach dem letzten `clearRect`. */
function letztesBild(): Aufruf[] {
  const start = aufrufe.map(([name]) => name).lastIndexOf('clearRect');
  return aufrufe.slice(start + 1);
}

const kreise = (bild: Aufruf[]) => bild.filter(([name]) => name === 'arc');

beforeEach(() => {
  aufrufe = [];
  bilder = new Map();
  uhr = 1000;
  SichtBeobachter.alle = [];
  let naechstes = 0;
  HTMLCanvasElement.prototype.getContext = (() => zeichenKontext()) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getBoundingClientRect = () => ({ width: 320, height: 160 }) as DOMRect;
  window.requestAnimationFrame = vi.fn((rueckruf: FrameRequestCallback) => {
    naechstes += 1;
    bilder.set(naechstes, rueckruf);
    return naechstes;
  });
  window.cancelAnimationFrame = vi.fn((id: number) => {
    bilder.delete(id);
  });
  globalThis.IntersectionObserver = SichtBeobachter as unknown as typeof IntersectionObserver;
  globalThis.ResizeObserver = GroessenBeobachter as unknown as typeof ResizeObserver;
});

afterEach(async () => {
  await act(async () => wurzel?.unmount());
  wurzel = null;
  document.body.innerHTML = '';
  HTMLCanvasElement.prototype.getContext = ursprung.kontext;
  HTMLCanvasElement.prototype.getBoundingClientRect = ursprung.masse;
  window.requestAnimationFrame = ursprung.bildAnfrage;
  window.cancelAnimationFrame = ursprung.bildAbbruch;
  globalThis.IntersectionObserver = ursprung.sicht;
  globalThis.ResizeObserver = ursprung.groesse;
});

describe('AmbientParticles (Teil von B-44)', () => {
  it('zeichnet angehalten ein ruhendes Bild und fordert kein Bild an', async () => {
    await zeige(<AmbientParticles laeuft={false} />);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    expect(kreise(letztesBild())).toHaveLength(18);
  });

  it('läuft nur mit laeuft und hält ohne Leerbild und ohne Sprung an', async () => {
    await zeige(<AmbientParticles laeuft />);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(1);
    await bildAusfuehren(3);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(4);
    const vorher = kreise(letztesBild());

    await zeige(<AmbientParticles laeuft={false} />);
    expect(window.cancelAnimationFrame).toHaveBeenCalled();
    expect(bilder.size).toBe(0);
    await bildAusfuehren(2);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(4);
    // Das ruhende Bild zeigt die Punkte genau dort, wo das letzte laufende Bild sie zeigte.
    expect(kreise(letztesBild())).toEqual(vorher);

    await zeige(<AmbientParticles laeuft />);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(5);
    await bildAusfuehren();
    const danach = kreise(letztesBild());
    danach.forEach(([, x, y], i) => {
      expect(Math.abs(x - vorher[i][1])).toBeLessThan(1);
      expect(Math.abs(y - vorher[i][2])).toBeLessThan(1);
    });
  });
});

describe('OscilloscopeCanvas (B-45)', () => {
  const messpunkt = (bild: Aufruf[]) => kreise(bild)[0];

  it('zeichnet angehalten ein stehendes Bild und fordert kein Bild an', async () => {
    await zeige(<OscilloscopeCanvas laeuft={false} />);
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    expect(letztesBild().filter(([name]) => name === 'stroke').length).toBeGreaterThanOrEqual(2);
    expect(kreise(letztesBild())).toHaveLength(2);
  });

  it('läuft nur mit laeuft und im Bild, hält ohne Sprung an und setzt dort fort', async () => {
    await zeige(<OscilloscopeCanvas laeuft />);
    const [sicht] = SichtBeobachter.alle;
    expect(window.requestAnimationFrame).not.toHaveBeenCalled();
    await act(async () => sicht.melden(true));
    await bildAusfuehren(3);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(4);
    const vorher = messpunkt(letztesBild());

    // Außerhalb des Bildes (etwa `display: none` unter 1280 px) endet die Schleife mit dem nächsten Bild.
    await act(async () => sicht.melden(false));
    await bildAusfuehren(2);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(4);
    await act(async () => sicht.melden(true));
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(5);

    await zeige(<OscilloscopeCanvas laeuft={false} />);
    expect(bilder.size).toBe(0);
    await bildAusfuehren(2);
    expect(window.requestAnimationFrame).toHaveBeenCalledTimes(5);
    expect(messpunkt(letztesBild())).toEqual(vorher);

    await zeige(<OscilloscopeCanvas laeuft />);
    await act(async () => SichtBeobachter.alle.at(-1)!.melden(true));
    await bildAusfuehren();
    const [, x] = messpunkt(letztesBild());
    // Ein Bild später (höchstens 16 ms): Der Messpunkt wandert nur ein Stück weiter, die Welle springt nicht.
    expect(Math.abs(x - vorher[1])).toBeLessThan(2);
  });
});
