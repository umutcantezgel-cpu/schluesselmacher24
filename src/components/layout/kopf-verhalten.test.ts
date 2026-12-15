// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act, createElement, useRef } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  anfangsStand,
  KOPF_GRENZE,
  KOPF_GRENZE_BREIT,
  KOPF_SCHWELLE,
  KOPF_SCHWELLE_HOCH,
  naechsterKopfStand,
  useKopfVerhalten,
  type KopfStand,
} from './kopf-verhalten';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const KOPF = readFileSync(path.join(process.cwd(), 'src/components/layout/site-header.tsx'), 'utf8');
const CSS = readFileSync(path.join(process.cwd(), 'src/app/(site)/globals.css'), 'utf8');

/** Spielt eine Folge von Scrollständen durch und liefert die Zustände. */
function folge(staende: number[], start: KopfStand = { zustand: 'voll', bezug: 0 }): string[] {
  let stand = start;
  return staende.map((y) => {
    stand = naechsterKopfStand(stand, y);
    return stand.zustand;
  });
}

describe('Kopfverhalten: Zustände nach Dokument 11, Abschnitt 3.2', () => {
  it('Grenze 108 px (Topbar 44 plus Zeile 1 64), ab 768 px 140 px (Topbar 44 plus Kopfzeile 96), Schwelle 8 px', () => {
    expect(KOPF_GRENZE).toBe(108);
    expect(KOPF_GRENZE_BREIT).toBe(140);
    expect(KOPF_SCHWELLE).toBe(8);
    expect(KOPF_SCHWELLE_HOCH).toBe(32);
  });

  it('nimmt ab 768 px die Grenze der hohen Kopfzeile', () => {
    let stand: KopfStand = { zustand: 'voll', bezug: 0 };
    const zustaende = [120, 140, 150, 300, 268].map((y) => {
      stand = naechsterKopfStand(stand, y, false, KOPF_GRENZE_BREIT);
      return stand.zustand;
    });
    expect(zustaende).toEqual(['voll', 'voll', 'weg', 'weg', 'kompakt']);
    expect(anfangsStand(KOPF_GRENZE_BREIT, KOPF_GRENZE_BREIT).zustand).toBe('voll');
    expect(anfangsStand(KOPF_GRENZE_BREIT + 1, KOPF_GRENZE_BREIT).zustand).toBe('kompakt');
  });

  it('bis 108 px voll, darüber nach mindestens 8 px nach unten weg', () => {
    expect(folge([0, 50, 108])).toEqual(['voll', 'voll', 'voll']);
    expect(folge([105, 110, 113])).toEqual(['voll', 'voll', 'weg']);
    expect(folge([300])).toEqual(['weg']);
  });

  it('nach mindestens 32 px nach oben kompakt zurück, ganz oben wieder voll', () => {
    expect(folge([400, 380, 368, 367], { zustand: 'weg', bezug: 400 })).toEqual(['weg', 'weg', 'kompakt', 'kompakt']);
    expect(folge([380, 120, 108, 0], { zustand: 'kompakt', bezug: 391 })).toEqual(['kompakt', 'kompakt', 'voll', 'voll']);
  });

  it('flattert nicht: kleine Bewegungen unter der Schwelle ändern nichts', () => {
    expect(folge([500, 503, 498, 505, 501], { zustand: 'kompakt', bezug: 500 })).toEqual(Array(5).fill('kompakt'));
  });

  it('flattert nicht beim Zögern des Fingers: die Totzone nach oben zählt ab dem Wendepunkt', () => {
    expect(folge([600, 590, 600, 586, 640, 620, 612], { zustand: 'weg', bezug: 600 })).toEqual(Array(7).fill('weg'));
    expect(folge([700, 668], { zustand: 'weg', bezug: 600 })).toEqual(['weg', 'kompakt']);
    expect(folge([660, 690, 698], { zustand: 'kompakt', bezug: 668 })).toEqual(['kompakt', 'weg', 'weg']);
  });

  it('klemmt den Stand am Seitenende (Gummiband): das Zurückfedern holt den Kopf nicht', () => {
    let stand: KopfStand = { zustand: 'weg', bezug: 5000 };
    for (const y of [5030, 5070, 5040, 5000]) stand = naechsterKopfStand(stand, y, false, KOPF_GRENZE, 5000);
    expect(stand).toEqual({ zustand: 'weg', bezug: 5000 });
  });

  it('zählt einen negativen Stand (Gummiband am Seitenanfang) als 0', () => {
    expect(naechsterKopfStand({ zustand: 'weg', bezug: 300 }, -40)).toEqual({ zustand: 'voll', bezug: 0 });
    expect(anfangsStand(-10)).toEqual({ zustand: 'voll', bezug: 0 });
  });

  it('hält den Zustand fest, solange der Fokus im Kopf oder das Menü offen ist', () => {
    expect(naechsterKopfStand({ zustand: 'kompakt', bezug: 400 }, 600, true)).toEqual({ zustand: 'kompakt', bezug: 600 });
    expect(naechsterKopfStand({ zustand: 'weg', bezug: 600 }, 30, true)).toEqual({ zustand: 'weg', bezug: 30 });
  });

  it('beginnt mitten auf der Seite kompakt, oben voll', () => {
    expect(anfangsStand(0).zustand).toBe('voll');
    expect(anfangsStand(KOPF_GRENZE).zustand).toBe('voll');
    expect(anfangsStand(900).zustand).toBe('kompakt');
  });
});

