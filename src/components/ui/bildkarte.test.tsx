import Link from 'next/link';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { bildAusRegister } from '@/bilder/register';

import { Bildkarte } from './bildkarte';

const klassen = (html: string, index = 0) => {
  const treffer = [...html.matchAll(/class="([^"]*)"/g)];
  return treffer[index]?.[1].split(' ') ?? [];
};
const anzahlLinks = (html: string) => (html.match(/<a /g) ?? []).length;
const PRIMARY = /(?<![\w-])(?:[a-z-]+:)*(text|bg|border|ring|decoration|fill|stroke|outline|accent|from|via|to|shadow)-primary/;

describe('Bildkarte klein (Dokument 07, Abschnitt 9)', () => {
  it('ist eine Fläche mit Radius karte, Grund surface, ohne Rand und Schatten, Höhe h-full', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" />);
    const k = klassen(html);
    expect(k).toEqual(expect.arrayContaining(['relative', 'flex', 'h-full', 'flex-col', 'overflow-hidden', 'rounded-karte', 'bg-surface']));
    expect(k).not.toContain('border');
    expect(k.some((c) => c.startsWith('shadow'))).toBe(false);
    expect(k).toContain('has-[:focus-visible]:ring-2');
  });

  it('nimmt die Fläche muted als bg-surface-muted', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Ratgeber" href="/r" flaeche="muted" />);
    expect(klassen(html)).toContain('bg-surface-muted');
    expect(klassen(html)).not.toContain('bg-surface');
  });

  it('zeigt das Bild im Format 16:10 ohne Radius und mit den Standardgrößen', () => {
    // C02 ist seit F5 eingelesen: Bild mit Alt-Text aus dem Register und den Standardgrößen.
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" bildId="C02" />);
    expect(klassen(html, 1)).toContain('aspect-16/10');
    expect(html).toContain(`alt="${bildAusRegister('C02')?.alt}"`);
    expect(html).toContain('sizes="(min-width: 1024px) 387px, 293px"');
    expect(klassen(html, 1)).not.toContain('rounded-bild');
    // Ohne eingelesenes Bild: Platzhalter im selben Format, dekorativ.
    const ohneBild = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" bildId="ZZ99" />);
    expect(klassen(ohneBild, 1)).toContain('aspect-16/10');
    expect(ohneBild).toContain('aria-hidden="true"');
    expect(klassen(ohneBild, 1)).not.toContain('rounded-bild');
  });

  it('gibt dem Inhalt p-5 mobil und 22 px ab md', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" text="Kurz." />);
    expect(html).toContain('<div class="flex flex-1 flex-col p-5 md:p-[22px]">');
  });

  it('setzt Kicker in text-caption 600 Akzent, Titel als h3 in text-title 700, Text in text-body Grundfarbe', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" kicker="Konfigurator" text="Kurz." />);
    expect(html).toContain('<p class="text-caption font-semibold text-accent">Konfigurator</p>');
    expect(html).toMatch(/<h3 class="[^"]*text-title font-bold text-foreground[^"]*">/);
    expect(html).toContain('<p class="mt-3 text-body text-foreground-muted">Kurz.</p>');
  });

  it('trägt mit aktion genau einen Link: die Aktion mit flaeche, Pfeil und Ziel', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/konfigurator" aktion="Zum Konfigurator" />);
    expect(anzahlLinks(html)).toBe(1);
    expect(html).toContain('href="/konfigurator"');
    expect(html).toContain('Zum Konfigurator');
    expect(html).toMatch(/<a [^>]*class="[^"]*after:absolute after:inset-0[^"]*"/);
    expect(html).toMatch(/<a [^>]*class="[^"]*min-h-\[44px\][^"]*"/);
    expect(html).not.toMatch(/<h3[^>]*><a /);
  });

  it('trägt ohne aktion den Titel als Link über die ganze Karte', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" />);
    expect(anzahlLinks(html)).toBe(1);
    expect(html).toMatch(/<h3 class="[^"]*"><a class="[^"]*after:absolute after:inset-0[^"]*" href="\/a">/);
  });

  it('nimmt die Überschrift als h2, wenn ueberschrift es verlangt', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" ueberschrift="h2" />);
    expect(html).toContain('<h2');
    expect(html).not.toContain('<h3');
  });

  it('nutzt keine Handlungsfarbe und kein Etikett KI-generiert', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Autoschlüssel" href="/a" aktion="Mehr" kicker="Werkzeug" text="x" />);
    expect(html).not.toMatch(PRIMARY);
    expect(html).not.toMatch(/KI-generiert/i);
  });

  it('bleibt ohne Text, Kicker und Aktion gültig', () => {
    const html = renderToStaticMarkup(<Bildkarte titel="Nur Titel" href="/a" />);
    expect(html).toContain('Nur Titel');
    expect(html).not.toContain('<p class="text-caption');
  });
});

