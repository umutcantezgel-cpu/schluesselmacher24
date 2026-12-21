// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { StartHeroMotion } from './start-hero-motion';

/*
 * Bühne des Startseiten-Heros (B-48): Kennung an der Wurzel, Schleifenzustand als `data-schleife`, an dem
 * globals.css Ringdrehung und Schweben anhält. Der Pause-Knopf und `useDauerschleife` sitzen in
 * `StartHeroBuehne` (spaet-buehnen.test.tsx), weil der Bildgrund mit `-z-10` unter dem Text liegt; dort ist
 * auch belegt, dass die Bühne bei „ruhig“ und unter 1024 px gar nicht erst entsteht.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const CSS = readFileSync(path.join(process.cwd(), 'src/app/(site)/globals.css'), 'utf8');

let wurzel: Root | null = null;
let behaelter: HTMLDivElement;

async function zeige(laeuft: boolean) {
  document.documentElement.setAttribute('data-bewegung', 'an');
  if (!wurzel) {
    behaelter = document.createElement('div');
    document.body.append(behaelter);
    wurzel = createRoot(behaelter);
  }
  await act(async () => wurzel!.render(<StartHeroMotion laeuft={laeuft} />));
}

afterEach(async () => {
  vi.unstubAllGlobals();
  await act(async () => wurzel?.unmount());
  wurzel = null;
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-bewegung');
});

describe('StartHeroMotion (B-48)', () => {
  it('trägt die Kennung und den Schleifenzustand an der schmückenden Wurzel', async () => {
    await zeige(false);
    const buehne = behaelter.querySelector<HTMLElement>('[data-motion="B-48"]')!;
    expect(buehne.getAttribute('aria-hidden')).toBe('true');
    expect(buehne.getAttribute('data-schleife')).toBe('aus');
    expect(buehne.className).toContain('pointer-events-none');
    expect(buehne.querySelector('[data-motion="B-43"]')).not.toBeNull();
    expect(buehne.querySelector('.sm24-dreh-langsam')).not.toBeNull();
    expect(buehne.querySelector('.sm24-schweben')).not.toBeNull();

    await zeige(true);
    expect(buehne.getAttribute('data-schleife')).toBe('an');
  });

  it('hält Ringdrehung und Schweben per CSS an, solange die Schleife steht', () => {
    expect(CSS).toContain(
      ":where(:root[data-bewegung='an']) [data-schleife='aus'] :is(.sm24-dreh-langsam, .sm24-schweben) {\n  animation-play-state: paused;",
    );
    // Die Halteregel steht hinter den Endlosregeln (gleiche Ebene, höhere Spezifität).
    expect(CSS.indexOf("[data-schleife='aus'] :is(.sm24-dreh-langsam")).toBeGreaterThan(
      CSS.indexOf('animation: sm24-schweben 5.5s ease-in-out infinite alternate;'),
    );
  });

  it('folgt dem Zeiger auch über dem Text, der über dem Bildgrund liegt', async () => {
    // Feiner Zeiger, sonst nichts: Ereignisse über der Shell steigen nur bis zur section auf.
    vi.stubGlobal('matchMedia', (anfrage: string) => ({
      matches: anfrage.includes('pointer: fine'),
      media: anfrage,
      addEventListener() {},
      removeEventListener() {},
    }));
    document.documentElement.setAttribute('data-bewegung', 'an');
    behaelter = document.createElement('div');
    document.body.append(behaelter);
    wurzel = createRoot(behaelter);
    await act(async () =>
      wurzel!.render(
        <section className="relative">
          <div className="absolute inset-0 -z-10">
            <StartHeroMotion laeuft />
          </div>
          <div className="shell">
            <p data-text>Wobei können wir Ihnen helfen?</p>
          </div>
        </section>,
      ),
    );
    const kreuz = behaelter.querySelector<HTMLElement>('.sm24-hud-zeiger')!;
    expect(kreuz).not.toBeNull();
    const text = behaelter.querySelector('[data-text]')!;
    await act(async () => {
      text.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 120, clientY: 80 }));
      await new Promise((fertig) => setTimeout(fertig, 50));
    });
    expect(kreuz.style.opacity).toBe('1');
    expect(kreuz.style.transform).toContain('translate3d(');
  });
});
