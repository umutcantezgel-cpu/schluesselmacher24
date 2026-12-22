import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { oklchZuHex } from '@/lib/visual/area-theme';

/* Das Root-Layout lässt sich wegen next/font nicht im Test laden — geprüft
 * wird der Quelltext, wie in canonical.test.ts. */

describe('Root-Layout', () => {
  /*
   * Metadaten werden flach zusammengeführt: Eine Seite ohne eigenes openGraph
   * erbt das ganze Objekt des Layouts. Eine og:url hier meldete auf jeder
   * Unterseite die Startseite als geteilte Adresse.
   */
  it('vererbt keine og:url an die Unterseiten', () => {
    const layout = readFileSync(path.join(__dirname, 'layout.tsx'), 'utf8');
    const openGraph = layout.match(/openGraph:\s*\{[^}]*\}/)?.[0];
    expect(openGraph).toContain("siteName: 'SCHLÜSSELMACHER24'");
    expect(openGraph).not.toMatch(/\burl\s*:/);
  });

  /* KERN 2.0, A-003: Schriften als Dateien im Projekt, keine Schrift aus der Liste S1. */
  it('lädt die Schriften lokal aus src/fonts und nicht von Google', () => {
    const layout = readFileSync(path.join(__dirname, 'layout.tsx'), 'utf8');
    expect(layout).not.toMatch(/next\/font\/google/);
    expect(layout).toMatch(/from '@\/fonts\/schriften'/);
    const schriften = readFileSync(path.join(process.cwd(), 'src/fonts/schriften.ts'), 'utf8');
    expect(schriften).toMatch(/from 'next\/font\/local'/);
    expect(schriften).not.toMatch(/\bInter\b/);
    /* Familienname = Name der Konstante, sonst zeigt die CSS-Variable ins Leere (Turbopack). */
    const familien = [...schriften.matchAll(/export const (\w+) = localFont\(\{[\s\S]*?prop: 'font-family', value: '(\w+)'/g)];
    expect(familien).toHaveLength(4);
    for (const [, name, familie] of familien) expect(familie, name).toBe(name.replace(/Erweitert$/, ''));
    for (const datei of schriften.matchAll(/'\.\/([a-z0-9-]+\.woff2)'/g)) {
      expect(existsSync(path.join(process.cwd(), 'src/fonts', datei[1])), datei[1]).toBe(true);
    }
  });

  it('nimmt als Farbe der Browserleiste den Seitenhintergrund (--background): Die Seite ist hell (A-078)', () => {
    const layout = readFileSync(path.join(__dirname, 'layout.tsx'), 'utf8');
    const css = readFileSync(path.join(__dirname, 'globals.css'), 'utf8');
    const hintergrund = css.match(/--background:\s*([^;]+);/)?.[1].trim() ?? '';
    expect(hintergrund).not.toBe('');
    /* Dokument 06, 2.2 (Fusionslauf A-092): Hintergrund Weiß wie sicher24 */
    expect(oklchZuHex(hintergrund)).toBe('#ffffff');
    expect(layout).toContain(`themeColor: '${oklchZuHex(hintergrund)}'`);
    /* Die Kopfzeile steht hell, nicht auf der dunklen Bühne; nicht fixiert, sie klebt auf allen Breiten und
       kehrt beim Hochscrollen zurück (Dokument 07, Abschnitt 2; Dokument 11, Abschnitt 3.2; A-107). */
    const kopf = readFileSync(path.join(process.cwd(), 'src/components/layout/site-header.tsx'), 'utf8');
    expect(kopf).not.toMatch(/\bbuehne\b/);
    expect(kopf).toMatch(/<header\s[^>]*className="sticky top-0 [^"]*z-header border-b border-border bg-surface"\s*>/);
    expect(kopf).not.toMatch(/<header\s[^>]*className="[^"]*\bfixed\b/);
  });

  /* Fusionslauf F2: Topbar vor dem Kopf, Kopf im Fluss, eine Warenkorb-Schublade, Menü ohne Fach-Icons. */
  it('setzt die Topbar vor den Kopf, den Kopf in den Fluss und die Warenkorb-Schublade genau einmal', () => {
    const layout = readFileSync(path.join(__dirname, 'layout.tsx'), 'utf8');
    const sprunglink = layout.indexOf('Zum Inhalt springen');
    const topbar = layout.indexOf('<Topbar ');
    const kopf = layout.indexOf('<SiteHeader ');
    const inhalt = layout.indexOf('<main id="inhalt"');
    expect(sprunglink).toBeGreaterThan(0);
    expect(topbar).toBeGreaterThan(sprunglink);
    expect(kopf).toBeGreaterThan(topbar);
    expect(inhalt).toBeGreaterThan(kopf);
    // `main` verliert den Abstand für den festen Kopf (Dokument 06, 12.4).
    expect(layout).toContain('<main id="inhalt" className="flex-1">');
    expect(layout).not.toMatch(/pt-header/);
    expect(layout.match(/<WarenkorbSchublade \/>/g)).toHaveLength(1);
    expect(layout).toMatch(/from '@\/components\/warenkorb\/warenkorb-schublade'/);
    // Das Menü ist reiner Text: keine Fach-Icons mehr für den Kopf.
    expect(layout).not.toMatch(/FachIcon|rubrikIcons/);
    // Erreichbarkeit und Telefon aus den Einstellungen, nichts fest im Code (R9).
    expect(layout).toContain('erreichbarkeit(settings)');
    expect(layout).toContain('<Topbar kernaussage={kernaussage} zeilen={zeilen} telefon={telefon} />');
    expect(layout).not.toMatch(/24 Stunden|rund um die Uhr|Terminvereinbarung/);
  });

  it('hält Fokus und Sprungziele frei vom Kopf: scroll-padding nach Dokument 06, 12.1', () => {
    const css = readFileSync(path.join(__dirname, 'globals.css'), 'utf8');
    expect(css).toMatch(/html \{[^}]*scroll-padding-top: calc\(var\(--kopf-kompakt\) \+ 1rem\);/);
    // Höhe des klebenden Kopfs: am Telefon Zeile 1 (4rem), ab 768 px die Kopfzeile (6rem), auch für Sprungziele.
    expect(css).toMatch(/--header-height: 4rem;/);
    expect(css).toMatch(/@media \(min-width: 768px\) \{\s*:root \{\s*--header-height: 6rem;\s*--kopf-kompakt: 6rem;/);
  });
});

describe('Root-Layout: Shop im Menü (A-110)', () => {
  /* Der Block „Shop“ liest dieselben Daten und Regeln wie /shop; fehlen sie, entfällt er. */
  it('zählt die Kategorien wie /shop und reicht sie an den Kopf weiter', () => {
    const layout = readFileSync(path.join(__dirname, 'layout.tsx'), 'utf8');
    expect(layout).toMatch(/getShopKategorien\(\)/);
    expect(layout).toMatch(/const haupt = sichtbar\.filter\(\(k\) => !k\.eltern\)/);
    expect(layout).toMatch(/anzahlJeKategorie\(alle, haupt, \{ codeprodukte: lines, artikel \}\)/);
    expect(layout).toMatch(/kategorieWeg\(kategorie, anzahl, /);
    // Zahl nur bei Produkten: Codeprodukte, Artikel und die Liste der Gehäuse und Ersatzteile; sonst null (keine „(0)“).
    expect(layout).toMatch(/istTeileliste\(kategorie\.ziel\)/);
    expect(layout).toMatch(/anzahl: zaehltProdukte \? anzahl : null/);
    expect(layout).toMatch(/console\.error\('\[kopf\] Shop-Menü nicht geladen, Block entfällt', error\);\s*return null;/);
    expect(layout).toContain('shop={shop}');
  });

  it('zeigt den Zugang zum Kundenkonto nur, wenn es das Konto gibt (E-14)', () => {
    expect(readFileSync(path.join(__dirname, 'layout.tsx'), 'utf8')).toContain('konto={kundenkontoVerfuegbar()}');
  });
});
