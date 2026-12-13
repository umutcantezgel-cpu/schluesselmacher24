import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Produkt-Symbolbilder der Festartikel (A-130): Ohne Foto zeigen Artikelkarte und Artikelseite das Bild der
 * Familie K aus dem Bildregister mit der Zeile „Symbolbild“ (Kaufweg, R7). Ein Foto geht vor, dann ohne die
 * Zeile. Geprüft über die echte Datenschicht im Dateimodus (content/festartikel.json), gerendert wie auf dem
 * Server. Das Testfoto ist erfunden (G4).
 */

vi.stubEnv('SM24_DATA', 'json');
vi.mock('next/headers', () => ({
  headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.9' }),
  cookies: async () => ({ get: () => undefined }),
}));
// Der Datenbank-Adapter bleibt im Dateimodus ungenutzt; ohne ihn lädt die Datenschicht keine Payload-Konfiguration.
vi.mock('@/lib/data/payload-adapter', () => ({
  PayloadAdapter: class {},
  payloadInstanz: async () => {
    throw new Error('Keine Datenbank in diesem Test.');
  },
}));
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/artikel/abus-ec550',
  useSearchParams: () => new URLSearchParams(),
}));

const { bildAusRegister } = await import('@/bilder/register');
const { FESTARTIKEL } = await import('@/lib/festartikel');
const { default: ArtikelSeite } = await import('./page');
const { ArtikelKachel } = await import('../artikel-kachel');
const { zuListenArtikel } = await import('../artikel-ansicht');

const festartikel = (slug: string) => FESTARTIKEL.find((a) => a.slug === slug)!;

/** Die `<figure>`, deren Bild den Alt-Text des Registereintrags trägt. */
function figurMitBild(html: string, bildId: string): string | undefined {
  const alt = bildAusRegister(bildId)!.alt;
  return (html.match(/<figure\b[\s\S]*?<\/figure>/g) ?? []).find((f) => f.includes(`alt="${alt}"`));
}

describe('Artikelseite eines Festartikels ohne Foto (A-130)', () => {
  it('zeigt das Symbolbild K23 mit der Zeile „Symbolbild“ statt der leeren Fläche', async () => {
    const artikel = festartikel('abus-ec550');
    expect(artikel.image.bild).toBeUndefined();
    const html = renderToStaticMarkup(await ArtikelSeite({ params: Promise.resolve({ slug: 'abus-ec550' }) }));
    const figur = figurMitBild(html, 'K23');
    expect(figur, 'Symbolbild K23 auf der Seite').toBeDefined();
    expect(figur).toMatch(/<figcaption[^>]*>Symbolbild<\/figcaption>/);
    // Hauptbild lädt sofort (größtes Bild im ersten Bildschirm).
    expect(figur).toMatch(/fetchPriority="high"|fetchpriority="high"/);
  });
});

describe('Artikelkarte (A-130)', () => {
  it('zeigt ohne Foto das Symbolbild des Artikels mit der Zeile „Symbolbild“', () => {
    const html = renderToStaticMarkup(<ArtikelKachel article={zuListenArtikel(festartikel('abus-65-vorhangschloss'))} />);
    const figur = figurMitBild(html, 'K26');
    expect(figur, 'Symbolbild K26 in der Karte').toBeDefined();
    expect(figur).toMatch(/<figcaption[^>]*>Symbolbild<\/figcaption>/);
  });

  it('ein Foto geht vor, dann ohne Symbolbild und ohne die Zeile', () => {
    const artikel = festartikel('abus-65-vorhangschloss');
    const mitFoto = {
      ...artikel,
      image: { ...artikel.image, bild: { url: '/api/medien/file/test-vorhangschloss.jpg', alt: 'Erfundenes Testfoto', width: 800, height: 600 } },
    };
    const html = renderToStaticMarkup(<ArtikelKachel article={zuListenArtikel(mitFoto)} />);
    expect(html).toContain('alt="Erfundenes Testfoto"');
    expect(html).not.toContain(`alt="${bildAusRegister('K26')!.alt}"`);
    expect(html).not.toContain('Symbolbild');
  });
});
