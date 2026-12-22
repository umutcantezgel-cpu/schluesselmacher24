import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { BrancheSeite, GROSSPROJEKT_BRANCHEN } from '@/components/branchen/branche-seite';
import { brancheVon, branchen } from '@/lib/branchen';

import { GROSSPROJEKTE, Grossprojekte } from './grossprojekte';

/* Großprojekte (REQ-46): sachlicher Hinweis auf die Werke, ohne Logo, Partnerstatus, Rabatt oder Zahl. */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/branchen',
  useSearchParams: () => new URLSearchParams(),
}));

const html = renderToStaticMarkup(<Grossprojekte mitBranchen />);

describe('Großprojekte', () => {
  it('nennt BKS und ABUS als Wort, ohne Logo, Partnerstatus, Rabatt oder Zahl', () => {
    expect(GROSSPROJEKTE.text).toContain('BKS und ABUS');
    expect(html).not.toMatch(/<img|<svg[^>]*role="img"/);
    expect(`${GROSSPROJEKTE.titel} ${GROSSPROJEKTE.text}`).not.toMatch(/partner|rabatt|nachlass|prozent|%|\d/i);
  });

  it('führt in den Konfigurator mit vorbelegter Objektart und zu den Branchen', () => {
    expect(html).toContain('href="/schliessanlagen/konfigurator?objekt=liegenschaft"');
    expect(html).toContain('href="/branchen"');
    expect(renderToStaticMarkup(<Grossprojekte />)).not.toContain('href="/branchen"');
  });

  it('steht auf den Seiten der Branchen mit oft großen Anlagen, auf den anderen nicht', () => {
    for (const slug of GROSSPROJEKT_BRANCHEN) expect(brancheVon(slug), slug).toBeDefined();
    for (const branche of branchen()) {
      const seite = renderToStaticMarkup(<BrancheSeite branche={branche} />);
      expect(seite.includes(GROSSPROJEKTE.titel), branche.slug).toBe(GROSSPROJEKT_BRANCHEN.includes(branche.slug));
    }
  });
});
