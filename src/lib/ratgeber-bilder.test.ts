import { describe, expect, it } from 'vitest';

import guides from '../../content/guides.json';
import tutorials from '../../content/tutorials.json';
import { RATGEBER_BILD, TUTORIAL_BILD } from './ratgeber-bilder';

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
