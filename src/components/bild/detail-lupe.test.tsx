// @vitest-environment happy-dom
import { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DetailLupe, LUPE_SIZES, zeigerUrsprung } from './detail-lupe';

/*
 * Detail-Lupe (Artikelseite): nur bei feinem Zeiger, mit Ursprung am Zeiger und doppelter Größe; Touch ohne Effekt;
 * ruhige Fassung bleibt nutzbar ohne Einblendung. Die Schicht erscheint erst, wenn das große Bild geladen ist; ein
 * Fotowechsel setzt das zurück; Scrollen verwirft die Rahmenmessung. Das Foto ist erfunden (G4).
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const FOTO = { url: '/api/medien/file/schluessel.jpg', alt: 'Schlüssel' };
const ZWEITES_FOTO = { url: '/api/medien/file/zweites.jpg', alt: 'Zweites Foto' };
const RAHMEN = { left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0, toJSON: () => ({}) } as DOMRect;

function feinerZeiger(fein: boolean) {
  vi.spyOn(window, 'matchMedia').mockImplementation(
    (anfrage: string) =>
      ({
        matches: fein && anfrage === '(hover: hover) and (pointer: fine)',
        media: anfrage,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );
}

describe('zeigerUrsprung', () => {
  it('rechnet die Lage des Zeigers in Prozent und begrenzt sie auf den Rahmen', () => {
    expect(zeigerUrsprung(RAHMEN, 50, 150)).toBe('25.00% 75.00%');
    expect(zeigerUrsprung(RAHMEN, -10, 260)).toBe('0.00% 100.00%');
  });

  it('nimmt ohne Fläche die Mitte', () => {
    expect(zeigerUrsprung({ left: 0, top: 0, width: 0, height: 0 }, 5, 5)).toBe('50% 50%');
  });

  it('gibt der Lupenschicht die doppelte Breite des Hauptbilds', () => {
    expect(LUPE_SIZES).toContain('1168px');
    expect(LUPE_SIZES).toContain('200vw');
  });
});

describe('DetailLupe', () => {
  let behaelter: HTMLDivElement;
  let wurzel: Root;

  beforeEach(() => {
    document.documentElement.setAttribute('data-bewegung', 'an');
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(RAHMEN);
    // Ein Bild pro Ereignis, sofort: so lassen sich Ursprung und Stil prüfen.
    vi.stubGlobal('requestAnimationFrame', (rueckruf: FrameRequestCallback) => {
      rueckruf(0);
      return 0;
    });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    wurzel = createRoot(behaelter);
  });

  afterEach(() => {
    act(() => wurzel.unmount());
    behaelter.remove();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    document.documentElement.removeAttribute('data-bewegung');
  });

  const zeichneMit = (foto: typeof FOTO) =>
    act(() =>
      wurzel.render(
        <DetailLupe foto={foto}>
          <span data-bild role="img" aria-label={foto.alt} />
        </DetailLupe>,
      ),
    );
  const zeichne = () => zeichneMit(FOTO);
  const huelle = () => behaelter.firstElementChild as HTMLElement;
  const schicht = () => behaelter.querySelector<HTMLElement>('[aria-hidden="true"]');
  // next/image meldet onLoad erst nach decode(), also nach einem Durchlauf der Warteschlange.
  const ladeLupe = () =>
    act(async () => {
      schicht()!.querySelector('img')!.dispatchEvent(new Event('load'));
      await new Promise((weiter) => setTimeout(weiter, 0));
    });
  const pointer = (typ: string, ereignis: string, x: number, y: number, pointerType = 'mouse') => {
    const e = new Event(ereignis, { bubbles: true }) as Event & Record<string, unknown>;
    Object.assign(e, { clientX: x, clientY: y, pointerType });
    act(() => {
      (huelle().querySelector('[data-bild]') as HTMLElement).dispatchEvent(e);
    });
  };

  it('rendert ohne feinen Zeiger nur das Bild, ohne Lupenschicht (Server und Touch)', () => {
    feinerZeiger(false);
    const html = renderToStaticMarkup(
      <DetailLupe foto={FOTO}>
        <span data-bild role="img" aria-label={FOTO.alt} />
      </DetailLupe>,
    );
    expect(html).toContain('data-bild');
    expect(html).not.toContain('aria-hidden');
    expect(html).toContain('zeiger:cursor-zoom-in');
  });

  it('zeigt bei feinem Zeiger die Lupe am Zeiger in doppelter Größe und blendet sie beim Verlassen aus', async () => {
    feinerZeiger(true);
    zeichne();
    expect(schicht()).toBeNull();
    pointer('pointerover', 'pointerover', 50, 150);
    await ladeLupe();
    expect(schicht()?.hasAttribute('data-lupe')).toBe(true);
    // Die Schicht entsteht mit dem Eintritt; ihr Stil folgt der nächsten Bewegung, wie es rAF nach dem Commit tut.
    pointer('pointermove', 'pointermove', 50, 150);
    const inhalt = schicht()!.firstElementChild as HTMLElement;
    expect(inhalt.style.transform).toBe('scale(2)');
    expect(inhalt.style.transformOrigin).toBe('25.00% 75.00%');
    pointer('pointermove', 'pointermove', 100, 100);
    expect(inhalt.style.transformOrigin).toBe('50.00% 50.00%');
    pointer('pointerout', 'pointerout', 100, 100);
    expect(schicht()?.hasAttribute('data-lupe')).toBe(false);
  });

  it('die Lupenschicht ist dekorativ und lädt dasselbe Foto mit der größeren Auflösung', () => {
    feinerZeiger(true);
    zeichne();
    pointer('pointerover', 'pointerover', 10, 10);
    const bild = schicht()!.querySelector('img')!;
    expect(bild.getAttribute('alt')).toBe('');
    expect(bild.getAttribute('src')).toContain(encodeURIComponent(FOTO.url));
    expect(bild.getAttribute('sizes')).toBe(LUPE_SIZES);
  });

  it('bleibt bis zum Laden des großen Bilds unsichtbar, die Schicht lädt aber schon', async () => {
    feinerZeiger(true);
    zeichne();
    pointer('pointerover', 'pointerover', 50, 50);
    // Eingehängt, damit das große Bild lädt; ohne „geladen“ noch ohne Einblendung.
    expect(schicht()).not.toBeNull();
    expect(schicht()!.querySelector('img')).not.toBeNull();
    expect(schicht()!.hasAttribute('data-lupe')).toBe(false);
    await ladeLupe();
    expect(schicht()!.hasAttribute('data-lupe')).toBe(true);
  });

  it('setzt „geladen“ beim Fotowechsel zurück, bis das neue große Bild da ist', async () => {
    feinerZeiger(true);
    zeichne();
    pointer('pointerover', 'pointerover', 50, 50);
    await ladeLupe();
    expect(schicht()!.hasAttribute('data-lupe')).toBe(true);
    zeichneMit(ZWEITES_FOTO);
    expect(schicht()!.hasAttribute('data-lupe')).toBe(false);
    expect(schicht()!.querySelector('img')!.getAttribute('src')).toContain(encodeURIComponent(ZWEITES_FOTO.url));
    await ladeLupe();
    expect(schicht()!.hasAttribute('data-lupe')).toBe(true);
  });

  it('verwirft die Rahmenmessung beim Scrollen; das nächste Pointer-Ereignis misst neu', () => {
    feinerZeiger(true);
    zeichne();
    const messung = vi.mocked(HTMLElement.prototype.getBoundingClientRect);
    pointer('pointerover', 'pointerover', 50, 150);
    expect(messung).toHaveBeenCalledTimes(1);
    pointer('pointermove', 'pointermove', 60, 60);
    expect(messung).toHaveBeenCalledTimes(1);
    act(() => {
      window.dispatchEvent(new Event('scroll'));
    });
    // Das Scrollen allein misst nichts; erst die nächste Bewegung holt den Rahmen neu.
    expect(messung).toHaveBeenCalledTimes(1);
    pointer('pointermove', 'pointermove', 60, 60);
    expect(messung).toHaveBeenCalledTimes(2);
  });

  it('entfernt den Scroll-Hörer beim Austritt', () => {
    feinerZeiger(true);
    zeichne();
    pointer('pointerover', 'pointerover', 50, 50);
    const entfernen = vi.spyOn(window, 'removeEventListener');
    pointer('pointerout', 'pointerout', 50, 50);
    expect(entfernen).toHaveBeenCalledWith('scroll', expect.any(Function));
  });

  it('reagiert nicht auf Touch', () => {
    feinerZeiger(true);
    zeichne();
    pointer('pointerover', 'pointerover', 50, 50, 'touch');
    expect(schicht()).toBeNull();
  });

  it('bleibt in der ruhigen Fassung nutzbar, ohne Einblendung', () => {
    feinerZeiger(true);
    document.documentElement.setAttribute('data-bewegung', 'ruhig');
    zeichne();
    pointer('pointerover', 'pointerover', 50, 150);
    pointer('pointermove', 'pointermove', 50, 150);
    const inhalt = schicht()!.firstElementChild as HTMLElement;
    expect(inhalt.style.transform).toBe('scale(2)');
    // Die Einblendung hängt nur an Bewegung „an“: jede Übergangsklasse trägt das Präfix `bewegt:`, kein Inline-Übergang.
    const uebergaenge = schicht()!.className.split(/\s+/).filter((k) => /transition|duration/.test(k));
    expect(uebergaenge.length).toBeGreaterThan(0);
    for (const klasse of uebergaenge) expect(klasse.startsWith('bewegt:'), klasse).toBe(true);
    expect(schicht()!.style.transition).toBe('');
  });
});
