// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { GEHAEUSE, StiftzuhaltungGrafik } from '@/components/visual/generators/stiftzuhaltung';

import { SchnittAnsicht } from './schnitt-ansicht';
import { ModulzylinderAussen, ModulzylinderSchnitt, StiftzylinderAussen } from './zylinder-zeichnungen';

/* Schnittansicht (REQ-33): zwei Bilder mit eigenem Alternativtext, Maus, Tippen und Tastatur, ohne Skript beide. */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AUSSEN = 'Testzylinder von der Seite.';
const SCHNITT = 'Testzylinder im Schnitt.';
const ansicht = (
  <SchnittAnsicht
    aussen={<StiftzylinderAussen title={AUSSEN} />}
    schnitt={<StiftzuhaltungGrafik params={{}} title={SCHNITT} />}
    unterschrift="Schema, nicht maßstäblich."
  />
);

let behaelter: HTMLDivElement;
let wurzel: Root;

beforeEach(() => {
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(ansicht);
  });
});

afterEach(() => {
  act(() => wurzel.unmount());
  behaelter.remove();
});

const knopf = (text: string) => [...behaelter.querySelectorAll('button')].find((b) => b.textContent === text)!;
const flaeche = () => behaelter.querySelector<HTMLElement>('[data-schnittansicht]')!;
/** Welches der beiden Bilder für Vorleser sichtbar ist. */
const sichtbar = () =>
  [...behaelter.querySelectorAll('svg[role="img"]')].filter((svg) => !svg.closest('[aria-hidden="true"]')).map((svg) => svg.getAttribute('aria-label'));
const gedrueckt = () => [...behaelter.querySelectorAll('button')].filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.textContent);
// happy-dom kennt `pointerenter` bei React nicht direkt: React leitet es aus `pointerover` und `pointerout` ab.
const zeiger = (art: 'pointerover' | 'pointerout', pointerType: string) =>
  act(() => {
    flaeche().dispatchEvent(new PointerEvent(art, { bubbles: true, pointerType, relatedTarget: document.body }));
  });

describe('SchnittAnsicht', () => {
  it('zeigt zuerst die Außenansicht; der Schnitt ist für Vorleser verborgen', () => {
    expect(sichtbar()).toEqual([AUSSEN]);
    expect(gedrueckt()).toEqual(['Außenansicht']);
  });

  it('schaltet mit den Knöpfen um und wieder zurück', () => {
    act(() => knopf('Schnitt').click());
    expect(sichtbar()).toEqual([SCHNITT]);
    expect(gedrueckt()).toEqual(['Schnitt']);
    act(() => knopf('Außenansicht').click());
    expect(sichtbar()).toEqual([AUSSEN]);
  });

  it('Antippen des Bildes schaltet um', () => {
    act(() => flaeche().click());
    expect(sichtbar()).toEqual([SCHNITT]);
    act(() => flaeche().click());
    expect(sichtbar()).toEqual([AUSSEN]);
  });

  it('die Maus zeigt den Schnitt nur, solange sie über dem Bild steht; ein Finger löst das nicht aus', () => {
    zeiger('pointerover', 'mouse');
    expect(sichtbar()).toEqual([SCHNITT]);
    zeiger('pointerout', 'mouse');
    expect(sichtbar()).toEqual([AUSSEN]);
    zeiger('pointerover', 'touch');
    expect(sichtbar()).toEqual([AUSSEN]);
  });

  it('ohne JavaScript sind beide Bilder mit ihrem Alternativtext da und keines ist verborgen', () => {
    const html = renderToStaticMarkup(ansicht);
    expect(html).toContain(`aria-label="${AUSSEN}"`);
    expect(html).toContain(`aria-label="${SCHNITT}"`);
    expect(html).not.toMatch(/<div[^>]*aria-hidden="true"/);
    // Ohne das Attribut des Startskripts steht der Schnitt darunter statt darüber, und die Knöpfe entfallen.
    expect(html).toContain('[:root:not([data-bewegung])_&amp;]:static');
    expect(html).toContain('[:root:not([data-bewegung])_&amp;]:hidden');
  });

  it('bewegt nur clip-path und opacity und nur bei Bewegung „an“', () => {
    const html = renderToStaticMarkup(ansicht);
    expect(html.match(/[\w-]*:?transition-\[[^\]]+\]/g)).toEqual(['bewegt:transition-[clip-path,opacity]']);
  });
});

describe('Zeichnungen', () => {
  it('die Außenansicht hat dieselbe Fläche und Gehäusekontur wie der Schnitt', () => {
    const kontur = `x="${GEHAEUSE.x}" y="${GEHAEUSE.y}" width="${GEHAEUSE.b}" height="${GEHAEUSE.h}" rx="${GEHAEUSE.radius}"`;
    for (const html of [renderToStaticMarkup(<StiftzylinderAussen title="t" />), renderToStaticMarkup(<StiftzuhaltungGrafik params={{}} title="t" />)]) {
      expect(html).toContain('viewBox="0 0 480 270"');
      expect(html).toContain(kontur);
    }
  });

  it('der modulare Zylinder zeigt den Steg aus Stahl nur im Schnitt, bei gleichem Umriss und ohne Marke', () => {
    const aussen = renderToStaticMarkup(<ModulzylinderAussen title="t" />);
    const schnitt = renderToStaticMarkup(<ModulzylinderSchnitt title="t" />);
    expect(aussen).not.toContain('data-stahlsteg');
    expect(schnitt).toContain('data-stahlsteg');
    expect(schnitt).toContain('Steg aus Stahl');
    const umriss = /d="(M78 54H[^"]+Z)"/.exec(aussen)?.[1];
    expect(umriss).toBeTruthy();
    expect(schnitt).toContain(umriss!);
    expect(aussen + schnitt).not.toMatch(/ABUS|BKS/);
  });
});
