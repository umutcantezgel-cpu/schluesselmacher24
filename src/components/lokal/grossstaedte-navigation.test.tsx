import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { GROSSSTAEDTE } from '@/lib/lokal/grossstaedte';
import { STADT_HUBS } from '@/lib/lokal/staedte';

import { GrossstaedteFuss } from './grossstaedte-fuss';
import { GROSSSTAEDTE_BEREICH } from './grossstaedte-menue';

const HUB_ZIELE = STADT_HUBS.map((hub) => `/standorte/${hub.slug}`).sort();

describe('Bereich „Großstädte“ im Menü (L-063)', () => {
  it('führt mit „Alle anzeigen“ zur Übersicht und nennt kein Angebot vor Ort', () => {
    expect(GROSSSTAEDTE_BEREICH.href).toBe('/standorte');
    expect(GROSSSTAEDTE_BEREICH.zusatz).not.toMatch(/vor ort|notdienst|einsatz/i);
  });

  it('ordnet jeden Hub genau einmal einem Bundesland zu', () => {
    const ziele = GROSSSTAEDTE_BEREICH.kategorien.flatMap((kategorie) => kategorie.links.map((link) => link.href));
    expect([...ziele].sort()).toEqual(HUB_ZIELE);
    const laender = new Set(GROSSSTAEDTE.map((stadt) => stadt.land));
    expect(GROSSSTAEDTE_BEREICH.kategorien.map((kategorie) => kategorie.label)).toEqual(
      [...laender].sort((a, b) => a.localeCompare(b, 'de')),
    );
  });
});

describe('Großstädte im Fuß (L-063)', () => {
  const html = renderToStaticMarkup(<GrossstaedteFuss />);

  it('steht zugeklappt im HTML und verlinkt jeden Hub genau einmal', () => {
    expect(html).toMatch(/^<nav aria-label="Großstädte"/);
    expect(html).toContain('<details');
    expect(html).not.toContain('<details open');
    const ziele = [...html.matchAll(/href="([^"]+)"/g)].map((treffer) => treffer[1]);
    expect([...ziele].sort()).toEqual(HUB_ZIELE);
  });

  it('nutzt nur Städtenamen als Anker, keine Suchbegriffe (R6)', () => {
    const anker = [...html.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map((treffer) => treffer[1]);
    expect(anker.sort()).toEqual(GROSSSTAEDTE.map((stadt) => stadt.name).sort());
    expect(html).not.toMatch(/schlüsseldienst|notdienst|schlüssel in /i);
  });
});