describe('Kopfverhalten: Darstellung im Kopf und in globals.css', () => {
  const header = KOPF.match(/<header\s[^>]*?className="([^"]+)"/)?.[1] ?? '';

  it('klebt auf allen Breiten (am Telefon Zeile 1, ab 768 px die Kopfzeile mit Menü), nie fixiert', () => {
    expect(header).toMatch(/^sticky top-0 /);
    expect(header).toMatch(/z-header border-b border-border bg-surface$/);
    expect(header).not.toMatch(/(?:^|\s)(?:fixed|relative|max-md:sticky|md:static|md:relative)(?:\s|$)/);
    expect(KOPF).toContain('data-kopf="voll"');
    // Die Suchzeile liegt außerhalb des <header> im Fluss.
    expect(KOPF.indexOf('data-kopf-suche')).toBeGreaterThan(KOPF.indexOf('</header>'));
  });

  it('gleitet nur per transform (200 ms, Kurve standard), im ruhigen Modus sofort, bei Fokus im Kopf sichtbar', () => {
    expect(header).toContain('sticky top-0 transition-transform duration-quick ease-standard ruhig:transition-none');
    expect(header).toContain(' data-[kopf=weg]:-translate-y-full');
    // Nur ein sichtbarer Fokus (Tastatur) holt den Kopf zurück; ein Fokus nach Tippen auf Menü oder Warenkorb nicht.
    expect(header).toContain(' has-[:focus-visible]:data-[kopf=weg]:translate-y-0');
    expect(header).not.toContain('max-md:');
    expect(header).not.toContain('focus-within');
    expect(header).not.toMatch(/transition-(?:all|\[)|data-\[kopf=[a-z]+\]:(?:top|h|hidden|block)/);
  });

  it('nimmt am Telefon die Schwebeknöpfe beim Lesen mit (A-177), außer im Wurf oder mit sichtbarem Fokus', () => {
    const telefon = CSS.slice(CSS.indexOf('@media (max-width: 1023.98px) {\n  html[data-schwebe-warten]'));
    expect(telefon).toMatch(
      /^@media \(max-width: 1023\.98px\) \{[^}]*body:has\(\[data-kopf='weg'\]\) \.sm24-schwebend:not\(\[data-wurf='gezogen'\], \[data-wurf='fliegt'\], \[data-wurf='rastet'\], :focus-visible\)[^}]*\{\s*opacity: 0;\s*visibility: hidden;\s*pointer-events: none;/,
    );
  });

  it('nimmt am Telefon die Schwebeknöpfe zurück, solange ein Feld im Inhalt den Fokus hat (A-177)', () => {
    const telefon = CSS.slice(CSS.indexOf('@media (max-width: 1023.98px) {\n  html[data-schwebe-warten]'));
    expect(telefon).toMatch(
      /^@media \(max-width: 1023\.98px\) \{[^}]*body:has\(main :is\(input, select, textarea\):focus\) \.sm24-schwebend:not\(\[data-wurf='gezogen'\], \[data-wurf='fliegt'\], \[data-wurf='rastet'\]\)[^}]*\{\s*opacity: 0;\s*visibility: hidden;\s*pointer-events: none;/,
    );
  });

  it('klebt in Abläufen nicht; Sprungabstände nach Dokument 06, 12.1', () => {
    expect(CSS).toMatch(/body:has\(\.sm24-ablauf:not\(\[data-eingebettet\]\)\) \[data-kopf\] \{\s*position: relative;\s*transform: none;/);
    expect(CSS).toMatch(/html:has\(\.sm24-ablauf:not\(\[data-eingebettet\]\)\) \{\s*--header-height: 0px;/);
    expect(CSS).toMatch(/html \{[^}]*scroll-padding-top: calc\(var\(--kopf-kompakt\) \+ 1rem\);/);
    expect(CSS).not.toMatch(/@media \(min-width: 768px\) \{\s*html \{\s*scroll-padding-top: 1rem;/);
    expect(CSS).toContain('--kopf-kompakt: 4rem;');
    expect(CSS).toMatch(/@media \(min-width: 768px\) \{\s*:root \{\s*--header-height: 6rem;\s*--kopf-kompakt: 6rem;/);
    expect(CSS).not.toContain('--header-height-md');
  });
});

describe('useKopfVerhalten im Browser', () => {
  let behaelter: HTMLDivElement;
  let wurzel: Root;
  let breit = false;
  /** Angemeldete Bilder; `scrollen` spielt sie nach dem Ereignis ab wie der Browser im nächsten Bild. */
  let bilder: FrameRequestCallback[] = [];

  function Probe({ halten }: { halten: boolean }) {
    const ref = useRef<HTMLElement>(null);
    useKopfVerhalten(ref, halten);
    return createElement('header', { ref, 'data-kopf': 'voll' }, createElement('button', { type: 'button' }, 'Knopf'));
  }

  const zeichnen = (halten = false) => act(() => wurzel.render(createElement(Probe, { halten })));

  function scrollen(y: number) {
    act(() => {
      (window as unknown as { scrollY: number }).scrollY = y;
      window.dispatchEvent(new Event('scroll'));
      const faellig = bilder;
      bilder = [];
      faellig.forEach((rueckruf) => rueckruf(0));
    });
  }

  const kopf = () => document.querySelector('header')!;

  beforeEach(() => {
    breit = false;
    bilder = [];
    vi.stubGlobal('requestAnimationFrame', (rueckruf: FrameRequestCallback) => bilder.push(rueckruf));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.spyOn(window, 'matchMedia').mockImplementation(
      (anfrage: string) =>
        ({
          matches: breit,
          media: anfrage,
          addEventListener: () => {},
          removeEventListener: () => {},
        }) as unknown as MediaQueryList,
    );
    Object.defineProperty(window, 'scrollY', { value: 0, writable: true, configurable: true });
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    wurzel = createRoot(behaelter);
  });

  afterEach(() => {
    act(() => wurzel.unmount());
    behaelter.remove();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('schreibt weg, kompakt und voll an den Kopf', () => {
    zeichnen();
    expect(kopf().dataset.kopf).toBe('voll');
    scrollen(300);
    expect(kopf().dataset.kopf).toBe('weg');
    scrollen(260);
    expect(kopf().dataset.kopf).toBe('kompakt');
    scrollen(0);
    expect(kopf().dataset.kopf).toBe('voll');
  });

  it('wechselt nicht, solange der Fokus im Kopf liegt oder das Menü offen ist', () => {
    zeichnen();
    act(() => kopf().querySelector('button')!.focus());
    scrollen(400);
    expect(kopf().dataset.kopf).toBe('voll');
    act(() => (document.activeElement as HTMLElement).blur());
    zeichnen(true);
    scrollen(800);
    expect(kopf().dataset.kopf).toBe('voll');
    zeichnen(false);
    scrollen(900);
    expect(kopf().dataset.kopf).toBe('weg');
  });

  it('hält nicht fest, wenn der Fokus nach Tippen ohne sichtbaren Fokusring im Kopf liegt', () => {
    zeichnen();
    const knopf = kopf().querySelector('button')!;
    act(() => knopf.focus());
    const echt = Element.prototype.matches;
    vi.spyOn(Element.prototype, 'matches').mockImplementation(function (this: Element, auswahl: string) {
      return auswahl === ':focus-visible' ? false : echt.call(this, auswahl);
    });
    scrollen(400);
    expect(document.activeElement).toBe(knopf);
    expect(kopf().dataset.kopf).toBe('weg');
    scrollen(360);
    expect(kopf().dataset.kopf).toBe('kompakt');
  });

  it('gleitet ab 768 px ebenso hinaus und kehrt beim Hochscrollen mit dem Menü zurück', () => {
    breit = true;
    zeichnen();
    scrollen(130);
    expect(kopf().dataset.kopf).toBe('voll');
    scrollen(600);
    expect(kopf().dataset.kopf).toBe('weg');
    scrollen(560);
    expect(kopf().dataset.kopf).toBe('kompakt');
    scrollen(0);
    expect(kopf().dataset.kopf).toBe('voll');
  });

  it('steigt ab 768 px mitten auf der Seite mit sichtbarem Kopf ein', () => {
    breit = true;
    (window as unknown as { scrollY: number }).scrollY = 900;
    zeichnen();
    expect(kopf().dataset.kopf).toBe('kompakt');
  });
});
