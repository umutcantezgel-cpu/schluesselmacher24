import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { SchliessplanTabelle } from './schliessplan-tabelle';

const ohneTrennstriche = (html: string) => html.replaceAll('\u00ad', '');

/** Erfundener Plan (G4) mit zwei Türen und beliebig vielen Schlüsseln. */
function tabelle(schluessel: number): string {
  return ohneTrennstriche(
    renderToStaticMarkup(
      <SchliessplanTabelle
        tueren={['Haustür', 'Büro']}
        schluessel={[{ name: 'Hauptschlüssel', tueren: [1, 2] }, ...Array.from({ length: schluessel - 1 }, (_, i) => ({ name: `Schlüssel ${i + 2}`, tueren: [1] }))]}
        beschriftung="Testplan"
      />,
    ),
  );
}

describe('SchliessplanTabelle (REQ-37, REQ-38)', () => {
  it('trägt Beschriftung, Zeilen- und Spaltenköpfe mit scope und je Zelle einen Text für Vorlesegeräte', () => {
    const html = tabelle(2);
    expect(html).toContain('<caption class="sr-only">Testplan</caption>');
    expect(html.match(/scope="col"/g)).toHaveLength(3);
    expect(html.match(/scope="row"/g)).toHaveLength(2);
    const zellen = [...html.matchAll(/<td[^>]*>.*?<span class="sr-only">([^<]+)<\/span><\/td>/g)].map((m) => m[1]);
    expect(zellen).toEqual(['öffnet', 'öffnet', 'öffnet', 'öffnet nicht']);
  });

  it('passt bis vier Schlüssel ohne Rollen; darüber rollt der Rahmen und ist mit der Tastatur erreichbar', () => {
    expect(tabelle(4)).toContain('table-fixed');
    expect(tabelle(4)).not.toContain('tabindex');
    expect(tabelle(5)).toMatch(/role="region" aria-label="Testplan" tabindex="0"/i);
    expect(tabelle(5)).toContain('overflow-x-auto');
  });
});
