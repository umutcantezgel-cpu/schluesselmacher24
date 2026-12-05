import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { OptionCard } from './option-card';

const keinHandler = () => {};

function karte(props: Partial<Parameters<typeof OptionCard>[0]> = {}): string {
  return renderToStaticMarkup(
    <OptionCard name="art" value="a" checked={false} onSelect={keinHandler} title="Titel" {...props} />,
  );
}

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('OptionCard', () => {
  it('ist ohne Angabe eine einzeln gerahmte Karte mit 1 px Kontur input und Fokusring außen', () => {
    const html = karte();
    expect(html).toMatch(/^<div class="relative rounded-feld min-h-14 /);
    expect(html).toContain('border border-input bg-surface');
    expect(html).toContain('zeiger:hover:border-foreground-muted');
    expect(html).toContain('fokus-innen:ring-offset-2');
    expect(html).toContain('flex min-h-touch cursor-pointer items-start gap-3 px-4 py-3');
    expect(html).not.toContain('rounded-lg');
  });

  it('zeigt gewählt 2 px Akzent auf accent-soft und gleicht den Innenabstand aus', () => {
    const html = karte({ checked: true });
    const karten = klassen(html);
    expect(karten).toContain('border-2');
    expect(karten).toContain('border-accent');
    expect(karten).toContain('bg-accent-soft');
    expect(karten).not.toContain('border-input');
    expect(html).toContain('px-[15px] py-[11px]');
  });

  it('zeigt ungewählt weder Akzentrand noch Akzentfläche', () => {
    const karten = klassen(karte());
    expect(karten).not.toContain('border-accent');
    expect(karten).not.toContain('bg-accent-soft');
    expect(karten).not.toContain('border-2');
  });

  it('zeigt das Auswahl-Kästchen 24 × 24 in einer Trefferfläche von mindestens 44 px', () => {
    const html = karte();
    expect(html).toContain('min-h-touch');
    const kaestchen = /<span aria-hidden="true" class="([^"]*)"/.exec(html) ?? /<span aria-hidden class="([^"]*)"/.exec(html);
    expect(kaestchen).not.toBeNull();
    expect(kaestchen![1].split(' ')).toEqual(expect.arrayContaining(['h-6', 'w-6']));
    expect(kaestchen![1].split(' ')).not.toContain('h-5');
  });

  it('zeigt das gewählte Kästchen in Akzent mit Haken 16 px', () => {
    const html = karte({ checked: true });
    const kaestchen = /<span aria-hidden="true" class="([^"]*)"[^>]*>(.*?)<\/span>/.exec(html);
    expect(kaestchen).not.toBeNull();
    expect(kaestchen![1].split(' ')).toEqual(expect.arrayContaining(['border-accent', 'bg-accent', 'text-accent-foreground']));
    expect(kaestchen![2]).toMatch(/<svg[^>]*width="16"/);
    expect(karte().match(/text-accent-foreground/)).toBeNull();
  });

  it('zeigt als Listenzeile Wahl und Fokus innen, ohne eigenen Rahmen', () => {
    const gewaehlt = karte({ zeile: true, checked: true });
    expect(gewaehlt).not.toContain('rounded-lg');
    expect(gewaehlt).not.toContain('rounded-feld');
    expect(gewaehlt).toContain('ring-inset ring-accent');
    expect(gewaehlt).toContain('fokus-innen:ring-inset');
    expect(gewaehlt).toContain('px-4 py-3');
    expect(karte({ zeile: true })).toContain('hover:bg-surface-muted');
  });

  it('setzt die Zeichnung rechts oder als eigene Reihe über den Titel', () => {
    const rechts = karte({ bild: <svg data-test="bild" /> });
    expect(rechts).toContain('w-24 shrink-0 self-center');
    expect(rechts).not.toContain('order-first');

    const oben = karte({ bild: <svg data-test="bild" />, bildLage: 'oben' });
    expect(oben).toContain('order-first block basis-full pl-8');
    expect(oben).toContain('flex-wrap');
    expect(oben).not.toContain('self-center');
    expect(oben.match(/data-test="bild"/g)).toHaveLength(1);
  });

  it('hält den Zusatz als rechte Spalte ohne Umbruch zusammen', () => {
    const spalte = karte({ meta: '0,00 €', metaSpalte: true });
    expect(spalte).toContain('flex items-baseline justify-between');
    expect(spalte).toContain('shrink-0 whitespace-nowrap');
    expect(karte({ meta: '0,00 €' })).toContain('flex flex-wrap items-center gap-x-2 gap-y-1');
  });
});
