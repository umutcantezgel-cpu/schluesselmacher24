import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Massleiste } from './massleiste';

const SITE = join(__dirname, '..', '..', 'app', '(site)');
const css = readFileSync(join(SITE, 'massleiste.css'), 'utf8');
const globals = readFileSync(join(SITE, 'globals.css'), 'utf8');
const AN = ":where(:root[data-bewegung='an'])";

describe('Massleiste', () => {
  it('ist dekorativ: der Inhalt ist aria-hidden und trägt keinen Text oder Zahlen', () => {
    const html = renderToStaticMarkup(<Massleiste />);
    expect(html).toContain('aria-hidden="true"');
    const text = html.replace(/<[^>]*>/g, '');
    expect(text).toBe('');
  });

  it('zieht sich über die Klasse des Stylesheets auf 600 ms auf und wartet im Wartezustand', () => {
    const html = renderToStaticMarkup(<Massleiste />);
    expect(html).toContain('class="sm24-massleiste-zug');
    expect(html).toContain('data-motion="B-39"');
    expect(html).toContain('--sm24-duration:0.6s');
    expect(html).toContain('data-zustand="wait"');
  });

  it('zeichnet Haarlinie, Teilstriche und den längeren Strich am Anfang in Markenblau', () => {
    const html = renderToStaticMarkup(<Massleiste className="mb-4" />);
    expect(html).toContain('text-accent');
    expect(html).toContain('mb-4');
    expect(html).toContain('bg-[repeating-linear-gradient(90deg,currentColor_0_1px,transparent_1px_8px)]');
    expect(html.match(/<span /g)).toHaveLength(3);
  });

  it('verwendet keine Hover-Regeln', () => {
    const html = renderToStaticMarkup(<Massleiste />);
    expect(html).not.toContain('hover:');
  });
});

describe('massleiste.css', () => {
  it('animiert nur per transform und gated auf Bewegung „an“', () => {
    expect(globals).toContain("@import './massleiste.css';");
    expect(css).toContain(`${AN} .sm24-massleiste-zug {`);
    expect(css).toContain('transform: scaleX(0);');
    expect(css).toContain('transform: scaleX(1);');
    expect(css).not.toMatch(/clip-path|top:|height:|visibility/);
  });

  it('pausiert im Wartezustand, bis der Bereich sichtbar ist', () => {
    expect(css).toContain(`${AN} [data-zustand='wait'] .sm24-massleiste-zug {`);
    expect(css).toContain('animation-play-state: paused;');
  });
});
