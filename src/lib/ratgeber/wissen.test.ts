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

/** Ob der Text das Wort am Wortanfang nennt (Endungen wie „-en“ oder „-n“ sind erlaubt). */
function nennt(text: string, wort: string): boolean {
  const muster = wort.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?<![\\p{L}\\p{N}])${muster}`, 'u').test(text);
}

describe('Fachbegriffe je Ratgeber aus dem Repo (M6-T09)', () => {
  it('ordnet jedem Repo-Ratgeber Begriffe zu, nur vorhandene Normen und Begriffe', () => {
    const slugs = RATGEBER_BEITRAEGE_ROH.map((b) => b.slug);
    expect(Object.keys(RATGEBER_WISSEN).sort()).toEqual([...slugs].sort());
    const normIds = new Set(normen().map((e) => e.id));
    const begriffIds = new Set(lexikon().map((e) => e.id));
    for (const [slug, z] of Object.entries(RATGEBER_WISSEN)) {
      expect(z.begriffe.length, slug).toBeGreaterThanOrEqual(3);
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

  it('wiederholt nicht den Begriff, den der Beitrag zum Thema hat', () => {
    expect(RATGEBER_WISSEN['mehrfachverriegelung-erklaert'].begriffe).not.toContain('mehrfachverriegelung');
    expect(RATGEBER_WISSEN['tuerschliesser-auswaehlen'].begriffe).not.toContain('tuerschliesser');
    expect(RATGEBER_WISSEN['brandschutztuer-offen-halten'].begriffe).not.toContain('feststellanlage');
    expect(RATGEBER_WISSEN['panikfunktionen-erklaert'].begriffe).not.toContain('panikfunktion');
    expect(RATGEBER_WISSEN['keyless-smart-key-ersetzen'].begriffe).not.toContain('keyless');
    expect(RATGEBER_WISSEN['transponder-verloren'].begriffe).not.toContain('transponder');
  });

  it('verlinkt Norm und Begriff auf das Informationsportal; ohne Eintrag kein Abschnitt', () => {
    const wissen = ratgeberWissen('fluchttuer-richtig-ausstatten');
    expect(wissen?.normen[0].href).toBe('/informationsportal/normen#norm-din-en-179');
    expect(wissen?.begriffe[0].href).toBe('/informationsportal/lexikon#begriff-notausgangsverschluss');
    expect(ratgeberWissen('zylinder-richtig-ausmessen')).toBeNull();
  });
});
