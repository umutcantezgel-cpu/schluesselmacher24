import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { bildschirmPx } from '@/components/visual/beschriftung-test-hilfe';

import { HIERARCHIE_SCHRIFT, HIERARCHIE_TITEL, SchluesselHierarchie } from './schluessel-hierarchie';

/* Drei Schlüssel nach Rang (REQ-39): Zeichnung mit Titel, erfundene Nummern, lesbar am Telefon. */

const html = renderToStaticMarkup(<SchluesselHierarchie />);

describe('Schlüssel nach Rang', () => {
  it('zeigt die drei Stufen mit Prägung und ausgeschriebenem Namen, von oben nach unten', () => {
    expect([...html.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map((m) => m[1])).toEqual([
      'GHS 1',
      'Generalhauptschlüssel',
      'HGS 1',
      'Hauptgruppenschlüssel',
      '1.1',
      'Einzelschlüssel',
    ]);
    expect(html).toContain('Die Nummern sind erfunden.');
    expect(html).not.toMatch(/ABUS|BKS/);
  });

  it('ist eine Zeichnung mit Titel in 4:3, Strich 1,75, ohne feste Farben', () => {
    expect(html).toContain('role="img"');
    expect(html).toContain(`<title>${HIERARCHIE_TITEL}</title>`);
    expect(html).toContain('viewBox="0 0 480 360"');
    const ohneRaster = html.replace(/<path class="stroke-area-muted\/40"[^>]*>/, '');
    expect(new Set([...ohneRaster.matchAll(/stroke-width="([^"]+)"/g)].map((m) => m[1]))).toEqual(new Set(['1.75']));
    expect(html).not.toMatch(/#[0-9a-f]{3,6}\b|rgb\(|NaN/i);
  });

  it('die Schrift erreicht bei 360 px Fensterbreite mindestens 14 px', () => {
    expect(bildschirmPx(HIERARCHIE_SCHRIFT, 360 - 2 * 28 - 2, 480)).toBeGreaterThanOrEqual(14);
  });
});
