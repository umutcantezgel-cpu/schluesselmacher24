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
    expect(html).toContain('<span class="font-semibold text-foreground max-md:max-w-[60vw] max-md:truncate" aria-current="page">Autoschlüssel</span>');
  });
});

describe('Breadcrumbs am Telefon (A-177)', () => {
  it('stehen als eine Wischzeile, die wie jede Wischleiste an der Seitenkante beginnt', () => {
    const html = renderToStaticMarkup(
      <Breadcrumbs
        crumbs={[
          { href: '/shop', label: 'Shop' },
          { href: '/artikel/kategorie/schliesszylinder', label: 'Schließzylinder' },
        ]}
      />,
    );
    const leiste = html.match(/<div class="([^"]*)"><ol class="([^"]*)"/);
    expect(leiste).not.toBeNull();
    const [, div, ol] = leiste!;
    expect(div).toContain('max-md:overflow-x-auto');
    expect(ol).toContain('max-md:flex-nowrap');
    // Kein Lauf von rechts: Am Ende begonnen stand links ein halbes Wort am Rand
    expect(html).not.toContain('direction:rtl');
    // Ab 768 px unverändert: Umbruch statt Wischen
    expect(ol).toMatch(/(^| )flex-wrap( |$)/);
    expect(div).not.toMatch(/(^| )overflow-x-auto( |$)/);
    expect(ol).toMatch(/(^| )py-4( |$)/);
    // Reihenfolge im Dokument bleibt Startseite → Shop → aktuelle Seite
    expect(html.indexOf('Startseite')).toBeLessThan(html.indexOf('>Shop<'));
    expect(html.indexOf('>Shop<')).toBeLessThan(html.indexOf('aria-current="page"'));
  });

  it('kürzt einen langen Namen der aktuellen Seite, damit die übergeordnete Seite sichtbar bleibt', () => {
    const name = 'Mehrfachverriegelung für Haus- und Wohnungseingangstüren';
    const html = renderToStaticMarkup(
      <Breadcrumbs
        crumbs={[
          { href: '/shop', label: 'Shop' },
          { href: '/artikel/mehrfachverriegelung', label: name },
        ]}
      />,
    );
    const aktuell = html.match(/<span class="([^"]*)" aria-current="page">([^<]*)<\/span>/);
    expect(aktuell).not.toBeNull();
    expect(aktuell![1]).toContain('max-md:max-w-[60vw]');
    expect(aktuell![1]).toContain('max-md:truncate');
    // Nur die Darstellung kürzt; Hilfstechnik liest den ganzen Namen
    expect(aktuell![2]).toBe(name);
    // Ab 768 px ungekürzt
    expect(aktuell![1]).not.toMatch(/(^| )(truncate|max-w-\S+)( |$)/);
  });
});
