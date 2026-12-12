import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SchrittPillen } from './schritt-pillen';


describe('SchrittPillen', () => {
  const schritte = ['Anfrage senden', 'Terminbestätigung', 'Einsatz'];

  it('ist eine geordnete Liste mit einem Eintrag je Schritt in Reihenfolge', () => {
    const html = renderToStaticMarkup(<SchrittPillen schritte={schritte} />);
    expect(html).toMatch(/^<ol[^>]*class="[^"]*flex[^"]*flex-wrap[^"]*gap-2/);
    expect(html.match(/<li/g)).toHaveLength(3);
    const reihenfolge = schritte.map((s) => html.indexOf(s));
    expect(reihenfolge).toEqual([...reihenfolge].sort((a, b) => a - b));
  });

  it('zeichnet den Schritt 36 px hoch mit Rand, Fläche und Knopfradius, ohne Pillenform (DESIGN.md)', () => {
    const html = renderToStaticMarkup(<SchrittPillen schritte={['Eins']} />);
    const k = /<li class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
    expect(k).toContain('h-9');
    expect(k).toContain('rounded-knopf');
    expect(k).not.toContain('rounded-full');
    expect(k).toContain('border');
    expect(k).toContain('border-border');
    expect(k).toContain('bg-surface');
    expect(k).toContain('pl-1');
    expect(k).toContain('pr-3.5');
  });

  it('zeigt je Schritt einen Zahlkreis mit der Ziffer, der für Hilfsmittel verborgen ist', () => {
    const html = renderToStaticMarkup(<SchrittPillen schritte={schritte} />);
    expect(html).toMatch(/aria-hidden="true"[^>]*>1</);
    expect(html).toMatch(/aria-hidden="true"[^>]*>2</);
    expect(html).toMatch(/aria-hidden="true"[^>]*>3</);
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(3);
  });

  it('gibt dem Zahlkreis 28 px, Handlungsfarbe mit Kontrastpaar und Ziffer in 14 px 600', () => {
    const html = renderToStaticMarkup(<SchrittPillen schritte={['Eins']} />);
    const kreis = /<span[^>]*aria-hidden[^>]*class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
    expect(kreis).toContain('h-7');
    expect(kreis).toContain('w-7');
    expect(kreis).toContain('rounded-full');
    expect(kreis).toContain('bg-primary');
    expect(kreis).toContain('text-primary-foreground');
    expect(kreis).toContain('text-caption');
    expect(kreis).toContain('font-semibold');
  });

  it('zeigt den Schritttext in 14 px, 600 und Textfarbe', () => {
    const html = renderToStaticMarkup(<SchrittPillen schritte={['Einsatz vereinbaren']} />);
    const text = /<span class="([^"]*)">Einsatz vereinbaren<\/span>/.exec(html)?.[1].split(' ') ?? [];
    expect(text).toContain('text-caption');
    expect(text).toContain('font-semibold');
    expect(text).toContain('text-foreground');
  });

  it('leere Liste ergibt eine leere Liste ohne Pillen', () => {
    const html = renderToStaticMarkup(<SchrittPillen schritte={[]} />);
    expect(html).toMatch(/^<ol[^>]*><\/ol>$/);
  });

  it('übernimmt den Klassenzusatz des Aufrufers', () => {
    expect(renderToStaticMarkup(<SchrittPillen schritte={['a']} className="mt-4" />)).toContain('mt-4');
  });
});
