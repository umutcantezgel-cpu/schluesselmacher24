import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

/*
 * Grenze der Importe (A-160, Muster `src/components/tutorial/tutorial-grenze.test.ts`): Das Bildregister mit den
 * Daten aller Bilder (rund 87 KB Skript) bleibt auf dem Server. Was ein Client-Modul importiert, lädt der Browser
 * mit; erreicht ein Client-Modul der Startseite oder des Layouts das Register, lädt es jede dieser Seiten.
 */

const ziele = (quelle: string) =>
  [...quelle.matchAll(/^import\s+(?!type\s)[^;]*?from\s+'([^']+)'|import\(\s*'([^']+)'\s*\)/gm)].map((m) => m[1] ?? m[2]);

function aufloesen(datei: string, ziel: string): string | null {
  const basis = ziel.startsWith('@/') ? path.join('src', ziel.slice(2)) : ziel.startsWith('.') ? path.join(path.dirname(datei), ziel) : null;
  if (!basis) return null;
  for (const kandidat of [`${basis}.ts`, `${basis}.tsx`, path.join(basis, 'index.ts'), path.join(basis, 'index.tsx')]) {
    if (existsSync(kandidat)) return path.normalize(kandidat);
  }
  return null;
}

function erreichbar(start: string): Set<string> {
  const gesehen = new Set<string>();
  const offen = [path.normalize(start)];
  while (offen.length) {
    const datei = offen.pop()!;
    if (gesehen.has(datei)) continue;
    gesehen.add(datei);
    for (const ziel of ziele(readFileSync(datei, 'utf8'))) {
      const naechste = aufloesen(datei, ziel);
      if (naechste) offen.push(naechste);
    }
  }
  return gesehen;
}

const REGISTER = path.normalize('src/bilder/register.ts');
const istClient = (datei: string) => /^['"]use client['"]/m.test(readFileSync(datei, 'utf8'));

/** Client-Module, die ein Server-Einstieg einbindet: die Grenzen, an denen das Browser-Bündel beginnt. */
function clientGrenzen(einstieg: string): string[] {
  const gesehen = new Set<string>();
  const grenzen: string[] = [];
  const offen = [path.normalize(einstieg)];
  while (offen.length) {
    const datei = offen.pop()!;
    if (gesehen.has(datei)) continue;
    gesehen.add(datei);
    if (istClient(datei)) {
      grenzen.push(datei);
      continue;
    }
    for (const ziel of ziele(readFileSync(datei, 'utf8'))) {
      const naechste = aufloesen(datei, ziel);
      if (naechste) offen.push(naechste);
    }
  }
  return grenzen;
}

describe('Bildregister: Grenze der Importe', () => {
  it('Selbsttest: der Graph findet das Register hinter dem Bildrahmen', () => {
    expect(erreichbar('src/components/ui/bildrahmen.tsx').has(REGISTER)).toBe(true);
  });

  it('die Warenkorb-Schublade auf jeder Seite zieht das Register nicht herein', () => {
    const graph = erreichbar('src/components/warenkorb/warenkorb-schublade.tsx');
    expect(graph.size).toBeGreaterThan(5);
    expect(graph.has(REGISTER)).toBe(false);
  });

  it.each(['src/app/(site)/layout.tsx', 'src/app/(site)/page.tsx'])('kein Client-Modul von %s erreicht das Register', (einstieg) => {
    const grenzen = clientGrenzen(einstieg);
    expect(grenzen.length).toBeGreaterThan(5);
    expect(grenzen.filter((datei) => erreichbar(datei).has(REGISTER))).toEqual([]);
  });
});

/** Alle Quelldateien unter `src`, ohne Tests. */
function quelldateien(ordner = 'src'): string[] {
  return readdirSync(ordner, { withFileTypes: true }).flatMap((eintrag) => {
    const datei = path.join(ordner, eintrag.name);
    if (eintrag.isDirectory()) return quelldateien(datei);
    return /\.tsx?$/.test(eintrag.name) && !/\.test\.tsx?$/.test(eintrag.name) ? [datei] : [];
  });
}

describe('Motivbilder: Grenze der Importe (A-186)', () => {
  const MOTIVE = path.normalize('src/bilder/motive.ts');

  it('Selbsttest: der Graph findet die Motivliste hinter der Bildkomponente', () => {
    expect(erreichbar('src/components/ui/motivbild.tsx').has(MOTIVE)).toBe(true);
  });

  it('kein Client-Modul erreicht die Motivliste', () => {
    const clientModule = quelldateien().filter(istClient);
    expect(clientModule.length).toBeGreaterThan(20);
    expect(clientModule.filter((datei) => erreichbar(datei).has(MOTIVE))).toEqual([]);
  });
});
