// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Seitenzahlen, seitenEintraege } from './seitenzahlen';

const hrefFuer = (seite: number) => `/testliste?seite=${seite}`;

function markup(aktuell: number, gesamt: number) {
  const html = renderToStaticMarkup(<Seitenzahlen aktuell={aktuell} gesamt={gesamt} hrefFuer={hrefFuer} />);
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('seitenEintraege: Auslassung bei vielen Seiten', () => {
  it('zeigt alle Seiten bis sieben ohne Auslassung', () => {
    expect(seitenEintraege(3, 5)).toEqual([1, 2, 3, 4, 5]);
    expect(seitenEintraege(1, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('lässt in der Mitte aus und hält Anfang, Umgebung und Ende', () => {
    expect(seitenEintraege(5, 10)).toEqual([1, 'auslassung', 4, 5, 6, 'auslassung', 10]);
  });

  it('lässt am Anfang nur hinten aus', () => {
    expect(seitenEintraege(1, 10)).toEqual([1, 2, 'auslassung', 10]);
  });

  it('lässt am Ende nur vorne aus', () => {
    expect(seitenEintraege(10, 10)).toEqual([1, 'auslassung', 9, 10]);
  });
});

describe('Seitenzahlen (Dokument 04 Abschnitt 10.13)', () => {
  it('rendert nichts bei weniger als zwei Seiten', () => {
    expect(renderToStaticMarkup(<Seitenzahlen aktuell={1} gesamt={1} hrefFuer={hrefFuer} />)).toBe('');
    expect(renderToStaticMarkup(<Seitenzahlen aktuell={1} gesamt={0} hrefFuer={hrefFuer} />)).toBe('');
  });

  it('ist eine Navigation mit benannter Liste', () => {
    const doc = markup(2, 4);
    const nav = doc.querySelector('nav');
    expect(nav?.getAttribute('aria-label')).toBe('Seiten');
    expect(nav?.querySelector('ul')).not.toBeNull();
  });

  it('markiert die aktuelle Seite mit aria-current und Akzentfarbe, ohne Link', () => {
    const doc = markup(2, 4);
    const aktuell = doc.querySelector('[aria-current="page"]');
    expect(aktuell?.tagName).toBe('SPAN');
    expect(aktuell?.textContent).toBe('2');
    expect(aktuell?.className).toContain('bg-accent');
    expect(aktuell?.className).toContain('text-accent-foreground');
    expect(aktuell?.className).toContain('h-11');
    expect(aktuell?.className).toContain('min-w-11');
  });

  it('verlinkt die übrigen Seiten mit Ziel aus hrefFuer und 44 px Trefferfläche', () => {
    const doc = markup(2, 4);
    const links = [...doc.querySelectorAll('nav a')].filter((a) => /^\d+$/.test(a.textContent ?? ''));
    expect(links.map((a) => a.getAttribute('href'))).toEqual(['/testliste?seite=1', '/testliste?seite=3', '/testliste?seite=4']);
    links.forEach((a) => {
      expect(a.className).toContain('h-11');
      expect(a.className).toContain('rounded-knopf');
      expect(a.className).toContain('text-small');
      expect(a.className).toContain('font-semibold');
    });
  });

  it('zeigt Zurück und Weiter mit Namen und blendet sie am Rand aus', () => {
    const mitte = markup(2, 4);
    expect(mitte.querySelector('a[aria-label="Vorherige Seite"]')?.getAttribute('href')).toBe('/testliste?seite=1');
    expect(mitte.querySelector('a[aria-label="Nächste Seite"]')?.getAttribute('href')).toBe('/testliste?seite=3');
    expect(markup(1, 4).querySelector('a[aria-label="Vorherige Seite"]')).toBeNull();
    expect(markup(4, 4).querySelector('a[aria-label="Nächste Seite"]')).toBeNull();
  });

  it('blendet Auslassungen optisch für Hilfstechnik aus', () => {
    const doc = markup(5, 10);
    const auslassungen = [...doc.querySelectorAll('li[aria-hidden="true"]')];
    expect(auslassungen).toHaveLength(2);
    expect(auslassungen.every((li) => li.textContent === '…')).toBe(true);
  });
});
