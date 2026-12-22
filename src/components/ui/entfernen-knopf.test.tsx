import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EntfernenKnopf } from './entfernen-knopf';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
const text = (html: string) => html.replace(/<[^>]*>/g, '');

describe('Entfernen-Knopf (REQ-47)', () => {
  it('ist 48 px hoch, am Telefon über die volle Breite, mit Rand, Symbol und Text', () => {
    const html = renderToStaticMarkup(<EntfernenKnopf text="Position entfernen" gegenstand="Testzylinder" />);
    const k = klassen(html);
    expect(k).toContain('min-h-12');
    expect(k).toContain('w-full');
    expect(k).toContain('sm:w-auto');
    expect(k).toContain('border-2');
    expect(k).toContain('text-foreground');
    expect(k).not.toContain('px-0');
    expect(k).toContain('rounded-knopf');
    expect(html).toContain('<svg');
    expect(html).toContain('type="button"');
  });

  it('nennt im zugänglichen Namen, was entfernt wird, und beginnt mit dem sichtbaren Text', () => {
    expect(text(renderToStaticMarkup(<EntfernenKnopf gegenstand="Testzylinder" />))).toBe('Entfernen: Testzylinder');
    expect(text(renderToStaticMarkup(<EntfernenKnopf text="Gruppe entfernen" gegenstand="Haus" />))).toBe('Gruppe entfernen: Haus');
  });

  it('kompakt bleibt 44 px hoch und so breit wie sein Text', () => {
    const k = klassen(renderToStaticMarkup(<EntfernenKnopf kompakt gegenstand="Testzylinder" className="shrink-0" />));
    expect(k).toContain('min-h-touch');
    expect(k).not.toContain('w-full');
    expect(k).toContain('shrink-0');
  });
});
