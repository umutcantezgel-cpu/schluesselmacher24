import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import NotFound, { metadata } from './not-found';

/*
 * A-194 Ü3: Bei notFound() nimmt Next die Metadaten aus Layout und not-found.tsx. Ohne eigene Angabe erbte die
 * 404-Seite das „index, follow“ des Layouts und den Standardtitel.
 */
describe('404-Seite', () => {
  it('steht auf noindex, folgt aber den Links zu allen Bereichen', () => {
    expect(metadata.robots).toEqual({ index: false, follow: true });
  });

  it('trägt einen eigenen Titel statt des Standardtitels', () => {
    expect(metadata.title).toBe('Seite nicht gefunden');
  });

  it('gibt für unbekannte Adressen dieselben Angaben, weil der Browser die Seitendaten nimmt', async () => {
    const { generateMetadata } = await import('./[...unbekannt]/page');
    expect(await generateMetadata({ params: Promise.resolve({ unbekannt: ['pruefung', 'platzhalter'] }) })).toEqual(metadata);
  });

  it('ist eine Serverkomponente, sonst nähme Next die Metadaten nicht an', () => {
    const quelle = readFileSync(path.join(__dirname, 'not-found.tsx'), 'utf8');
    expect(quelle).not.toMatch(/^\s*['"]use client['"]/m);
  });

  it('zeigt weiter Meldung und Auswege', () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html).toContain('Fehler 404');
    expect(html).toContain('Diese Seite gibt es nicht.');
    expect(html).toContain('href="/service-und-termin/kontakt"');
    expect(html).toContain('href="/informationsportal/schluesselarten-erkennen"');
    expect(html).toContain('Alle Bereiche');
  });
});
