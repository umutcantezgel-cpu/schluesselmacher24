import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProduktZeile } from './produkt-zeile';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
const basis = { titel: 'Testschloss', href: '/artikel/test-schloss', preis: '36,00 €' };

describe('ProduktZeile', () => {
  it('ist ein Grid mit Bild, Text und Preis und einer Trennlinie unten', () => {
    const k = klassen(renderToStaticMarkup(<ProduktZeile {...basis} />));
    expect(k).toContain('grid');
    expect(k).toContain('border-b');
    expect(k).toContain('border-border');
    expect(k).toContain('md:grid-cols-[120px_1fr_auto]');
    expect(k).toContain('grid-cols-[88px_1fr]');
  });

  it('hat genau einen Link im Titel', () => {
    const html = renderToStaticMarkup(<ProduktZeile {...basis} hersteller="BKS" artikelnummer="PZ-88" />);
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toMatch(/<h3[^>]*>\s*<a[^>]*href="\/artikel\/test-schloss"[^>]*>Testschloss<\/a>/);
    expect(html).toContain('BKS');
    expect(html).toContain('PZ-88');
  });

  it('setzt den Preis mobil unter den Text (Spalte 2) und ab Tablet nach rechts (Spalte 3)', () => {
    const html = renderToStaticMarkup(<ProduktZeile {...basis} />);
    const preisBlock = html.match(/<div class="([^"]*)"><p class="text-lead[^"]*">36,00/);
    expect(preisBlock).not.toBeNull();
    const k = klassen(`<div class="${preisBlock![1]}">`);
    expect(k).toContain('col-start-2');
    expect(k).toContain('md:col-start-3');
  });

  it('zeigt Verfügbarkeit nur mit Angabe und sonst nichts', () => {
    expect(renderToStaticMarkup(<ProduktZeile {...basis} />)).not.toContain('role="status"');
    expect(renderToStaticMarkup(<ProduktZeile {...basis} verfuegbarkeit="auf-anfrage" />)).toContain('Auf Anfrage');
  });

  it('bleibt ohne Bild lesbar: der Bildrahmen zeigt seinen Platzhalter, keine Bildausgabe', () => {
    const html = renderToStaticMarkup(<ProduktZeile {...basis} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('<img');
  });
});