describe('Bildkarte groß (Dokument 07, Abschnitt 9)', () => {
  it('teilt ab md in Bild links (503 px) und Text rechts, mobil gestapelt', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="gross" titel="Schlüsseldienst" href="/k" knopf={<Link href="/k">Anfrage</Link>} />);
    const artikel = klassen(html, 0);
    expect(artikel).toEqual(expect.arrayContaining(['md:grid', 'md:grid-cols-[minmax(0,503px)_1fr]', 'overflow-hidden', 'rounded-karte']));
    const bild = klassen(html, 1);
    expect(bild).toEqual(expect.arrayContaining(['aspect-16/10', 'md:aspect-auto', 'md:h-full', 'md:min-h-[380px]']));
  });

  it('setzt den Titel als h2 in text-headline 700 und den Text mit 20 px Abstand', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="gross" titel="Schlüsseldienst" href="/k" text="Wir helfen." knopf={<Link href="/k">Anfrage</Link>} />);
    expect(html).toMatch(/<h2 class="[^"]*text-headline font-bold text-foreground[^"]*">Schlüsseldienst<\/h2>/);
    expect(html).toContain('<p class="mt-5 text-body text-foreground-muted">Wir helfen.</p>');
  });

  it('hat mit einem Knopf genau einen Link, den Knopf, und volle Breite mobil', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="gross" titel="Schlüsseldienst" href="/k" knopf={<Link href="/anfrage">Anfrage starten</Link>} />);
    expect(anzahlLinks(html)).toBe(1);
    expect(html).toContain('href="/anfrage"');
    expect(html).toContain('class="mt-8 [&amp;&gt;*]:w-full md:[&amp;&gt;*]:w-auto"');
  });

  it('zeigt Schrittpillen als Kinder mit 24 px Abstand', () => {
    const html = renderToStaticMarkup(
      <Bildkarte variante="gross" titel="Schlüsseldienst" href="/k" knopf={<Link href="/k">Anfrage</Link>}>
        <span>Schritt 1</span>
      </Bildkarte>,
    );
    expect(html).toContain('<div class="mt-6"><span>Schritt 1</span></div>');
  });

  it('nutzt ohne Knopf die Aktion als einzigen Link', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="gross" titel="Schlüsseldienst" href="/k" aktion="Weiter" />);
    expect(anzahlLinks(html)).toBe(1);
    expect(html).toContain('href="/k"');
  });

  it('hat keine Handlungsfarbe', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="gross" titel="x" href="/k" knopf={<Link href="/k">Anfrage</Link>} kicker="Kicker" />);
    expect(html).not.toMatch(PRIMARY);
  });
});

describe('Bildkarte Ratgeber (Dokument 07, Abschnitt 15)', () => {
  it('begrenzt Titel und Text auf zwei Zeilen', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="ratgeber" titel="Lange Überschrift" href="/ratgeber/a" text="Kurz." />);
    expect(html).toMatch(/<h3 class="[^"]*line-clamp-2[^"]*">/);
    expect(html).toContain('line-clamp-2');
  });

  it('nimmt den Kicker als Thema in normaler Schreibung', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="ratgeber" titel="Ratgeber" href="/r" kicker="Schließzylinder" />);
    expect(html).toContain('<p class="text-caption font-semibold text-accent">Schließzylinder</p>');
    expect(html).not.toMatch(/uppercase|tracking-label/);
  });

  it('macht den Titel zum einzigen Link; die Aktion Weiterlesen ist nur Anzeige', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="ratgeber" titel="Ratgeber" href="/r/a" aktion="Weiterlesen" />);
    expect(anzahlLinks(html)).toBe(1);
    expect(html).toMatch(/<a class="[^"]*after:absolute after:inset-0[^"]*" href="\/r\/a">/);
    expect(html).toMatch(/<span aria-hidden="true" class="[^"]*text-accent[^"]*">Weiterlesen/);
  });

  it('zeigt ohne aktion keinen Weiterlesen-Hinweis', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="ratgeber" titel="Ratgeber" href="/r/a" />);
    expect(html).not.toContain('Weiterlesen');
    expect(anzahlLinks(html)).toBe(1);
  });

  it('hat keine Handlungsfarbe', () => {
    const html = renderToStaticMarkup(<Bildkarte variante="ratgeber" titel="Ratgeber" href="/r" aktion="Weiterlesen" />);
    expect(html).not.toMatch(PRIMARY);
  });
});

describe('Bildkarte klein: Format und Hinweis (Dokument 09, Abschnitt 3.1)', () => {
  it('zeigt Leistungskarten im Format 4:3, sonst bleibt 16:10', () => {
    expect(renderToStaticMarkup(<Bildkarte titel="Nachmachen" href="/n" bildId="L08" format="4/3" />)).toContain('aspect-[4/3]');
    expect(renderToStaticMarkup(<Bildkarte titel="Nachmachen" href="/n" bildId="L08" />)).not.toContain('aspect-[4/3]');
  });

  it('setzt einen Hinweis neben den Titel, über dem Kartenlink; ohne Hinweis kein zusätzlicher Rahmen', () => {
    const mit = renderToStaticMarkup(
      <Bildkarte titel="Schlüsselbart fräsen" href="/b" kicker="Leistung" hinweis={<button type="button">Erklärung</button>} />,
    );
    expect(mit).toMatch(/<div class="flex items-start justify-between gap-3 mt-2"><h3 class="text-title font-bold text-foreground">/);
    expect(mit).toContain('<span class="relative z-raised shrink-0"><button type="button">Erklärung</button></span>');
    expect(mit.indexOf('<button')).toBeGreaterThan(mit.indexOf('href="/b"'));
    const ohne = renderToStaticMarkup(<Bildkarte titel="Schlüsselbart fräsen" href="/b" kicker="Leistung" />);
    expect(ohne).not.toContain('justify-between');
    expect(ohne).toMatch(/<h3 class="text-title font-bold text-foreground mt-2">/);
  });
});
