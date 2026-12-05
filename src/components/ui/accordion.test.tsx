// @vitest-environment happy-dom
import { act } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { Accordion, type AccordionItem } from './accordion';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/** Erfundene Fragen (G4, R4): nur zum Prüfen der Bausteine. */
const fragen: AccordionItem[] = [
  { question: 'Erste Testfrage?', answer: 'Erste Testantwort.' },
  { question: 'Zweite Testfrage?', answer: 'Zweite Testantwort.' },
  { question: 'Dritte Testfrage?', answer: 'Dritte Testantwort.' },
];

function markup(items: AccordionItem[] = fragen, className?: string) {
  const html = renderToStaticMarkup(<Accordion items={items} className={className} />);
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Accordion (FAQ, Dokument 07 Abschnitt 16)', () => {
  it('rendert nichts ohne Fragen', () => {
    expect(renderToStaticMarkup(<Accordion items={[]} />)).toBe('');
  });

  it('setzt jede Frage als Überschrift Ebene 3 mit Schalter über die ganze Zeile', () => {
    const doc = markup();
    const ueberschriften = doc.querySelectorAll('h3');
    expect(ueberschriften).toHaveLength(3);
    ueberschriften.forEach((h3, i) => {
      const knopf = h3.querySelector('button');
      expect(knopf).not.toBeNull();
      expect(knopf?.getAttribute('type')).toBe('button');
      expect(knopf?.textContent).toContain(fragen[i].question);
      expect(knopf?.className).toContain('min-h-12');
      expect(knopf?.className).toContain('w-full');
      expect(knopf?.className).toContain('pr-[52px]');
      expect(knopf?.className).toContain('lg:pr-14');
      expect(knopf?.className).toContain('py-[18px]');
      expect(knopf?.className).toContain('lg:py-[22px]');
    });
  });

  it('verbindet Schalter und Antwort über aria-controls und id', () => {
    const doc = markup();
    doc.querySelectorAll('h3 button').forEach((knopf) => {
      const id = knopf.getAttribute('aria-controls');
      expect(id).toBeTruthy();
      expect(doc.getElementById(id ?? '')).not.toBeNull();
    });
  });

  it('öffnet nur die erste Frage im Ausgangszustand', () => {
    const doc = markup();
    const zustand = [...doc.querySelectorAll('h3 button')].map((k) => k.getAttribute('aria-expanded'));
    expect(zustand).toEqual(['true', 'false', 'false']);
    const panels = [...doc.querySelectorAll('h3 + div')];
    expect(panels[0].hasAttribute('hidden')).toBe(false);
    expect(panels[1].hasAttribute('hidden')).toBe(true);
  });

  it('zeigt Plus im Ruhezustand und Minus bei offener Frage, beide in Akzentfarbe', () => {
    const doc = markup();
    const kreise = [...doc.querySelectorAll('h3 button > span[aria-hidden="true"]')];
    expect(kreise).toHaveLength(3);
    expect(kreise[0].className).toContain('bg-accent-soft');
    expect(kreise[0].className).toContain('text-accent');
    expect(kreise[0].className).toContain('h-8');
    expect(kreise[0].className).toContain('w-8');
    // Erste Frage offen: Minus-Glyphe (ein einzelner Strich), andere: Plus (zwei Striche).
    expect(kreise[0].querySelectorAll('path')).toHaveLength(1);
    expect(kreise[1].querySelectorAll('path')).toHaveLength(2);
  });

  it('nutzt keine Kästen und keine Trennlinien mehr', () => {
    const html = renderToStaticMarkup(<Accordion items={fragen} />);
    expect(html).not.toContain('divide-y');
    expect(html).not.toContain('rounded-lg');
    expect(html).not.toContain('border-border');
    expect(html).not.toContain('bg-surface');
  });

  it('gibt Fragetext fett in Vordergrundfarbe und Antwort im Zeilenmaß aus', () => {
    const doc = markup();
    const frage = doc.querySelector('h3 button span');
    expect(frage?.className).toContain('font-bold');
    expect(frage?.className).toContain('text-foreground');
    expect(frage?.className).toContain('leading-6');
    const antwort = doc.querySelector('h3 + div');
    expect(antwort?.className).toContain('max-w-[68ch]');
    expect(antwort?.className).toContain('pb-[22px]');
    expect(antwort?.className).toContain('leading-[27px]');
    expect(antwort?.textContent).toContain('Erste Testantwort.');
  });

  it('übernimmt die Zusatzklasse des Aufrufers', () => {
    const doc = markup(fragen, 'mt-12');
    expect(doc.body.firstElementChild?.className).toBe('mt-12');
  });
});

describe('Accordion: Bedienung', () => {
  let behaelter: HTMLDivElement;

  beforeEach(() => {
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
  });

  afterEach(() => {
    behaelter.remove();
  });

  it('öffnet und schließt eine Frage per Klick', async () => {
    const wurzel = createRoot(behaelter);
    await act(async () => {
      wurzel.render(<Accordion items={fragen} />);
    });
    const knoepfe = () => [...behaelter.querySelectorAll('h3 button')] as HTMLButtonElement[];
    expect(knoepfe()[1].getAttribute('aria-expanded')).toBe('false');

    await act(async () => {
      knoepfe()[1].click();
    });
    expect(knoepfe()[1].getAttribute('aria-expanded')).toBe('true');
    expect(knoepfe()[0].getAttribute('aria-expanded')).toBe('false');

    await act(async () => {
      knoepfe()[1].click();
    });
    expect(knoepfe()[1].getAttribute('aria-expanded')).toBe('false');
    await act(async () => wurzel.unmount());
  });

  it('zeigt die beim Laden offene Antwort ohne Einblendung und blendet erst nach einem Klick über', async () => {
    // Die erste Antwort hängt nicht an der Einblendung des Abschnitts (kein Auftritt beim Scrollen).
    const start = markup();
    const erste = start.getElementById(start.querySelector('h3 button')!.getAttribute('aria-controls')!)!;
    expect(erste.hasAttribute('hidden')).toBe(false);
    expect(erste.className).not.toContain('sm24-fade');

    const wurzel = createRoot(behaelter);
    await act(async () => {
      wurzel.render(<Accordion items={fragen} />);
    });
    const knoepfe = () => [...behaelter.querySelectorAll('h3 button')] as HTMLButtonElement[];
    await act(async () => {
      knoepfe()[2].click();
    });
    const panel = behaelter.querySelector(`#${CSS.escape(knoepfe()[2].getAttribute('aria-controls')!)}`)!;
    expect(panel.hasAttribute('hidden')).toBe(false);
    expect(panel.className).toContain('sm24-fade');
    await act(async () => wurzel.unmount());
  });
});
