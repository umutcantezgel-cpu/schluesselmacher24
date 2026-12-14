// @vitest-environment happy-dom
import { act, createRef } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Werkzeugleiste } from './werkzeugleiste';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sortierung = {
  aktuell: 'name',
  optionen: [
    { wert: 'name', label: 'Name A–Z' },
    { wert: 'preis', label: 'Preis aufsteigend' },
  ],
};

function markup(extra: Partial<Parameters<typeof Werkzeugleiste>[0]> = {}) {
  const html = renderToStaticMarkup(<Werkzeugleiste treffer="12 Artikel" sortierung={sortierung} ansicht={{ aktuell: 'raster' }} {...extra} />);
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Werkzeugleiste (Dokument 04 Abschnitt 10.12)', () => {
  it('ist ein GET-Formular mit Rahmen unten und 16 px Abstand nach unten', () => {
    const form = markup().querySelector('form');
    expect(form?.getAttribute('method')).toBe('get');
    expect(form?.className).toContain('border-b');
    expect(form?.className).toContain('border-border');
    expect(form?.className).toContain('pb-4');
  });

  it('teilt am Telefon die erste Zeile zwischen Trefferzahl und Sortierung (A-177)', () => {
    const doc = markup();
    const gruppe = doc.querySelector('select')?.parentElement;
    expect(gruppe?.className).toContain('max-sm:contents');
    // ab 640 px bleibt die Gruppe ein eigener Block rechts
    expect(gruppe?.className).toMatch(/(^| )flex( |$)/);
    expect(gruppe?.parentElement?.tagName).toBe('FORM');
  });

  it('meldet die Trefferzahl als Statuszeile', () => {
    const status = markup().querySelector('[role="status"]');
    expect(status?.textContent).toBe('12 Artikel');
    expect(status?.className).toContain('tabular-nums');
  });

  it('gibt die Sortierung als Auswahl mit verstecktem Namen und Optionen aus', () => {
    const doc = markup();
    const auswahl = doc.querySelector('select[name="sortierung"]');
    expect(auswahl).not.toBeNull();
    expect(auswahl?.className).toContain('h-12');
    expect(auswahl?.className).toContain('rounded-feld');
    expect(auswahl?.className).toContain('border-input');
    expect(auswahl?.className).toContain('text-eingabe');
    expect(auswahl?.querySelectorAll('option')).toHaveLength(2);
    expect(auswahl?.querySelector('option[selected]')?.getAttribute('value')).toBe('name');
    const label = doc.querySelector(`label[for="${auswahl?.id}"]`);
    expect(label?.textContent).toBe('Sortieren');
    expect(label?.className).toContain('sr-only');
  });

  it('zeigt Raster und Liste als Schalter mit aria-pressed in 44 px Höhe', () => {
    const doc = markup();
    const raster = doc.querySelector('button[name="ansicht"][value="raster"]');
    const liste = doc.querySelector('button[name="ansicht"][value="liste"]');
    expect(raster?.getAttribute('aria-pressed')).toBe('true');
    expect(liste?.getAttribute('aria-pressed')).toBe('false');
    expect(raster?.className).toContain('h-11');
    expect(liste?.className).toContain('min-w-11');
  });

  it('lässt Sortierung und Ansicht weg, wenn sie fehlen', () => {
    const doc = markup({ sortierung: undefined, ansicht: undefined });
    expect(doc.querySelector('select')).toBeNull();
    expect(doc.querySelector('button[name="ansicht"]')).toBeNull();
  });

  it('gibt den Knopf „Anwenden“ für die Nutzung ohne JavaScript aus', () => {
    const knopf = [...markup().querySelectorAll('button')].find((b) => b.textContent === 'Anwenden');
    expect(knopf).toBeDefined();
    expect(knopf?.getAttribute('type')).toBe('submit');
  });

  it('übernimmt versteckte Felder, damit Filter erhalten bleiben', () => {
    const feld = markup({ versteckt: { kategorie: 'schluessel' } }).querySelector('input[type="hidden"][name="kategorie"]');
    expect(feld?.getAttribute('value')).toBe('schluessel');
  });
});

describe('Werkzeugleiste: Bedienung', () => {
  let behaelter: HTMLDivElement;

  beforeEach(() => {
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
  });

  afterEach(() => {
    behaelter.remove();
  });

  it('macht die Trefferzeile mit trefferRef zum Fokusziel und lässt sie sonst aus der Fokusfolge (A-110)', async () => {
    const ziel = createRef<HTMLParagraphElement>();
    const wurzel = createRoot(behaelter);
    await act(async () => {
      wurzel.render(<Werkzeugleiste treffer="12 Artikel" sortierung={sortierung} beiSortierung={() => {}} trefferRef={ziel} />);
    });
    expect(ziel.current?.tagName).toBe('P');
    expect(ziel.current?.getAttribute('role')).toBe('status');
    expect(ziel.current?.getAttribute('tabindex')).toBe('-1');
    ziel.current?.focus();
    expect(document.activeElement).toBe(ziel.current);
    await act(async () => wurzel.unmount());

    const ohne = markup().querySelector('p[role="status"]');
    expect(ohne?.hasAttribute('tabindex')).toBe(false);
  });

  it('blendet „Anwenden“ nach dem Aufbau im Browser aus und sendet die Auswahl selbst', async () => {
    const senden = vi.fn();
    const proto = HTMLFormElement.prototype as unknown as Record<string, unknown>;
    proto.requestSubmit = senden;
    const wurzel = createRoot(behaelter);
    await act(async () => {
      wurzel.render(<Werkzeugleiste treffer="12 Artikel" sortierung={sortierung} />);
    });
    const knoepfe = [...behaelter.querySelectorAll('button')].map((b) => b.textContent);
    expect(knoepfe).not.toContain('Anwenden');

    const auswahl = behaelter.querySelector('select') as HTMLSelectElement;
    await act(async () => {
      auswahl.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(senden).toHaveBeenCalledTimes(1);
    await act(async () => wurzel.unmount());
  });
});
