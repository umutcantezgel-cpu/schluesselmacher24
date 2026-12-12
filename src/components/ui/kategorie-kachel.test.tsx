import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { KategorieKachel } from './kategorie-kachel';

describe('KategorieKachel', () => {
  it('verlinkt die Beschriftung als Ziel der ganzen Kachel', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/gleichschliessende-zylinder" bildId="K07" />);
    expect(html).toContain('href="/gleichschliessende-zylinder"');
    expect(html).toContain('Zylinder');
    expect(html).toContain('after:absolute');
    expect(html).toContain('after:inset-0');
    // Kacheln stehen unter der H2 ihrer Sektion: Titel als h3, auf Wunsch h2
    expect(html).toMatch(/<h3[^>]*><a [^>]*href="\/gleichschliessende-zylinder"/);
    expect(html).not.toContain('<h2');
    const alsH2 = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/gleichschliessende-zylinder" bildId="K07" ueberschrift="h2" />);
    expect(alsH2).toMatch(/<h2[^>]*><a /);
    expect(alsH2).not.toContain('<h3');
  });

  it('hat die Flächenklassen ohne Rand und ohne Schatten', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/x" />);
    expect(html).toContain('bg-surface-muted');
    expect(html).toContain('rounded-bild');
    expect(html).toContain('px-4');
    expect(html).toContain('py-[18px]');
    expect(html).not.toContain('border-border');
    expect(html).not.toContain('shadow');
  });

  it('hat die Mindestgröße 165 × 200 px und Hover-Fläche secondary', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/x" />);
    expect(html).toContain('min-h-[200px]');
    // 165 px Mindestbreite, aber nie breiter als die Rasterspalte: bei 320 px Fensterbreite kein seitlicher
    // Überlauf (WCAG 1.4.10, A-137). Eine feste Mindestbreite ohne Deckel darf nicht zurückkommen.
    expect(html).toContain('min-w-[min(165px,100%)]');
    expect(html).not.toContain(' min-w-[165px]');
    expect(html).toContain('zeiger:hover:bg-secondary');
    expect(html).toContain('zeiger:group-hover:underline');
    expect(html).toContain('has-[:focus-visible]:ring-2');
    expect(html).toContain('has-[:focus-visible]:ring-ring');
  });

  it('gibt das Bild im Bildrahmen 1:1 in voller Innenbreite aus', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/x" bildId="K07" />);
    expect(html).toContain('aspect-square');
    expect(html).toContain('w-full');
    expect(html).toContain('bg-surface-muted');
  });

  it('setzt das Format 4:3 für Fahrzeug- und Schlüsselarten', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Motorrad" href="/motorradschluessel" bildId="F02" format="4/3" />);
    expect(html).toContain('aspect-[4/3]');
    expect(html).not.toContain('aspect-square');
  });

  it('zeigt den Hinweis als Zusatz und erfindet keine Artikelzahl', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Tresor" href="/x" hinweis="Auf Anfrage" />);
    expect(html).toContain('Auf Anfrage');
    expect(html).toContain('text-foreground-muted');
    expect(html).toContain('text-caption');
    expect(html).not.toMatch(/\d+ (Artikel|Produkte)/);
  });

  it('lässt die Mindestbreite per className ersetzen, wie der Shop es mit min-w-0 tut (A-137)', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/x" className="min-w-0" />);
    expect(html).toContain('min-w-0');
    expect(html).not.toContain('min-w-[min(165px,100%)]');
  });

  it('funktioniert ohne Bild und ohne Hinweis', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Ohne Bild" href="/x" />);
    expect(html).toContain('Ohne Bild');
    expect(html).not.toContain('Auf Anfrage');
    expect(html).toContain('aria-hidden="true"');
  });

  it('kennzeichnet Symbolbilder im Kaufweg nicht mit KI-Zeile', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Symbol" href="/x" bildId="K19" format="4/3" kaufweg />);
    expect(html).not.toContain('KI-generiert');
  });
});

describe('KategorieKachel mit Zusatz (A-110)', () => {
  it('legt den Zusatz unter den Titel in einen Behälter über dem Kartenlink', () => {
    const html = renderToStaticMarkup(
      <KategorieKachel titel="BKS PZ 88" href="/bks-pz-88" zusatz={<span>Einzel</span>} />,
    );
    expect(html).toContain('<div class="relative z-10 mt-3"><span>Einzel</span></div>');
    expect(html.indexOf('after:absolute')).toBeLessThan(html.indexOf('relative z-10 mt-3'));
  });

  it('ohne Zusatz gibt es keinen Behälter', () => {
    const html = renderToStaticMarkup(<KategorieKachel titel="Zylinder" href="/x" />);
    expect(html).not.toContain('z-10');
  });
});
