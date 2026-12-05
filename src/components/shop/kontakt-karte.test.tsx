import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { erreichbarkeit } from '@/lib/erreichbarkeit';
import type { Settings } from '@/lib/types';

import { KontaktKarte } from './kontakt-karte';

/* Erfundene Firmendaten (G4). */
const firma = { name: 'Testbetrieb', phone: '06441 000000', email: 'test@example.com', street: 'Teststraße 1', zip: '35576', city: 'Wetzlar' };
const settings = (company: Partial<Settings['company']>, reachability?: Settings['reachability']) =>
  ({ company: { ...firma, ...company }, reachability }) as unknown as Pick<Settings, 'company' | 'reachability'>;

describe('KontaktKarte (Dokument 10, Abschnitt 3.2)', () => {
  it('zeigt die Erreichbarkeit im Wortlaut der Einstellungen und die Nummer aus den Firmendaten als Link', () => {
    const gepflegt = { kernaussage: 'Testaussage', zeilen: ['Erste Zeile', 'Zweite Zeile'], rundUmDieUhr: false };
    const html = renderToStaticMarkup(<KontaktKarte settings={settings({}, gepflegt)} />);
    for (const zeile of ['Testaussage', 'Erste Zeile', 'Zweite Zeile']) expect(html).toContain(`>${zeile}<`);
    expect(html).toMatch(/<a href="tel:[^"]+"[^>]*>06441 000000<\/a>/);
    expect(html).toContain('rounded-karte');
    expect(html).toContain('aria-label="Kontakt"');
    expect(html).not.toMatch(/font-mono|uppercase|primary/);
  });

  it('nimmt ohne gepflegte Erreichbarkeit den Standardwortlaut und lässt ohne Nummer den Link weg', () => {
    const html = renderToStaticMarkup(<KontaktKarte settings={settings({ phone: '' })} />);
    expect(html).not.toContain('href="tel:');
    const standard = erreichbarkeit({ reachability: undefined } as unknown as Pick<Settings, 'reachability'>);
    expect(html).toContain(standard.kernaussage);
  });
});
