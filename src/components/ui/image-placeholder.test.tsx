import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { mitFoto } from '@/components/ui/bildstelle';
import type { ImageSlot } from '@/lib/types';

import { KompaktBild } from './bild-flaeche';
import { ImagePlaceholder } from './image-placeholder';
import { KopfBildstelle } from './kopf-bildstelle';

const zeichne = (slot: ImageSlot, compact = false) => renderToStaticMarkup(<ImagePlaceholder slot={slot} compact={compact} />);

describe('ImagePlaceholder – Rangfolge ohne Foto', () => {
  it('zeigt einen ausdrücklich gesetzten Generator', () => {
    const html = zeichne({ motif: 'Beliebig', ratio: '4/3', visual: { generator: 'zylinder-mass', params: { bauform: 'knauf' } } });
    expect(html).toContain('viewBox="0 0 480 270"');
    expect(html).toContain('role="img"');
    expect(html).toContain('aspect-4/3');
  });

  it('wählt ohne Generator eine Fachgrafik nach dem Motiv', () => {
    const html = zeichne({ motif: 'Schemazeichnung Zentralschlossanlage', ratio: '16/9' });
    expect(html).toContain('<title>Schließplan Zentralschlossanlage</title>');
    expect(html).toContain('aspect-video');
  });

  it('nutzt den sachlichen Titel des Generators, nie das Fotomotiv', () => {
    const html = zeichne({ motif: 'Werkstattfoto: Schlüsselfräse', ratio: '4/3' });
    expect(html).not.toContain('Werkstattfoto');
    expect(html).toContain('<title>Schlüsselprofil mit 6 Einschnitten wird gefräst</title>');
  });

  it('zeigt ohne passende Grafik ein dekoratives Fach-Icon', () => {
    const html = zeichne({ motif: 'Teamfoto am Empfang', ratio: '1/1' });
    expect(html).toMatch(/^<div aria-hidden="true"/);
    expect(html).toContain('data-sm24-icon=""');
  });

  it('zeigt unter 640 px die schmale Fassung, wo der Generator eine hat', () => {
    const html = zeichne({ motif: 'Beliebig', ratio: '4/3', visual: { generator: 'zylinder-mass', params: { aussen: 35 } } });
    expect(html.match(/<svg/g)).toHaveLength(2);
    expect(html).toMatch(/<svg[^>]*viewBox="0 0 300 220"[^>]*class="[^"]*sm:hidden/);
    expect(html).toMatch(/<svg[^>]*viewBox="0 0 480 270"[^>]*class="[^"]*hidden sm:block/);
    // Alt: Schließplan als Beispiel ohne schmales Format; seit E4-GRAFIKER-09 hat er eines.
    const ohne = zeichne({ motif: 'Beliebig', ratio: '4/3', visual: { generator: 'profilschnitt', params: {} } });
    expect(ohne.match(/<svg/g)).toHaveLength(1);
  });

  it('lässt das Fach-Icon mit der Fläche wachsen, in kleinen Flächen nicht', () => {
    const gross = zeichne({ motif: 'Anwendungsfoto: Alarmtechnik', ratio: '4/3' });
    expect(gross).toContain('w-1/4');
    expect(gross).toContain('max-w-40');
    const klein = zeichne({ motif: 'Anwendungsfoto: Alarmtechnik', ratio: '4/3' }, true);
    expect(klein).not.toContain('w-1/4');
  });

  it('zeigt in kleinen Flächen immer ein Fach-Icon', () => {
    const html = zeichne({ motif: 'Schemazeichnung Zentralschlossanlage', ratio: '1/1' }, true);
    expect(html).not.toContain('role="img"');
    expect(html).toContain('width="32"');
  });

  it('enthält keine sichtbaren Platzhaltertexte', () => {
    for (const motif of ['Werkstattfoto', 'Teamfoto', 'Produktfoto Zylinder', '']) {
      const html = zeichne({ motif, ratio: '4/3', note: 'Hinweis für die Redaktion' });
      expect(html).not.toMatch(/Bild folgt|Bildplatzhalter|Hinweis für die Redaktion/);
    }
  });
});

