import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { Bildrahmen, istFreisteller } from './bildrahmen';

vi.mock('@/bilder/register', () => ({
  bildAusRegister: (id: string) =>
    id === 'K07'
      ? {
          id: 'K07',
          datei: { src: '/test.webp', width: 960, height: 960, blurDataURL: 'data:image/webp;base64,AA' },
          pfad: 'src/bilder/test/k07.webp',
          breite: 960,
          hoehe: 960,
          alt: 'Testschlüssel auf hellem Grund',
          symbolbild: true,
        }
      : id === 'L99'
        ? {
            id: 'L99',
            // Wie ein Import ohne Unschärfe-Platzhalter (etwa in Vitest): darf nie mit placeholder="blur" laufen.
            datei: '/src/bilder/test/l99.webp',
            pfad: 'src/bilder/test/l99.webp',
            breite: 1920,
            hoehe: 1080,
            alt: 'Testszene im Flur',
            symbolbild: false,
          }
        : undefined,
}));

const SIZES = '(min-width: 1024px) 387px, 293px';
const foto = { url: '/api/medien/file/test.webp', alt: 'Echtes Testfoto' };

describe('Bildrahmen', () => {
  it('Vorrang: Echtfoto vor Register vor Platzhalter', () => {
    const mitFoto = renderToStaticMarkup(<Bildrahmen bildId="K07" foto={foto} ratio="16/10" sizes={SIZES} />);
    expect(mitFoto).toContain('alt="Echtes Testfoto"');
    expect(mitFoto).not.toContain('Testschlüssel auf hellem Grund');

    const mitRegister = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="16/10" sizes={SIZES} />);
    expect(mitRegister).toContain('alt="Testschlüssel auf hellem Grund"');
    expect(mitRegister).not.toContain('aria-hidden="true"');

    const platzhalter = renderToStaticMarkup(<Bildrahmen bildId="FEHLT" ratio="16/10" sizes={SIZES} />);
    expect(platzhalter).not.toContain('<img');
  });

  it('setzt sizes immer an next/image', () => {
    for (const html of [
      renderToStaticMarkup(<Bildrahmen foto={foto} ratio="4/3" sizes="50vw" />),
      renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="4/3" sizes="50vw" />),
    ]) {
      expect(html).toContain('sizes=');
    }
    expect(renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="4/3" sizes="50vw" />)).toContain('50vw');
  });

  it('lcp nur mit eager und fetchPriority high, sonst lazy, nie priority', () => {
    const lcp = renderToStaticMarkup(<Bildrahmen foto={foto} ratio="16/9" sizes={SIZES} lcp />);
    expect(lcp).toContain('loading="eager"');
    expect(lcp).toContain('fetchPriority="high"');

    const normal = renderToStaticMarkup(<Bildrahmen foto={foto} ratio="16/9" sizes={SIZES} />);
    expect(normal).toContain('loading="lazy"');
    expect(normal).not.toContain('fetchPriority');
    expect(normal).not.toContain('priority');
  });

  it('blur-Platzhalter nur bei cover, und Szenen füllen mit object-cover, Freisteller mit object-contain', () => {
    const cover = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="1/1" sizes={SIZES} einpassen="cover" />);
    expect(cover).toContain('object-cover');
    expect(cover).toContain('data:image/webp;base64,AA');
    const contain = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="1/1" sizes={SIZES} einpassen="contain" />);
    expect(contain).toContain('object-contain');
    expect(contain).not.toContain('object-cover');
    expect(contain).not.toContain('data:image/webp;base64,AA');
  });

  it('ohne Angabe passt der Rahmen Freisteller (A, K, F, DE-01 bis DE-10) ein und füllt Szenen; eine Angabe hat Vorrang', () => {
    for (const id of ['A01', 'K07', 'K21', 'F06', 'DE-01', 'DE-09', 'DE-10']) expect(istFreisteller(id), id).toBe(true);
    for (const id of ['DE-11', 'DE-H1', 'H01', 'L05', 'C02', 'R11', 'B01', 'E03', 'K7', 'K070', '', undefined]) {
      expect(istFreisteller(id), String(id)).toBe(false);
    }
    const freisteller = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="4/3" sizes={SIZES} />);
    expect(freisteller).toContain('object-contain mix-blend-multiply');
    expect(freisteller).not.toContain('object-cover');
    const szene = renderToStaticMarkup(<Bildrahmen bildId="L99" ratio="16/9" sizes={SIZES} />);
    expect(szene).toContain('object-cover');
    expect(szene).not.toContain('object-contain');
    const ausdruecklich = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="4/3" sizes={SIZES} einpassen="cover" />);
    expect(ausdruecklich).toContain('object-cover');
    expect(ausdruecklich).not.toContain('mix-blend-multiply');
  });

  it('Szene ohne Unschärfe-Platzhalter im Import: Bild ohne blur und ohne Fehler', () => {
    const html = renderToStaticMarkup(<Bildrahmen bildId="L99" ratio="16/9" sizes={SIZES} einpassen="cover" />);
    expect(html).toContain('alt="Testszene im Flur"');
    expect(html).toContain('object-cover');
    expect(html).not.toContain('data:image');
    expect(html).not.toContain('blur');
  });

  it('Freisteller aus dem Register gehen per mix-blend-multiply in der getönten Fläche auf, Szenen und Echtfotos nicht (Dokument 17, 5.4)', () => {
    const freisteller = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="4/3" sizes={SIZES} einpassen="contain" />);
    expect(freisteller).toMatch(/<img[^>]*class="[^"]*\bobject-contain mix-blend-multiply\b/);
    // Erzwungene Farben (dunkle Kontrastthemen): normal mischen, sonst bleibt auf schwarzer Fläche nur Schwarz (A-137)
    expect(freisteller).toMatch(/<img[^>]*class="[^"]*\bmix-blend-multiply forced-colors:mix-blend-normal\b/);
    const szene = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="4/3" sizes={SIZES} einpassen="cover" />);
    expect(szene).not.toContain('mix-blend-multiply');
    const echtfoto = renderToStaticMarkup(<Bildrahmen foto={foto} ratio="1/1" sizes={SIZES} einpassen="contain" />);
    expect(echtfoto).not.toContain('mix-blend-multiply');
  });

  it('Radius bild gibt rounded-bild, keiner keine Rundung, Seitenverhältnis wie angegeben', () => {
    const bild = renderToStaticMarkup(<Bildrahmen ratio="16/9" sizes={SIZES} />);
    expect(bild).toContain('rounded-bild');
    expect(bild).toContain('aspect-video');
    expect(bild).toContain('w-full');
    expect(bild).toContain('overflow-hidden');
    const keiner = renderToStaticMarkup(<Bildrahmen ratio="8/3" sizes={SIZES} radius="keiner" />);
    expect(keiner).not.toContain('rounded-bild');
    expect(keiner).toContain('aspect-8/3');
  });

  it('Platzhalter: Fläche bg-surface-muted, Glyphe 32 px in text-foreground-subtle, ganz aria-hidden, ohne Alt-Text', () => {
    const html = renderToStaticMarkup(<Bildrahmen ratio="15/26" sizes={SIZES} />);
    expect(html).toMatch(/^<div aria-hidden="true" class="[^"]*bg-surface-muted[^"]*aspect-15\/26[^"]*">/);
    expect(html).toContain('width="32"');
    expect(html).toContain('text-foreground-subtle');
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain('alt=');
    expect(html).not.toMatch(/role="img"/);
    // Haarlinie innen: Die Fläche bleibt auf getöntem Grund sichtbar.
    expect(html).toMatch(/^<div aria-hidden="true" class="[^"]*\bring-1 ring-inset ring-border\b/);
  });

  it('Platzhalter nennt die fehlende Bild-ID für Prüfungen (data-bild-id), ohne ID kein Attribut', () => {
    const mitId = renderToStaticMarkup(<Bildrahmen bildId="ZZ99" ratio="4/3" sizes={SIZES} />);
    expect(mitId).toMatch(/^<div aria-hidden="true" class="[^"]*" data-bild-id="ZZ99">/);
    const ohneId = renderToStaticMarkup(<Bildrahmen ratio="4/3" sizes={SIZES} />);
    expect(ohneId).not.toContain('data-bild-id');
  });

  it('Symbolbild: Zeile nur bei kaufweg und symbolbild, nie bei Echtfotos, nie beim Platzhalter', () => {
    const mitZeile = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="1/1" sizes={SIZES} kaufweg />);
    expect(mitZeile).toContain('<figure');
    expect(mitZeile).toContain('<figcaption class="mt-2 text-caption text-foreground-muted">Symbolbild</figcaption>');

    const ohneKaufweg = renderToStaticMarkup(<Bildrahmen bildId="K07" ratio="1/1" sizes={SIZES} />);
    expect(ohneKaufweg).not.toContain('Symbolbild');

    const echtfoto = renderToStaticMarkup(<Bildrahmen foto={foto} ratio="1/1" sizes={SIZES} kaufweg />);
    expect(echtfoto).not.toContain('Symbolbild');

    const platzhalter = renderToStaticMarkup(<Bildrahmen bildId="FEHLT" ratio="1/1" sizes={SIZES} kaufweg />);
    expect(platzhalter).not.toContain('Symbolbild');
    expect(platzhalter).not.toContain('<figure');
  });

  it('importiert weder FachIcon, BereichIcon, ImagePlaceholder noch Generatorgrafiken', () => {
    const quelltext = readFileSync(new URL('./bildrahmen.tsx', import.meta.url), 'utf8');
    for (const verboten of ['fach-icon', 'bereich-icon', 'image-placeholder', 'bild-flaeche', 'generators', 'FachIcon', 'BereichIcon', 'ImagePlaceholder']) {
      expect(quelltext).not.toContain(verboten);
    }
  });
});
