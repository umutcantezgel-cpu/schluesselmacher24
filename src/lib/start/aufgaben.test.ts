import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { AUFGABEN } from './aufgaben';

const SITE = path.resolve(__dirname, '../../app/(site)');

describe('AUFGABEN (Dokument 08, Abschnitt 5; Dokument 12, Abschnitt 3.1)', () => {
  it('enthält genau sechs Kacheln in der festen Reihenfolge', () => {
    expect(AUFGABEN.map((a) => a.titel)).toEqual([
      'Autoschlüssel',
      'Schlüssel nach Code',
      'Zylinder nach Maß',
      'Schließanlage',
      'Elektronische Zutrittslösungen',
      'Schlüssel einschicken',
    ]);
  });

  it('hat eindeutige IDs', () => {
    expect(new Set(AUFGABEN.map((a) => a.id)).size).toBe(AUFGABEN.length);
  });

  it('zeigt auf vorhandene Routen unter src/app/(site)/', () => {
    for (const aufgabe of AUFGABEN) {
      expect(aufgabe.href.startsWith('/')).toBe(true);
      const seite = path.join(SITE, aufgabe.href, 'page.tsx');
      expect(existsSync(seite), `Route fehlt: ${aufgabe.href}`).toBe(true);
    }
  });

  it('nennt bei „Schlüssel nach Code“ die Beispiele Haustür, Briefkasten, Vorhangschloss und Spind, ohne „Möbel“ (REQ-12)', () => {
    const kachel = AUFGABEN.find((a) => a.id === 'schluessel-nach-code')!;
    expect(kachel.satz).toBe('Haustür, Briefkasten, Vorhangschloss, Spind');
    expect(kachel.satz).not.toMatch(/Möbel/);
  });

  it('hat kurze, sachliche Sätze ohne Preise, Zeiten oder Zahlen', () => {
    for (const aufgabe of AUFGABEN) {
      expect(aufgabe.satz.length).toBeLessThanOrEqual(60);
      expect(aufgabe.satz).not.toMatch(/\d|€|Uhr|KI/);
    }
  });
});
