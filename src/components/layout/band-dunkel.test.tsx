import { readFileSync } from 'node:fs';
import Link from 'next/link';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { BandDunkel } from './band-dunkel';

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    id === 'K07'
      ? {
          id: 'K07',
          datei: { src: '/test.webp', width: 960, height: 960, blurDataURL: 'data:image/webp;base64,AA' },
          pfad: 'src/bilder/test/k07.webp',
          breite: 960,
          hoehe: 960,
          alt: 'Testbild',
          symbolbild: false,
        }
      : undefined,
}));

const aktionen = (
  <>
    <a href="tel:+490000000000" className="inline-flex h-12 items-center rounded-knopf bg-primary px-6 text-primary-foreground">
      Anrufen
    </a>
    <Link href="/terminanfrage" className="inline-flex h-12 items-center rounded-knopf border border-border-strong px-6 text-foreground">
      Terminanfrage
    </Link>
  </>
);
const zeilen = ['Montag bis Freitag erreichbar', 'Samstag nach Vereinbarung', 'Notdienst nach Absprache'];

describe('BandDunkel', () => {
  it('ist eine Sektion in voller Breite mit dunkler Fläche und benennt sich über die Überschrift', () => {
    const html = renderToStaticMarkup(<BandDunkel id="beratung" titel="Wir beraten Sie gern" />);
    expect(html).toMatch(/^<section id="beratung" aria-labelledby="beratung-titel" class="flaeche-dunkel w-full">/);
    expect(html).toContain('<h2 id="beratung-titel" class="text-headline font-bold text-foreground">Wir beraten Sie gern</h2>');
  });

  it('innen .shell mit 48 px mobil und 88 px oben, 64 px unten ab lg', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Titel" />);
    expect(html).toContain('class="shell py-12 lg:pt-[88px] lg:pb-16"');
  });

  it('Lead in text-lead und foreground-muted, Aktionszeile mit 32 px Abstand', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Titel" lead="Kurz gesagt." aktionen={aktionen} />);
    expect(html).toContain('<p class="mt-3 text-lead text-foreground-muted">Kurz gesagt.</p>');
    expect(html).toContain('<div class="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">');
    expect(html).toContain('href="tel:+490000000000"');
    expect(html).toContain('href="/terminanfrage"');
  });

  it('Erreichbarkeitszeilen als Liste mit Glyphe uhr 16 px, aria-hidden, Wortlaut aus dem Aufrufer', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Titel" zeilen={zeilen} />);
    expect(html).toContain('<ul class="mt-8 space-y-2">');
    expect(html.match(/<li /g)).toHaveLength(3);
    for (const zeile of zeilen) {
      expect(html).toContain(`<span>${zeile}</span>`);
    }
    const glyphen = html.match(/<svg[^>]*width="16"[^>]*>/g) ?? [];
    expect(glyphen).toHaveLength(3);
    for (const glyphe of glyphen) {
      expect(glyphe).toContain('aria-hidden="true"');
    }
  });

  it('ohne Bild einspaltig mit Text bis 720 px, ohne Bildrahmen', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Titel" lead="Lead" aktionen={aktionen} />);
    expect(html).toContain('<div class="max-w-[720px]">');
    expect(html).not.toContain('lg:grid');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('aria-hidden="true" class="relative');
  });

  it('mit Bild zweispaltig ab lg, Text bis 465 px, Bild 16/9 mit Radius bild und der vorgegebenen sizes', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Titel" bildId="K07" />);
    expect(html).toContain('lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,695px)]');
    expect(html).toContain('lg:max-w-[465px]');
    expect(html).toContain('aspect-video');
    expect(html).toContain('rounded-bild');
    expect(html).toContain('alt="Testbild"');
    expect(html).toContain('sizes="(min-width: 1024px) 695px, calc(100vw - 48px)"');
  });

  it('setzt einen Zusatz in voller Breite 48 px unter Text und Bild, innerhalb der Sektion', () => {
    const html = renderToStaticMarkup(
      <BandDunkel titel="Titel" bildId="K07">
        <ul data-zusatz="ja">
          <li>Zusage</li>
        </ul>
      </BandDunkel>,
    );
    // Motion-Paket M6: Shell und Bühne liegen in einer Hülle (relative isolate) innerhalb der Sektion.
    expect(html).toContain('<div class="mt-12"><ul data-zusatz="ja"><li>Zusage</li></ul></div></div></div></section>');
    expect(html.indexOf('data-zusatz')).toBeGreaterThan(html.indexOf('alt="Testbild"'));
  });

  it('hält für die Spätbühne nur eine leere Messfläche ohne eigenen Stapelkontext bereit (A-194)', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Titel" />);
    // Die Bühne (B-44) lädt erst nahe am Bild und im Leerlauf; bis dahin misst nur diese Fläche.
    expect(html).toContain('<div class="relative isolate [background:inherit]"><div aria-hidden="true" class="pointer-events-none absolute inset-0"></div><div class="shell');
    expect(html).not.toContain('data-motion="B-44"');
  });

  it('Leerfall: ohne Zeilen und Aktionen keine Liste und kein Aktionsbereich', () => {
    const html = renderToStaticMarkup(<BandDunkel titel="Nur Titel" zeilen={[]} />);
    expect(html).not.toContain('<ul');
    expect(html).not.toContain('mt-8 flex');
    expect(html).not.toContain('class="mt-12"');
  });

  it('nennt kein Telefon und keine Erreichbarkeit fest im Baustein', () => {
    const quelltext = readFileSync(new URL('./band-dunkel.tsx', import.meta.url), 'utf8');
    expect(quelltext).not.toMatch(/\+49|\d{2,}[ -]\d{3,}|Montag|Samstag|Notdienst/);
  });
});

describe('BandDunkel mit Signaturmotiv (Runde 7)', () => {
  it('zeigt ohne Bild das Motiv des Bereichs, mit eigener Bühne oder Bild keins', async () => {
    vi.resetModules();
    vi.doMock('next/navigation', () => ({ usePathname: () => '/schliessanlagen' }));
    const { BandDunkel: Band } = await import('./band-dunkel');
    const ohne = renderToStaticMarkup(<Band titel="Beratung" />);
    expect(ohne).toContain('data-signatur="kern"');
    expect(ohne).toMatch(/aria-hidden="true" data-signatur="kern"/);
    expect(ohne).toContain('<source media="(min-width: 1024px)"');
    expect(renderToStaticMarkup(<Band titel="Beratung" dekor="signal" />)).not.toContain('data-signatur');
    vi.doUnmock('next/navigation');
  });
});
