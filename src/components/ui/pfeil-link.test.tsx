import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { PfeilLink } from './pfeil-link';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('PfeilLink', () => {
  it('ist ein Link mit dem Ziel und dem Text', () => {
    const html = renderToStaticMarkup(<PfeilLink href="/leistungen">Alle Leistungen</PfeilLink>);
    expect(html).toMatch(/^<a class="[^"]*" href="\/leistungen"/);
    expect(html).toContain('Alle Leistungen');
  });

  it('hat eine Trefferfläche von mindestens 44 px', () => {
    expect(klassen(renderToStaticMarkup(<PfeilLink href="/x">x</PfeilLink>))).toContain('min-h-[44px]');
  });

  it('zeichnet die Kartenaktion 18 px, 600, in Markenfarbe und den Pfeil in accent', () => {
    const html = renderToStaticMarkup(<PfeilLink href="/x" variante="karte">Mehr</PfeilLink>);
    const k = klassen(html);
    expect(k).toContain('text-lead');
    expect(k).toContain('font-semibold');
    expect(k).toContain('text-accent');
    expect(k).not.toContain('underline');
    expect(html).toContain('width="16"');
    expect(html).toContain('aria-hidden="true"');
  });

  it('zeichnet den Sektionslink 18/28 px, 500, Grundfarbe und Unterstreichung', () => {
    const k = klassen(renderToStaticMarkup(<PfeilLink href="/x" variante="sektion">Alle Artikel</PfeilLink>));
    expect(k).toContain('text-lead');
    expect(k).toContain('leading-7');
    expect(k).toContain('font-medium');
    expect(k).toContain('text-foreground');
    expect(k).toContain('underline');
    expect(k).toContain('decoration-1');
    expect(k).toContain('underline-offset-[3px]');
    expect(k).toContain('hover:decoration-2');
  });

  it('bewegt den Pfeil bei feinem Zeiger um 4 px und nutzt keine motion-reduce-Varianten', () => {
    const html = renderToStaticMarkup(<PfeilLink href="/x" variante="sektion">x</PfeilLink>);
    const pfeil = /<svg[^>]*class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
    expect(pfeil).toContain('zeiger:group-hover:translate-x-1');
    expect(pfeil).toContain('transition-transform');
    expect(pfeil).toContain('duration-quick');
    expect(html).not.toContain('motion-reduce');
    expect(html).not.toContain('motion-safe');
  });

  it('hält den Pfeil am letzten Wort: Wortverbinder und Pfeil stehen gemeinsam in einem nicht umbrechenden Span (A-177)', () => {
    const html = renderToStaticMarkup(<PfeilLink href="/x">Trotzdem Schließanlage konfigurieren</PfeilLink>);
    // Der Wortverbinder allein reicht nicht: Vor einem eingebetteten SVG darf der Browser sonst umbrechen.
    expect(html).toContain('konfigurieren<span class="whitespace-nowrap">\u2060<svg');
  });

  it('macht mit flaeche die ganze Karte klickbar', () => {
    expect(klassen(renderToStaticMarkup(<PfeilLink href="/x" flaeche>x</PfeilLink>))).toContain('after:inset-0');
    expect(klassen(renderToStaticMarkup(<PfeilLink href="/x">x</PfeilLink>))).not.toContain('after:inset-0');
  });
});
