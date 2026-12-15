import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const links: { href: string; prefetch: unknown }[] = [];
const spaet: string[][] = [];

vi.mock('next/link', () => ({
  default: ({ href, prefetch, children, ...rest }: ComponentProps<'a'> & { href: string; prefetch?: boolean }) => {
    links.push({ href, prefetch });
    return (
      <a href={href} {...rest}>
        {children}
      </a>
    );
  },
}));

vi.mock('@/lib/spaet-vorladen', () => ({
  SpaetVorladen: ({ ziele }: { ziele: string[] }) => {
    spaet.push(ziele);
    return null;
  },
}));

const { Breadcrumbs } = await import('./breadcrumbs');

describe('Breadcrumbs', () => {
  it('lädt nicht beim Erscheinen vor, sondern Start und Zwischenstufen spät (D-044)', () => {
    links.length = 0;
    spaet.length = 0;
    const html = renderToStaticMarkup(
      <Breadcrumbs
        crumbs={[
          { href: '/autoschluessel', label: 'Autoschlüssel' },
          { href: '/autoschluessel/marken', label: 'Marken' },
        ]}
      />,
    );
    expect(links.map((l) => l.href)).toEqual(['/', '/autoschluessel']);
    expect(links.every((l) => l.prefetch === false)).toBe(true);
    expect(spaet).toEqual([['/', '/autoschluessel']]);
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('>Marken</span>');
  });
});

describe('Breadcrumbs im neuen Aussehen (Dokument 07, Abschnitt 23)', () => {
  it('ohne Mono und Versalien, Trefferfläche 44 px, Trenner verdeckt vor Hilfstechnik', () => {
    const html = renderToStaticMarkup(
      <Breadcrumbs crumbs={[{ href: '/autoschluessel', label: 'Autoschlüssel' }]} />,
    );
    expect(html).not.toMatch(/font-mono|uppercase|tracking-label/);
    expect(html).toContain('min-h-[44px]');
    expect(html).toMatch(/<svg[^>]*aria-hidden="true"/);
    expect(html).toContain('aria-label="Brotkrumennavigation"');
    expect(html).toContain('<span class="font-semibold text-foreground max-md:min-w-0 max-md:truncate" aria-current="page">Autoschlüssel</span>');
  });
});

/** Klassen der Listenpunkte in Dokumentreihenfolge, mit ihrem Text. */
function punkte(html: string): { klasse: string; text: string }[] {
  return [...html.matchAll(/<li class="([^"]*)"[^>]*>(.*?)<\/li>/g)].map(([, klasse, inhalt]) => ({
    klasse,
    text: inhalt.replace(/<[^>]+>/g, ''),
  }));
}

const amTelefonVerborgen = (klasse: string) => /(^| )max-md:hidden( |$)/.test(klasse);

describe('Breadcrumbs am Telefon (A-177)', () => {
  it('zeigen am Telefon nur Startseite und die Ebene darüber, ab 768 px den ganzen Pfad', () => {
    const html = renderToStaticMarkup(
      <Breadcrumbs
        crumbs={[
          { href: '/autoschluessel', label: 'Autoschlüssel' },
          { href: '/autoschluessel/marken', label: 'Marken' },
          { href: '/autoschluessel/marken/volkswagen', label: 'Volkswagen' },
          { href: '/autoschluessel/marken/volkswagen/golf', label: 'Golf' },
        ]}
      />,
    );
    const liste = punkte(html);
    expect(liste.map((p) => p.text)).toEqual(['Startseite', 'Autoschlüssel', 'Marken', 'Volkswagen', 'Golf']);
    expect(liste.map((p) => amTelefonVerborgen(p.klasse))).toEqual([false, true, true, false, true]);
    // Kürzen braucht die ganze Kette: Listenpunkt, Verweis und Name dürfen schrumpfen, „Startseite“ nicht
    expect(liste[0].klasse).toContain('max-md:shrink-0');
    expect(liste[3].klasse).toContain('max-md:min-w-0');
    expect(html).toMatch(/<a href="\/autoschluessel\/marken\/volkswagen" class="[^"]*max-md:min-w-0[^"]*"><span class="max-md:min-w-0 max-md:truncate">Volkswagen<\/span><\/a>/);
    // Ab 768 px verborgen ist nichts: kein „hidden“ ohne Präfix
    for (const p of liste) expect(p.klasse).not.toMatch(/(^| )hidden( |$)/);
    // Eine Zeile ohne Wischen: nichts läuft am Rand mitten im Wort aus
    expect(html).not.toContain('overflow-x-auto');
    expect(html).toMatch(/<ol class="[^"]*max-md:flex-nowrap/);
    expect(html).toMatch(/<ol class="[^"]*(^| )flex-wrap( |")/);
    // Die aktuelle Seite bleibt im HTML und für Hilfstechnik markiert
    expect(html).toContain('aria-current="page">Golf</span>');
  });

  it('ohne Ebene darüber steht die aktuelle Seite in der Zeile, ein langer Name endet mit Auslassungspunkten', () => {
    const name = 'Schlüssel für Roller, Mofa und Moped';
    const html = renderToStaticMarkup(<Breadcrumbs crumbs={[{ href: '/roller-und-kleinstfahrzeuge', label: name }]} />);
    const liste = punkte(html);
    expect(liste.map((p) => amTelefonVerborgen(p.klasse))).toEqual([false, false]);
    expect(liste[1].klasse).toContain('max-md:min-w-0');
    const aktuell = html.match(/<span class="([^"]*)" aria-current="page">([^<]*)<\/span>/);
    expect(aktuell![1]).toContain('max-md:truncate');
    expect(aktuell![1]).toContain('max-md:min-w-0');
    expect(aktuell![2]).toBe(name);
    // Ab 768 px ungekürzt
    expect(aktuell![1]).not.toMatch(/(^| )(truncate|max-w-\S+)( |$)/);
  });

  it('kürzt auch einen langen Namen der Ebene darüber, Startseite bleibt ganz', () => {
    const html = renderToStaticMarkup(
      <Breadcrumbs
        crumbs={[
          { href: '/elektronische-zutrittsloesungen', label: 'Elektronische Zutrittslösungen' },
          { href: '/elektronische-zutrittsloesungen/hotels', label: 'Hotels' },
        ]}
      />,
    );
    expect(html).toMatch(/<li class="sm24-krume max-md:shrink-0">/);
    expect(html).toContain('<span class="max-md:min-w-0 max-md:truncate">Elektronische Zutrittslösungen</span>');
  });
});
