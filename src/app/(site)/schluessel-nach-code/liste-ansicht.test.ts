import { describe, expect, it } from 'vitest';

import codeLinesJson from '../../../../content/code-lines.json';
import type { CodeLine } from '@/lib/types';
import { sortiereLinien, sortierungenFuer, trefferZuerst } from './liste-ansicht';

/* Sortierung der Trefferliste (M3-T03). Erfundene Testdaten aus den Musterlinien (G4). */

const MUSTER = codeLinesJson as CodeLine[];
const linie = (id: string, felder: Partial<CodeLine>): CodeLine => ({ ...MUSTER[0], id, slug: id, example: false, ...felder });

const A = linie('a', { name: 'Zylinderschlüssel 10', manufacturer: 'Beta', createdAt: '2026-12-01T10:00:00.000Z' });
const B = linie('b', { name: 'Briefkastenschlüssel 2', manufacturer: 'Alpha', createdAt: '2026-12-05T10:00:00.000Z' });
const C = linie('c', { name: 'Briefkastenschlüssel 10', manufacturer: '' });
const herstellerVon = (line: CodeLine) => line.manufacturer || undefined;
const ids = (lines: CodeLine[]) => lines.map((line) => line.id).join('');

describe('Sortierung der Codelinien', () => {
  it('Empfohlen lässt die Folge der Gruppierung unverändert', () => {
    expect(ids(sortiereLinien([A, B, C], 'empfohlen', herstellerVon))).toBe('abc');
  });

  it('Name A–Z vergleicht Zahlen als Zahlen', () => {
    expect(ids(sortiereLinien([A, C, B], 'name', herstellerVon))).toBe('bca');
  });

  it('Hersteller A–Z, Linien ohne Hersteller zuletzt', () => {
    expect(ids(sortiereLinien([C, A, B], 'hersteller', herstellerVon))).toBe('bac');
  });

  it('Neueste zuerst nach Anlagedatum, Linien ohne Datum zuletzt, sonst stabil', () => {
    expect(ids(sortiereLinien([C, A, B], 'neueste', herstellerVon))).toBe('bac');
  });

  it('„Neueste zuerst“ erscheint erst mit zwei datierten Linien', () => {
    expect(sortierungenFuer([A, C])).not.toContain('neueste');
    expect(sortierungenFuer([A, B, C])).toContain('neueste');
  });

  it('Code-Treffer stehen vor den übrigen, sonst bleibt die Folge', () => {
    expect(ids(trefferZuerst([A, B, C], new Set(['c'])))).toBe('cab');
    expect(ids(trefferZuerst([A, B, C], new Set()))).toBe('abc');
  });
});
