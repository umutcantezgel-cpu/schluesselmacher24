import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MAGTEC_PROFIL } from '@/lib/abus-magtec/profil';
import { PZ88_PROFIL } from '@/lib/bks-pz88/profil';

/*
 * Adressen der Bestellwege (REQ-22): „Sperrschließung“ heißt nur noch ABUS Magtec mit Sicherungskarte. Die alten
 * Adressen leiten dauerhaft weiter, die Sitemap nennt nur die neuen, und jeder Konfigurator liegt dort, wohin das
 * Profil zeigt.
 */

const ALT_NEU = [
  ['/bks-pz-88/sperrschliessung', '/bks-pz-88/gleichschliessend'],
  ['/abus-magtec/gleichschliessend', '/abus-magtec/sperrschliessung'],
] as const;

const seite = (pfad: string) => existsSync(path.join(process.cwd(), 'src', 'app', '(site)', ...pfad.split('/').filter(Boolean), 'page.tsx'));

describe('Adressen der Zylindersysteme', () => {
  beforeEach(() => {
    vi.stubEnv('SM24_SCHAUFENSTER_DATEI', undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('alte Adressen leiten dauerhaft auf vorhandene Seiten weiter', async () => {
    vi.resetModules();
    const { default: config } = await import('../../../next.config');
    const liste = await config.redirects!();
    for (const [alt, neu] of ALT_NEU) {
      expect(liste).toContainEqual({ source: alt, destination: neu, permanent: true });
      expect(seite(alt)).toBe(false);
      expect(seite(neu)).toBe(true);
    }
  });

  it('die Sitemap nennt nur die neuen Adressen', () => {
    const sitemap = readFileSync(path.join(process.cwd(), 'src', 'app', 'sitemap.ts'), 'utf8');
    for (const [alt, neu] of ALT_NEU) {
      expect(sitemap).toContain(`'${neu}'`);
      expect(sitemap).not.toContain(`'${alt}'`);
    }
  });

  it('jeder Weg im Profil zeigt auf eine Seite; „Sperrschließung“ kommt bei BKS PZ 88 nicht vor', () => {
    for (const { position } of [PZ88_PROFIL, MAGTEC_PROFIL]) {
      expect(seite(position.einzel.konfigurator)).toBe(true);
      expect(seite(position.sperr.konfigurator)).toBe(true);
    }
    expect(JSON.stringify(PZ88_PROFIL)).not.toMatch(/sperrschließung|sperrschliessung/i);
    expect(PZ88_PROFIL.gruppenWeg).toBe('Gleichschließung');
    expect(MAGTEC_PROFIL.gruppenWeg).toBe('Sperrschließung');
  });
});
