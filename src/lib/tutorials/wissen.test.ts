import { describe, expect, it } from 'vitest';

import tutorials from '../../../content/tutorials.json';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

import { TUTORIAL_WISSEN, tutorialWissen } from './wissen';

describe('Fachbegriffe je Anleitung', () => {
  it('ordnet nur vorhandene Anleitungen, Normen und Begriffe zu', () => {
    const slugs = new Set((tutorials as Array<{ slug: string }>).map((t) => t.slug));
    const normIds = new Set(normen().map((e) => e.id));
    const begriffIds = new Set(lexikon().map((e) => e.id));
    for (const [slug, z] of Object.entries(TUTORIAL_WISSEN)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(z.normen.length + z.begriffe.length, slug).toBeGreaterThan(0);
      for (const id of z.normen) expect(normIds.has(id), `${slug}: ${id}`).toBe(true);
      for (const id of z.begriffe) expect(begriffIds.has(id), `${slug}: ${id}`).toBe(true);
    }
  });

  it('wiederholt nicht den Begriff, den die Anleitung selbst erklärt', () => {
    expect(TUTORIAL_WISSEN['not-und-gefahrenfunktion']).toBeUndefined();
    expect(TUTORIAL_WISSEN['was-bedeutet-gleichschliessend'].begriffe).not.toContain('gleichschliessend');
    expect(TUTORIAL_WISSEN['hs-und-ghs'].begriffe).not.toContain('hauptschluessel');
  });

  it('verlinkt Norm und Begriff auf das Informationsportal', () => {
    const wissen = tutorialWissen('profilzylinder-messen');
    expect(wissen?.normen.map((n) => n.href)).toEqual(['/informationsportal/normen#norm-din-18252']);
    expect(wissen?.begriffe[0].href).toBe('/informationsportal/lexikon#begriff-stulpschraube');
  });
});
