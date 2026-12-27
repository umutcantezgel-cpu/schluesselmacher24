import { readFileSync } from 'node:fs';
import path from 'node:path';

import Link from 'next/link';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { PageHeader } from './page-header';

// Die Brotkrumen laden ihre Ziele erst spät vor und brauchen dafür den App-Router; im Test reicht ein leerer Baustein.
vi.mock('@/lib/spaet-vorladen', () => ({ SpaetVorladen: () => null }));

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) => {
    const blur = 'data:image/webp;base64,AA';
    if (id === 'L01') {
      return {
        id,
        datei: { src: '/kopf-l01.webp', width: 1600, height: 1200, blurDataURL: blur },
        pfad: 'src/bilder/leistungen/test.webp',
        breite: 1600,
        hoehe: 1200,
        alt: 'Autoschlüssel auf der Werkbank',
        symbolbild: false,
      };
    }
    if (id === 'DE-H1') {
      return {
        id,
        datei: { src: '/kopf-de-h1.webp', width: 2560, height: 1097, blurDataURL: blur },
        mobil: { src: '/kopf-de-h1-mobil.webp', width: 1080, height: 1920, blurDataURL: blur },
        pfad: 'src/bilder/kopf/test.webp',
        breite: 2560,
        hoehe: 1097,
        alt: 'Autoschlüssel im Abendlicht',
        symbolbild: false,
      };
    }
    return undefined;
  },
}));

