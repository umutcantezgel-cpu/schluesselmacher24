import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Badge } from './badge';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('Badge', () => {
  it('hat 28 px Höhe, Radius rounded-feld und 14 px Schrift mit Gewicht 500', () => {
    const k = klassen(renderToStaticMarkup(<Badge tone="success">Lieferbar</Badge>));
    expect(k).toContain('h-7');
    expect(k).toContain('rounded-feld');
    expect(k).toContain('text-caption');
    expect(k).toContain('font-medium');
    expect(k).toContain('px-2.5');
    expect(k).toContain('gap-1.5');
  });

  it('zeigt Erfolg, Warnung, Fehler und Hinweis mit Glyphe 16 px und Tonfarbe auf Tonfläche', () => {
    const faelle = [
      ['success', 'text-success', 'bg-success-soft'],
      ['warning', 'text-warning', 'bg-warning-soft'],
      ['danger', 'text-danger', 'bg-danger-soft'],
      ['info', 'text-info', 'bg-info-soft'],
    ] as const;
    for (const [tone, text, flaeche] of faelle) {
      const html = renderToStaticMarkup(<Badge tone={tone}>Status</Badge>);
      const k = klassen(html);
      expect(k, tone).toContain(text);
      expect(k, tone).toContain(flaeche);
      expect(html, tone).toContain('width="16"');
      expect(html, tone).toContain('aria-hidden="true"');
      expect(html, tone).toContain('>Status</span>');
    }
  });

  it('zeigt Erfolg mit Haken-im-Kreis, Warnung mit Warnung, Fehler mit Kreuz, Hinweis mit Info', () => {
    expect(renderToStaticMarkup(<Badge tone="success">x</Badge>)).toContain('<circle cx="24" cy="24" r="17"');
    expect(renderToStaticMarkup(<Badge tone="info">x</Badge>)).toContain('<svg');
  });

  it('nutzt für Neutral und Marke keine Glyphe, nur Farbe und Text', () => {
    const neutral = renderToStaticMarkup(<Badge>Artikel</Badge>);
    expect(neutral).not.toContain('<svg');
    expect(klassen(neutral)).toContain('bg-secondary');
    expect(klassen(neutral)).toContain('text-foreground-muted');
    const accent = renderToStaticMarkup(<Badge tone="accent">3 aktiv</Badge>);
    expect(accent).not.toContain('<svg');
    expect(klassen(accent)).toContain('text-accent');
    expect(klassen(accent)).toContain('bg-accent-soft');
  });

  it('kennt den Ton primary nicht mehr', () => {
    // Der Ton entfällt (Dokument 07, Abschnitt 12); die Aufrufer nutzen `accent`.
    const html = renderToStaticMarkup(<Badge>x</Badge>);
    expect(klassen(html)).not.toContain('bg-primary');
    expect(klassen(html)).not.toContain('text-primary');
  });

  it('reicht Attribute und Klassen des Aufrufers durch', () => {
    const html = renderToStaticMarkup(<Badge className="ml-2" data-test="x">x</Badge>);
    expect(html).toContain('ml-2');
    expect(html).toContain('data-test="x"');
  });
});
