import { describe, expect, it } from 'vitest';

import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

import { RATGEBER_BEITRAEGE_ROH } from './beitraege';
import { RATGEBER_WISSEN, ratgeberWissen } from './wissen';

/** Text eines Beitrags in Kleinbuchstaben: Titel, Anriss, Überschriften und Absätze. */
function textVon(slug: string): string {
  const beitrag = RATGEBER_BEITRAEGE_ROH.find((b) => b.slug === slug);
  if (!beitrag) return '';
  return [beitrag.title, beitrag.excerpt, ...beitrag.body.flatMap((a) => [a.heading, a.text])].join(' ').toLowerCase();
}

/** Folgen aus vier Wörtern, um wörtliche Wiederholung zu messen. */
function vierer(text: string): Set<string> {
  const w = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return new Set(w.slice(0, Math.max(0, w.length - 3)).map((_, i) => w.slice(i, i + 4).join(' ')));
}

/** Anteil der Viererfolgen des Erklärtextes, die schon im Beitrag stehen. */
function wiederholt(erklaerung: string, beitrag: Set<string>): number {
  const eigen = vierer(erklaerung);
  if (eigen.size === 0) return 0;
  return [...eigen].filter((f) => beitrag.has(f)).length / eigen.size;
}

/** Ob der Text das Wort am Wortanfang nennt (Endungen wie „-en“ oder „-n“ sind erlaubt). */
function nennt(text: string, wort: string): boolean {
  const muster = wort.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${muster}`, 'u').test(text);
}

describe('Fachbegriffe je Ratgeber aus dem Repo (M6-T09)', () => {
  it('ordnet nur Repo-Ratgebern zu, nur vorhandene Normen und Begriffe', () => {
    const slugs = new Set(RATGEBER_BEITRAEGE_ROH.map((b) => b.slug));
    for (const slug of Object.keys(RATGEBER_WISSEN)) expect(slugs.has(slug), slug).toBe(true);
    const normIds = new Set(normen().map((e) => e.id));
    const begriffIds = new Set(lexikon().map((e) => e.id));
    for (const [slug, z] of Object.entries(RATGEBER_WISSEN)) {
      expect(z.normen.length + z.begriffe.length, slug).toBeGreaterThan(0);
      expect(new Set(z.begriffe).size, slug).toBe(z.begriffe.length);
      for (const id of z.normen) expect(normIds.has(id), `${slug}: ${id}`).toBe(true);
      for (const id of z.begriffe) expect(begriffIds.has(id), `${slug}: ${id}`).toBe(true);
    }
  });

  it('nennt nur, was der Text des Beitrags selbst nennt', () => {
    const lex = new Map(lexikon().map((e) => [e.id, e]));
    const nor = new Map(normen().map((e) => [e.id, e]));
    for (const [slug, z] of Object.entries(RATGEBER_WISSEN)) {
      const text = textVon(slug);
      for (const id of z.begriffe) {
        const e = lex.get(id)!;
        const namen = [e.begriff, ...(e.auch ?? [])];
        expect(namen.some((n) => nennt(text, n)), `${slug}: ${e.begriff}`).toBe(true);
      }
      for (const id of z.normen) expect(text.includes(nor.get(id)!.kennung.toLowerCase()), `${slug}: ${id}`).toBe(true);
    }
  });

  it('wiederholt keinen Satz des Beitrags: höchstens 30 % der Viererfolgen einer Erklärung stehen schon im Text', () => {
    const lex = new Map(lexikon().map((e) => [e.id, e]));
    const nor = new Map(normen().map((e) => [e.id, e]));
    for (const [slug, z] of Object.entries(RATGEBER_WISSEN)) {
      const beitrag = vierer(textVon(slug));
      for (const id of z.begriffe) expect(wiederholt(lex.get(id)!.text[0], beitrag), `${slug}: ${id}`).toBeLessThan(0.3);
      for (const id of z.normen) expect(wiederholt(nor.get(id)!.fuerSie, beitrag), `${slug}: ${id}`).toBeLessThan(0.3);
    }
  });

  it('wiederholt nicht den Begriff, den der Beitrag zum Thema hat', () => {
    expect(RATGEBER_WISSEN['mehrfachverriegelung-erklaert']?.begriffe ?? []).not.toContain('mehrfachverriegelung');
    expect(RATGEBER_WISSEN['tuerschliesser-auswaehlen']?.begriffe ?? []).not.toContain('tuerschliesser');
    expect(RATGEBER_WISSEN['brandschutztuer-offen-halten']?.begriffe ?? []).not.toContain('feststellanlage');
    expect(RATGEBER_WISSEN['panikfunktionen-erklaert']?.begriffe ?? []).not.toContain('panikfunktion');
    expect(RATGEBER_WISSEN['keyless-smart-key-ersetzen']?.begriffe ?? []).not.toContain('keyless');
    expect(RATGEBER_WISSEN['transponder-verloren']?.begriffe ?? []).not.toContain('transponder');
  });

  it('verlinkt Norm und Begriff auf das Informationsportal; ohne Eintrag kein Abschnitt', () => {
    const wissen = ratgeberWissen('tuer-elektrisch-oeffnen');
    expect(wissen?.normen[0].href).toBe('/informationsportal/normen#norm-asr-a2-3');
    expect(wissen?.begriffe[0].href).toBe('/informationsportal/lexikon#begriff-notoeffnungstaster');
    expect(ratgeberWissen('zylinder-richtig-ausmessen')).toBeNull();
  });
});
