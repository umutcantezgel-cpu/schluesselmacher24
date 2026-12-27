import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

/*
 * E-18: Ab 1024 px sind die Schwebeknöpfe kompakt (44 px, 12 px vom rechten Rand) und die Seiten halten rechts
 * 36 px frei. Der Inhalt endet dann 64 px vor dem Rand, der Knopf beginnt 56 px vor dem Rand: 8 px Abstand.
 * Sobald neben der zentrierten Seite von selbst genug Platz ist (ab 1368 px, Shop und breite Seiten ab 1528 px), entfällt
 * die Reserve und der Inhalt steht auf der Mittelachse (A-197). Der Test prüft die Regeln in globals.css und rechnet die
 * Lage bei den Breiten nach, die der Browser-Lauf nennt, dazu an den beiden Umschaltpunkten.
 */
const CSS = readFileSync(path.join(process.cwd(), 'src/app/(site)/globals.css'), 'utf8');

const KNOPF_BREITE = 44; // 2.75rem
const KNOPF_RAND = 12; // 0.75rem
const SEITEN_RAND = 28; // --rand-seite 1.75rem
const RESERVE = 36; // 2.25rem
/** Ab hier steht die Seite ohne Reserve mittig, je Höchstbreite der Seite. */
const MITTIG_AB: Record<number, number> = { 1280: 1368, 1440: 1528 };

describe('Schwebeknöpfe: Platz neben dem Inhalt ab 1024 px (E-18)', () => {
  it('macht die Knöpfe ab 1024 px kompakt und setzt sie 12 px vom Rand', () => {
    expect(CSS).toMatch(/@media \(min-width: 1024px\) \{\s*:root \{\s*--schwebe-groesse: 2\.75rem;\s*\}\s*\.sm24-schwebend \{\s*right: calc\(0\.75rem \+ env\(safe-area-inset-right\)\);/);
  });

  it('hält die Seitenbreite ab 1024 px rechts 36 px frei', () => {
    expect(CSS).toMatch(
      /@media \(min-width: 1024px\) \{\s*\.shell,\s*\.shell-shop,\s*\.shell-wide \{\s*padding-right: calc\(var\(--rand-seite\) \+ 2\.25rem\);/,
    );
  });

  it('lässt die Knöpfe über die Größenvariable wachsen, nicht über feste Klassen', () => {
    expect(CSS).toMatch(/\.sm24-schwebend \{\s*position: fixed;\s*width: var\(--schwebe-groesse\);\s*height: var\(--schwebe-groesse\);/);
  });

  it('stellt die Seite mittig, sobald der Knopf daneben Platz hat', () => {
    expect(CSS).toMatch(/@media \(min-width: 1368px\) \{\s*\.shell \{\s*padding-right: var\(--rand-seite\);/);
    expect(CSS).toMatch(/@media \(min-width: 1528px\) \{\s*\.shell-shop,\s*\.shell-wide \{\s*padding-right: var\(--rand-seite\);/);
  });

  it.each([
    [1024, 1280],
    [1180, 1280],
    [1280, 1280],
    [1366, 1280],
    [1367, 1280],
    [1368, 1280],
    [1440, 1280],
    [1440, 1440],
    [1527, 1440],
    [1528, 1440],
    [1600, 1440],
  ])('lässt bei %i px (Seitenbreite %i px) zwischen Inhalt und Knopf mindestens 8 px frei', (breite, maximum) => {
    // Der Inhalt ist zentriert, höchstens so breit wie das Maximum; rechts bleiben der Rand und bis zum Umschaltpunkt die Reserve frei.
    const inhaltRechts = (breite + Math.min(breite, maximum)) / 2 - SEITEN_RAND - (breite < MITTIG_AB[maximum] ? RESERVE : 0);
    const knopfLinks = breite - KNOPF_RAND - KNOPF_BREITE;
    expect(knopfLinks - inhaltRechts).toBeGreaterThanOrEqual(8);
  });
});
