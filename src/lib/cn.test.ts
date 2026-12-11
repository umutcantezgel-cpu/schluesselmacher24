import { describe, expect, it } from 'vitest';

import { cn } from './cn';

/** Klassen als Menge, damit die Reihenfolge keine Rolle spielt. */
const klassen = (wert: string) => new Set(wert.split(/\s+/).filter(Boolean));

describe('cn – eigene Skalen des Designsystems', () => {
  it('behält Schriftgröße und Textfarbe nebeneinander', () => {
    for (const groesse of ['caption', 'small', 'body', 'eingabe', 'lead', 'title-sm', 'title', 'headline', 'seitentitel', 'display', 'wortmarke']) {
      const ergebnis = klassen(cn(`text-${groesse}`, 'text-foreground-muted'));
      expect(ergebnis, groesse).toEqual(new Set([`text-${groesse}`, 'text-foreground-muted']));
    }
  });

  it('löst Konflikte zwischen Schriftgrößen zugunsten der letzten Klasse', () => {
    expect(cn('text-small', 'text-title')).toBe('text-title');
    expect(cn('text-sm', 'text-body')).toBe('text-body');
    expect(cn('text-display', 'md:text-headline')).toBe('text-display md:text-headline');
    expect(cn('text-headline', 'text-seitentitel')).toBe('text-seitentitel');
  });

  it('löst Konflikte bei Schatten, Ebenen, Dauern, Kurven und Mindesthöhen', () => {
    expect(cn('shadow-md', 'shadow-raised')).toBe('shadow-raised');
    expect(cn('z-header', 'z-overlay')).toBe('z-overlay');
    expect(cn('duration-150', 'duration-quick')).toBe('duration-quick');
    expect(cn('ease-out', 'ease-enter')).toBe('ease-enter');
    expect(cn('min-h-touch', 'min-h-touch-lg')).toBe('min-h-touch-lg');
    expect(cn('min-w-0', 'min-w-touch')).toBe('min-w-touch');
  });

  it('kennt Abstände, Breiten und Sperrung des Systems', () => {
    expect(cn('py-14', 'py-section')).toBe('py-section');
    expect(cn('gap-4', 'gap-gutter')).toBe('gap-gutter');
    expect(cn('max-w-2xl', 'max-w-measure')).toBe('max-w-measure');
    expect(cn('tracking-wider', 'tracking-label')).toBe('tracking-label');
    expect(cn('border-2', 'border-strich')).toBe('border-strich');
    expect(klassen(cn('border-strich', 'border-border'))).toEqual(new Set(['border-strich', 'border-border']));
    expect(cn('pb-8', 'pb-section-unten')).toBe('pb-section-unten');
    expect(cn('pt-4', 'pt-kopf-kompakt')).toBe('pt-kopf-kompakt');
  });

  it('kennt die Radien des Fusionslaufs (Karte, Bild, Knopf, Feld)', () => {
    expect(cn('rounded-lg', 'rounded-karte')).toBe('rounded-karte');
    expect(cn('rounded-karte', 'rounded-bild')).toBe('rounded-bild');
    expect(cn('rounded-md', 'rounded-knopf')).toBe('rounded-knopf');
    expect(cn('rounded-feld', 'rounded-none')).toBe('rounded-none');
    expect(klassen(cn('rounded-karte', 'text-seitentitel', 'text-foreground'))).toEqual(
      new Set(['rounded-karte', 'text-seitentitel', 'text-foreground']),
    );
  });

  it('lässt Farbe und Schatten, Größe und Gewicht unabhängig', () => {
    expect(klassen(cn('shadow-raised', 'text-primary', 'font-semibold', 'text-small'))).toEqual(
      new Set(['shadow-raised', 'text-primary', 'font-semibold', 'text-small']),
    );
  });

  it('führt Spaltenraster nach verfügbarer Breite mit festen Spalten zusammen', () => {
    expect(cn('grid-cols-2', 'grid-cols-kacheln')).toBe('grid-cols-kacheln');
    expect(cn('grid-cols-kacheln', 'gap-3')).toBe('grid-cols-kacheln gap-3');
    expect(cn('w-full', 'w-tipp')).toBe('w-tipp');
    expect(cn('w-tipp', 'max-w-measure')).toBe('w-tipp max-w-measure');
  });

  it('verhält sich für bekannte Tailwind-Klassen wie bisher', () => {
    expect(cn('px-2 py-1', 'p-3')).toBe('p-3');
    expect(cn('bg-primary', false, undefined, 'hover:bg-primary-hover')).toBe('bg-primary hover:bg-primary-hover');
  });
});
