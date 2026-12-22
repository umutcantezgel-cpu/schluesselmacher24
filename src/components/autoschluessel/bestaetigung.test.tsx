import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { BestaetigungProps } from './bestaetigung';
import { Bestaetigung } from './bestaetigung';

const beispiel: BestaetigungProps = {
  reference: 'SM24-2026-000123',
  appointment: { date: '2026-10-02', time: '09:00', durationMinutes: 60, location: 'werkstatt' },
  quote: {
    mode: 'fest',
    priceCents: 24900,
    depositCents: 5000,
    remainderCents: 19900,
    slotMinutes: 60,
    leadTimeDays: 7,
    requiresVehicleOnSite: false,
  },
  summary: [{ title: 'Fahrzeug', rows: [{ label: 'Marke', value: 'Volkswagen' }] }],
  notices: ['Bitte bringen Sie alle vorhandenen Schlüssel mit.'],
};

const html = renderToStaticMarkup(<Bestaetigung {...beispiel} />);

describe('Bestaetigung', () => {
  it('rendert ohne Fehler und zeigt die Vorgangsnummer groß in Mono, markierbar und kopierbar (REQ-11)', () => {
    expect(html).toContain('SM24-2026-000123');
    expect(html).toMatch(/<p class="mt-1 select-all break-words font-mono text-headline tabular-nums[^"]*">SM24-2026-000123<\/p>/);
    expect(html).toContain('Ihre Vorgangsnummer');
    expect(html).toMatch(/<button [^>]*>Nummer kopieren<\/button>/);
    expect(html).toMatch(/<a [^>]*href="\/service-und-termin\/terminstatus"[^>]*>Stand ansehen/);
  });

  it('zeigt den Bestätigungshaken CheckDraw mit Titel „Eingegangen“ in 56 px', () => {
    expect(html).toMatch(/^<div class="space-y-6"><div class="rounded-karte bg-surface-muted p-5 sm:p-6"><svg[^>]*\brole="img"/);
    expect(html).toContain('<title>Eingegangen</title>');
    expect(html).toContain('aria-label="Eingegangen"');
    expect(html).toMatch(/<svg[^>]*width="56"[^>]*height="56"/);
    expect(html).toContain('>Eingegangen</p>');
  });

  it('nennen Termin und Anzahlung mit ihren Werten', () => {
    expect(html).toContain('Ihr Termin');
    expect(html).toContain('2. Oktober 2026, 09:00 Uhr');
    expect(html).toContain('Anzahlung');
    expect(html).toContain('50,00');
    expect(html).toMatch(/Eingeplant sind <span class="tabular-nums text-foreground">1 Std\.<\/span>\./);
  });

  it('nennt die Werkstatt als Ort und bittet bei Fahrzeugleistungen um das Fahrzeug', () => {
    const werkstatt = { label: 'Werkstatt und Abholung', street: 'Werkstattweg 7', postalCode: '35576', city: 'Wetzlar' };
    expect(html).toContain('In unserer Werkstatt.');
    const mitFahrzeug = renderToStaticMarkup(
      <Bestaetigung {...beispiel} werkstatt={werkstatt} quote={{ ...beispiel.quote, requiresVehicleOnSite: true }} />,
    );
    expect(mitFahrzeug).toContain('In unserer Werkstatt, mit Fahrzeug (Werkstattweg 7, 35576 Wetzlar).');
    expect(mitFahrzeug).toContain('Bitte bringen Sie Ihr Fahrzeug zum Termin mit.');
    expect(mitFahrzeug).not.toContain('stimmen wir');
  });

  it('ergänzt bei Prüfung den Hinweis zur Verbindlichkeit', () => {
    const pruefung = renderToStaticMarkup(
      <Bestaetigung {...beispiel} quote={{ ...beispiel.quote, mode: 'pruefung', priceCents: undefined }} />,
    );
    expect(pruefung).toContain('Verbindlich wird der Termin');
    expect(html).not.toContain('Verbindlich wird der Termin');
  });

  it('zeigt die Hinweise und den Link zur Kontaktseite', () => {
    expect(html).toContain('Bitte bringen Sie alle vorhandenen Schlüssel mit.');
    expect(html).toContain('href="/service-und-termin/kontakt"');
    expect(html).toContain('hover:underline');
  });

  it('nutzt keine lucide-Icons mehr', () => {
    const quelltext = readFileSync(new URL('./bestaetigung.tsx', import.meta.url), 'utf8');
    expect(quelltext).not.toContain('lucide');
    expect(html).not.toMatch(/lucide/i);
  });
});
