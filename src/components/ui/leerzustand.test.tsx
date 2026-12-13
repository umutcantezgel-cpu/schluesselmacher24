// @vitest-environment happy-dom
import Link from 'next/link';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Leerzustand } from './leerzustand';

function markup(props: Partial<Parameters<typeof Leerzustand>[0]> = {}) {
  const html = renderToStaticMarkup(
    <Leerzustand titel="Noch nichts da" satz="Hier erscheinen Ihre Anfragen." aktion={<Link href="/testliste">Zur Liste</Link>} {...props} />,
  );
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Leerzustand (Dokument 04 Abschnitt 10.17)', () => {
  it('zentriert mit Abstand oben und unten', () => {
    const wurzel = markup().body.firstElementChild;
    expect(wurzel?.className).toContain('text-center');
    expect(wurzel?.className).toContain('py-12');
  });

  it('setzt Titel als Überschrift in der Schrift text-title 700', () => {
    const titel = markup().querySelector('h2');
    expect(titel?.textContent).toBe('Noch nichts da');
    expect(titel?.className).toContain('text-title');
    expect(titel?.className).toContain('font-bold');
  });

  it('setzt den Satz in text-body und Vordergrund-gedämpft', () => {
    const satz = markup().querySelector('p');
    expect(satz?.textContent).toBe('Hier erscheinen Ihre Anfragen.');
    expect(satz?.className).toContain('text-body');
    expect(satz?.className).toContain('text-foreground-muted');
  });

  it('zeigt die eine Aktion aus dem Slot', () => {
    const doc = markup();
    const links = doc.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0].getAttribute('href')).toBe('/testliste');
  });

  it('lässt die Aktion weg, wenn keine übergeben ist', () => {
    const doc = markup({ aktion: undefined });
    expect(doc.querySelectorAll('a')).toHaveLength(0);
  });

  it('zeigt keine Illustration ohne Bild', () => {
    const doc = markup();
    expect(doc.body.firstElementChild?.firstElementChild?.tagName).toBe('H2');
  });

  it('zeigt das übergebene Bild über dem Titel', () => {
    const doc = markup({ bild: <span data-testid="bild" /> });
    expect(doc.body.firstElementChild?.firstElementChild?.getAttribute('data-testid')).toBe('bild');
  });
});
