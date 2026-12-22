import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { BERATUNGSWEGE, KARTEN_LINK_HINWEIS } from '@/lib/beratung/wege';
import type { CompanyProfile } from '@/lib/types';

import { Beratungswege } from './beratungswege';

/* Erfundene Anschrift (G4). */
const FIRMA = { street: 'Musterweg 1', postalCode: '12345', city: 'Beispielstadt', country: 'Deutschland', isPlaceholder: false } as CompanyProfile;

const rendern = (company: CompanyProfile) => renderToStaticMarkup(<Beratungswege company={company} />);

describe('Beratungswege auf /beratung (REQ-45)', () => {
  it('zeigt die vier Wege im gemeinsamen Wortlaut, jeden mit Beschreibung', () => {
    const html = rendern(FIRMA);
    for (const weg of BERATUNGSWEGE.filter((w) => w.wert !== 'schriftlich')) {
      expect(html, weg.wert).toContain(weg.titel);
      expect(html, weg.wert).toContain(weg.text!);
    }
    expect(html.match(/<li/g)).toHaveLength(4);
    expect(html).not.toMatch(/video/i);
  });

  it('verlinkt die Karte nur, bindet nichts von Google ein und sagt es vor dem Klick', () => {
    const html = rendern(FIRMA);
    expect(html).toContain('Musterweg 1');
    expect(html).toMatch(/<a href="https:\/\/www\.google\.com\/maps\/search\/[^"]+" target="_blank" rel="noopener noreferrer"/);
    expect(html).toContain(KARTEN_LINK_HINWEIS);
    expect(html).not.toMatch(/<iframe|<img|<script/);
    // Google kommt nur als Ziel des einen Links vor.
    expect(html.match(/google\.com/g)).toHaveLength(1);
  });

  it('zeigt mit Platzhalterdaten weder Anschrift noch Karte', () => {
    const html = rendern({ ...FIRMA, isPlaceholder: true });
    expect(html).not.toContain('Musterweg');
    expect(html).not.toContain('google.com');
    expect(html.match(/<li/g)).toHaveLength(4);
  });
});
