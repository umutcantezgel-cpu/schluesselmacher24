import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { KATALOG_QUELLE, KRAFTRAD_QUELLE } from '@/components/autoschluessel/fahrzeug-ziel';
import { GENERATIONEN_QUELLE } from '@/lib/fahrzeuge/uebersicht';
import { VARIANTEN_QUELLE } from '@/lib/fahrzeuge/varianten';

import { FahrzeugUebersicht } from './fahrzeug-uebersicht';

/* Fahrzeugübersicht (FZ-27, A-119): Ausgangszustand ohne JavaScript-Ereignisse. Der Katalog lädt erst bei Eingabe oder
 * Markenwahl; vorher stehen nur Felder, Marken und Quellen da. Erfundene Marken (G4). */

const MARKEN = [
  { marke: 'Alphawerk', reihen: 3 },
  { marke: 'Betamobil', reihen: 1 },
];

function html(klasse: 'pkw' | 'kraftrad' = 'pkw') {
  return renderToStaticMarkup(<FahrzeugUebersicht klasse={klasse} marken={MARKEN} bestand={[]} />);
}

/** Text ohne Tags, Entitäten wie im Markup (`&quot;` bleibt), für Vergleiche über Elementgrenzen. */
function text(markup: string): string {
  return markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

describe('FahrzeugUebersicht', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('zeigt Suchfeld und Markenwahl mit allen Marken von A bis Z und ihrer Zahl', () => {
    const markup = html();
    expect(markup).toContain('Marke oder Modell suchen');
    expect(markup).toContain('type="search"');
    expect(markup).toContain('Marke wählen');
    expect(markup).toContain('<option value="" selected="">Alle Marken</option>');
    expect(markup).toContain('<option value="Alphawerk">Alphawerk (3)</option>');
    expect(markup).toContain('<option value="Betamobil">Betamobil (1)</option>');
    expect(text(markup)).toContain('2 Automarken mit 4 Modellreihen, von A bis Z');
  });

  it('lädt den Katalog nicht mit der Seite und zeigt noch keine Reihen', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const markup = html();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(markup).not.toContain('<li');
    expect(markup).toContain('Suchen Sie Ihr Fahrzeug oder wählen Sie eine Marke.');
  });

  it('nennt die Quellen sichtbar: KBA, Wikidata und bei Pkw die Varianten', () => {
    const pkw = html('pkw');
    for (const vermerk of [KATALOG_QUELLE, GENERATIONEN_QUELLE, VARIANTEN_QUELLE]) expect(pkw).toContain(vermerk.replace(/&/g, '&amp;'));
    const rad = html('kraftrad');
    expect(rad).toContain(KRAFTRAD_QUELLE.replace(/&/g, '&amp;'));
    expect(rad).not.toContain('Wikidata');
  });

  it('spricht bei Krafträdern von Herstellern', () => {
    const markup = html('kraftrad');
    expect(markup).toContain('Hersteller oder Modell suchen');
    expect(markup).toContain('Hersteller wählen');
    expect(markup).toContain('Honda CB 500');
    expect(text(markup)).toContain('2 Hersteller mit 4 Modellreihen');
  });

  it('trägt keine Strukturdaten, keine Preise und keinen Filter in der Adresse', () => {
    const markup = html();
    expect(markup).not.toContain('application/ld+json');
    expect(markup).not.toContain('€');
    expect(markup).not.toContain('<form');
    expect(markup).not.toMatch(/href="[^"]*\?/);
  });
});
