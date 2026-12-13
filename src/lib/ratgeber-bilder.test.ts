import { describe, expect, it } from 'vitest';

import guides from '../../content/guides.json';
import tutorials from '../../content/tutorials.json';
import { BILDREGISTER } from '@/bilder/register';
import { RATGEBER_BEITRAEGE_ROH } from '@/lib/ratgeber/beitraege';
import { BEITRAG_BILD, RATGEBER_BILD, TUTORIAL_BILD, ratgeberBild } from './ratgeber-bilder';

/*
 * Jeder Ratgeber und jedes Tutorial hat genau eine Bild-ID aus R01 bis R18 (Dokument 15), keine ID doppelt,
 * kein Eintrag ohne Beitrag. Ein neuer Beitrag ohne ID fällt hier auf, statt still mit Platzhalter zu erscheinen.
 */
describe('Bild-IDs der Ratgeber und Tutorials', () => {
  const ratgeberSlugs = guides.map((guide) => guide.slug).sort();
  const tutorialSlugs = tutorials.map((tutorial) => tutorial.slug).sort();

  it('jeder Ratgeber hat eine ID, kein Eintrag ohne Ratgeber', () => {
    expect(Object.keys(RATGEBER_BILD).sort()).toEqual(ratgeberSlugs);
  });

  it('jedes Tutorial hat eine ID, kein Eintrag ohne Tutorial', () => {
    expect(Object.keys(TUTORIAL_BILD).sort()).toEqual(tutorialSlugs);
  });

  it('IDs folgen dem Muster R01 bis R18 und kommen je nur einmal vor', () => {
    const ids = [...Object.values(RATGEBER_BILD), ...Object.values(TUTORIAL_BILD)];
    for (const id of ids) expect(id).toMatch(/^R(0[1-9]|1[0-8])$/);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('Bild-IDs der Ratgeber aus dem Repo', () => {
  const slugs = RATGEBER_BEITRAEGE_ROH.map((beitrag) => beitrag.slug).sort();

  it('jeder Beitrag hat eine ID, kein Eintrag ohne Beitrag', () => {
    expect(Object.keys(BEITRAG_BILD).sort()).toEqual(slugs);
  });

  it('jede ID steht im Bildregister, ist keine R-ID und kommt nur einmal vor', () => {
    const ids = Object.values(BEITRAG_BILD);
    for (const id of ids) {
      expect(BILDREGISTER[id], id).toBeDefined();
      expect(id).not.toMatch(/^R/);
    }
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('ratgeberBild findet Backend- und Repo-Beiträge', () => {
    expect(ratgeberBild('autoschluessel-verloren-was-tun')).toBe('R01');
    expect(ratgeberBild(slugs[0])).toBe(BEITRAG_BILD[slugs[0]]);
  });
});
