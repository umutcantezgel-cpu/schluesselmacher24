// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HudReticle } from './hud-reticle';
import { KineticMaskText } from './kinetic-mask-text';
import { OscilloscopeCanvas } from './oscilloscope-canvas';
import { SparksCanvas } from './sparks-canvas';

/*
 * Registerkennungen der Bausteine aus dem Motion-Paket (KERN K-007, vergeben in A-194): B-43 HUD-Raster,
 * B-45 Oszilloskop, B-46 Metallspäne, B-47 Maskentext. Die Herkunftsnamen (DE-MOTION-xx, M-01) stehen
 * nicht mehr im Markup. B-44 und B-48 prüfen band-dunkel-buehne.test.tsx und start-hero-motion.test.tsx.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Registerkennungen B-43, B-45, B-46, B-47', () => {
  it('trägt sie im Markup des Servers', () => {
    expect(renderToStaticMarkup(<HudReticle />)).toContain('data-motion="B-43"');
    expect(renderToStaticMarkup(<OscilloscopeCanvas laeuft={false} />)).toContain('data-motion="B-45"');
    const text = renderToStaticMarkup(<KineticMaskText text="Zwei Wörter" />);
    expect(text).toContain('data-motion="B-47"');
    expect(text).toContain('data-zustand="wait"');
  });

  it('trägt B-46 an den Metallspänen, die nur bei „an“ im Browser entstehen', async () => {
    document.documentElement.setAttribute('data-bewegung', 'an');
    const behaelter = document.createElement('div');
    document.body.append(behaelter);
    const wurzel = createRoot(behaelter);
    await act(async () => wurzel.render(<SparksCanvas emitting={false} />));
    expect(behaelter.querySelector('canvas')?.getAttribute('data-motion')).toBe('B-46');
    await act(async () => wurzel.unmount());
    document.documentElement.removeAttribute('data-bewegung');
  });

  it('nennt die Herkunftsnamen nicht mehr als Kennung', () => {
    for (const datei of ['hud-reticle', 'oscilloscope-canvas', 'sparks-canvas', 'kinetic-mask-text']) {
      const quelltext = readFileSync(path.join(process.cwd(), 'src/components/visual/motion', `${datei}.tsx`), 'utf8');
      expect(quelltext).not.toMatch(/data-motion="DE-|kennung="M-/);
      expect(quelltext).not.toMatch(/^ \* DE-MOTION/m);
    }
  });
});
