import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { AnfrageBestaetigung } from './anfrage-bestaetigung';

const NUMMER = 'SM24-A-2026-0011';
const html = renderToStaticMarkup(
  <AnfrageBestaetigung reference={NUMMER} summary={[{ title: 'Fahrzeug', rows: [{ label: 'Marke', value: 'Volkswagen' }] }]} notices={['Bitte prüfen Sie Ihr Postfach.']} />,
);

describe('Bestätigung der kostenlosen Anfrage', () => {
  it('zeigt die Vorgangsnummer groß, in Mono und mit einem Klick markierbar (REQ-11)', () => {
    expect(html).toMatch(new RegExp(`<p class="[^"]*select-all[^"]*font-mono text-headline[^"]*">${NUMMER}</p>`));
    expect(html).toContain('Ihre Vorgangsnummer');
  });

  it('bietet „Nummer kopieren“ mit Platz für die Rückmeldung und den Weg „Stand ansehen“', () => {
    expect(html).toMatch(/<button [^>]*>Nummer kopieren<\/button>/);
    expect(html).toMatch(/<p role="status" aria-live="polite"[^>]*><\/p>/);
    expect(html).toMatch(/<a [^>]*href="\/service-und-termin\/terminstatus"[^>]*>Stand ansehen/);
    expect(html.match(/terminstatus/g)).toHaveLength(1);
  });

  it('nennt statt eines Betrags „Auf Anfrage“ (REQ-10)', () => {
    expect(html).toContain('Preis: Auf Anfrage.');
    expect(html).toContain('Wir prüfen Ihre Anfrage einzeln und kontaktieren Sie mit dem Preis.');
    expect(html).not.toMatch(/€|Orientierung/);
  });

  it('zeigt weiter Ablauf, Hinweise und die übermittelten Angaben', () => {
    expect(html).toContain('So geht es weiter');
    expect(html).toContain('Bitte prüfen Sie Ihr Postfach.');
    expect(html).toContain('Volkswagen');
  });
});
