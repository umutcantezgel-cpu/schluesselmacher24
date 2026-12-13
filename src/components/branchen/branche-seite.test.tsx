import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { branchePfad, branchen, prueflistePfad } from '@/lib/branchen';

import { BrancheSeite } from './branche-seite';

/*
 * Branchenseite (M4): Pflichten mit Art, Fundstelle und Herausgeber, Hinweis „keine Rechtsberatung“, Anfrage mit
 * vorbelegter Objektart, Prüfliste als PDF, sichtbare Fragen in den Strukturdaten und Verweise auf die anderen Branchen.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/branchen',
  useSearchParams: () => new URLSearchParams(),
}));

const alle = branchen();

describe('Branchenseite (M4)', () => {
  it.each(alle.map((b) => [b.slug, b] as const))('%s zeigt Pflichten, Anfrage, Prüfliste und Fragen', (_slug, branche) => {
    const html = renderToStaticMarkup(<BrancheSeite branche={branche} />);
    expect(html).toContain('Keine Rechtsberatung');
    for (const pflicht of branche.pflichten) {
      expect(html).toContain(pflicht.fundstelle.replace(/&/g, '&amp;'));
      expect(html).toContain(`href="${pflicht.href}"`);
    }
    expect(html).toContain(`?objekt=${branche.anfrage.objekt}`);
    expect(html).toContain(`href="${prueflistePfad(branche.slug)}"`);
    for (const andere of alle.filter((b) => b.slug !== branche.slug)) expect(html).toContain(`href="${branchePfad(andere.slug)}"`);
    const daten = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
    for (const frage of branche.fragen) expect(daten).toContain(JSON.stringify(frage.question).slice(1, -1));
  });

  it('die Normen verweisen in das Normenverzeichnis', () => {
    const branche = alle[1];
    const html = renderToStaticMarkup(<BrancheSeite branche={branche} />);
    for (const id of branche.normen) expect(html).toContain(`/informationsportal/normen#norm-${id}`);
  });
});
