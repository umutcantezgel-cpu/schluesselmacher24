import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { describe, expect, it } from 'vitest';

import { buildPayloadBase, gesperrtHinweis, INITIAL, validateStep, type ProjectData } from './projekt-konfigurator';

/*
 * Paket B28-OBJEKT-01 (Briefing S. 7): Objektart, Standort, Türen und Zylinder, Matrix Türen × Gruppen,
 * Skizzen und Fotos als eigene Uploads, geplanter Einbautermin. Prüfregeln aus der gemeinsamen Regel
 * (src/lib/projektanfrage/schliessanlage.ts), die auch der Server anwendet.
 */

const QUELLE = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'projekt-konfigurator.tsx'), 'utf8');

const zwei = {
  doors: [
    { uid: 't1', label: 'Haustür', type: '', measureA: '', measureB: '', qty: 1, note: '' },
    { uid: 't2', label: 'Büro', type: '', measureA: '', measureB: '', qty: 1, note: '' },
  ],
};

describe('Projektkonfigurator Schließanlage: Objekt und Matrix (B28-OBJEKT-01)', () => {
  it('verlangt Objektart und Standort, bei „Anderes Objekt“ eine Beschreibung', () => {
    const basis: ProjectData = { ...INITIAL, customerType: 'privat' };
    expect(validateStep(basis, 'objekt')).toBe(false);
    expect(validateStep({ ...basis, objektart: 'einfamilienhaus' }, 'objekt')).toBe(false);
    expect(validateStep({ ...basis, objektart: 'einfamilienhaus', standort: '35576 Wetzlar' }, 'objekt')).toBe(true);
    expect(validateStep({ ...basis, objektart: 'anderes', standort: '35576 Wetzlar' }, 'objekt')).toBe(false);
    expect(validateStep({ ...basis, objektart: 'anderes', objektartAnders: 'Vereinsheim', standort: '35576 Wetzlar' }, 'objekt')).toBe(true);
    expect(gesperrtHinweis(basis, 'objekt')).toMatch(/Objektart.*Standort.*Türen, Zylinder/);
  });

  it('jede Gruppe braucht mindestens eine Tür aus der Matrix oder eine freie Angabe', () => {
    const d: ProjectData = {
      ...INITIAL,
      ...zwei,
      masterKeyWanted: 'ja',
      groups: [{ uid: 'g1', name: 'Leitung', doors: '', people: 1 }],
      access: {},
    };
    expect(validateStep(d, 'berechtigungen')).toBe(false);
    expect(validateStep({ ...d, access: { g1: ['t2'] } }, 'berechtigungen')).toBe(true);
    expect(validateStep({ ...d, access: { g1: ['erfunden'] } }, 'berechtigungen')).toBe(false);
    expect(validateStep({ ...d, groups: [{ ...d.groups[0], doors: 'Briefkasten' }] }, 'berechtigungen')).toBe(true);
  });

  it('die Nutzlast führt nur Türen und Gruppen, die es gibt', () => {
    const d: ProjectData = {
      ...INITIAL,
      ...zwei,
      groups: [{ uid: 'g1', name: 'Leitung', doors: '', people: 1 }],
      access: { g1: ['t1', 't1', 't9'], g9: ['t1'] },
    };
    expect(buildPayloadBase(d).access).toEqual({ g1: ['t1'] });
  });

  it('zeigt die Matrix als Tabelle ab 768 px und darunter als Liste je Gruppe, beides beschriftet', () => {
    expect(QUELLE).toMatch(/<caption className="sr-only">Schließmatrix: welche Gruppe welche Tür öffnet<\/caption>/);
    expect(QUELLE).toMatch(/<div className="hidden md:block">[\s\S]{0,400}Wer öffnet welche Tür\?/);
    expect(QUELLE).toMatch(/<fieldset className="md:hidden">[\s\S]{0,200}Diese Gruppe öffnet/);
    expect(QUELLE).toMatch(/aria-label=\{`„\$\{group\.name\.trim\(\) \|\| `Gruppe \$\{index \+ 1\}`\}“ öffnet „\$\{tuerName\(door, doorIndex\)\}“`\}/);
  });

  it('fragt Skizzen und Fotos getrennt ab und sendet sie mit eigener Art; dazu der geplante Einbautermin', () => {
    expect(QUELLE).toMatch(/<PhotoUpload\s+category="grundriss"\s+id="projekt-skizzen"/);
    expect(QUELLE).toMatch(/<PhotoUpload\s+category="objektfoto"\s+id="projekt-fotos"/);
    expect(QUELLE).toMatch(/skizzen\.map\(\(file\) => alsUpload\(file, 'grundriss'\)\)/);
    expect(QUELLE).toMatch(/fotos\.map\(\(file\) => alsUpload\(file, 'objektfoto'\)\)/);
    expect(QUELLE).toMatch(/label="Geplanter Einbautermin"/);
    expect(QUELLE).toMatch(/payload: \{ quelle: SCHLIESSANLAGE_QUELLE, \.\.\.buildPayloadBase\(d\) \}/);
  });
});
