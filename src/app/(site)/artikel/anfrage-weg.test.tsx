import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { ARTIKEL_ANFRAGE_LAENGE, artikelAnfragePfad, artikelPfad } from '@/lib/artikel';
import { FESTARTIKEL } from '@/lib/festartikel';
import { PANIKSCHLOSS_SLUG, panikschlossAnfrage } from '@/lib/shop/panikfunktionen';
import { vorbelegungAusAdresse } from '@/lib/wege/code-anfrage';

/*
 * Shop „auf Anfrage“ (REQ-48, REQ-51): Jeder Festartikel ohne bestätigten Preis führt von Karte und Seite in die Anfrage
 * mit seinem Namen, ohne Betrag und ohne Warenkorb. Echte Daten im Dateimodus, gerendert wie auf dem Server.
 */

vi.stubEnv('SM24_DATA', 'json');
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }),
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock('@/lib/data/payload-adapter', () => ({
  PayloadAdapter: class {},
  payloadInstanz: async () => {
    throw new Error('Keine Datenbank in diesem Test.');
  },
}));
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/artikel',
  useSearchParams: () => new URLSearchParams(),
}));
// Abschnitt unter dem Formular, lädt eigene Daten; hier zählt nur der Kopf der Anfrage.
vi.mock('@/components/kundenservice/anfrage-kontext', () => ({ AllgemeinerAnfrageKontext: () => null }));

const { default: ArtikelSeite } = await import('./[slug]/page');
const { default: AnfrageSeite } = await import('../service-und-termin/anfrage/page');
const { ArtikelKachel } = await import('./artikel-kachel');
const { zuListenArtikel } = await import('./artikel-ansicht');

const AUF_ANFRAGE = FESTARTIKEL.filter((a) => a.availability === 'auf-anfrage');
const BETRAG = /\d,\d{2}(\s|&nbsp;)?€/;

/** Kaufspalte der Artikelseite: von der Überschrift bis zur Beschreibung, ohne die Versandkosten darunter. */
function kaufspalte(html: string): string {
  return html.slice(html.indexOf('<h1'), html.indexOf('id="beschreibung-titel"'));
}

describe('Artikel auf Anfrage führen in die Anfrage (REQ-48)', () => {
  it.each(AUF_ANFRAGE.map((a) => [a.slug, a] as const))('%s', async (slug, artikel) => {
    const panik = slug === PANIKSCHLOSS_SLUG;
    const karte = renderToStaticMarkup(<ArtikelKachel article={zuListenArtikel(artikel)} />);
    // Beim Panikschloss wählt der Kunde erst auf der Seite die Funktion; sie geht dann mit (REQ-52).
    expect(karte).toContain(`href="${panik ? artikelPfad(slug) : artikelAnfragePfad(artikel.name)}"`);
    expect(karte).not.toMatch(BETRAG);
    expect(karte).not.toContain('In den Warenkorb');

    const spalte = kaufspalte(renderToStaticMarkup(await ArtikelSeite({ params: Promise.resolve({ slug }) })));
    const anfrage = artikelAnfragePfad(panik ? panikschlossAnfrage(artikel.name, 'unklar') : artikel.name);
    expect(spalte).toContain(`href="${anfrage}"`);
    expect(spalte).toContain('Auf Anfrage');
    expect(spalte).not.toMatch(BETRAG);
    expect(spalte).not.toContain('In den Warenkorb');
  });

  it('übernimmt den Artikelnamen ganz in die Anfrage, auch bei ABUS HomeTec Pro und BURG-WÄCHTER secuENTRY (REQ-51)', async () => {
    for (const a of AUF_ANFRAGE) expect(vorbelegungAusAdresse(a.name, ARTIKEL_ANFRAGE_LAENGE), a.id).toBe(a.name);
    for (const name of ['ABUS HomeTec Pro CFA3100 Türschlossantrieb', 'BURG-WÄCHTER secuENTRY home 5000 CYL']) {
      expect(AUF_ANFRAGE.some((a) => a.name === name), name).toBe(true);
      const artikel = new URL(artikelAnfragePfad(name), 'https://beispiel.test').searchParams.get('artikel')!;
      const html = renderToStaticMarkup(await AnfrageSeite({ searchParams: Promise.resolve({ artikel }) }));
      expect(html).toContain(`Ihre Anfrage zu „${name}“.`);
    }
  });
});
