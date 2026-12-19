import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { lexikon, lexikonAnker } from '@/lib/portal/lexikon';
import { portalBereich } from '@/lib/portal/seiten';

import { GEGENSTAND_IDS, RUNDEN, WAHL, ergebnisText, runden, zeitText } from './runden';
import { BAUPLAN, gegenstaende } from './schluesselbrett';

/*
 * Spiel am Schlüsselbrett (A-187): Runden, Texte und Belege. Jede Erklärung steht wörtlich in Lexikon oder Ratgeber
 * (R4), kein Erkennungszeichen verrät den Namen, jeder Weg führt auf eine vorhandene Seite.
 */

const WURZEL = join(__dirname, '..', '..', '..');

/** Fester Zufall für wiederholbare Läufe (lineare Kongruenz). */
function festerZufall(start: number) {
  let x = start;
  return () => {
    x = (x * 1103515245 + 12345) % 2147483648;
    return x / 2147483648;
  };
}

function pruefeRunden(liste: ReturnType<typeof runden>) {
  expect(liste).toHaveLength(RUNDEN);
  expect(new Set(liste.map((r) => r.gegenstand))).toEqual(new Set(GEGENSTAND_IDS));
  for (const r of liste) {
    expect(r.wahl).toHaveLength(WAHL);
    expect(new Set(r.wahl).size).toBe(WAHL);
    expect(r.wahl).toContain(r.gegenstand);
  }
}

describe('Runden', () => {
  it('ohne Zufall fest (Server und erstes Bild gleich), jeder Gegenstand genau einmal', () => {
    pruefeRunden(runden());
    expect(runden()).toEqual(runden());
  });

  it('mit Zufall gemischt, aber immer vollständig und mit drei verschiedenen Namen', () => {
    for (let start = 1; start <= 50; start++) pruefeRunden(runden(festerZufall(start)));
    const folgen = new Set(Array.from({ length: 30 }, (_, i) => runden(festerZufall(i + 1)).map((r) => r.gegenstand).join()));
    expect(folgen.size).toBeGreaterThan(5);
  });

  it('der richtige Name steht nicht immer an derselben Stelle', () => {
    const stellen = new Set(runden().map((r) => r.wahl.indexOf(r.gegenstand)));
    expect(stellen.size).toBeGreaterThan(1);
  });
});

describe('Zeit und Ergebnis', () => {
  it('zeigt Minuten und Sekunden', () => {
    expect(zeitText(0)).toBe('0:00');
    expect(zeitText(9.9)).toBe('0:09');
    expect(zeitText(75)).toBe('1:15');
    expect(zeitText(-3)).toBe('0:00');
  });

  it('nennt Treffer und Zeit in Worten', () => {
    expect(ergebnisText(RUNDEN, 42)).toBe(`Alle ${RUNDEN} erkannt, in 0:42 Minuten. Das Brett ist voll.`);
    expect(ergebnisText(3, 61)).toBe(`3 von ${RUNDEN} erkannt, in 1:01 Minuten.`);
    expect(ergebnisText(0, 5)).toContain('Unten steht, woran Sie jeden erkennen.');
  });
});

describe('Gegenstände und Belege (R4)', () => {
  const liste = gegenstaende();
  const eintraege = new Map(lexikon().map((e) => [e.id, e]));
  const ratgeber = readFileSync(join(WURZEL, 'content', 'ratgeber-beitraege.json'), 'utf8');

  it('fünf Gegenstände in der Reihenfolge der Kennungen, jeder mit Erklärung', () => {
    expect(liste.map((g) => g.id)).toEqual([...GEGENSTAND_IDS]);
    for (const g of liste) expect(g.erklaerung.length, g.id).toBeGreaterThan(0);
  });

  it('jede Erklärung steht wörtlich im Lexikon oder im Ratgeber', () => {
    const lexikonTexte = new Set(lexikon().flatMap((e) => e.text));
    for (const g of liste) {
      for (const absatz of g.erklaerung) {
        expect(lexikonTexte.has(absatz) || ratgeber.includes(absatz), `${g.id}: ${absatz.slice(0, 40)}`).toBe(true);
      }
    }
  });

  it('Erkennungszeichen verraten den Namen nicht', () => {
    const stamm = (name: string) => name.toLowerCase().replace(/schlüssel$/, '').slice(0, 6);
    for (const g of liste) {
      const merkmale = g.merkmale.toLowerCase();
      for (const andere of liste) expect(merkmale, `${g.id} nennt ${andere.name}`).not.toContain(stamm(andere.name));
      expect(merkmale).not.toMatch(/wand|vorhang|buntbart|wende|profilzylinder/);
    }
  });

  it('Lexikonverweise zeigen auf vorhandene Anker, Wege auf vorhandene Seiten', () => {
    for (const plan of BAUPLAN) if (plan.lexikon) expect(eintraege.has(plan.lexikon), plan.lexikon).toBe(true);
    for (const g of liste) {
      if (g.lexikon) {
        const anker = g.lexikon.href.split('#')[1];
        expect([...eintraege.keys()].some((id) => lexikonAnker(id) === anker), g.lexikon.href).toBe(true);
      }
      const ordner = join(WURZEL, 'src', 'app', '(site)', ...g.weiter.href.split('/').filter(Boolean));
      const dynamisch = g.weiter.href.startsWith('/ratgeber/') && ratgeber.includes(`"slug": "${g.weiter.href.split('/')[2]}"`);
      expect(existsSync(join(ordner, 'page.tsx')) || dynamisch, g.weiter.href).toBe(true);
    }
  });

  it('die Seite steht als eigener Bereich im Informationsportal (Sitemap) und ihre Beschreibung passt', () => {
    const bereich = portalBereich('schluesselarten-erkennen');
    expect(bereich.eigen).toBe(true);
    expect(bereich.href).toBe('/informationsportal/schluesselarten-erkennen');
    expect(bereich.beschreibung?.length).toBeLessThanOrEqual(160);
    expect(existsSync(join(WURZEL, 'src', 'app', '(site)', 'informationsportal', 'schluesselarten-erkennen', 'page.tsx'))).toBe(true);
  });

  it('kein Erreichbarkeits- oder Preisbezug in den Texten (R9)', () => {
    const alles = liste.flatMap((g) => [g.name, g.merkmale, ...g.erklaerung]).join('\n');
    expect(alles).not.toMatch(/24\s*\/\s*7|24 Stunden|rund um die Uhr|Notdienst|€|\d+,\d{2}/i);
  });
});
