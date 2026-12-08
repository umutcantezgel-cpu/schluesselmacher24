import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import guidesJson from '../../../../../content/guides.json';
import type { Guide } from '@/lib/types';

/*
 * Ratgeber „Mechanisch oder elektronisch“ mit dem Kaufblock (A-119, L-02): Der Text empfiehlt bei festen Nutzern die
 * Mechanik. Darum stehen dort die Wege, bei denen alle Zylinder mit demselben Schlüssel schließen (BKS-Sperrschließung,
 * gleichschließende Zylinder). Die Einleitung stützt sich nur auf den Ratgebertext (R4). Ratgeber aus content/guides.json.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/ratgeber/mechanisch-oder-elektronisch',
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('notFound');
  },
}));

const RATGEBER = guidesJson as unknown as Guide[];

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  const { sichtbareKategorien } = await import('@/lib/data/shop');
  return {
    getGuide: async (slug: string) => RATGEBER.find((g) => g.slug === slug) ?? null,
    getGuides: async () => RATGEBER,
    getBildstellen: async () => ({}),
    getShopKategorien: async () => sichtbareKategorien(defaults.kategorien()),
    getBksPz88: async () => defaults.bksPz88(),
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
  };
});

const { GZ_KONFIGURATOR_PFAD } = await import('@/components/shop/zylinder-kauf-abschnitt');
const { PZ88_POSITION } = await import('@/lib/bks-pz88/kern');
const { default: Seite } = await import('./page');

const SLUG = 'mechanisch-oder-elektronisch';
const seite = async (slug: string) => renderToStaticMarkup(await Seite({ params: Promise.resolve({ slug }) }));
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('Ratgeber „Mechanisch oder elektronisch“: Direkt bestellen (A-119, L-02)', () => {
  it('zeigt BKS-Sperrschließung und gleichschließende Zylinder mit Ab-Preis und Pflichtzusatz, kein BKS-Einzelweg', async () => {
    const html = await seite(SLUG);
    const start = html.indexOf('data-kaufabschnitt');
    expect(start).toBeGreaterThan(-1);
    const block = html.slice(start, html.indexOf('</section>', start));
    expect(block).toContain(`href="${PZ88_POSITION.sperr.konfigurator}"`);
    expect(block).toContain(`href="${GZ_KONFIGURATOR_PFAD}"`);
    expect(block).not.toContain(`href="${PZ88_POSITION.einzel.konfigurator}"`);
    expect(block).toContain('Alle Preise inkl.');
  });

  it('die Einleitung stützt sich auf den Ratgebertext (R4)', async () => {
    const ratgeber = RATGEBER.find((g) => g.slug === SLUG)!;
    const quelle = [ratgeber.excerpt, ...ratgeber.body.map((b) => b.text)].join(' ');
    expect(quelle).toContain('robust und wartungsarm');
    expect(text(await seite(SLUG))).toContain('Bleiben die Nutzer gleich, ist eine mechanische Lösung robust und wartungsarm.');
  });

  it('der Kaufblock steht hinter dem nächsten Schritt, außerhalb der Lesezeitleiste (A-118)', async () => {
    const html = await seite(SLUG);
    const artikel = html.indexOf('sm24-lesen-artikel');
    const naechster = html.indexOf('Ihr nächster Schritt', artikel);
    expect(naechster).toBeGreaterThan(artikel);
    expect(html.indexOf('data-kaufabschnitt')).toBeGreaterThan(naechster);
  });

  it('Ratgeber ohne Eintrag bleiben ohne Kaufblock (R3)', async () => {
    expect(await seite('schluesselcode-finden')).not.toContain('data-kaufabschnitt');
  });
});
