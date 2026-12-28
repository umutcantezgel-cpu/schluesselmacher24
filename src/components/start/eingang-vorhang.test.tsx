import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FILMSKRIPT } from '@/lib/start/eingangsfilm';

import { EingangVorhang } from './eingang-vorhang';

const SITE = join(__dirname, '..', '..', 'app', '(site)');
const css = readFileSync(join(SITE, 'eingang.css'), 'utf8');
const globals = readFileSync(join(SITE, 'globals.css'), 'utf8');
const INTRO = ":where(:root.sm24-intro[data-bewegung='an'])";
const SEITEN = ['links', 'rechts'] as const;

function keyframes(name: string) {
  return css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n {2}\\}`))?.[1] ?? '';
}

function maskiert(text: string) {
  return text.replace(/[()[\]'.]/g, '\\$&');
}

describe('EingangVorhang (A-176, A-187, A-198)', () => {
  const html = renderToStaticMarkup(<EingangVorhang />);
  const [vorhang, skript] = html.split('<script>');

  it('ist rein dekorativ: verborgen für Leser, ohne Links und Fokusziele', () => {
    expect(vorhang).toMatch(/^<div aria-hidden="true" class="sm24-vorhang">/);
    expect(vorhang).not.toMatch(/<a |<button|tabindex|<title/);
    expect(vorhang.replace(/<[^>]+>/g, '')).toBe('SCHLÜSSELMACHER24');
    expect(skript).toBe(`${FILMSKRIPT}</script>`);
  });

  it('zwei Türen, jede mit ihrer Hälfte der Front; die Mitte der Zeichnung liegt auf der Fuge', () => {
    expect(vorhang.match(/class="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="(links|rechts)"/g)).toEqual([
      'class="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="links"',
      'class="sm24-vorhang-haelfte flaeche-dunkel" data-haelfte="rechts"',
    ]);
    // Nur die Türen sind dunkle Fläche: In der Lücke zwischen ihnen erscheint die Seite
    expect(css).not.toMatch(/\.sm24-vorhang \{[^}]*background/);
    const szenen = vorhang.match(/<svg[\s\S]*?<\/svg>/g) ?? [];
    expect(szenen).toHaveLength(2);
    for (const [i, szene] of szenen.entries()) {
      expect(szene).toContain('viewBox="-600 -387.5 1200 800"');
      // Vier der acht Riegel je Tür, das Riegelwerk auf der Fuge in beiden
      expect(szene.match(/<rect /g)).toHaveLength(4);
      expect(szene).toContain(i ? 'text-anchor="start"' : 'text-anchor="end"');
      expect(szene).toContain(`textLength="${i ? 79.5 : 78.9}"`);
    }
    expect(css).toMatch(/\[data-haelfte='links'\] > \.sm24-auftakt-szene \{\n {4}left: 100%;\n {4}transform: translate\(-50%, -50%\);/);
    expect(css).toMatch(/\[data-haelfte='rechts'\] > \.sm24-auftakt-szene \{\n {4}left: 0;\n {4}transform: translate\(-50%, -50%\);/);
  });

  it('die Wortmarke ist an der schmalsten Stelle mindestens 14 px groß (FA-26-01)', () => {
    // --cm im Hochformat: Pixel je Zentimeter der Front; die Schriftgröße steht in Millimetern
    const [, breite] = css.match(/--cm: max\(100cqw \/ ([\d.]+), 100cqh \/ 39\.77\);/) ?? [];
    const schrift = Number(vorhang.match(/font-size="([\d.]+)"/)?.[1]);
    expect(((schrift / 10) * 320) / Number(breite)).toBeGreaterThanOrEqual(14);
  });

  it('erscheint nur mit html.sm24-intro bei Bewegung „an“; die Türen schwingen danach an der Fuge auf', () => {
    expect(globals).toContain("@import './eingang.css';");
    expect(css).toMatch(/\n {2}\.sm24-vorhang \{\n {4}display: none;\n {2}\}/);
    expect(css).toContain(`${INTRO} .sm24-vorhang {`);
    expect(keyframes('sm24-vorhang-links')).toContain('to { transform: translateX(100%) perspective(130vw) translateX(-100%) rotateY(-76deg); }');
    expect(keyframes('sm24-vorhang-rechts')).toContain('to { transform: translateX(-100%) perspective(130vw) translateX(100%) rotateY(76deg); }');
    expect(css).toMatch(/\[data-haelfte='links'\] \{\n {4}left: 0;\n {4}right: 50%;\n {4}transform-origin: 0 50%;/);
    expect(css).toMatch(/\[data-haelfte='rechts'\] \{\n {4}left: 50%;\n {4}right: 0;\n {4}transform-origin: 100% 50%;/);
    // Verborgen an beiden Enden und nur vorwärts gefüllt: Der Rundungsrest der calc()-Verzögerung (Fortschritt
    // 0,999…) ließe einen Sprung von visible nach hidden sonst sichtbar stehen.
    expect(keyframes('sm24-vorhang-weg').trim()).toBe('from, to { visibility: hidden; }');
    expect(css.match(/sm24-vorhang-weg 1ms linear calc\(var\(--vorhang-heben\) \+ var\(--vorhang-dauer\)\) (\w+)/g)).toEqual(
      Array(3).fill('sm24-vorhang-weg 1ms linear calc(var(--vorhang-heben) + var(--vorhang-dauer)) forwards'),
    );
  });

  it('bewegte Flächen nur per transform (Compositor), verborgen wird in einer eigenen Stufe am Ende (A-177)', () => {
    for (const name of ['sm24-vorhang-links', 'sm24-vorhang-rechts', 'sm24-auftakt-kurve', 'sm24-auftakt-kern', 'sm24-auftakt-riegel', 'sm24-auftakt-fuge', 'sm24-auftakt-ein']) {
      const inhalt = keyframes(name);
      expect(inhalt, name).not.toBe('');
      expect(inhalt, name).not.toMatch(/visibility|clip|top|height|width/);
    }
    expect(css).toContain('animation: sm24-vorhang-weg 1ms linear calc(var(--vorhang-heben) + var(--vorhang-dauer)) forwards;');
    // Nur die Linien zeichnen sich (Signaturmoment)
    expect(keyframes('sm24-auftakt-linie')).toContain('stroke-dashoffset');
  });

  it('deckt ab dem ersten Bild mit zwei Türen, bevor der Vorhang im HTML ankommt (A-177)', () => {
    const deckung = css.match(new RegExp(`${maskiert(INTRO)} body::before,\\n {2}${maskiert(INTRO)} body::after \\{[^}]*\\}`))?.[0];
    expect(deckung).toContain('position: fixed;');
    // Eine Ebene unter dem Vorhang: `body::after` folgt im Malablauf auf ihn und deckte ihn sonst zu
    expect(deckung).toContain('z-index: 79;');
    expect(css).toMatch(/\.sm24-vorhang \{\n {4}display: block;\n {4}position: fixed;\n {4}inset: 0;\n {4}z-index: 80;/);
    expect(deckung).toContain('background-color: oklch(var(--surface-ink));');
    for (const [teil, richtung] of [['before', 'links'], ['after', 'rechts']] as const) {
      const regel = css.match(new RegExp(`body::${teil} \\{\\n {4}left: [^}]*\\}`))?.[0] ?? '';
      expect(regel, teil).toContain(`sm24-vorhang-${richtung} var(--vorhang-dauer) var(--kurve-draw) var(--vorhang-heben) both`);
      expect(regel, teil).toContain('sm24-vorhang-weg 1ms');
    }
  });

  it('Türen und Deckung öffnen sich mit denselben Zeiten', () => {
    for (const richtung of SEITEN) {
      expect(css).toContain(
        `${INTRO} .sm24-vorhang-haelfte[data-haelfte='${richtung}'] {\n    animation: sm24-vorhang-${richtung} var(--vorhang-dauer) var(--kurve-draw) var(--vorhang-heben) both;`,
      );
    }
  });

  it('der Film liegt über der Zeichnung und gibt darunter die Seite frei (A-198)', () => {
    const leinwand = css.match(/\n {2}\.sm24-film-leinwand \{[^}]*\}/)?.[0];
    for (const regel of ['position: fixed;', 'inset: 0;', 'z-index: 81;', 'object-fit: cover;', 'pointer-events: none;']) expect(leinwand).toContain(regel);
    // Zeichnung und Deckung verschwinden, nachdem das Metall sie zudeckt, und bevor sich die Türen im Film öffnen
    expect(css).toMatch(/:root\.sm24-film \{\n {4}--vorhang-loesen: 9s;\n {4}--vorhang-heben: 2\.4s;\n {2}\}/);
    expect(css).toMatch(/\.sm24-film-leinwand\[data-weg\] \{\n {4}opacity: 0;/);
  });

  it('verschiebt die Ladebewegung von Hero und Kacheln, solange der Vorhang läuft', () => {
    expect(css).toContain(
      ":root.sm24-intro[data-bewegung='an'] .sm24-nach-vorhang :is(.sm24-reveal, .sm24-maske-wort, .sm24-draw, .sm24-kachel-ein) {",
    );
    expect(css).toContain('animation-delay: calc(var(--sm24-delay, 0s) + var(--vorhang-verzug));');
  });
});
