import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Wischleiste } from './wischleiste';

const klassen = (html: string, index = 0) => {
  const treffer = [...html.matchAll(/class="([^"]*)"/g)];
  return treffer[index]?.[1].split(' ') ?? [];
};

const karten = ['Karte 1', 'Karte 2', 'Karte 3', 'Karte 4'].map((text) => <span key={text}>{text}</span>);

describe('Wischleiste (Dokument 07, Abschnitt 18)', () => {
  it('ist ein Bereich mit Namen aus der Überschrift und per Tastatur erreichbar', () => {
    const html = renderToStaticMarkup(<Wischleiste labelledBy="ratgeber-titel">{karten}</Wischleiste>);
    expect(html).toContain('<div role="region" aria-labelledby="ratgeber-titel" tabindex="0"');
    expect(klassen(html, 0)).toEqual(expect.arrayContaining(['focus-visible:ring-2', 'focus-visible:ring-ring']));
  });

  it('legt jede Karte in ein Listenelement der Liste', () => {
    const html = renderToStaticMarkup(<Wischleiste labelledBy="x">{karten}</Wischleiste>);
    expect(html).toMatch(/^<div[^>]*><ul class="[^"]*" data-wischleiste="">/);
    expect((html.match(/<li /g) ?? []).length).toBe(4);
    // Motion-Paket M2: Jede Karte blendet gestaffelt ein (data-ein, Verzögerung je Position).
    expect(html).toContain('<li class="w-[293px] shrink-0 snap-start md:w-auto" data-ein="wait" style="--sm24-delay:0s"><span>Karte 1</span></li>');
    expect(html).toContain('<li class="w-[293px] shrink-0 snap-start md:w-auto" data-ein="wait" style="--sm24-delay:0.075s"><span>Karte 2</span></li>');
  });

  it('wischt unter 768 px mit 293 px breiten Karten, Abstand 24 px und angeschnittenem Rand', () => {
    const k = klassen(renderToStaticMarkup(<Wischleiste labelledBy="x">{karten}</Wischleiste>), 1);
    expect(k).toEqual(expect.arrayContaining(['flex', 'gap-6', 'overflow-x-auto', 'overscroll-x-contain', 'scroll-px-rand', 'px-rand', '-mx-rand']));
    // Kein Einrasten: gehaltene Wischbewegungen sprangen sonst zur vorigen Karte zurück (Querscroll-Befund).
    expect(k).not.toContain('snap-mandatory');
    expect(k).not.toContain('snap-x');
    // Mobil nur Deckkraft: Versatz und Skalierung verschöben die Einrastfläche während der Einblendung.
    expect(k).toEqual(
      expect.arrayContaining(['max-md:[&amp;&gt;li]:[--ein-y:0px]', 'max-md:[&amp;&gt;li]:[--ein-skala:1]', 'max-md:[&amp;&gt;li]:![--sm24-delay:0s]']),
    );
  });

  it('blendet die Bildlaufleiste aus und verzichtet auf weiches Scrollen im ruhigen Modus', () => {
    const k = klassen(renderToStaticMarkup(<Wischleiste labelledBy="x">{karten}</Wischleiste>), 1);
    expect(k).toContain('[scrollbar-width:none]');
    expect(k).toContain('[&amp;::-webkit-scrollbar]:hidden');
    expect(k).toContain('ruhig:scroll-auto');
  });

  it('wird ab md zum Raster mit drei Spalten, ohne Wischen und mit ausgeblendetem Anschnitt', () => {
    const k = klassen(renderToStaticMarkup(<Wischleiste labelledBy="x">{karten}</Wischleiste>), 1);
    expect(k).toEqual(expect.arrayContaining(['md:grid', 'md:grid-cols-3', 'md:gap-6', 'md:overflow-visible', 'md:mx-0', 'md:px-0']));
  });

  it('zeigt vier Spalten ab lg, wenn spalten 4 gewählt ist', () => {
    const k = klassen(renderToStaticMarkup(<Wischleiste labelledBy="x" spalten={4}>{karten}</Wischleiste>), 1);
    expect(k).toContain('lg:grid-cols-4');
    expect(k).not.toContain('md:grid-cols-3');
  });

  it('kennt keine Punkte, Pfeile oder automatisches Weiterlaufen', () => {
    const html = renderToStaticMarkup(<Wischleiste labelledBy="x">{karten}</Wischleiste>);
    expect(html).not.toMatch(/button|svg|animate|autoplay|setInterval/i);
  });

  it('bleibt ohne Karten gültig und leer', () => {
    const html = renderToStaticMarkup(<Wischleiste labelledBy="x">{null}</Wischleiste>);
    expect(html).toContain('<ul');
    expect((html.match(/<li /g) ?? []).length).toBe(0);
  });
});
