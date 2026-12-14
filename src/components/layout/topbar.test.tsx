import { readFileSync } from 'node:fs';
import path from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ERREICHBARKEIT_STANDARD } from '@/lib/erreichbarkeit';

import { Topbar } from './topbar';

/* Erfundene Testdaten (G4): Nummer und gepflegter Wortlaut sind ausgedacht. */
const TELEFON = { anzeige: '01234 567890', href: 'tel:+491234567890' };
const { kernaussage, zeilen } = ERREICHBARKEIT_STANDARD;

const QUELLE = readFileSync(path.join(process.cwd(), 'src/components/layout/topbar.tsx'), 'utf8');

describe('Topbar (Dokument 07, Abschnitt 1; Dokument 11, Abschnitt 2)', () => {
  const html = renderToStaticMarkup(<Topbar kernaussage={kernaussage} zeilen={zeilen} telefon={TELEFON} />);

  it('ist ein benannter Bereich auf der dunklen Fläche und wird nicht gedruckt', () => {
    expect(html).toMatch(/^<div role="region" aria-label="Erreichbarkeit" data-nicht-drucken="" data-topbar="" class="flaeche-dunkel pt-safe">/);
  });

  it('nennt Kernaussage und alle Zeilen ungekürzt im Wortlaut der Einstellungen', () => {
    expect(html).toContain(`>${kernaussage}</p>`);
    for (const zeile of zeilen) expect(html).toContain(zeile);
    expect(html).not.toMatch(/truncate|line-clamp|text-ellipsis/);
  });

  it('übernimmt gepflegten Wortlaut statt fester Texte (R9)', () => {
    const anders = renderToStaticMarkup(
      <Topbar kernaussage="Am Telefon erreichbar" zeilen={['Testzeile eins', 'Testzeile zwei']} telefon={TELEFON} />,
    );
    expect(anders).toContain('Am Telefon erreichbar');
    expect(anders).toContain('Testzeile eins');
    expect(anders).toContain('Testzeile zwei');
    expect(anders).not.toContain(kernaussage);
    expect(QUELLE).not.toMatch(/24 Stunden|rund um die Uhr|Terminvereinbarung|tel:/);
  });

  it('mobil: eine Zeile 44 px, Telefonlink rechts mit Namen „Anrufen: <Nummer>“ und Zielgröße 44 px', () => {
    expect(html).toContain('class="shell flex h-11 items-center justify-between gap-4 text-caption font-semibold max-[359px]:px-4 lg:hidden"');
    expect(html).toContain(`<a href="${TELEFON.href}" aria-label="Anrufen: ${TELEFON.anzeige}"`);
    const link = html.match(/<a href="tel:[^"]*" aria-label="Anrufen:[^"]*" class="([^"]+)"/)?.[1] ?? '';
    expect(link.split(' ')).toEqual(expect.arrayContaining(['min-h-touch', 'tabular-nums', 'text-accent', 'zeiger:hover:underline']));
  });

  it('Desktop: drei Felder mit Trennlinien, 36 px, Glyphen 16 px ohne Ansage', () => {
    expect(html).toContain('class="shell hidden h-9 items-stretch divide-x divide-border text-caption font-semibold text-foreground lg:flex"');
    expect(html.match(/<li class="flex flex-auto items-center justify-center gap-2 whitespace-nowrap px-4">/g)).toHaveLength(1 + zeilen.length);
    const glyphen = html.match(/<svg[^>]*>/g) ?? [];
    expect(glyphen).toHaveLength(3);
    for (const glyphe of glyphen) {
      expect(glyphe).toContain('aria-hidden="true"');
      expect(glyphe).toContain('width="16"');
    }
  });

  it('Desktop: der Notdienst ist der Telefonlink; sein Name enthält den sichtbaren Text und die Nummer', () => {
    const link = html.match(/<a href="tel:[^"]*" class="inline-flex min-h-touch[^"]*">([\s\S]*?)<\/a>/);
    expect(link?.[1]).toContain(zeilen[0]);
    expect(link?.[1]).toContain(`<span class="sr-only">, anrufen: ${TELEFON.anzeige}</span>`);
  });

  it('ohne veröffentlichte Nummer entfällt der Telefonlink, der Wortlaut bleibt', () => {
    for (const telefon of [null, { anzeige: '01234 567890', href: null }]) {
      const ohne = renderToStaticMarkup(<Topbar kernaussage={kernaussage} zeilen={zeilen} telefon={telefon} />);
      expect(ohne).not.toContain('<a ');
      expect(ohne).not.toContain('Anrufen');
      expect(ohne).toContain(kernaussage);
      for (const zeile of zeilen) expect(ohne).toContain(zeile);
    }
  });

  it('nutzt nur Tokens: keine Handlungsfarbe, keine festen Farben, keine Schrift unter 14 px', () => {
    expect(QUELLE).not.toMatch(/-primary\b|#[0-9a-f]{3,6}\b|text-xs|text-\[/i);
  });
});
