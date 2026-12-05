import { existsSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { RESERVIERTE_NAMEN } from '@/payload/hooks/seiten-adresse-pruefung';

import { KURZE_RECHTSADRESSEN } from './kurzadressen';

type Weiterleitung = { source: string; destination: string; permanent?: boolean };

describe('Kurze Adressen der Rechtstexte', () => {
  beforeEach(() => {
    vi.stubEnv('SM24_SCHAUFENSTER_DATEI', undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('führt jede kurze Adresse auf eine vorhandene Seite unter /rechtliches', () => {
    for (const [, ziel] of KURZE_RECHTSADRESSEN) {
      expect(ziel).toMatch(/^\/rechtliches\/[a-z-]+$/);
      expect(existsSync(path.join(process.cwd(), 'src', 'app', '(site)', ...ziel.split('/').filter(Boolean), 'page.tsx'))).toBe(true);
    }
  });

  it('sperrt jede kurze Adresse für eigene Seiten', () => {
    for (const [quelle] of KURZE_RECHTSADRESSEN) {
      expect(RESERVIERTE_NAMEN).toContain(quelle.slice(1));
    }
  });

  it('next.config.ts leitet jede kurze Adresse dauerhaft weiter', async () => {
    vi.resetModules();
    const { default: config } = await import('../../../next.config');
    const liste = (await config.redirects!()) as Weiterleitung[];
    for (const [quelle, ziel] of KURZE_RECHTSADRESSEN) {
      expect(liste).toContainEqual({ source: quelle, destination: ziel, permanent: true });
    }
  });
});
