// @vitest-environment happy-dom
import { act, createElement, Fragment, useLayoutEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { SchwebeKnoepfe } from './schwebe-knoepfe';
import { SCHWEBE_GRENZE_PX, SCHWEBE_STARTSKRIPT, schwebeVerdecktKnopf, schwebeWarten } from './schwebe-start';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const nav = vi.hoisted(() => ({ pfad: '/a' }));
vi.mock('next/navigation', () => ({ usePathname: () => nav.pfad }));
vi.mock('@/components/berater/berater-schublade', () => ({ BeraterSchublade: () => null }));
vi.mock('@/components/kontakt/whatsapp-knopf', () => ({ WhatsAppKnopf: () => null }));

const html = document.documentElement;
const wartet = () => html.hasAttribute('data-schwebe-warten');

/** Setzt Fenstermaße, Scrollhöhe und Seitenhöhe, wie der Browser sie meldet. */
function fenster(breite: number, y: number, seitenhoehe = 4000, hoehe = 800) {
  for (const [name, wert] of Object.entries({ innerWidth: breite, innerHeight: hoehe, scrollY: y })) {
    Object.defineProperty(window, name, { value: wert, writable: true, configurable: true });
  }
  Object.defineProperty(html, 'scrollHeight', { value: seitenhoehe, configurable: true });
}

describe('Schwebeknöpfe: Wartezustand im ersten Bildschirm (A-177)', () => {
  it('warten unter 1024 px im oberen halben Bildschirm auf Seiten ab anderthalb Bildschirmen', () => {
    expect(SCHWEBE_GRENZE_PX).toBe(1024);
    expect(schwebeWarten(390, 800, 0, 4000)).toBe(true);
    expect(schwebeWarten(390, 800, 399, 4000)).toBe(true);
    expect(schwebeWarten(390, 800, 400, 4000)).toBe(false);
    expect(schwebeWarten(390, 800, 0, 1200)).toBe(false);
    expect(schwebeWarten(1024, 800, 0, 4000)).toBe(false);
  });

  it('das Startskript vor den Knöpfen entscheidet nach derselben Regel, auch auf kurzen Seiten', () => {
    const hoerer: EventListener[] = [];
    vi.spyOn(window, 'addEventListener').mockImplementation((_art, h) => void hoerer.push(h as EventListener));
    for (const breite of [390, 844, 1440]) {
      for (const y of [0, 399, 400, 2000]) {
        for (const seitenhoehe of [1000, 1300, 4000]) {
          html.removeAttribute('data-schwebe-warten');
          fenster(breite, y, seitenhoehe);
          new Function(SCHWEBE_STARTSKRIPT)();
          expect(wartet(), `${breite} ${y} ${seitenhoehe}`).toBe(schwebeWarten(breite, 800, y, seitenhoehe));
        }
      }
    }
    vi.restoreAllMocks();
    html.removeAttribute('data-schwebe-warten');
  });

  it('zeigt die Knöpfe über den eigenen Scroll-Hörer auch ohne das JavaScript der Seite und hört danach auf', () => {
    fenster(390, 0);
    new Function(SCHWEBE_STARTSKRIPT)();
    expect(wartet()).toBe(true);
    fenster(390, 200);
    window.dispatchEvent(new Event('scroll'));
    expect(wartet()).toBe(true);
    fenster(390, 600);
    window.dispatchEvent(new Event('scroll'));
    expect(wartet()).toBe(false);
    fenster(390, 0);
    window.dispatchEvent(new Event('scroll'));
    expect(wartet()).toBe(false);
  });

  it('weichen nur einem sichtbaren Knopf der Seite und den Türen aus, nicht Text, Karten oder sich selbst (A-197, A-200)', () => {
    document.body.innerHTML =
      '<main><a class="karte" id="karte">Text</a><a class="rounded-knopf" id="kauf">Bestellen</a><ul class="sm24-tueren" id="tueren"></ul></main><a data-schwebend="whatsapp" class="rounded-knopf" id="selbst"></a>';
    const lege = (id: string, x: number, y: number, breite: number, hoehe: number) => {
      document.getElementById(id)!.getBoundingClientRect = () => new DOMRect(x, y, breite, hoehe);
    };
    lege('selbst', 330, 600, 48, 48);
    lege('karte', 0, 500, 390, 300);
    lege('kauf', 40, 400, 310, 48);
    expect(schwebeVerdecktKnopf()).toBe(false);
    lege('kauf', 40, 560, 310, 48);
    expect(schwebeVerdecktKnopf()).toBe(true);
    document.getElementById('kauf')!.checkVisibility = () => false;
    expect(schwebeVerdecktKnopf()).toBe(false);
    // Auch die Türen bleiben frei: Unter jeder steht, ob der Schlüssel sie öffnet.
    lege('tueren', 20, 300, 350, 900);
    expect(schwebeVerdecktKnopf()).toBe(true);
    // Ebenso die Aufgaben-Kacheln und das Schlüsselbrett: Dort steht Text bis an den Rand (A-201).
    for (const klasse of ['sm24-aufgaben', 'sm24-wand-reihe']) {
      document.getElementById('tueren')!.className = klasse;
      expect(schwebeVerdecktKnopf(), klasse).toBe(true);
    }
    document.getElementById('tueren')!.className = 'karten';
    expect(schwebeVerdecktKnopf()).toBe(false);
    document.body.innerHTML = '';
    expect(schwebeVerdecktKnopf()).toBe(false);
  });

  describe('beim Seitenwechsel', () => {
    let behaelter: HTMLDivElement;
    let wurzel: Root;
    let bilder: FrameRequestCallback[];
    let protokoll: string[];

    /** Liest im eigenen Layout-Effekt hinter den Knöpfen, also vor dem ersten Bild der neuen Seite. */
    function Beobachter({ pfad }: { pfad: string }) {
      useLayoutEffect(() => {
        protokoll.push(`${pfad} ${wartet() ? 'wartet' : 'zeigt'}`);
      }, [pfad]);
      return null;
    }

    const zeichnen = (pfad: string) => {
      nav.pfad = pfad;
      act(() =>
        wurzel.render(
          createElement(Fragment, null, createElement(SchwebeKnoepfe, {}), createElement(Beobachter, { pfad })),
        ),
      );
    };

    const naechstesBild = () =>
      act(() => {
        const faellig = bilder;
        bilder = [];
        faellig.forEach((rueckruf) => rueckruf(0));
      });

    beforeEach(() => {
      bilder = [];
      protokoll = [];
      vi.stubGlobal('requestAnimationFrame', (rueckruf: FrameRequestCallback) => bilder.push(rueckruf));
      vi.stubGlobal('cancelAnimationFrame', () => {});
      vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} });
      behaelter = document.createElement('div');
      document.body.appendChild(behaelter);
      wurzel = createRoot(behaelter);
    });

    afterEach(() => {
      act(() => wurzel.unmount());
      behaelter.remove();
      vi.unstubAllGlobals();
    });

    it('nimmt beim Laden die echte Lage, wenn vor dem Hydrieren schon gescrollt wurde', () => {
      fenster(390, 600);
      zeichnen('/a');
      expect(protokoll).toEqual(['/a zeigt']);
    });

    it('wartet auf der neuen Seite schon vor dem ersten Bild, auch wenn die alte weit gescrollt war', () => {
      fenster(390, 0);
      zeichnen('/a');
      fenster(390, 2000);
      naechstesBild();
      expect(wartet()).toBe(false);
      // Next scrollt die neue Seite erst nach den Layout-Effekten nach oben; die Knöpfe gelten trotzdem als oben.
      zeichnen('/b');
      expect(protokoll).toEqual(['/a wartet', '/b wartet']);
    });

    it('prüft im nächsten Bild mit der echten Lage: nach Zurück mitten auf der Seite zeigt es die Knöpfe', () => {
      fenster(390, 0);
      zeichnen('/a');
      fenster(390, 1500);
      zeichnen('/b');
      expect(wartet()).toBe(true);
      naechstesBild();
      expect(wartet()).toBe(false);
    });

    it('zeigt sie auf kurzen Seiten und ab 1024 px sofort', () => {
      fenster(390, 0, 1000);
      zeichnen('/kurz');
      expect(wartet()).toBe(false);
      fenster(1440, 0);
      zeichnen('/breit');
      expect(wartet()).toBe(false);
    });
  });
});