describe('ImagePlaceholder – Ausschnitt für kleine Breiten', () => {
  const ausschnitt = { x: 140, y: 98, breite: 320, hoehe: 140, vollBreite: 480, vollHoehe: 360 };
  const grafik: ImageSlot = { motif: 'Beliebig', ratio: '4/3', visual: { generator: 'profilschnitt', params: {} } };

  it('setzt Klasse und Variablen und behält das Seitenverhältnis für breite Flächen', () => {
    const html = renderToStaticMarkup(<ImagePlaceholder slot={grafik} ausschnitt={ausschnitt} />);
    expect(html).toContain('sm24-ausschnitt');
    expect(html).toContain('aspect-4/3');
    expect(html).toContain('--aus-x:140;--aus-y:98;--aus-w:320;--aus-h:140;--voll-w:480;--voll-h:360');
  });

  it('wirkt nur auf Fachgrafiken, nicht auf Fach-Icons', () => {
    const icon = renderToStaticMarkup(
      <ImagePlaceholder slot={{ motif: 'Teamfoto', ratio: '4/3' }} compact ausschnitt={ausschnitt} />,
    );
    expect(icon).not.toContain('sm24-ausschnitt');
    expect(icon).not.toContain('--aus-x');
  });

  it('nimmt für Generatoren mit schmalem Format die schmale Fassung statt des Ausschnitts', () => {
    const plan: ImageSlot = { motif: 'Beliebig', ratio: '4/3', visual: { generator: 'schliessplan', params: { system: 'generalhaupt' } } };
    const html = renderToStaticMarkup(<ImagePlaceholder slot={plan} ausschnitt={ausschnitt} />);
    expect(html).not.toContain('sm24-ausschnitt');
    expect(html.match(/<svg/g)).toHaveLength(2);
    expect(html).toMatch(/<svg[^>]*class="[^"]*sm:hidden/);
  });

  it('ändert ohne Ausschnitt nichts am Markup', () => {
    const html = renderToStaticMarkup(<ImagePlaceholder slot={grafik} />);
    expect(html).not.toContain('sm24-ausschnitt');
    expect(html).not.toContain('--aus-x');
    expect(html).toMatch(/^<div class="[^"]*"><svg/);
  });
});

describe('ImagePlaceholder – Foto aus dem Admin (FA-INHALT-04)', () => {
  const foto = { url: '/api/medien/file/testbild-einfarbig.png', alt: 'Erfundenes Testbild, einfarbig grau', width: 960, height: 720 };
  const zeichnung: ImageSlot = {
    stelle: 'startseite-kopf',
    motif: 'Werkstattfoto: Schlüsselfräse',
    ratio: '4/3',
    visual: { generator: 'profilschnitt', params: {} },
  };

  it('ohne Foto die Zeichnung, mit Foto aus dem Global „Bildstellen“ das Foto mit seinem Alternativtext', () => {
    expect(zeichne(mitFoto(zeichnung, {}))).toContain('<svg');
    const html = zeichne(mitFoto(zeichnung, { 'startseite-kopf': foto }));
    expect(html).not.toContain('<svg');
    expect(html).toContain('alt="Erfundenes Testbild, einfarbig grau"');
    expect(html).toContain('aspect-4/3');
    // next/image: Größen über srcSet, Auslieferung über die Bildoptimierung (WebP), nur der eigene Pfad.
    expect(html).toContain('/_next/image?url=%2Fapi%2Fmedien%2Ffile%2Ftestbild-einfarbig.png');
    expect(html).toContain('srcSet=');
    expect(html).toContain('sizes="(min-width: 1024px) 50vw, 100vw"');
  });

  it('unterhalb des ersten Bildschirms lädt der Browser erst beim Scrollen', () => {
    const html = zeichne({ ...zeichnung, bild: foto });
    expect(html).toContain('loading="lazy"');
    expect(html).not.toMatch(/fetchPriority/i);
  });

  it('im Kopf der Seite (KopfBildstelle) lädt das Foto sofort und mit hoher Priorität', () => {
    const html = renderToStaticMarkup(<KopfBildstelle slot={{ ...zeichnung, bild: foto }} sizes="(min-width: 1024px) 40vw, 100vw" />);
    expect(html).toMatch(/<img[^>]*fetchPriority="high"/);
    expect(html).toMatch(/<img[^>]*loading="eager"/);
    expect(html).not.toContain('loading="lazy"');
    expect(html).toContain('alt="Erfundenes Testbild, einfarbig grau"');
    expect(html).toContain('sizes="(min-width: 1024px) 40vw, 100vw"');
    // Dieselbe Fläche wie jedes andere Foto: festes Seitenverhältnis, gleiche Rahmung.
    const flaeche = (h: string) => h.match(/<div class="([^"]*)"/)?.[1];
    expect(flaeche(html)).toBe(flaeche(zeichne({ ...zeichnung, bild: foto })));
  });

  it('KopfBildstelle ohne Foto zeigt genau dasselbe wie ImagePlaceholder', () => {
    const ausschnitt = { x: 140, y: 98, breite: 320, hoehe: 140, vollBreite: 480, vollHoehe: 360 };
    expect(renderToStaticMarkup(<KopfBildstelle slot={zeichnung} frei ausschnitt={ausschnitt} className="x" />)).toBe(
      renderToStaticMarkup(<ImagePlaceholder slot={zeichnung} frei ausschnitt={ausschnitt} className="x" />),
    );
  });

  it('die kompakte Fläche (Infokasten, Warenkorb) zeigt das Foto in der gewünschten Größe', () => {
    const html = renderToStaticMarkup(<KompaktBild slot={{ ...zeichnung, bild: foto }} sizes="9rem" />);
    expect(html).toContain('sizes="9rem"');
    expect(html).toContain('loading="lazy"');
  });
});
