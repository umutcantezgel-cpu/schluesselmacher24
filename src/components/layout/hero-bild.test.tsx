import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { HeroBild } from './hero-bild';

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    id === 'H01'
      ? {
          id: 'H01',
          datei: { src: '/hero-desktop.webp', width: 2560, height: 960, blurDataURL: 'data:image/webp;base64,AA' },
          mobil: { src: '/hero-mobil.webp', width: 1170, height: 2028, blurDataURL: 'data:image/webp;base64,AA' },
          pfad: 'src/bilder/hero/test.webp',
          breite: 2560,
          hoehe: 960,
          alt: 'Haustür in der blauen Stunde',
          symbolbild: false,
        }
      : undefined,
}));

describe('HeroBild (Kopf der dunklen Themenwelten)', () => {
  it('zeigt Art Direction: Desktopbild ab 768 px als source, Hochformat im img, nur dieses Bild sofort', () => {
    const html = renderToStaticMarkup(<HeroBild bildId="H01" />);
    expect(html).toContain('<picture>');
    expect(html).toMatch(/<source media="\(min-width: 768px\)" srcSet="[^"]*hero-desktop\.webp[^"]*" sizes="100vw"\/>/);
    const img = html.match(/<img [^>]*>/g) ?? [];
    expect(img).toHaveLength(1);
    expect(img[0]).toContain('hero-mobil.webp');
    expect(img[0]).toContain('alt="Haustür in der blauen Stunde"');
    expect(img[0]).toContain('loading="eager"');
    expect(img[0]).toMatch(/fetchPriority="high"/i);
    expect(img[0]).not.toContain('loading="lazy"');
    expect(html).not.toContain('rel="preload"');
  });

  it('bleibt ohne freigegebenes Bild leer: kein Platzhalter', () => {
    expect(renderToStaticMarkup(<HeroBild bildId="H02" />)).toBe('');
  });
});
