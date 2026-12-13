import Link from 'next/link';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { LADEBEWEGUNG, StartHero } from './start-hero';

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    id === 'H01'
      ? {
          id: 'H01',
          datei: { src: '/hero-desktop.webp', width: 2560, height: 960, blurDataURL: 'data:image/webp;base64,AA' },
          mobil: { src: '/hero-mobil.webp', width: 1170, height: 2028, blurDataURL: 'data:image/webp;base64,AA' },
          pfad: 'src/bilder/hero/test.webp',
          breite: 2560,
          hoehe: 960,
          alt: 'Haustür in der blauen Stunde',
          symbolbild: false,
        }
      : undefined,
}));

const aktionen = <Link href="/autoschluessel/anfrage">Termin anfragen</Link>;

describe('StartHero (Dokument 08, Abschnitt 4; D-HERO)', () => {
  it('ist eine dunkle Sektion, benannt über die H1 mit der Hub-Frage', () => {
    const html = renderToStaticMarkup(<StartHero titel="Wobei können wir Ihnen helfen?" lead="Kurz gesagt." aktionen={aktionen} />);
    expect(html).toMatch(/^<section aria-labelledby="start-titel" class="flaeche-dunkel relative isolate overflow-hidden">/);
    // Motion-Paket M1: Die H1 steigt Wort für Wort aus der Maske; Text und Klassen bleiben gleich streng geprüft.
    const h1 = html.match(/<h1 id="start-titel" class="sm24-maske-text text-balance text-display font-bold text-foreground">(.*?)<\/h1>/)?.[1] ?? '';
    expect(h1.replace(/<[^>]+>/g, '')).toBe('Wobei können wir Ihnen helfen?');
    expect(h1.match(/class="sm24-maske-wort"/g)).toHaveLength(5);
    expect(html).toContain('text-lead text-foreground-muted');
    expect(html).toContain('href="/autoschluessel/anfrage"');
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it('zeichnet unter der H1 das Schlüsselprofil als Linie, vor dem Satz und vor den Kacheln (Ladebewegung, Z5)', () => {
    const html = renderToStaticMarkup(<StartHero titel="Wobei können wir Ihnen helfen?" lead="Kurz gesagt." aktionen={aktionen} />);
    const linie = html.indexOf('<span aria-hidden="true" class="flex items-start w-full mt-3 max-w-[38rem] text-accent lg:mt-5">');
    expect(linie).toBeGreaterThan(html.indexOf('</h1>'));
    expect(linie).toBeLessThan(html.indexOf('Kurz gesagt.'));
    // Profil und Haarlinie zeichnen sich (nur bei Bewegung „an“, sonst stehen sie); die Kacheln beginnen erst danach.
    const pfade = html.slice(linie).match(/<path class="stroke-current sm24-draw"[^>]*style="([^"]*)"/g) ?? [];
    expect(pfade).toHaveLength(2);
    expect(pfade[0]).toContain(`--sm24-delay:${LADEBEWEGUNG.profil}s`);
    expect(LADEBEWEGUNG.kacheln).toBeGreaterThan(LADEBEWEGUNG.profil + 0.4);
    // Gleicher Text ergibt dieselbe Linie: Server und Browser zeichnen dasselbe Profil.
    expect(renderToStaticMarkup(<StartHero titel="Wobei können wir Ihnen helfen?" />)).toContain(html.slice(linie, html.indexOf('</svg>', linie)));
  });

  it('lässt unten Platz für die überlappenden Aufgaben-Kacheln (80 px mobil, 168 px ab lg; Kacheln im ersten Bildschirm)', () => {
    const html = renderToStaticMarkup(<StartHero titel="Titel" />);
    // Ab lg 60 px oben statt 96 px: Die Profillinie (Z5) braucht 36 px, die Kacheln bleiben bei 1440 × 900 ganz im Bild.
    expect(html).toContain('class="shell pb-[80px] pt-10 lg:min-h-[560px] lg:pb-[168px] lg:pt-[60px]"');
  });

  it('zeigt mit Bild Art Direction: Desktopbild ab 768 px als source, Hochformat im img, nur dieses Bild sofort', () => {
    const html = renderToStaticMarkup(<StartHero titel="Titel" />);
    expect(html).toContain('<picture>');
    expect(html).toMatch(/<source media="\(min-width: 768px\)" srcSet="[^"]*hero-desktop\.webp[^"]*" sizes="100vw"\/>/);
    const img = html.match(/<img [^>]*>/g) ?? [];
    expect(img).toHaveLength(1);
    expect(img[0]).toContain('hero-mobil.webp');
    expect(img[0]).toContain('alt="Haustür in der blauen Stunde"');
    expect(img[0]).toContain('loading="eager"');
    expect(img[0]).toMatch(/fetchPriority="high"/i);
    expect(img[0]).not.toContain('loading="lazy"');
    expect(html).not.toContain('rel="preload"');
  });

  it('bleibt ohne freigegebenes Bild eine ruhige dunkle Fläche: kein Platzhalter, kein Verlauf, nur die Profillinie wie mit Bild', () => {
    const html = renderToStaticMarkup(<StartHero titel="Titel" bildId="H02" />);
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<picture');
    expect(html).not.toMatch(/gradient/);
    // Die Bildfläche bleibt leer: keine Zeichnung als Bildersatz (Dokument 07, Abschnitt 20).
    expect(html).toContain('<div class="absolute inset-0 -z-10"></div>');
    // Einzige Zeichnung ist die Profillinie der Ladebewegung, und sie ist mit Bild genau dieselbe (Z5).
    const ohneProfil = html.replace(/<span aria-hidden="true" class="flex items-start[^"]*">.*?<\/span>/, '');
    expect(ohneProfil).not.toMatch(/svg/);
    const profil = html.match(/<span aria-hidden="true" class="flex items-start[^"]*">.*?<\/span>/)?.[0] ?? '';
    expect(profil.match(/<svg/g)).toHaveLength(2);
    expect(renderToStaticMarkup(<StartHero titel="Titel" />)).toContain(profil);
  });
});
