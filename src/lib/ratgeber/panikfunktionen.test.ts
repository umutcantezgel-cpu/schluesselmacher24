import { describe, expect, it } from 'vitest';

import { lexikon } from '@/lib/portal/lexikon';

import { RATGEBER_BEITRAEGE_ROH } from './beitraege';

/*
 * Panikfunktionen E, B, D und C (REQ-52): Der Ratgeber zur Wahl der Funktion und der Grundlagen-Ratgeber „Panikschloss
 * erklärt“ haben getrennte Aufgaben, verweisen aufeinander und wiederholen sich nicht (R2, R3). Zu C gilt die Aussage
 * des Fachberaters: Schließzwang, sehr selten verwendet, die Tür wird zwangsläufig geschlossen.
 */

const beitrag = (slug: string) => RATGEBER_BEITRAEGE_ROH.find((b) => b.slug === slug)!;
const wahl = beitrag('panikschloss-welche-funktion');
const grundlagen = beitrag('panikfunktionen-erklaert');
const textVon = (b: typeof wahl) => b.body.map((a) => a.text).join(' ');

/** Folgen aus vier Wörtern, um wörtliche Wiederholung zu messen (wie in `wissen.test.ts`). */
function vierer(text: string): Set<string> {
  const w = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(w.slice(0, Math.max(0, w.length - 3)).map((_, i) => w.slice(i, i + 4).join(' ')));
}

describe('Panikfunktionen in Ratgeber und Lexikon (REQ-52)', () => {
  it('der Ratgeber zur Wahl erklärt alle vier Funktionen je in einem Abschnitt', () => {
    for (const name of ['E, die Wechselfunktion', 'B, die Umschaltfunktion', 'D, die Durchgangsfunktion', 'C, der Schließzwang']) {
      expect(wahl.body.filter((a) => a.heading.startsWith(name)), name).toHaveLength(1);
    }
  });

  it('nennt zu C in Ratgeber und Lexikon Schließzwang, Seltenheit und zwangsläufiges Schließen', () => {
    const imRatgeber = wahl.body.find((a) => a.heading.startsWith('C,'))!;
    const imLexikon = lexikon().find((e) => e.id === 'panikfunktion')!.text.join(' ');
    for (const text of [`${imRatgeber.heading} ${imRatgeber.text}`, imLexikon]) {
      expect(text).toContain('Schließzwang');
      expect(text).toContain('sehr selten verwendet');
      expect(text).toMatch(/zwangsläufig wieder geschlossen/);
    }
  });

  it('das Lexikon nennt jede der vier Funktionen mit Buchstabe und Namen', () => {
    const text = lexikon().find((e) => e.id === 'panikfunktion')!.text.join(' ');
    for (const name of ['B, der Umschaltfunktion', 'C, dem Schließzwang', 'D, der Durchgangsfunktion', 'E, der Wechselfunktion']) expect(text).toContain(name);
  });

  it('überlässt die Pflicht den Bauvorschriften und dem Brandschutzkonzept', () => {
    expect(textVon(wahl)).toContain('Ob Ihre Tür eine Panikfunktion braucht, legen Bauvorschriften und Brandschutzkonzept fest.');
  });

  it('beide Ratgeber verweisen aufeinander und wiederholen höchstens jede zehnte Wortfolge', () => {
    expect(wahl.seo.internalLinks.map((l) => l.href)).toContain('/ratgeber/panikfunktionen-erklaert');
    expect(grundlagen.seo.internalLinks.map((l) => l.href)).toContain('/ratgeber/panikschloss-welche-funktion');
    const alt = vierer(textVon(grundlagen));
    const neu = [...vierer(textVon(wahl))];
    expect(neu.filter((folge) => alt.has(folge)).length / neu.length).toBeLessThan(0.1);
  });
});
