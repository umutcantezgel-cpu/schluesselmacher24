// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Button } from '@/components/ui/button';

import { Kaufbox } from './kaufbox';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
const knopf = <Button fullWidth>In den Warenkorb</Button>;

describe('Kaufbox (Markup)', () => {
  it('ist eine Karte mit Rahmen, Innenabstand und Lücken', () => {
    const k = klassen(renderToStaticMarkup(<Kaufbox preis="69,90 €" knopf={knopf} />));
    expect(k).toContain('rounded-karte');
    expect(k).toContain('border');
    expect(k).toContain('border-border');
    expect(k).toContain('p-6');
    expect(k).toContain('gap-4');
  });

  it('zeigt den Preis groß mit tabellarischen Ziffern und den Pflichtzusatz darunter', () => {
    const html = renderToStaticMarkup(<Kaufbox preis="69,90 €" preisHinweis={<span>inkl. 19 % USt.</span>} knopf={knopf} />);
    expect(klassen(html.match(/<p[^>]*>69,90 €<\/p>/)?.[0] ?? '')).toContain('tabular-nums');
    expect(html.indexOf('69,90 €')).toBeLessThan(html.indexOf('inkl. 19 % USt.'));
  });

  it('reicht den Hauptknopf unverändert durch und macht ihn volle Breite', () => {
    const html = renderToStaticMarkup(<Kaufbox preis="69,90 €" knopf={knopf} />);
    expect(html).toContain('In den Warenkorb');
    expect(html).toContain('w-full');
    expect(html).toContain('bg-primary');
  });

  it('zeigt Mengenwähler nur mit Angabe der Menge', () => {
    expect(renderToStaticMarkup(<Kaufbox preis="1 €" knopf={knopf} />)).not.toContain('role="group"');
    const mit = renderToStaticMarkup(
      <Kaufbox preis="1 €" knopf={knopf} menge={{ wert: 2, max: 9, beiAenderung: () => {} }} />,
    );
    expect(mit).toContain('aria-label="Mengenwähler"');
    expect(mit).toContain('value="2"');
  });

  it('zeigt die Lieferzeile mit Versandsymbol nur bei gepflegter Lieferzeit', () => {
    expect(renderToStaticMarkup(<Kaufbox preis="1 €" knopf={knopf} />)).not.toContain('Lieferzeit');
    const html = renderToStaticMarkup(<Kaufbox preis="1 €" knopf={knopf} lieferzeit="3 Werktage" />);
    expect(html).toContain('Lieferzeit 3 Werktage');
    expect(html).toContain('<path');
  });

  it('zeigt Verfügbarkeit mit role="status" und den Hinweis am Ende', () => {
    const html = renderToStaticMarkup(
      <Kaufbox preis="1 €" knopf={knopf} verfuegbarkeit="lieferbar" hinweis={<p>Berechtigungsnachweis nötig</p>} />,
    );
    expect(html).toContain('role="status"');
    expect(html).toContain('Lieferbar');
    expect(html.indexOf('Lieferbar')).toBeLessThan(html.indexOf('Berechtigungsnachweis nötig'));
  });
});

describe('Kaufbox (Bedienung)', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('löst den Hauptknopf aus, und der Mengenwähler meldet Änderungen', () => {
    const kauf = vi.fn();
    const aenderung = vi.fn();
    act(() =>
      root.render(
        <Kaufbox
          preis="1 €"
          knopf={<Button onClick={kauf}>In den Warenkorb</Button>}
          menge={{ wert: 1, beiAenderung: aenderung }}
        />,
      ),
    );
    act(() => container.querySelector<HTMLButtonElement>('button[aria-label="Menge erhöhen"]')!.click());
    expect(aenderung).toHaveBeenCalledWith(2);
    act(() => container.querySelector<HTMLButtonElement>('button:not([aria-label])')!.click());
    expect(kauf).toHaveBeenCalledTimes(1);
  });
});

describe('Kaufbox (Aufbau, A-110)', () => {
  it('setzt den Zusatz neben den Preis, ohne den Preis selbst zu verändern', () => {
    const html = renderToStaticMarkup(<Kaufbox preis="69,90 €" preisZusatz="je Stück" knopf={knopf} />);
    expect(html).toMatch(/<p[^>]*>69,90 €<\/p>/);
    expect(html.indexOf('69,90 €')).toBeLessThan(html.indexOf('je Stück'));
  });

  it('setzt Ausführungen vor die Mengenzeile und den Inhalt unter den Knopf', () => {
    const html = renderToStaticMarkup(
      <Kaufbox
        preis="1 €"
        vorKnopf={<p>Ausführung wählen</p>}
        knopf={knopf}
        menge={{ wert: 1, beiAenderung: () => {} }}
        nachKnopf={<p>Zwischensumme hier</p>}
      />,
    );
    const vor = html.indexOf('Ausführung wählen');
    const zeile = html.indexOf('aria-label="Mengenwähler"');
    const nach = html.indexOf('Zwischensumme hier');
    expect(vor).toBeGreaterThan(-1);
    expect(vor).toBeLessThan(zeile);
    expect(zeile).toBeLessThan(nach);
    expect(html.indexOf('In den Warenkorb')).toBeLessThan(nach);
  });

  it('bricht Mengenzeile und Knopf um, wenn der Platz fehlt, statt den Knopf zu überlaufen (A-110, Gegenprüfung)', () => {
    const html = renderToStaticMarkup(
      <Kaufbox preis="1 €" knopf={knopf} menge={{ wert: 1, beiAenderung: () => {} }} />,
    );
    expect(html).toContain('class="flex flex-wrap items-center gap-3"');
    expect(html).toContain('min-w-[11rem]');
    expect(html).not.toContain('class="flex items-center gap-3"');
  });

  it('gibt die Kennung an die Box und das Zahlfeld seinen Namen und seine Kennung', () => {
    const html = renderToStaticMarkup(
      <Kaufbox
        id="box-1"
        preis="1 €"
        knopf={knopf}
        menge={{ wert: 1, id: 'feld-1', bezeichnung: 'Stückzahl', beiAenderung: () => {} }}
      />,
    );
    expect(html).toMatch(/<div id="box-1" tabindex="-1"/);
    expect(html).toContain('id="feld-1"');
    expect(html).toContain('aria-label="Stückzahl"');
  });
});
