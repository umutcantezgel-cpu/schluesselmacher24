import { describe, expect, it } from 'vitest';

import manifest from './manifest';

describe('Web-App-Manifest', () => {
  it('nennt Name, Sprache, Symbole und die Hintergrundfarbe aus den Design-Tokens', () => {
    const m = manifest();
    expect(m.short_name).toBe('SCHLÜSSELMACHER24');
    expect(m.lang).toBe('de');
    // --background: 1 0 0 (globals.css, OKLCH; Dokument 06, 2.2, Fusionslauf A-092; vorher 0.9882 0.0028 255)
    expect(m.background_color).toBe('#ffffff');
    expect(m.theme_color).toBe(m.background_color);
    expect(m.icons?.map((icon) => icon.src)).toEqual(['/favicon.ico', '/icon.svg', '/apple-icon']);
  });
});
