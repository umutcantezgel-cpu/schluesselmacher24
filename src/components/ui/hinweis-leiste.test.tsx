import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HinweisLeiste } from './hinweis-leiste';

const lineal = <svg data-test="lineal" width={24} height={24} />;

function leiste(props: Partial<Parameters<typeof HinweisLeiste>[0]> = {}): string {
  return renderToStaticMarkup(
    <HinweisLeiste titel="Zylinderlänge nicht sicher?" text="Die Anleitung zeigt, wo Sie außen und innen messen." glyphe={lineal} {...props} />,
  );
}

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('HinweisLeiste', () => {
  it('zeigt die Überschrift als h3 standardmäßig und den Satz darunter', () => {
    const html = leiste();
    expect(html).toMatch(/<h3 class="[^"]*text-body font-bold text-foreground">Zylinderlänge nicht sicher\?<\/h3>/);
    expect(html).toContain('Die Anleitung zeigt, wo Sie außen und innen messen.');
  });

  it('übernimmt die gewünschte Überschriftenebene', () => {
    expect(leiste({ titelEbene: 'h2' })).toMatch(/<h2 class="[^"]*">Zylinderlänge/);
    expect(leiste({ titelEbene: 'p' })).toMatch(/<p class="text-body font-bold[^"]*">Zylinderlänge/);
  });

  it('legt die Glyphe in einen 48-px-Kasten mit Akzentfarbe, verborgen für Hilfstechnik', () => {
    const html = leiste();
    const kasten = /<span aria-hidden="true" class="([^"]*)"[^>]*>(.*?)<\/span>/.exec(html);
    expect(kasten).not.toBeNull();
    expect(kasten![1].split(' ')).toEqual(expect.arrayContaining(['h-12', 'w-12', 'rounded-feld', 'bg-accent-soft', 'text-accent']));
    expect(kasten![2]).toContain('data-test="lineal"');
  });

  it('zeigt den Knopf als Kontur-Link mit Ziel, Name und 48 px Höhe', () => {
    const html = leiste({ aktion: { href: '/ratgeber/zylinder-richtig-ausmessen', label: 'Zur Messanleitung' } });
    expect(html).toMatch(/<a [^>]*href="\/ratgeber\/zylinder-richtig-ausmessen"[^>]*>Zur Messanleitung<\/a>/);
    const k = klassen(html.match(/<a [^>]*>/)![0]);
    expect(k).toContain('min-h-12');
    expect(k).toContain('border-2');
    expect(k).toContain('border-accent');
    expect(k).toContain('w-full');
    expect(k).toContain('sm:w-auto');
    expect(k).toContain('sm:ml-auto');
  });

  it('nutzt nie die Handlungsfarbe', () => {
    const html = leiste({ aktion: { href: '/messen', label: 'Zur Messanleitung' } });
    expect(html).not.toContain('bg-primary');
    expect(html).not.toContain('text-primary-foreground');
  });

  it('zeigt ohne Aktion keinen Link und keinen Knopf', () => {
    const html = leiste();
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('<button');
  });

  it('gestapelt auf dem Telefon und nebeneinander ab sm', () => {
    const k = klassen(leiste());
    expect(k).toContain('flex-col');
    expect(k).toContain('sm:flex-row');
    expect(k).toContain('rounded-karte');
    expect(k).toContain('border-border');
    expect(k).toContain('bg-surface');
  });
});
