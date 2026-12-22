import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProduktKarte } from './produkt-karte';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];
const basis = { titel: 'Testschloss', href: '/artikel/test-schloss', preis: '36,00 €' };

describe('ProduktKarte', () => {
  it('liegt auf der hellgrauen Fläche mit Radius und ohne Rand oder Schatten', () => {
    const k = klassen(renderToStaticMarkup(<ProduktKarte {...basis} />));
    expect(k).toContain('bg-surface-muted');
    expect(k).toContain('rounded-karte');
    expect(k).toContain('h-full');
    expect(k).not.toContain('border');
    expect(k.some((c) => c.startsWith('shadow'))).toBe(false);
  });

  it('macht den Titel zum einzigen Link, dessen Fläche die ganze Karte deckt', () => {
    const html = renderToStaticMarkup(<ProduktKarte {...basis} />);
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="/artikel/test-schloss"');
    expect(html).toMatch(/<h3[^>]*>\s*<a[^>]*>Testschloss<\/a>/);
    const link = html.match(/<a [^>]*>/)?.[0] ?? '';
    expect(klassen(link)).toContain('after:absolute');
    expect(klassen(link)).toContain('after:inset-0');
  });

  it('zeigt Hersteller, Artikelnummer und Verfügbarkeit nur, wenn sie übergeben wurden', () => {
    const leer = renderToStaticMarkup(<ProduktKarte {...basis} />);
    expect(leer).not.toContain('font-mono');
    expect(leer).not.toContain('role="status"');

    const voll = renderToStaticMarkup(
      <ProduktKarte {...basis} hersteller="BKS" artikelnummer="PZ-88" verfuegbarkeit="lieferbar" lieferzeit="3 Werktage" />,
    );
    expect(voll).toContain('BKS');
    expect(voll).toContain('font-mono');
    expect(voll).toContain('PZ-88');
    expect(voll).toContain('role="status"');
    expect(voll).toContain('3 Werktage');
  });

  it('zeigt den Preis fett mit tabellarischen Ziffern und den Pflichtzusatz darunter', () => {
    const html = renderToStaticMarkup(
      <ProduktKarte {...basis} preisHinweis={<span>inkl. 19 % USt.</span>} />,
    );
    expect(html).toContain('36,00 €');
    expect(klassen(html.match(/<p[^>]*>36,00 €<\/p>/)?.[0] ?? '')).toContain('tabular-nums');
    expect(html.indexOf('36,00 €')).toBeLessThan(html.indexOf('inkl. 19 % USt.'));
  });

  it('hat ohne Handlung keinen Knopf und keine Bildausgabe außerhalb des Bildrahmens', () => {
    const html = renderToStaticMarkup(<ProduktKarte {...basis} />);
    expect(html).not.toContain('<button');
    expect(html).toContain('aria-hidden="true"');
  });

  it('setzt die Handlung unter Preis und Verfügbarkeit und über den Kartenlink (A-110)', () => {
    const html = renderToStaticMarkup(
      <ProduktKarte {...basis} verfuegbarkeit="lieferbar" handlung={<button type="button">In den Warenkorb</button>} />,
    );
    expect(html.indexOf('36,00 €')).toBeLessThan(html.indexOf('role="status"'));
    expect(html.indexOf('role="status"')).toBeLessThan(html.indexOf('<button'));
    const huelle = html.match(/<div class="([^"]*)"><button/)?.[1].split(' ') ?? [];
    expect(huelle).toContain('relative');
    expect(huelle).toContain('z-10');
    // Die Kaufzone beginnt mit einer Haarlinie.
    expect(html).toMatch(/<div class="border-t border-border pt-4">/);
  });

  it('blendet das leere Bildfeld am Telefon aus (nicht in der Wischleiste), ein Foto bleibt in jeder Breite (A-177)', () => {
    const ohne = renderToStaticMarkup(<ProduktKarte {...basis} />);
    expect(ohne).toMatch(/<div aria-hidden="true" class="[^"]*max-md:hidden[^"]*"/);
    // In der Wischleiste stehen Karten nebeneinander: dort bleibt das Feld, damit die Titel bündig stehen.
    expect(ohne).toContain('max-md:[[data-wischleiste]_&amp;]:block');
    const mit = renderToStaticMarkup(<ProduktKarte {...basis} foto={{ url: '/test.jpg', alt: 'Testschloss' }} />);
    expect(mit).not.toContain('max-md:hidden');
  });

  it('nennt im Platzhalter die Bild-ID, die im Register fehlt, damit Prüfungen die Lücke finden', () => {
    expect(renderToStaticMarkup(<ProduktKarte {...basis} bildId="K99" />)).toContain('data-bild-id="K99"');
  });

  it('nennt keine Bewertungen, Siegel oder Sterne', () => {
    const html = renderToStaticMarkup(<ProduktKarte {...basis} />);
    expect(html).not.toMatch(/Bestseller|Topseller|Sterne|Bewertung/i);
  });

  it('zeigt ohne Preis nur die Verfügbarkeit, ohne leere Preiszeile und ohne Pflichtzusatz', () => {
    const html = renderToStaticMarkup(
      <ProduktKarte titel="Testschloss" href="/artikel/test-schloss" verfuegbarkeit="auf-anfrage" preisHinweis={<span>je Stück</span>} />,
    );
    expect(html).not.toContain('text-title font-bold');
    expect(html).not.toContain('je Stück');
    expect(html).toContain('role="status"');
  });

  it('kennzeichnet einen Beispielartikel neutral neben dem Hersteller', () => {
    const html = renderToStaticMarkup(<ProduktKarte {...basis} hersteller="BKS" kennzeichen="Beispiel" />);
    expect(html.indexOf('BKS')).toBeLessThan(html.indexOf('Beispiel'));
    expect(html).toMatch(/<span[^>]*>Beispiel<\/span>/);
    expect(renderToStaticMarkup(<ProduktKarte {...basis} />)).not.toContain('Beispiel');
  });

  it('zeigt ohne Preis den Satz statt des Betrags, mit Preis nie beides (A-120, R9)', () => {
    const ohne = renderToStaticMarkup(
      <ProduktKarte titel="Testzylinder" href="/test" preisErsatz="Preise in Abstimmung, Bestellung bald möglich." />,
    );
    expect(ohne).toContain('Preise in Abstimmung, Bestellung bald möglich.');
    expect(ohne).not.toMatch(/\d,\d{2}/);
    const mit = renderToStaticMarkup(<ProduktKarte {...basis} preisErsatz="Preise in Abstimmung, Bestellung bald möglich." />);
    expect(mit).toContain('36,00 €');
    expect(mit).not.toContain('Preise in Abstimmung');
  });
});

