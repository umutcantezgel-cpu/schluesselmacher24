import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { erreichbarkeit } from '@/lib/erreichbarkeit';
import type { Settings } from '@/lib/types';

import { AbschlussBand } from './abschluss-band';

const firma = { name: 'Testbetrieb', phone: '06441 000000', email: 'test@example.com', street: 'Teststraße 1', zip: '35576', city: 'Wetzlar' };
const settings = (company: Partial<Settings['company']>, reachability?: Settings['reachability']) =>
  ({ company: { ...firma, ...company }, reachability }) as unknown as Pick<Settings, 'company' | 'reachability'>;

describe('AbschlussBand der Themenwelten (Dokument 09, Abschnitt 2.7)', () => {
  it('ist das dunkle Band ohne Bild: Anrufen als Hauptknopf, die Anfrage als Kontur-Knopf, Erreichbarkeit im Wortlaut', () => {
    const gepflegt = { kernaussage: 'Testaussage', zeilen: ['Erste Zeile', 'Zweite Zeile'], rundUmDieUhr: false };
    const html = renderToStaticMarkup(<AbschlussBand settings={settings({}, gepflegt)} anfrage={{ href: '/autoschluessel/anfrage', label: 'Termin anfragen' }} />);
    expect(html).toMatch(/^<section id="abschluss" aria-labelledby="abschluss-titel" class="flaeche-dunkel w-full">/);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('aria-hidden="true" class="relative');
    const links = [...html.matchAll(/<a [^>]*href="([^"]+)"[^>]*>/g)].map((t) => t[0]);
    expect(links).toHaveLength(2);
    expect(links[0]).toMatch(/href="tel:/);
    expect(links[0]).toContain('bg-primary');
    expect(links[1]).toContain('href="/autoschluessel/anfrage"');
    expect(links[1]).not.toContain('bg-primary');
    for (const zeile of ['Testaussage', 'Erste Zeile', 'Zweite Zeile']) expect(html).toContain(`<span>${zeile}</span>`);
  });

  it('nimmt ohne gepflegte Erreichbarkeit den Standardwortlaut und ohne Nummer die Anfrage als Hauptknopf', () => {
    const html = renderToStaticMarkup(<AbschlussBand settings={settings({ phone: '' })} anfrage={{ href: '/beratung', label: 'Anfrage stellen' }} />);
    expect(html).not.toContain('tel:');
    expect(html).toMatch(/<a [^>]*class="[^"]*bg-primary[^"]*"[^>]*href="\/beratung"|<a [^>]*href="\/beratung"[^>]*class="[^"]*bg-primary/);
    const standard = erreichbarkeit({ reachability: undefined });
    for (const zeile of [standard.kernaussage, ...standard.zeilen]) expect(html).toContain(`<span>${zeile}</span>`);
  });
});
