import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';


const ROOT = process.cwd();
const lesen = (datei: string) => readFileSync(path.join(ROOT, datei), 'utf8');

/** Der Block „A-194 Kachel-Dämpfung“ aus globals.css, ohne Kommentarränder. */
function daempfungBlock(): string {
  const css = lesen('src/app/(site)/globals.css');
  const start = css.indexOf('/* A-194 Kachel-Dämpfung');
  const ende = css.indexOf('/* Ende A-194 Kachel-Dämpfung */');
  expect(start).toBeGreaterThan(-1);
  expect(ende).toBeGreaterThan(start);
  return css.slice(start, ende);
}

describe('Kachel-Dämpfung: Klassen am Raster', () => {
  it('trägt die Startseite das Kachelraster der Fahrzeuge; die Leistungen stehen als Verzeichnis (A-197)', () => {
    const seite = lesen('src/app/(site)/page.tsx');
    const raster = seite.match(/<ul className="kachel-raster [^"]*">/g) ?? [];
    expect(raster).toHaveLength(1);
    expect(seite).toMatch(/<Verzeichnis\b/);
  });

  it('trägt die Artikelansicht das Unterkategorien-Raster', () => {
    const ansicht = lesen('src/app/(site)/artikel/artikel-ansicht.tsx');
    const raster = ansicht.match(/<ul className="kachel-raster [^"]*">/g) ?? [];
    expect(raster).toHaveLength(1);
  });

  it('legt die Dämpfung nur auf die Bilder der übrigen Kacheln, nie auf Text oder das Raster selbst', () => {
    const block = daempfungBlock();
    expect(block).toMatch(/\.kachel-raster:has\(:hover\) > :not\(:hover\)[^{]* img \{/);
    expect(block).toMatch(/\.kachel-raster:has\(:focus-visible\) > :not\(:has\(:focus-visible\)\)[^{]* img \{/);
    // Jede Regel mit Deckkraft endet auf dem Bild: Titel und Hinweis behalten ihren Kontrast.
    const selektoren = [...block.matchAll(/([^{}]+)\{\s*opacity/g)].map((m) => m[1].trim());
    expect(selektoren).toHaveLength(2);
    for (const selektor of selektoren) expect(selektor.endsWith(' img')).toBe(true);
  });

  it('trägt der Intent-Hub keine Rasterklasse (er steht auf keiner Seite)', () => {
    expect(lesen('src/components/hub/intent-hub.tsx')).not.toContain('kachel-raster');
  });
});

describe('Kachel-Dämpfung: Zustände', () => {
  it('dämpft Zeiger nur bei feinem Zeiger (hover: hover, pointer: fine)', () => {
    const block = daempfungBlock();
    const media = block.indexOf('@media (hover: hover) and (pointer: fine)');
    const zeiger = block.indexOf('.kachel-raster:has(:hover)');
    expect(media).toBeGreaterThan(-1);
    expect(zeiger).toBeGreaterThan(media);
    // Die Zeigerregel steht im Block der Medienabfrage, die Fokusregel danach außerhalb davon.
    const fokus = block.indexOf('.kachel-raster:has(:focus-visible)');
    const vorFokus = block.slice(0, fokus);
    expect(vorFokus.split('{').length - vorFokus.split('}').length).toBe(0);
  });

  it('setzt beide Dämpfungen auf Deckkraft 0,55 und leicht entsättigt', () => {
    const block = daempfungBlock();
    const treffer = block.match(/opacity: 0\.55;\s*filter: saturate\(0\.6\);/g) ?? [];
    expect(treffer).toHaveLength(2);
  });

  it('kennt nur einen Übergang, und der hängt an Bewegung „an“ (ruhig ohne Übergang)', () => {
    const block = daempfungBlock();
    const uebergaenge = block.match(/transition\s*:/g) ?? [];
    expect(uebergaenge).toHaveLength(1);
    const regel = block.slice(0, block.indexOf('transition'));
    expect(regel.trimEnd().endsWith("html[data-bewegung='an'] .kachel-raster > * img {")).toBe(true);
  });

  it('nutzt die Tokens für Dauer und Kurve statt fester Werte', () => {
    const block = daempfungBlock();
    expect(block).toContain('var(--dauer-quick)');
    expect(block).toContain('var(--kurve-standard)');
  });
});
