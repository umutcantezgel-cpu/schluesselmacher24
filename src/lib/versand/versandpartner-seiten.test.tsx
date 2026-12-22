import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../content/code-lines.json';
import type { CodeLine, StandardArticle } from '@/lib/types';
import { VERSANDPARTNER_SATZ } from './versandpartner';

/*
 * DHL auf den Produktseiten (REQ-49): Artikel, Schlüssel nach Code und BKS PZ 88 nennen den Versandpartner in ihrem
 * eigenen Text, ebenso die Seite „Zahlung“ bei den Versandkosten. Die Versandarten tragen hier alte Beschreibungen ohne DHL, wie eine schon gepflegte Datenbank.
 * Erfundener Artikel und Musterlinie (G4).
 */

vi.stubEnv('SM24_DATA', 'json');

vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/test',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { nurAbholung: boolean } = { nurAbholung: false };

vi.mock('@/lib/data', async (original) => {
  const daten = await original<typeof import('@/lib/data')>();
  return {
    ...daten,
    getSettings: async () => {
      const settings = await daten.getSettings();
      const shipping = settings.shipping.map((option) => ({ ...option, description: 'Alter Text aus der Datenbank.' }));
      return { ...settings, shipping: zustand.nurAbholung ? shipping.filter((option) => option.id === 'abholung') : shipping };
    },
    getCodeLines: async () => [LINIE],
    getCollection: async (name: Parameters<typeof daten.getCollection>[0]) => {
      const inhalt = await daten.getCollection(name);
      return name === 'standardArticles' ? [...(inhalt as StandardArticle[]), artikel('lieferbar'), artikel('auf-anfrage')] : inhalt;
    },
  };
});

const LINIE: CodeLine = { ...(codeLinesJson as CodeLine[])[0], example: false, availability: 'lieferbar' };

function artikel(availability: 'lieferbar' | 'auf-anfrage'): StandardArticle {
  return {
    id: `test-${availability}`,
    slug: `test-${availability}`,
    name: 'Testartikel',
    description: 'Erfundener Testartikel.',
    manufacturer: '',
    scope: '',
    properties: [],
    deliveryTime: '',
    priceCents: availability === 'lieferbar' ? 1000 : 0,
    bulkPrices: [],
    maxQty: 10,
    availability,
    shippingClass: 'zubehoer',
    image: { motif: 'Testartikel', ratio: '1/1' },
    gallery: [],
    tags: [],
    seo: { title: '', description: '', internalLinks: [] },
    updatedAt: '2026-12-21T00:00:00.000Z',
  } as unknown as StandardArticle;
}

const { default: ArtikelSeite } = await import('@/app/(site)/artikel/[slug]/page');
const { default: CodeSeite } = await import('@/app/(site)/schluessel-nach-code/[slug]/page');
const { default: Pz88Seite } = await import('@/app/(site)/bks-pz-88/page');
const { default: ZahlungSeite } = await import('@/app/(site)/kundenservice/zahlung/page');

const artikelSeite = (slug: string) => ArtikelSeite({ params: Promise.resolve({ slug }) });
const codeSeite = () => CodeSeite({ params: Promise.resolve({ slug: LINIE.slug }) });

async function markup(seite: Promise<React.ReactElement>): Promise<string> {
  return renderToStaticMarkup(await seite);
}

afterEach(() => {
  zustand.nurAbholung = false;
});

describe('Versandpartner auf den Produktseiten (REQ-49)', () => {
  it('Artikelseite: im Versandblock vor der Wahl der Versandart, bei „auf Anfrage“ nicht', async () => {
    const html = await markup(artikelSeite('test-lieferbar'));
    expect(html.slice(html.indexOf('id="versand-titel"'))).toContain(`${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`);
    expect(await markup(artikelSeite('test-auf-anfrage'))).not.toContain(VERSANDPARTNER_SATZ);
  });

  it('Schlüssel nach Code: in den technischen Angaben und am Bestellformular', async () => {
    const html = await markup(codeSeite());
    expect(html).toMatch(new RegExp(`>Versand</th><td[^>]*>[^<]*\\. ${VERSANDPARTNER_SATZ}<`));
    expect(html).toContain(`${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`);
  });

  it('BKS PZ 88: dieselbe Antwort sichtbar und in den Strukturdaten (R1, R8)', async () => {
    const html = await markup(Pz88Seite());
    const satz = `${VERSANDPARTNER_SATZ} Die Versandart wählen Sie im Warenkorb.`;
    const daten = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((t) => t[1]).join('');
    expect(daten).toContain(satz);
    expect(html.replace(/<script[\s\S]*?<\/script>/g, '')).toContain(satz);
  });

  it('Kundenservice Zahlung: bei den Versandkosten', async () => {
    const html = await markup(ZahlungSeite());
    const absatz = html.slice(html.indexOf('Endpreise und Versandkosten'));
    expect(absatz.slice(0, absatz.indexOf('</p>'))).toContain(VERSANDPARTNER_SATZ);
  });

  it('nur Abholung: Artikelseite, technische Angaben, BKS PZ 88 und Zahlung nennen keinen Versandpartner', async () => {
    zustand.nurAbholung = true;
    expect(await markup(artikelSeite('test-lieferbar'))).not.toContain(VERSANDPARTNER_SATZ);
    expect(await markup(Pz88Seite())).not.toContain(VERSANDPARTNER_SATZ);
    expect(await markup(ZahlungSeite())).not.toContain(VERSANDPARTNER_SATZ);
    expect(await markup(codeSeite())).not.toMatch(/>Versand<\/th><td[^>]*>[^<]*DHL/);
  });
});
