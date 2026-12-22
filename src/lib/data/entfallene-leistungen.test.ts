import { describe, expect, it, vi } from 'vitest';

import { servicePages } from './defaults/service-pages';

/*
 * Entfallene Leistungen (REQ-53): Die Datenbank kann „Panik- und Alarmtaster“ noch als aktiv führen, denn der Seed
 * löscht nichts. Die Datenschicht blendet sie überall aus: Übersicht, Sitemap, Verweise und KI-Berater lesen hierüber.
 */

vi.mock('./json-adapter', () => ({
  JsonFileAdapter: class {
    async read() {
      const [vorlage] = servicePages();
      return [...servicePages(), { ...vorlage, id: 'alt', area: 'sicherheitstechnik', slug: 'panik-und-alarmtaster', active: true }];
    }
  },
}));
vi.mock('./payload-adapter', () => ({ PayloadAdapter: class {}, payloadInstanz: async () => null }));
vi.stubEnv('SM24_DATA', 'json');

const daten = await import('./index');

describe('Entfallene Leistungen aus der Datenbank (REQ-53)', () => {
  it('erscheinen weder in der Liste noch als Seite, das übrige Sortiment bleibt', async () => {
    const slugs = (await daten.getServicePages('sicherheitstechnik')).map((s) => s.slug);
    expect(slugs).not.toContain('panik-und-alarmtaster');
    expect(slugs).toEqual(servicePages().filter((s) => s.area === 'sicherheitstechnik').map((s) => s.slug));
    expect(await daten.getServicePage('sicherheitstechnik', 'panik-und-alarmtaster')).toBeNull();
    expect(await daten.getServicePage('sicherheitstechnik', 'alarmtechnik')).not.toBeNull();
  });
});
