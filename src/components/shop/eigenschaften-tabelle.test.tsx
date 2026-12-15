import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EigenschaftenTabelle } from './eigenschaften-tabelle';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
const zeilen = [
  { name: 'Material', wert: 'Messing' },
  { name: 'Länge', wert: '30/30 mm' },
];

describe('EigenschaftenTabelle', () => {
  it('rendert nichts bei leerer Liste', () => {
    expect(renderToStaticMarkup(<EigenschaftenTabelle zeilen={[]} />)).toBe('');
  });

  it('ist eine echte Tabelle mit Zeilenköpfen (th scope="row") und Werten', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} />);
    expect(html).toMatch(/^<table/);
    expect(html.match(/<th scope="row"/g)).toHaveLength(2);
    expect(html.match(/<td/g)).toHaveLength(2);
    expect(html).toContain('Messing');
    expect(html).toContain('30/30 mm');
  });

  it('gibt Zeilenkopf und Wert die Schriftstufen und Farben der Vorgabe', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} />);
    const kopf = klassen(html.match(/<th[^>]*>/)?.[0] ?? '');
    expect(kopf).toContain('text-small');
    expect(kopf).toContain('font-semibold');
    expect(kopf).toContain('text-foreground');
    expect(kopf).toContain('w-2/5');
    expect(kopf).toContain('hyphens-auto');
    const wert = klassen(html.match(/<td[^>]*>/)?.[0] ?? '');
    expect(wert).toContain('text-small');
    expect(wert).toContain('text-foreground-muted');
    expect(wert).toContain('px-4');
    expect(wert).toContain('py-3');
    expect(wert).toContain('text-pretty');
  });

  it('färbt abwechselnde Zeilen mit odd:bg-surface-muted und rundet die Tabelle', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} />);
    expect(html.match(/<tr class="odd:bg-surface-muted"/g)).toHaveLength(2);
    const tabelle = klassen(html.match(/<table[^>]*>/)?.[0] ?? '');
    expect(tabelle).toContain('rounded-bild');
    expect(tabelle).toContain('overflow-hidden');
  });

  it('zeigt die Überschrift als caption links und in Titelgröße', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} titel="Eigenschaften" />);
    expect(html).toMatch(/<caption class="[^"]*text-title[^"]*">Eigenschaften<\/caption>/);
    expect(html).toMatch(/<caption class="[^"]*text-left[^"]*"/);
  });
});

describe('EigenschaftenTabelle (Beschriftung, A-110)', () => {
  it('zeigt die Beschriftung sichtbar, wenn nichts anderes gesagt ist', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} titel="Eigenschaften" />);
    expect(html).toMatch(/<caption class="(?![^"]*sr-only)[^"]*">Eigenschaften<\/caption>/);
  });

  it('blendet die Beschriftung für Bildschirmleser ein, wenn die Überschrift schon auf der Seite steht', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} titel="Eigenschaften" titelVerborgen />);
    expect(html).toMatch(/<caption class="[^"]*sr-only[^"]*">Eigenschaften<\/caption>/);
  });

  it('richtet die Werte mit Tabellenziffern aus', () => {
    const html = renderToStaticMarkup(<EigenschaftenTabelle zeilen={zeilen} />);
    expect(klassen(html.match(/<td[^>]*>/)?.[0] ?? '')).toContain('tabular-nums');
  });
});

describe('EigenschaftenTabelle (Codeangaben, A-110)', () => {
  it('setzt nur Werte mit mono in die Mono-Schrift', () => {
    const html = renderToStaticMarkup(
      <EigenschaftenTabelle zeilen={[{ name: 'Codebereich', wert: '1 bis 500', mono: true }, ...zeilen]} />,
    );
    const werte = [...html.matchAll(/<td class="([^"]*)">/g)].map((m) => m[1].split(' '));
    expect(werte).toHaveLength(3);
    expect(werte[0]).toContain('font-mono');
    expect(werte[1]).not.toContain('font-mono');
    expect(werte[2]).not.toContain('font-mono');
  });
});
