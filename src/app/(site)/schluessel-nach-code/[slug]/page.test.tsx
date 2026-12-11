import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import codeLinesJson from '../../../../../content/code-lines.json';
import { codelinienTitel } from '@/lib/codelinie';
import type { CodeLine, Verfuegbarkeit } from '@/lib/types';

/* Produktseite samt Bestellformular (FA-INHALT-03I, L-10, Entscheidung 12): Dass der
 * Originalschlüssel beim Kunden bleibt, steht auf der gerenderten Seite höchstens zweimal
 * (Plakette und ein Satz), auch mit dem Kopf des Bestellformulars. Erfundene Testdaten aus den
 * Musterlinien (G4). */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schluessel-nach-code/test',
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error('notFound');
  },
  permanentRedirect: (ziel: string) => {
    throw new Error(`redirect ${ziel}`);
  },
}));

const zustand: { lines: CodeLine[] } = { lines: [] };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getCodeLines: async () => zustand.lines,
    getSettings: async () => defaults.settings(),
    getGuide: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getKategorien: async () => defaults.kategorien(),
  };
});

const { default: Seite } = await import('./page');

const MUSTER = (codeLinesJson as CodeLine[])[0];

async function sichtbarerText(availability: Verfuegbarkeit): Promise<string> {
  const line = { ...MUSTER, example: false, availability };
  zustand.lines = [line];
  const html = renderToStaticMarkup(await Seite({ params: Promise.resolve({ slug: line.slug }) }));
  // Nur sichtbarer Text: Strukturdaten und Auszeichnungen heraus.
  return html
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ');
}

describe('Produktseite: Original höchstens zweimal (L-10)', () => {
  for (const stand of ['lieferbar', 'auf-anfrage', 'nicht-lieferbar'] as Verfuegbarkeit[]) {
    it(`${stand}: samt Bestellformular höchstens zweimal`, async () => {
      const text = await sichtbarerText(stand);
      const anzahl = text.match(/Originalschlüssel/g)?.length ?? 0;
      expect(anzahl, text).toBeLessThanOrEqual(2);
      expect(anzahl).toBeGreaterThanOrEqual(1);
    });
  }

  it('lieferbar: das Bestellformular steht auf der Seite, sein Kopf nennt nur die Fertigung nach Code', async () => {
    const text = await sichtbarerText('lieferbar');
    expect(text).toContain('Schlüssel nach Code bestellen');
    expect(text).toContain('Wir fertigen nur nach dem Code, den Sie hier eintragen.');
  });

  // Das Info-Feld des Bestellformulars öffnet erst beim Klick und steht nicht im statischen Markup; es bekommt
  // denselben Text über die Eigenschaft `fundstelle` (siehe page.tsx).
  it('kein Satzrest „Erwartetes Format“ im sichtbaren Text der Seite (L-09)', async () => {
    for (const stand of ['lieferbar', 'auf-anfrage', 'nicht-lieferbar'] as const) {
      expect(await sichtbarerText(stand), stand).not.toContain('Erwartetes Format');
    }
  });
});

describe('Produktseite: Technische Angaben (A-110, E2-05)', () => {
  it('die Tabelle trägt eine verborgene Beschriftung mit dem Titel, und der Codebereich steht in Mono', async () => {
    const line = { ...MUSTER, example: false, availability: 'lieferbar' as const, codeRange: '1 bis 500' };
    zustand.lines = [line];
    const html = renderToStaticMarkup(await Seite({ params: Promise.resolve({ slug: line.slug }) }));
    const beschriftungen = [...html.replace(/&quot;/g, '"').replace(/&amp;/g, '&').matchAll(/<caption class="([^"]*)">([^<]*)<\/caption>/g)];
    const beschriftung = beschriftungen.find((b) => b[2].startsWith('Technische Angaben'));
    expect(beschriftung?.[1].split(' ')).toContain('sr-only');
    expect(beschriftung?.[2]).toBe(`Technische Angaben zu ${codelinienTitel(line)}`);
    const zeile = /<th scope="row"[^>]*>Codebereich<\/th><td class="([^"]*)">1 bis 500<\/td>/.exec(html);
    expect(zeile?.[1].split(' ')).toContain('font-mono');
  });
});
