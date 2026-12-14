import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EingangVorhang } from './eingang-vorhang';

const css = readFileSync(join(__dirname, '..', '..', 'app', '(site)', 'globals.css'), 'utf8');

describe('EingangVorhang (A-176)', () => {
  it('ist rein dekorativ: verborgen für Leser, ohne Links und Fokusziele', () => {
    const html = renderToStaticMarkup(<EingangVorhang />);
    expect(html).toMatch(/^<div aria-hidden="true" class="sm24-vorhang flaeche-dunkel">/);
    expect(html).not.toMatch(/<a |<button|tabindex/);
    expect(html.replace(/<[^>]+>/g, '')).toBe('SCHLÜSSELMACHER24');
    expect(html).toContain('sm24-draw');
  });

  it('erscheint nur mit html.sm24-intro bei Bewegung „an“ und hebt sich danach weg', () => {
    expect(css).toMatch(/\n\.sm24-vorhang \{\n {2}display: none;\n\}/);
    expect(css).toContain(":where(:root.sm24-intro[data-bewegung='an']) .sm24-vorhang {");
    expect(css).toMatch(/@keyframes sm24-vorhang-heben \{\n {2}to \{ transform: translate3d\(0, -100%, 0\); visibility: hidden; \}/);
  });

  it('verschiebt die Ladebewegung von Hero und Kacheln, solange der Vorhang läuft', () => {
    expect(css).toContain(
      ":root.sm24-intro[data-bewegung='an'] .sm24-nach-vorhang :is(.sm24-reveal, .sm24-maske-wort, .sm24-draw, .sm24-kachel-ein) {",
    );
    expect(css).toContain('animation-delay: calc(var(--sm24-delay, 0s) + var(--vorhang-verzug));');
  });
});
