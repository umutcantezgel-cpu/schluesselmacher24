import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MEDIENSTELLEN } from '@/bilder/medienstellen';

import { Medienbild } from './medienbild';

/* Platz des Medien-Pakets (REQ-64): gelieferte Bilder, vorhandenes Bild, Zeichnung oder nichts. Erfundenes Register. */

const register = vi.hoisted(() => ({ kennungen: [] as string[] }));

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    register.kennungen.includes(id)
      ? {
          id,
          datei: { src: `/_next/static/media/${id.toLowerCase()}.webp`, width: 1200, height: 900 },
          pfad: `src/bilder/test/${id}.webp`,
          breite: 1200,
          hoehe: 900,
          alt: `Testbild ${id}`,
          symbolbild: id.startsWith('K'),
        }
      : undefined,
}));

const zeige = (element: Parameters<typeof renderToStaticMarkup>[0], ...kennungen: string[]) => {
  register.kennungen = kennungen;
  return renderToStaticMarkup(element);
};

afterEach(() => {
  delete MEDIENSTELLEN.M05.ring;
});

describe('Medienbild vor der Lieferung', () => {
  it('zeigt das vorhandene Bild im Seitenverhältnis des Platzes, ohne Strukturdaten', () => {
    const html = zeige(<Medienbild id="A02" statt="L01" sizes="50vw" />, 'L01');
    expect(html).toContain('alt="Testbild L01"');
    expect(html).toContain('aspect-[4/3]');
    expect(html).toContain('>Symbolbild</figcaption>');
    expect(html).not.toContain('ld+json');
  });

  it('zeigt die vorhandene Zeichnung unverändert', () => {
    expect(zeige(<Medienbild id="Z04" sizes="50vw"><svg data-zeichnung /></Medienbild>)).toBe('<svg data-zeichnung="true"></svg>');
  });

  it('entfällt ohne beides, auch bei unbekannter Kennung: nie ein leerer Rahmen', () => {
    expect(zeige(<Medienbild id="M06" sizes="50vw" />)).toBe('');
    expect(zeige(<Medienbild id="M01" statt="K99" sizes="50vw" />)).toBe('');
  });
});

describe('Medienbild nach der Lieferung', () => {
  it('zeigt das gelieferte Bild mit Bildzeile und sein ImageObject', () => {
    const html = zeige(<Medienbild id="Z03" statt="K02" sizes="50vw" unterschrift="Rohling" />, 'K02', 'L67');
    expect(html).toContain('alt="Testbild L67"');
    expect(html).not.toContain('Testbild K02');
    expect(html).toContain('aspect-video');
    expect(html).toContain('object-contain');
    expect(html).toContain('Rohling ·\u00a0Symbolbild');
    const graph = JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)![1])['@graph'][0];
    expect(graph).toMatchObject({ '@type': 'ImageObject', caption: 'Rohling', description: 'Testbild L67' });
    expect(graph['@id']).toMatch(/\/schliessanlagen#bild-L67$/);
    // Eigenes 3D-Modell, nicht mit KI erzeugt (E-19); ohne Angabe gilt das Bild als mit KI erzeugt.
    expect(graph.digitalSourceType).toBe('https://schema.org/AlgorithmicMediaDigitalSource');
    expect(zeige(<Medienbild id="Z05" sizes="50vw" />, 'L69')).toContain('https://schema.org/TrainedAlgorithmicMediaDigitalSource');
  });

  it('ersetzt die Zeichnung und lässt die Bildzeile auf Wunsch weg', () => {
    const html = zeige(<Medienbild id="Z04" sizes="50vw" ohneZeile><svg /></Medienbild>, 'L68');
    expect(html).toContain('alt="Testbild L68"');
    expect(html).toContain('object-cover');
    expect(html).not.toContain('<svg');
    expect(html).not.toContain('figcaption');
  });

  it('deckungsgleiche Ansichten erscheinen nur zusammen', () => {
    const aussen = <Medienbild id="Z01" sizes="50vw"><svg /></Medienbild>;
    expect(zeige(aussen, 'L63')).toBe('<svg></svg>');
    expect(zeige(aussen, 'L63', 'L64')).toContain('alt="Testbild L63"');
  });

  it('legt den gemessenen Ring nur auf das gelieferte Bild', () => {
    MEDIENSTELLEN.M05.ring = { x: 30, y: 45 };
    expect(zeige(<Medienbild id="M05" statt="L16" sizes="50vw" />, 'L16')).not.toContain('rounded-full');
    expect(zeige(<Medienbild id="M05" statt="L16" sizes="50vw" />, 'L16', 'L59')).toContain('style="left:30%;top:45%"');
  });
});
