import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Alert } from './alert';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('Alert', () => {
  it('ist ohne Angabe ein ruhiger Hinweis', () => {
    const html = renderToStaticMarkup(<Alert title="Hinweis">Text</Alert>);
    expect(html).toMatch(/^<div[^>]*role="note"/);
    expect(html).toContain('<p class="mb-1 font-bold">Hinweis</p>');
  });

  it('übernimmt die Rolle für Fehler und Rückmeldungen', () => {
    expect(renderToStaticMarkup(<Alert role="alert" tone="warning">Fehler</Alert>)).toMatch(/^<div[^>]*role="alert"/);
    expect(renderToStaticMarkup(<Alert role="status" tone="success">Gespeichert</Alert>)).toMatch(/^<div[^>]*role="status"/);
  });

  it('zeigt je Ton ein dekoratives Glyph und rundet mit rounded-feld', () => {
    for (const tone of ['info', 'success', 'warning', 'danger', 'legal'] as const) {
      const html = renderToStaticMarkup(<Alert tone={tone}>x</Alert>);
      expect(html, tone).toContain('aria-hidden="true"');
      expect(klassen(html), tone).toContain('rounded-feld');
    }
  });

  describe('Ton nachweis (Berechtigungsnachweis, R13)', () => {
    it('zeichnet die Fläche mit linkem 4-px-Balken in Markenfarbe und ohne Rahmen', () => {
      const k = klassen(renderToStaticMarkup(<Alert tone="nachweis" title="Nachweis">x</Alert>));
      expect(k).toContain('bg-surface-muted');
      expect(k).toContain('border-l-4');
      expect(k).toContain('border-accent');
      expect(k).toContain('rounded-feld');
      expect(k).toContain('px-5');
      expect(k).toContain('py-4');
      expect(k).not.toContain('border-border');
    });

    it('zeigt das Glyph info in Akzentfarbe und setzt Titel und Text in 17 px', () => {
      const html = renderToStaticMarkup(<Alert tone="nachweis" title="Nachweis">Ausweis</Alert>);
      expect(html).toContain('aria-hidden="true"');
      expect(html).toContain('text-accent');
      expect(html).toContain('<p class="text-body font-bold leading-6">Nachweis</p>');
      expect(html).toContain('leading-[27px]');
      expect(html).toContain('Ausweis');
    });

    it('übernimmt Rolle und Inhalt des Aufrufers unverändert', () => {
      const html = renderToStaticMarkup(<Alert tone="nachweis" role="status">Ausweis und Fahrzeugschein</Alert>);
      expect(html).toMatch(/^<div[^>]*role="status"/);
      expect(html).toContain('Ausweis und Fahrzeugschein');
    });
  });
});
