import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import guides from '../../../content/guides.json';

import { ratgeberMitVertiefung, vertiefungFuer } from './vertiefung';

const WURZEL = join(__dirname, '../../..');

/** Text der zitierten Stelle: bei JSON-Dateien der Eintrag mit dieser Kennung (oder dieser Schlüssel), sonst die Datei. */
function quellText(quelle: string): string {
  const [pfad, anker] = quelle.split('#');
  const roh = readFileSync(join(WURZEL, pfad), 'utf8');
  if (!anker || !pfad.endsWith('.json')) return roh;
  const daten = JSON.parse(roh) as unknown;
  const eintrag = Array.isArray(daten)
    ? daten.find((e: { id?: string; slug?: string }) => e.id === anker || e.slug === anker)
    : (daten as Record<string, unknown>)[anker];
  if (eintrag === undefined) throw new Error(`Anker fehlt: ${quelle}`);
  return JSON.stringify(eintrag);
}

describe('Vertiefung der Ratgeber', () => {
  it('gehört zu vorhandenen Ratgebern und doppelt keine Überschrift', () => {
    const ratgeber = new Map((guides as Array<{ slug: string; body: Array<{ heading: string }> }>).map((g) => [g.slug, g]));
    for (const slug of ratgeberMitVertiefung()) {
      const grund = ratgeber.get(slug);
      expect(grund, slug).toBeDefined();
      const ueberschriften = [...grund!.body.map((b) => b.heading), ...vertiefungFuer(slug).map((a) => a.heading)];
      expect(new Set(ueberschriften).size, slug).toBe(ueberschriften.length);
    }
  });

  it('belegt jeden Abschnitt mit einer Quelle im Repo und jede Zahl in einer Quelle', () => {
    for (const slug of ratgeberMitVertiefung()) {
      for (const abschnitt of vertiefungFuer(slug)) {
        const imRepo = abschnitt.quelle.filter((q) => !q.startsWith('https://'));
        expect(imRepo.length, abschnitt.heading).toBeGreaterThan(0);
        const belege = imRepo.map(quellText).join(' ');
        for (const zahl of abschnitt.text.match(/\d+/g) ?? []) {
          expect(belege, `${slug} · ${abschnitt.heading}: ${zahl}`).toMatch(new RegExp(`(?<!\\d)${zahl}(?!\\d)`));
        }
      }
    }
  });
});
