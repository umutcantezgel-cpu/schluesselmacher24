import { statSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Leerzustand } from '@/components/ui/leerzustand';

import { MOMENTE, MomentBild, type Moment } from './moment-bild';

/* A-158: Momente der Runde 7 (GE097 bis GE100) an 404, Bestätigung, leerem Warenkorb und Suche ohne Treffer. */
describe('MomentBild', () => {
  it('ordnet jedem Moment seine Kennung aus der Runde 7 zu', () => {
    expect(Object.fromEntries(Object.entries(MOMENTE).map(([moment, { kennung }]) => [moment, kennung]))).toEqual({
      'nicht-gefunden': 'GE097',
      bestaetigt: 'GE098',
      'warenkorb-leer': 'GE099',
      'keine-treffer': 'GE100',
    });
  });

  it('liegt je Moment als quadratisches WebP unter 60 KB vor', () => {
    for (const moment of Object.keys(MOMENTE) as Moment[]) {
      expect(statSync(`src/bilder/momente/${moment}.webp`).size, moment).toBeLessThan(60 * 1024);
    }
  });

  it('schmückt nur: aria-hidden, leerer Alternativtext, feste Kantenlänge, keine Bewegung', () => {
    const html = renderToStaticMarkup(<MomentBild moment="warenkorb-leer" groesse={160} />);
    expect(html).toMatch(/^<div aria-hidden="true" data-moment="GE099"/);
    expect(html).toContain('alt=""');
    expect(html).toContain('width:160px');
    expect(html).toContain('sizes="160px"');
    expect(html).toContain('aspect-square');
    expect(html).not.toMatch(/sm24-|animation|data-zustand/);
  });

  it('steht im Leerzustand an der Stelle der Registerzeichnung', () => {
    const html = renderToStaticMarkup(
      <Leerzustand bild={<MomentBild moment="warenkorb-leer" groesse={160} />} bildId="DE-07" titel="Leer" satz="Noch nichts." />,
    );
    expect(html).toContain('data-moment="GE099"');
    expect(html).not.toContain('sm24-de07');
  });
});
