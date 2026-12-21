import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FussWortmarke } from './fuss-wortmarke';
import { WORTMARKE_VIEWBOX, WORTMARKE_ZEICHEN } from './fuss-wortmarke-pfad';

const html = renderToStaticMarkup(<FussWortmarke />);

/** Zahlenpaare eines Pfades (absolute Befehle M, L, Q, C, Z). */
function punkte(d: string): [number, number][] {
  const zahlen = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const paare: [number, number][] = [];
  for (let i = 0; i + 1 < zahlen.length; i += 2) paare.push([zahlen[i]!, zahlen[i + 1]!]);
  return paare;
}

describe('FussWortmarke', () => {
  it('ist dekorativ: verdeckt für Hilfstechnik, ohne Text und ohne Link', () => {
    expect(html).toMatch(/^<div[^>]*><svg[^>]*aria-hidden="true"/);
    expect(html).not.toContain('<text');
    expect(html).not.toContain('<a ');
    expect(html).not.toContain('SCHLÜSSELMACHER');
  });

  it('zeichnet je Buchstabe eine Kontur, jede als Linie mit Pfadlänge 1', () => {
    expect(WORTMARKE_ZEICHEN).toHaveLength(17);
    expect(html.match(/<path /g)).toHaveLength(17);
    expect(html.match(/class="sm24-draw"/g)).toHaveLength(17);
    expect(html.match(/pathLength="1"/g)).toHaveLength(17);
  });

  it('zeichnet einmal in 900 ms, nacheinander mit kleinem Abstand', () => {
    expect(html.match(/--sm24-duration:0.9s/g)).toHaveLength(17);
    const verzoegerungen = [...html.matchAll(/--sm24-delay:([\d.]+)s/g)].map((t) => Number(t[1]));
    expect(verzoegerungen).toHaveLength(17);
    expect(verzoegerungen[0]).toBe(0);
    expect(verzoegerungen[16]).toBeCloseTo(0.4, 5);
  });

  it('färbt die Kontur in der Markenfarbe und füllt nichts', () => {
    expect(html).toContain('fill-none');
    expect(html).toContain('stroke-accent');
    expect(html).not.toMatch(/fill="(?!none)/);
  });

  it('hält die Strichstärke auf jeder Breite etwa gleich (Stufen 34, 28, 18, 13 Einheiten)', () => {
    expect(html).toContain('[stroke-width:34px]');
    expect(html).toContain('min-[480px]:[stroke-width:28px]');
    expect(html).toContain('md:[stroke-width:18px]');
    expect(html).toContain('lg:[stroke-width:13px]');
  });

  it('ist im Wartezustand über den Eingang gemeldet, ohne Bewegung ruhig und sichtbar', () => {
    expect(html).toContain('data-motion="B-38"');
    expect(html).toContain('data-zustand="wait"');
    // Das Verbergen steht nur in der Animation (CSS, html[data-bewegung="an"]); im Markup nie ausgeblendet.
    expect(html).not.toMatch(/style="[^"]*(opacity:0|visibility|display:none)/);
    expect(html).not.toMatch(/ hidden[ >=]/);
  });

  it('nutzt ein Sichtfeld, das alle Konturen samt Strichrand umfasst', () => {
    const [x, y, breite, hoehe] = WORTMARKE_VIEWBOX.split(' ').map(Number);
    expect(breite).toBeGreaterThan(0);
    expect(hoehe).toBeGreaterThan(0);
    for (const d of WORTMARKE_ZEICHEN) {
      for (const [px, py] of punkte(d)) {
        expect(px).toBeGreaterThanOrEqual(x! + 40);
        expect(px).toBeLessThanOrEqual(x! + breite! - 40);
        expect(py).toBeGreaterThanOrEqual(y! + 40);
        expect(py).toBeLessThanOrEqual(y! + hoehe! - 40);
      }
    }
  });

  it('enthält nur gültige Pfadbefehle je Buchstabe', () => {
    for (const d of WORTMARKE_ZEICHEN) {
      expect(d.startsWith('M')).toBe(true);
      expect(d).toMatch(/Z$/);
      expect(d).not.toMatch(/NaN|Infinity/);
      expect(d.replace(/[MLQCZ]|-?\d+(?:\.\d+)?|\s/g, '')).toBe('');
    }
  });
});
