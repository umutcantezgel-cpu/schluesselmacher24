import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { EingangVorhang } from './eingang-vorhang';

const SITE = join(__dirname, '..', '..', 'app', '(site)');
const css = readFileSync(join(SITE, 'eingang.css'), 'utf8');
const globals = readFileSync(join(SITE, 'globals.css'), 'utf8');
const INTRO = ":where(:root.sm24-intro[data-bewegung='an'])";

function keyframes(name: string) {
  return css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n {2}\\}`))?.[1] ?? '';
}

describe('EingangVorhang (A-176, A-187)', () => {
  it('ist rein dekorativ: verborgen für Leser, ohne Links und Fokusziele', () => {
    const html = renderToStaticMarkup(<EingangVorhang />);
    expect(html).toMatch(/^<div aria-hidden="true" class="sm24-vorhang">/);
    expect(html).not.toMatch(/<a |<button|tabindex|<title/);
    expect(html.replace(/<[^>]+>/g, '')).toBe('SCHLÜSSELMACHER24');
  });

  it('zwei Hälften mit derselben Zeichnung; ihre Mitte, die Trennlinie, liegt auf der Kante', () => {
    const html = renderToStaticMarkup(<EingangVorhang />);
    expect(html.match(/class="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="(oben|unten)"/g)).toEqual([
      'class="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="oben"',
      'class="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="unten"',
    ]);
    // Nur die Hälften sind dunkle Fläche: In der Lücke zwischen ihnen erscheint die Seite
    expect(css).not.toMatch(/\.sm24-vorhang \{[^}]*background/);
    const szenen = html.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
    expect(szenen).toHaveLength(2);
    expect(szenen[0]).toBe(szenen[1]);
    expect(szenen[0]).toContain('viewBox="0 0 320 200"');
    expect(szenen[0]).toMatch(/class="sm24-auftakt-blitz[^"]*"[^>]*|y1="100" y2="100"/);
    expect(css).toMatch(/\[data-haelfte='oben'\] > \.sm24-auftakt-szene \{\n {4}top: 100%;/);
    expect(css).toMatch(/\[data-haelfte='unten'\] > \.sm24-auftakt-szene \{\n {4}top: 0;/);
    expect(css).toContain('transform: translate(-50%, -50%);');
  });

  it('erscheint nur mit html.sm24-intro bei Bewegung „an“ und öffnet sich danach an der Trennlinie', () => {
    expect(globals).toContain("@import './eingang.css';");
    expect(css).toMatch(/\n {2}\.sm24-vorhang \{\n {4}display: none;\n {2}\}/);
    expect(css).toContain(`${INTRO} .sm24-vorhang {`);
    expect(keyframes('sm24-vorhang-oben').trim()).toBe('to { transform: translate3d(0, -100%, 0); }');
    expect(keyframes('sm24-vorhang-unten').trim()).toBe('to { transform: translate3d(0, 100%, 0); }');
    // Verborgen an beiden Enden und nur vorwärts gefüllt: Der Rundungsrest der calc()-Verzögerung (Fortschritt
    // 0,999…) ließe einen Sprung von visible nach hidden sonst sichtbar stehen.
    expect(keyframes('sm24-vorhang-weg').trim()).toBe('from, to { visibility: hidden; }');
    expect(css.match(/sm24-vorhang-weg 1ms linear calc\(var\(--vorhang-heben\) \+ var\(--vorhang-dauer\)\) (\w+)/g)).toEqual(
      Array(3).fill('sm24-vorhang-weg 1ms linear calc(var(--vorhang-heben) + var(--vorhang-dauer)) forwards'),
    );
  });

  it('bewegte Flächen nur per transform (Compositor), verborgen wird in einer eigenen Stufe am Ende (A-177)', () => {
    for (const name of ['sm24-vorhang-oben', 'sm24-vorhang-unten', 'sm24-auftakt-heben', 'sm24-auftakt-feder', 'sm24-auftakt-schluessel', 'sm24-auftakt-blitz', 'sm24-auftakt-ein']) {
      const inhalt = keyframes(name);
      expect(inhalt, name).not.toBe('');
      expect(inhalt, name).not.toMatch(/visibility|clip|top|height|width/);
    }
    expect(css).toContain('animation: sm24-vorhang-weg 1ms linear calc(var(--vorhang-heben) + var(--vorhang-dauer)) forwards;');
    // Nur die Linien zeichnen sich (Signaturmoment)
    expect(keyframes('sm24-auftakt-linie')).toContain('stroke-dashoffset');
  });

  it('deckt ab dem ersten Bild mit zwei Hälften, bevor der Vorhang im HTML ankommt (A-177)', () => {
    const deckung = css.match(new RegExp(`${INTRO.replace(/[()[\]'.]/g, '\\$&')} body::before,\\n {2}${INTRO.replace(/[()[\]'.]/g, '\\$&')} body::after \\{[^}]*\\}`))?.[0];
    expect(deckung).toContain('position: fixed;');
    // Eine Ebene unter dem Vorhang: `body::after` folgt im Malablauf auf ihn und deckte ihn sonst zu
    expect(deckung).toContain('z-index: 79;');
    expect(css).toMatch(/\.sm24-vorhang \{\n {4}display: block;\n {4}position: fixed;\n {4}inset: 0;\n {4}z-index: 80;/);
    expect(deckung).toContain('background-color: oklch(var(--surface-ink));');
    for (const [teil, richtung] of [['before', 'oben'], ['after', 'unten']] as const) {
      const regel = css.match(new RegExp(`body::${teil} \\{\\n {4}top: [^}]*\\}`))?.[0] ?? '';
      expect(regel, teil).toContain(`sm24-vorhang-${richtung} var(--vorhang-dauer) var(--kurve-draw) var(--vorhang-heben) both`);
      expect(regel, teil).toContain('sm24-vorhang-weg 1ms');
    }
  });

  it('Hälften und Deckung öffnen sich mit denselben Zeiten', () => {
    for (const richtung of ['oben', 'unten']) {
      expect(css).toContain(
        `${INTRO} .sm24-vorhang-haelfte[data-haelfte='${richtung}'] {\n    animation: sm24-vorhang-${richtung} var(--vorhang-dauer) var(--kurve-draw) var(--vorhang-heben) both;`,
      );
    }
  });

  it('verschiebt die Ladebewegung von Hero und Kacheln, solange der Vorhang läuft', () => {
    expect(css).toContain(
      ":root.sm24-intro[data-bewegung='an'] .sm24-nach-vorhang :is(.sm24-reveal, .sm24-maske-wort, .sm24-draw, .sm24-kachel-ein) {",
    );
    expect(css).toContain('animation-delay: calc(var(--sm24-delay, 0s) + var(--vorhang-verzug));');
  });
});
