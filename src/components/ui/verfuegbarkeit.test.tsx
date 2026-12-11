import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Verfuegbarkeit } from './verfuegbarkeit';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('Verfuegbarkeit', () => {
  it('ist eine Statusangabe mit role="status"', () => {
    expect(renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" />)).toMatch(/^<p[^>]*role="status"/);
  });

  it('zeigt lieferbar in Erfolgsfarbe mit Haken-im-Kreis und dem Wortlaut der Daten', () => {
    const html = renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" />);
    expect(klassen(html)).toContain('text-success');
    expect(html).toContain('<circle cx="24" cy="24" r="17"');
    expect(html).toContain('Lieferbar');
    expect(html).toContain('aria-hidden="true"');
  });

  it('zeigt auf Anfrage in Hinweisfarbe mit Uhr', () => {
    const html = renderToStaticMarkup(<Verfuegbarkeit wert="auf-anfrage" />);
    expect(klassen(html)).toContain('text-info');
    expect(html).toContain('Auf Anfrage');
    expect(html).toContain('<path d="M24 14V24H33"');
  });

  it('zeigt nicht lieferbar in gedämpfter Farbe mit Verbot-Glyphe', () => {
    const html = renderToStaticMarkup(<Verfuegbarkeit wert="nicht-lieferbar" />);
    expect(klassen(html)).toContain('text-foreground-muted');
    expect(html).toContain('Derzeit nicht lieferbar');
  });

  it('hängt die Lieferzeit nur an, wenn sie übergeben wird', () => {
    expect(renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" lieferzeit="2 Werktage" />)).toContain('Lieferbar · 2 Werktage');
    expect(renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" />)).not.toContain('·');
  });

  it('nutzt Text 15 px in mittlerer Schriftstärke', () => {
    const k = klassen(renderToStaticMarkup(<Verfuegbarkeit wert="lieferbar" />));
    expect(k).toContain('text-small');
    expect(k).toContain('font-medium');
  });
});
