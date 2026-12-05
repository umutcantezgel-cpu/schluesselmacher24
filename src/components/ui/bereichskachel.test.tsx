import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { GlyphSchluessel } from '@/components/visual/glyphen/schluessel';

import { Bereichskachel } from './bereichskachel';

describe('Bereichskachel', () => {
  it('verlinkt den Titel auf das Ziel und die ganze Kachel über ::after', () => {
    const html = renderToStaticMarkup(<Bereichskachel titel="Autoschlüssel" href="/autoschluessel" glyph={GlyphSchluessel} />);
    expect(html).toContain('href="/autoschluessel"');
    expect(html).toContain('Autoschlüssel');
    expect(html).toContain('after:absolute');
    expect(html).toContain('after:inset-0');
    expect(html).toContain('<h2');
  });

  it('gibt den Symbolkasten 44 px mit Akzentsoft und Glyphe aus', () => {
    const html = renderToStaticMarkup(<Bereichskachel titel="Autoschlüssel" href="/x" glyph={GlyphSchluessel} />);
    expect(html).toContain('h-11');
    expect(html).toContain('w-11');
    expect(html).toContain('rounded-feld');
    expect(html).toContain('bg-accent-soft');
    expect(html).toContain('text-accent');
    expect(html).toContain('aria-hidden="true"');
  });

  it('nutzt Fläche, Rand, Radius und Mindesthöhe der Karte', () => {
    const html = renderToStaticMarkup(<Bereichskachel titel="T" href="/x" glyph={GlyphSchluessel} />);
    expect(html).toContain('bg-surface');
    expect(html).toContain('border-border');
    expect(html).toContain('rounded-karte');
    expect(html).toContain('p-5');
    expect(html).toContain('min-h-[88px]');
  });

  it('zeigt den Winkel rechts mit Bewegung von 4 px bei Hover und Fokusring', () => {
    const html = renderToStaticMarkup(<Bereichskachel titel="T" href="/x" glyph={GlyphSchluessel} />);
    expect(html).toContain('bewegt:zeiger:group-hover:translate-x-1');
    expect(html).toContain('zeiger:hover:border-accent');
    expect(html).toContain('has-[:focus-visible]:ring-2');
    expect(html).toContain('has-[:focus-visible]:ring-ring');
    expect(html).not.toContain('bg-primary');
  });

  it('zeigt den Satz nur, wenn einer übergeben wird', () => {
    const mit = renderToStaticMarkup(<Bereichskachel titel="T" text="Ein kurzer Satz" href="/x" glyph={GlyphSchluessel} />);
    expect(mit).toContain('Ein kurzer Satz');
    expect(mit).toContain('text-foreground-muted');
    const ohne = renderToStaticMarkup(<Bereichskachel titel="T" href="/x" glyph={GlyphSchluessel} />);
    expect(ohne).not.toContain('<p class');
  });
});