describe('PageHeader (Dokument 09, Abschnitt 2.3; Fusionslauf T2 und T3)', () => {
  it('zeigt kein Fach-Icon mehr, die Themenzeile ruhig ohne Mono und Versalien, ohne Bild eine Spalte bis 797 px', () => {
    const html = renderToStaticMarkup(<PageHeader title="Autoschlüssel" eyebrow="Bereich" bereich="autoschluessel" />);
    expect(html).not.toContain('<svg');
    expect(html).toContain('<p class="mb-3 text-caption font-semibold text-accent">Bereich</p>');
    expect(html).not.toMatch(/font-mono|uppercase|tracking-\[/);
    expect(html).toContain('<h1 class="text-balance font-bold text-foreground focus:outline-hidden md:hyphens-none text-seitentitel">Autoschlüssel</h1>');
    // Ohne Brotkrumen hält der Kopf oben selbst Abstand (A-177).
    expect(html).toMatch(/^<header class="bg-surface"><div class="shell pt-8 lg:pt-12 pb-6 lg:pb-14"><div class="max-w-\[797px\]">/);
    expect(html).not.toContain('lg:grid-cols-');
  });

  it('trennt lange Wörter im Titel nur am Telefon an der Wortfuge, kürzere bleiben unverändert', () => {
    const lang = renderToStaticMarkup(<PageHeader title="Mehrfachverriegelungen" />);
    expect(lang).toMatch(/<h1 class="[^"]*md:hyphens-none[^"]*">Mehrfach\u00adverriegelungen<\/h1>/);
    // „Schließtechnik“ hat 14 Zeichen: keine Fuge (A-177)
    expect(renderToStaticMarkup(<PageHeader title="Schließtechnik in Wetzlar" />)).toContain('>Schließtechnik in Wetzlar</h1>');
  });

  it('stellt das Kopfbild am Telefon bei langem Titel mit Einleitung flacher (3:1), damit der Hauptknopf frei bleibt', () => {
    const kopf = (lead: string) =>
      renderToStaticMarkup(<PageHeader title="Zutrittslösungen für Behörden und Verwaltung" lead={lead} bild={{ bildId: 'L01' }} />);
    // 44 + 131 = 175 Zeichen: flach; ein Zeichen weniger: 2:1 wie sonst (A-177)
    const lang = kopf('x'.repeat(131));
    expect(lang).toContain('max-md:aspect-[3/1]');
    expect(lang).not.toContain('max-md:aspect-[2/1]');
    expect(kopf('x'.repeat(130))).toContain('max-md:aspect-[2/1]');
    // Unsichtbare Wortverbinder (namenZusammen) zählen nicht zur Länge: 130 sichtbare Zeichen bleiben 2:1.
    expect(kopf('x-\u2060' + 'x'.repeat(128))).toContain('max-md:aspect-[2/1]');
  });

  it('setzt das Kopfbild ab lg rechts (609 und 503 px), mobil vor den Text; es lädt sofort mit Anzeigebreiten', () => {
    const html = renderToStaticMarkup(
      <PageHeader
        title="Autoschlüssel nachmachen"
        lead="Einleitung"
        bild={{ bildId: 'L01' }}
        haken={['Erster Haken', 'Zweiter Haken', 'Dritter Haken', 'Vierter Haken']}
        actions={<Link href="/autoschluessel/anfrage">Anfrage starten</Link>}
      />,
    );
    expect(html).toContain('lg:grid-cols-[minmax(0,609px)_minmax(0,503px)]');
    const bild = html.indexOf('<img');
    const h1 = html.indexOf('<h1');
    expect(bild).toBeGreaterThan(-1);
    expect(bild).toBeLessThan(h1);
    expect(html).toMatch(/<div class="sm24-kopf-bild lg:col-start-2 lg:row-start-1"><div class="[^"]*aspect-\[4\/3\][^"]*"><img /);
    // Am Telefon flach (2:1), damit der Hauptknopf über der Aktionsleiste im ersten Bildschirm steht (A-177)
    expect(html).toMatch(/<div class="sm24-kopf-bild lg:col-start-2 lg:row-start-1"><div class="[^"]*max-md:aspect-\[2\/1\][^"]*"><img /);
    expect(html).toContain('<div class="min-w-0 lg:order-1"><h1');
    const img = html.match(/<img [^>]*>/g) ?? [];
    expect(img).toHaveLength(1);
    expect(img[0]).toContain('alt="Autoschlüssel auf der Werkbank"');
    expect(img[0]).toContain('sizes="(min-width: 1024px) 503px, 100vw"');
    expect(img[0]).toContain('loading="eager"');
    expect(img[0]).toMatch(/fetchPriority="high"/i);
    // Höchstens drei Haken, jeder mit Haken-Glyphe; die Aktionen folgen danach.
    expect(html.match(/<li /g)).toHaveLength(3);
    expect(html.match(/<svg/g)).toHaveLength(3);
    expect(html).not.toContain('Vierter Haken');
    expect(html.indexOf('href="/autoschluessel/anfrage"')).toBeGreaterThan(html.indexOf('Dritter Haken'));
    expect(html).toContain('text-lead');
  });

  it('setzt eine bleibende Funktionszeichnung nach Text, Aktionen und Zusatzfeld; nichts wartet auf eine Einblendung', () => {
    const html = renderToStaticMarkup(
      <PageHeader
        title="Schlüssel nach Vorlage"
        eyebrow="Geführte Anfrage"
        bereich="schluessel-nach-vorlage"
        funktion={<figure data-test="grafik" />}
        actions={<Link href="/x">Starten</Link>}
      >
        <dl data-test="schriftfeld" />
      </PageHeader>,
    );
    const h1 = html.indexOf('<h1');
    const aktion = html.indexOf('href="/x"');
    const feld = html.indexOf('data-test="schriftfeld"');
    const grafik = html.indexOf('data-test="grafik"');
    expect(h1).toBeGreaterThan(-1);
    expect(aktion).toBeGreaterThan(h1);
    expect(feld).toBeGreaterThan(aktion);
    expect(grafik).toBeGreaterThan(feld);
    expect(html).toContain('<div class="min-w-0 lg:order-2"><figure data-test="grafik">');
    expect(html).not.toContain('data-zustand');
    expect(html).not.toContain('<svg');
  });

  it('nimmt eine alte Kopfzeichnung (`visual`) bis zur Umstellung wie eine Funktion; ein Kopfbild hat Vorrang vor beiden', () => {
    const alt = renderToStaticMarkup(<PageHeader title="Titel" visual={<figure data-test="alt" />} />);
    expect(alt).toContain('<div class="min-w-0 lg:order-2"><figure data-test="alt">');
    const mitBild = renderToStaticMarkup(
      <PageHeader title="Titel" bild={{ bildId: 'L01' }} funktion={<figure data-test="grafik" />} visual={<figure data-test="alt" />} />,
    );
    expect(mitBild).toContain('<img');
    expect(mitBild).not.toContain('data-test="grafik"');
    expect(mitBild).not.toContain('data-test="alt"');
  });

  it('zeigt ohne freigegebenes Kopfbild den ruhigen Platzhalter im Format der Bildstelle', () => {
    const html = renderToStaticMarkup(<PageHeader title="Titel" bild={{ bildId: 'L99', ratio: '3/2' }} />);
    expect(html).not.toContain('<img');
    expect(html).toMatch(/<div class="sm24-kopf-bild lg:col-start-2 lg:row-start-1"><div aria-hidden="true" class="[^"]*aspect-\[3\/2\][^"]*ring-border/);
  });

  it('zeigt in der Arbeitsansicht weder Bild noch Zeichnung, die H1 kompakt', () => {
    const html = renderToStaticMarkup(
      <PageHeader title="Kasse" art="arbeit" bereich="autoschluessel" bild={{ bildId: 'L01' }} funktion={<figure data-test="grafik" />} />,
    );
    expect(html).not.toContain('<img');
    expect(html).not.toContain('data-test="grafik"');
    expect(html).not.toContain('<svg');
    expect(html).toContain('text-headline');
    expect(html).not.toContain('text-seitentitel');
  });

  it('gibt Zusatzklassen nur an die Einleitung weiter', () => {
    const html = renderToStaticMarkup(<PageHeader title="Kasse" lead="Einleitung" art="arbeit" leadClassName="korb-leer:hidden" />);
    expect(html).toMatch(/<p class="[^"]*korb-leer:hidden[^"]*">Einleitung<\/p>/);
    expect(renderToStaticMarkup(<PageHeader title="Kasse" lead="Einleitung" art="arbeit" />)).not.toContain('korb-leer');
  });

  it('zeigt die Themenwelt als dunklen Kopf: Brotkrumen, große H1, Bild der Hero-Familie mit Art Direction dahinter', () => {
    const html = renderToStaticMarkup(
      <PageHeader art="themenwelt" title="Autoschlüssel" lead="Einleitung" bild={{ bildId: 'DE-H1' }} crumbs={[{ href: '/autoschluessel', label: 'Autoschlüssel' }]} />,
    );
    expect(html).toMatch(/^<header class="flaeche-dunkel relative isolate flex flex-col overflow-hidden">/);
    // Am Telefon steht das Bild als Streifen unter dem Text (order-last, 3:2), ab 768 px als Fläche dahinter: nie Text auf dem Motiv.
    const flaeche = html.match(/<div class="([^"]*)"><picture>/)?.[1].split(' ') ?? [];
    expect(flaeche).toEqual(expect.arrayContaining(['relative', 'order-last', 'aspect-[3/2]', 'md:absolute', 'md:inset-0', 'md:-z-10', 'md:aspect-auto']));
    expect(html).toMatch(/<source media="\(min-width: 768px\)" srcSet="[^"]*kopf-de-h1\.webp[^"]*" sizes="100vw"\/>/);
    const img = html.match(/<img [^>]*>/g) ?? [];
    expect(img).toHaveLength(1);
    expect(img[0]).toContain('kopf-de-h1-mobil.webp');
    expect(img[0]).toContain('alt="Autoschlüssel im Abendlicht"');
    expect(img[0]).toContain('loading="eager"');
    expect(html).toContain('text-display');
    expect(html).toContain('<div class="max-w-[695px]">');
    expect(html.indexOf('aria-label="Brotkrumennavigation"')).toBeLessThan(html.indexOf('<h1'));
  });

  it('öffnet das Themenwelt-Bild mit bildAuftritt „iris“ sofort als Blende (Motion-Paket M6), sonst unverändert', () => {
    const mitIris = renderToStaticMarkup(<PageHeader art="themenwelt" title="Autoschlüssel" bild={{ bildId: 'DE-H1' }} bildAuftritt="iris" />);
    expect(mitIris).toMatch(/<div class="relative order-last [^"]*"><div data-ein-art="iris" data-motion="B-49" class="sm24-iris absolute inset-0"><picture>/);
    // `sofort`: über dem Falz wartet die Blende nicht auf den EinBeobachter.
    expect(mitIris).not.toContain('data-ein="wait"');
    expect(mitIris.match(/<img [^>]*>/g)).toHaveLength(1);
    const ohneIris = renderToStaticMarkup(<PageHeader art="themenwelt" title="Autoschlüssel" bild={{ bildId: 'DE-H1' }} />);
    expect(ohneIris).not.toContain('sm24-iris');
    // Ohne freigegebenes Bild keine leere Blende: die ruhige dunkle Fläche bleibt.
    const ohneBild = renderToStaticMarkup(<PageHeader art="themenwelt" title="Schließanlagen" bild={{ bildId: 'DE-H3' }} bildAuftritt="iris" />);
    expect(ohneBild).not.toMatch(/sm24-iris|data-ein-art|<img|<picture|aspect-/);
  });

  it('bleibt in der Themenwelt ohne freigegebenes Bild eine ruhige dunkle Fläche: kein Platzhalter, kein Verlauf', () => {
    const html = renderToStaticMarkup(<PageHeader art="themenwelt" title="Schließanlagen" bild={{ bildId: 'DE-H3' }} />);
    expect(html).toContain('flaeche-dunkel');
    expect(html).not.toContain('<img');
    expect(html).not.toContain('<picture');
    expect(html).not.toMatch(/gradient|<svg|aria-hidden/);
  });

  it('macht die H1 nach dem Tipp im Hub fokussierbar, nur für Rubriken mit Status „live“ und nicht in der Arbeitsansicht', () => {
    const live = { id: 'autoschluessel', icon: 'autoschluessel', status: 'live' } as const;
    expect(renderToStaticMarkup(<PageHeader title="Autoschlüssel" rubrik={live} />)).toMatch(/<h1 id="seiten-titel" tabindex="-1"/i);
    expect(renderToStaticMarkup(<PageHeader art="themenwelt" title="Autoschlüssel" rubrik={live} />)).toMatch(/<h1 id="seiten-titel" tabindex="-1"/i);
    expect(renderToStaticMarkup(<PageHeader title="Autoschlüssel" rubrik={{ ...live, status: 'spaeter' }} />)).not.toContain('seiten-titel');
    expect(renderToStaticMarkup(<PageHeader title="Kasse" art="arbeit" rubrik={live} />)).not.toContain('seiten-titel');
  });

  it('stellt das Kopfbild am Telefon quer neben den Text, damit der Titel im ersten Bildschirm steht (A-177)', () => {
    const html = renderToStaticMarkup(<PageHeader title="Schlüssel nach Code" lead="Kurz." bild={{ bildId: 'L01' }} />);
    expect(html).toMatch(/class="sm24-kopf-raster grid /);
    expect(html).toMatch(/class="sm24-kopf-bild lg:col-start-2 lg:row-start-1"/);
    const css = readFileSync(path.join(process.cwd(), 'src/app/(site)/globals.css'), 'utf8');
    const regel = css.slice(css.indexOf('@media (min-width: 640px) and (max-width: 1023.98px) and (max-height: 500px)'));
    expect(regel).toMatch(/^@media [^{]+\{\s*\.sm24-kopf-raster \{\s*grid-template-columns: minmax\(0, 1fr\) minmax\(0, 36%\);/);
    expect(regel).toMatch(/\.sm24-kopf-raster > \.sm24-kopf-bild \{\s*grid-area: 1 \/ 2;/);
  });

  it('stellt ein Werkstatt-Rätsel neben den Text im goldenen Schnitt (1,618 : 1), auch in der Arbeitsansicht (A-190)', () => {
    for (const art of [undefined, 'arbeit'] as const) {
      const html = renderToStaticMarkup(<PageHeader title="Ratgeber" lead="Einleitung" art={art} raetsel={<section id="r" />} />);
      expect(html).toContain('lg:grid-cols-[minmax(0,1.618fr)_minmax(0,1fr)]');
      expect(html).toContain('<section id="r"></section>');
      expect(html).not.toContain('max-w-[797px]');
    }
  });

  it('lässt das Rätsel neben einem Kopfbild weg; das Raster 609/503 bleibt (A-190)', () => {
    const html = renderToStaticMarkup(<PageHeader title="Ratgeber" bild={{ bildId: 'L01' }} raetsel={<section id="r" />} />);
    expect(html).not.toContain('id="r"');
    expect(html).toContain('lg:grid-cols-[minmax(0,609px)_minmax(0,503px)]');
  });
});
