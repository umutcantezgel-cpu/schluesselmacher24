// @vitest-environment happy-dom
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { FilterLeiste, type FilterGruppe } from './filter-leiste';

/** Erfundene Gruppen (G4): nur Darstellung, keine Daten. */
const gruppen: FilterGruppe[] = [
  {
    id: 'typ',
    titel: 'Typ',
    optionen: [
      { wert: 'a', label: 'Testtyp A', anzahl: 4, gewaehlt: true },
      { wert: 'b', label: 'Testtyp B', gewaehlt: false },
    ],
  },
  {
    id: 'marke',
    titel: 'Marke',
    optionen: [{ wert: 'x', label: 'Testmarke X', anzahl: 0, gewaehlt: false }],
  },
];

function markup(props: Partial<Parameters<typeof FilterLeiste>[0]> = {}) {
  const html = renderToStaticMarkup(<FilterLeiste gruppen={gruppen} zuruecksetzenHref="/testliste" {...props} />);
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Filter-Seitenleiste (Dokument 04 Abschnitt 10.19)', () => {
  it('rendert nichts ohne Gruppen', () => {
    expect(renderToStaticMarkup(<FilterLeiste gruppen={[]} zuruecksetzenHref="/testliste" />)).toBe('');
  });

  it('zeigt die Leiste erst ab 1024 px und den Filter-Knopf nur darunter', () => {
    const doc = markup();
    expect(doc.querySelector('aside')?.className).toContain('hidden');
    expect(doc.querySelector('aside')?.className).toContain('lg:block');
    const knopf = [...doc.querySelectorAll('button')].find((b) => b.textContent?.trim() === 'Filter');
    expect(knopf).toBeDefined();
    expect(knopf?.parentElement?.className).toContain('lg:hidden');
  });

  it('gibt jede Gruppe als offenes <details> mit Überschrift aus', () => {
    const details = markup().querySelectorAll('aside details');
    expect(details).toHaveLength(2);
    details.forEach((d) => expect(d.hasAttribute('open')).toBe(true));
    const titel = details[0].querySelector('summary');
    expect(titel?.textContent).toContain('Typ');
    expect(titel?.className).toContain('font-bold');
    expect(titel?.className).toContain('min-h-12');
    expect(details[0].querySelector('summary svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('setzt die Häkchen als Kontrollkästchen mit Gruppennamen, Wert und Vorauswahl', () => {
    const boxen = [...markup().querySelectorAll('aside input[type="checkbox"]')] as HTMLInputElement[];
    expect(boxen).toHaveLength(3);
    expect(boxen[0].name).toBe('typ');
    expect(boxen[0].value).toBe('a');
    expect(boxen[0].hasAttribute('checked')).toBe(true);
    expect(boxen[1].hasAttribute('checked')).toBe(false);
    expect(boxen[0].className).toContain('accent-accent');
    expect(boxen[0].className).toContain('h-6');
    expect(boxen[0].closest('label')?.className).toContain('min-h-11');
  });

  it('zeigt die Anzahl nur, wenn sie übergeben ist', () => {
    const labels = [...markup().querySelectorAll('aside label')];
    expect(labels[0].textContent).toContain('(4)');
    expect(labels[1].textContent).not.toMatch(/\(\d+\)/);
    expect(labels[2].textContent).toContain('(0)');
  });

  it('bietet „Filter anwenden“ als Kontur-Knopf und „Zurücksetzen“ als Textlink', () => {
    const doc = markup();
    const anwenden = [...doc.querySelectorAll('aside button')].find((b) => b.textContent === 'Filter anwenden');
    expect(anwenden?.getAttribute('type')).toBe('submit');
    // Kontur statt Handlungsfarbe: der Knopf trägt keine `bg-primary`-Fläche, Höhe 48 px (Größe lg).
    expect(anwenden?.className).not.toContain('bg-primary');
    expect(anwenden?.className).toContain('h-12');
    expect(anwenden?.className).toContain('w-full');
    const zurueck = [...doc.querySelectorAll('aside a')].find((a) => a.textContent === 'Zurücksetzen');
    expect(zurueck?.getAttribute('href')).toBe('/testliste');
  });

  it('nutzt GET und trägt den Aktionspfad, wenn er übergeben ist', () => {
    const formulare = markup({ action: '/testliste' }).querySelectorAll('form');
    expect(formulare.length).toBeGreaterThan(0);
    formulare.forEach((f) => {
      expect(f.getAttribute('method')).toBe('get');
      expect(f.getAttribute('action')).toBe('/testliste');
    });
  });
});
