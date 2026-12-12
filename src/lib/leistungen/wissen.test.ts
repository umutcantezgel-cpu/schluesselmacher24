import { describe, expect, it } from 'vitest';

import servicePages from '../../../content/service-pages.json';
import { lexikon } from '@/lib/portal/lexikon';
import { normen } from '@/lib/portal/normen';

import { LEISTUNGS_WISSEN, leistungsWissen } from './wissen';

describe('Normen und Fachbegriffe je Leistung', () => {
  it('ordnet nur vorhandene Leistungen, Normen und Begriffe zu', () => {
    const slugs = new Set((servicePages as Array<{ slug: string }>).map((p) => p.slug));
    const normIds = new Set(normen().map((e) => e.id));
    const begriffIds = new Set(lexikon().map((e) => e.id));

    for (const [slug, z] of Object.entries(LEISTUNGS_WISSEN)) {
      expect(slugs.has(slug), slug).toBe(true);
      expect(z.normen.length + z.begriffe.length, slug).toBeGreaterThan(0);
      for (const id of z.normen) expect(normIds.has(id), `${slug}: ${id}`).toBe(true);
      for (const id of z.begriffe) expect(begriffIds.has(id), `${slug}: ${id}`).toBe(true);
    }
  });

  it('liefert Kennung, Text und Anker in der Reihenfolge der Zuordnung', () => {
    const wissen = leistungsWissen('tuerschliesser');
    expect(wissen?.normen.map((n) => n.kennung)).toEqual(['DIN EN 1154', 'DIN EN 1155']);
    expect(wissen?.normen[0].href).toBe('/informationsportal/normen#norm-din-en-1154');
    expect(wissen?.begriffe.map((b) => b.href)).toEqual([
      '/informationsportal/lexikon#begriff-tuerschliesser',
      '/informationsportal/lexikon#begriff-feststellanlage',
    ]);
    expect(wissen?.begriffe[0].text.length).toBeGreaterThan(40);
  });

  it('lässt Leistungen ohne eindeutigen Bezug ohne Abschnitt', () => {
    expect(leistungsWissen('alarmtechnik')).toBeNull();
    expect(leistungsWissen('technische-beratung')).toBeNull();
  });
});
