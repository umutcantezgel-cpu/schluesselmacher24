import type { ComponentProps } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

let pfad = '/';

vi.mock('next/navigation', () => ({ usePathname: () => pfad }));
vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: ComponentProps<'a'> & { href: string; prefetch?: boolean }) => {
    const attribute = { ...rest };
    delete attribute.prefetch;
    return (
      <a href={href} {...attribute}>
        {children}
      </a>
    );
  },
}));
vi.mock('@/lib/spaet-vorladen', () => ({ useSpaetVorladen: () => undefined }));

const { MobileActionBar } = await import('./mobile-action-bar');

describe('MobileActionBar', () => {
  it('trägt die vier Einträge in Plex Sans, ohne Mono und ohne Versalien (Dokument 07, Abschnitt 25)', () => {
    pfad = '/';
    const html = renderToStaticMarkup(<MobileActionBar telefonHref="tel:+49123" />);
    expect(html).toContain('border-t border-border bg-surface md:hidden');
    expect(html).toContain('aria-label="Schnellzugriff"');
    expect(html).toContain('>Autoschlüssel<');
    expect(html).toContain('>Nach Code<');
    expect(html).toContain('>Termin anfragen<');
    expect(html).toContain('>Anrufen<');
    expect(html).toContain('font-sans');
    expect(html).not.toMatch(/font-mono|uppercase|tracking-label/);
  });

  it('nennt ohne Telefonnummer den Eintrag Service', () => {
    pfad = '/';
    const html = renderToStaticMarkup(<MobileActionBar />);
    expect(html).toContain('>Service<');
    expect(html).not.toContain('>Anrufen<');
  });

  it('markiert den aktiven Bereich mit aria-current', () => {
    pfad = '/autoschluessel/marken';
    const html = renderToStaticMarkup(<MobileActionBar telefonHref="tel:+49123" />);
    expect(html).toMatch(/aria-current="page"[^>]*>|href="\/autoschluessel"[^>]*aria-current="page"/);
  });
});
