import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Button, ButtonLink } from './button';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('Button', () => {
  it('zeigt gesperrt eine ruhige Fläche statt eines blassen Hauptknopfs', () => {
    const k = klassen(renderToStaticMarkup(<Button disabled>Weiter</Button>));
    expect(k).toContain('bg-surface-muted');
    expect(k).toContain('text-foreground-muted');
    expect(k).not.toContain('bg-primary');
    expect(k).toContain('disabled:opacity-100');
  });

  it('behält beim Laden die Farbe, zeigt den Spinner und ist gesperrt', () => {
    const html = renderToStaticMarkup(<Button loading>Bestellen</Button>);
    const k = klassen(html);
    expect(k).toContain('bg-primary');
    expect(k).toContain('disabled:cursor-wait');
    expect(html).toContain('disabled=""');
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('animate-spin');
  });

  it('nutzt für jede Art den Radius rounded-knopf (10 px) und keinen alten Radius', () => {
    for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const) {
      for (const size of ['sm', 'md', 'lg'] as const) {
        const k = klassen(renderToStaticMarkup(<Button variant={variant} size={size}>x</Button>));
        expect(k, `${variant}/${size}`).toContain('rounded-knopf');
        expect(k, `${variant}/${size}`).not.toContain('rounded-md');
      }
    }
  });

  it('hat als Hauptgröße mindestens 48 px Höhe, md mindestens 44 px und sm mindestens 40 px', () => {
    // Mindesthöhe (min-h-12 = 48 px, min-h-touch = 44 px, min-h-touch-sm = 40 px), keine feste Höhe:
    // eine umbrechende Beschriftung bleibt im Knopf.
    const lg = klassen(renderToStaticMarkup(<Button size="lg">x</Button>));
    const md = klassen(renderToStaticMarkup(<Button size="md">x</Button>));
    const sm = klassen(renderToStaticMarkup(<Button size="sm">x</Button>));
    expect(lg).toContain('min-h-12');
    expect(md).toContain('min-h-touch');
    expect(sm).toContain('min-h-touch-sm');
    for (const k of [lg, md, sm]) expect(k.some((c) => /^h-\d/.test(c))).toBe(false);
  });

  it('zeichnet den Hauptknopf in Handlungsfarbe mit Druckrückmeldung nur bei bewegter Ansicht', () => {
    const k = klassen(renderToStaticMarkup(<Button size="lg">Weiter</Button>));
    expect(k).toContain('bg-primary');
    expect(k).toContain('text-primary-foreground');
    expect(k).toContain('hover:bg-primary-hover');
    expect(k).toContain('bewegt:active:scale-[0.98]');
    expect(k).toContain('min-h-12');
    expect(k).toContain('px-6');
  });

  it('zeichnet die Kontur mit 2 px Rand in Markenfarbe, transparentem Grund und Akzent-Hover', () => {
    for (const variant of ['secondary', 'outline'] as const) {
      const k = klassen(renderToStaticMarkup(<Button variant={variant}>Zurück</Button>));
      expect(k, variant).toContain('border-2');
      expect(k, variant).toContain('border-accent');
      expect(k, variant).toContain('bg-transparent');
      expect(k, variant).toContain('hover:bg-accent-soft');
      expect(k, variant).not.toContain('bg-primary');
    }
  });

  it('lässt ghost und danger im Bestand, nur mit dem neuen Radius', () => {
    expect(klassen(renderToStaticMarkup(<Button variant="ghost">x</Button>))).toContain('hover:bg-surface-muted');
    expect(klassen(renderToStaticMarkup(<Button variant="danger">x</Button>))).toContain('bg-danger');
  });

  it('ButtonLink nutzt dieselben Klassen und bleibt ein Link', () => {
    const html = renderToStaticMarkup(<ButtonLink href="/kontakt">Kontakt</ButtonLink>);
    expect(html).toMatch(/^<a class=/);
    expect(html).toContain('href="/kontakt"');
    expect(klassen(html)).toContain('rounded-knopf');
    expect(klassen(html)).toContain('bg-primary');
  });

  it('bleibt ohne Sperre frei von der gesperrten Fläche', () => {
    const k = klassen(renderToStaticMarkup(<Button variant="outline">Zurück</Button>));
    expect(k).not.toContain('bg-surface-muted');
  });
});
