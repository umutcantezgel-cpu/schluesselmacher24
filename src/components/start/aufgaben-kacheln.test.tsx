import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AUFGABEN } from '@/lib/start/aufgaben';

import { AufgabenKacheln } from './aufgaben-kacheln';

describe('AufgabenKacheln', () => {
  it('rendert eine Liste mit sechs Einträgen', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} />);
    expect(html).toMatch(/^<ul/);
    expect(html.match(/<li/g)).toHaveLength(6);
    expect(html.match(/<article/g)).toHaveLength(6);
  });

  it('verlinkt jede Kachel über den Titel als h2 mit Ziel', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} />);
    for (const aufgabe of AUFGABEN) {
      expect(html).toContain(`<h2`);
      expect(html).toContain(`href="${aufgabe.href}"`);
      // Weiche Trennstriche an der Wortfuge („Auto·schlüssel“) sind unsichtbar; der Titel bleibt derselbe.
      expect(html.replaceAll('\u00ad', '')).toContain(aufgabe.titel);
      expect(html).toContain(aufgabe.satz);
    }
    expect(html.match(/<h2/g)).toHaveLength(6);
  });

  it('macht die ganze Kachel klickbar und trägt Hover- und Fokusklassen', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN.slice(0, 1)} />);
    expect(html).toContain('after:absolute');
    expect(html).toContain('after:inset-0');
    expect(html).toContain('has-[:focus-visible]:ring-2');
    expect(html).toContain('has-[:focus-visible]:ring-ring');
    expect(html).toContain('zeiger:hover:border-accent');
    expect(html).toContain('bg-surface');
    expect(html).toContain('border-border');
    expect(html).toContain('rounded-karte');
    expect(html).toContain('shadow-karte');
  });

  it('hat die Rasterklassen mobil zwei, ab md drei und ab lg sechs Spalten', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} />);
    expect(html).toContain('grid-cols-2');
    expect(html).toContain('md:grid-cols-3');
    expect(html).toContain('lg:grid-cols-6');
    expect(html).toContain('gap-kachel');
    expect(html).toContain('lg:gap-6');
  });

  it('überlappt den Hero standardmäßig ab md, am Telefon nie (A-176), und ohne Überlappung ohne negative Margin', () => {
    const mit = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} />);
    expect(mit).toContain('md:-mt-14');
    expect(mit).toContain('lg:-mt-28');
    expect(mit).not.toMatch(/[" ]-mt-14/);
    const ohne = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} ueberlappend={false} />);
    expect(ohne).not.toContain('-mt-14');
    expect(ohne).not.toContain('-mt-28');
  });

  it('zeigt den Kachelpfeil oben rechts in der Handlungsfarbe mit Bewegung', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN.slice(0, 1)} />);
    expect(html).toContain('top-[22px]');
    expect(html).toContain('right-5');
    expect(html).toContain('text-primary');
    expect(html).toContain('bewegt:zeiger:group-hover:translate-x-1');
    expect(html).toContain('duration-quick');
    expect(html).toContain('ease-standard');
  });

  it('gibt das Bild als Bildrahmen mit 1:1, Einpassen und Anzeigebreiten aus', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN.slice(0, 1)} />);
    expect(html).toContain('aspect-square');
    expect(html).toContain('w-[88px]');
    // In der schmalen Sechserreihe (1024 bis 1279 px) kleiner, damit der Pfeil neben dem Bild steht (A-201).
    expect(html).toContain('lg:w-[72px] xl:w-[112px]');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('KI-generiert');
    expect(html).not.toMatch(/\d+ (Artikel|Produkte)/);
  });

  it('staffelt den Einflug ab der übergebenen Verzögerung (Startseite: nach der Profillinie)', () => {
    const verzoegerungen = (html: string) => [...html.matchAll(/<li class="sm24-kachel-ein h-full" style="--sm24-delay:([\d.]+)s"/g)].map((m) => Number(m[1]));
    expect(verzoegerungen(renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} />))).toEqual([0.08, 0.135, 0.19, 0.245, 0.3, 0.355]);
    expect(verzoegerungen(renderToStaticMarkup(<AufgabenKacheln kacheln={AUFGABEN} verzoegerung={0.55} />))).toEqual([0.55, 0.605, 0.66, 0.715, 0.77, 0.825]);
  });

  it('rendert eine leere Liste ohne Kacheln', () => {
    const html = renderToStaticMarkup(<AufgabenKacheln kacheln={[]} />);
    expect(html).toMatch(/^<ul/);
    expect(html).not.toContain('<li');
  });
});
