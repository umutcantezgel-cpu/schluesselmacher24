import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { INITIAL, buildPayloadBase, gesperrtHinweis, neueTuer, validateStep, type ProjectData } from '@/lib/projektanfrage/schliessanlage';

/*
 * Paket B28-OBJEKT-01 (Briefing S. 7): Objektart, Standort, Türen und Zylinder, Matrix Türen × Schlüssel,
 * Unterlagen als eigene Uploads. Prüfregeln aus der gemeinsamen Regel (src/lib/projektanfrage/schliessanlage.ts),
 * die auch der Server anwendet. Die Bedienung im DOM prüft ablauf.test.tsx.
 */

const lies = (datei: string) => fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), datei), 'utf8');

const zwei = { doors: [neueTuer('t1', 'Haustür'), neueTuer('t2', 'Büro')] };

describe('Projektkonfigurator Schließanlage: Objekt und Matrix (B28-OBJEKT-01)', () => {
  it('verlangt Objektart und Standort, bei „Anderes Objekt“ eine Beschreibung', () => {
    const basis: ProjectData = { ...INITIAL, customerType: 'privat' };
    expect(validateStep(basis, 'objekt')).toBe(false);
    expect(validateStep({ ...basis, objektart: 'einfamilienhaus' }, 'objekt')).toBe(false);
    expect(validateStep({ ...basis, objektart: 'einfamilienhaus', standort: '35576 Wetzlar' }, 'objekt')).toBe(true);
    expect(validateStep({ ...basis, objektart: 'anderes', standort: '35576 Wetzlar' }, 'objekt')).toBe(false);
    expect(validateStep({ ...basis, objektart: 'anderes', objektartAnders: 'Vereinsheim', standort: '35576 Wetzlar' }, 'objekt')).toBe(true);
    expect(gesperrtHinweis(basis, 'objekt')).toBe('Bitte wählen Sie die Objektart und nennen Sie den Standort.');
    expect(gesperrtHinweis({ ...basis, objektart: 'anderes' }, 'objekt')).toContain('um welches Objekt es geht');
  });

  it('jeder Schlüssel braucht mindestens eine Tür aus der Matrix (REQ-43c: keine freie Angabe mehr)', () => {
    const d: ProjectData = { ...INITIAL, ...zwei, groups: [{ uid: 'g1', name: 'Leitung', schluessel: 1 }], access: {} };
    expect(validateStep(d, 'berechtigungen')).toBe(false);
    expect(validateStep({ ...d, access: { g1: ['t2'] } }, 'berechtigungen')).toBe(true);
    expect(validateStep({ ...d, access: { g1: ['erfunden'] } }, 'berechtigungen')).toBe(false);
  });

  it('die Nutzlast führt nur Türen und Schlüssel, die es gibt', () => {
    const d: ProjectData = {
      ...INITIAL,
      ...zwei,
      groups: [{ uid: 'g1', name: 'Leitung', schluessel: 1 }],
      access: { g1: ['t1', 't1', 't9'], g9: ['t1'] },
    };
    expect(buildPayloadBase(d).access).toEqual({ g1: ['t1'] });
  });

  it('zeigt die Matrix als Tabelle ab 768 px und darunter als Liste je Schlüssel, beides beschriftet', () => {
    const quelle = lies('schritte/berechtigungen.tsx');
    expect(quelle).toMatch(/<caption className="sr-only">Schließmatrix: welcher Schlüssel welche Tür öffnet<\/caption>/);
    expect(quelle).toMatch(/<div className="hidden md:block">[\s\S]{0,400}Wer öffnet welche Türen\?/);
    expect(quelle).toMatch(/<fieldset className="min-w-0 md:hidden">[\s\S]{0,200}Dieser Schlüssel öffnet/);
    expect(quelle).toMatch(/aria-label=\{`„\$\{schluesselName\(group, index\)\}“ öffnet „\$\{tuerName\(door, doorIndex\)\}“`\}/);
  });

  it('fragt Schließplan und Skizze getrennt ab und sendet sie mit eigener Art', () => {
    const felder = lies('schritte/unterlagen-service.tsx');
    expect(felder).toMatch(/<PhotoUpload\s+category="dokument"\s+id="projekt-schliessplan"/);
    expect(felder).toMatch(/<PhotoUpload\s+category="grundriss"\s+id="projekt-skizzen"/);
    // Fotos nur zu Schlössern und Sonderformen, bei denen sie helfen (A-202).
    expect(felder).toMatch(/\{fotos && \(\s+<PhotoUpload\s+category="objektfoto"/);
    const rahmen = lies('projekt-konfigurator.tsx');
    expect(rahmen).toMatch(/planFiles\.map\(\(file\) => alsUpload\(file, 'dokument'\)\)/);
    expect(rahmen).toMatch(/skizzen\.map\(\(file\) => alsUpload\(file, 'grundriss'\)\)/);
    expect(rahmen).toMatch(/payload: \{ quelle: SCHLIESSANLAGE_QUELLE, \.\.\.buildPayloadBase\(d\) \}/);
  });

  it('lädt zod nicht in den Browser: Konfigurator und Schritte lesen nicht aus der Sammelausfuhr', () => {
    const ordner = path.join(path.dirname(fileURLToPath(import.meta.url)), 'schritte');
    const dateien = ['projekt-konfigurator.tsx', ...fs.readdirSync(ordner).map((name) => `schritte/${name}`)];
    for (const datei of dateien) expect(lies(datei), datei).not.toMatch(/projektanfrage\/schliessanlage(?:-vorgang|-mail)?'/);
  });
});
