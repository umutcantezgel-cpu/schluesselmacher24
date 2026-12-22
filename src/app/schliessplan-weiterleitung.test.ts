import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

/*
 * Der eigene Schließplan-Planer ist entfallen (REQ-36): Seine Adressen leiten dauerhaft in den Konfigurator für
 * Schließanlagen, und nichts im Repo führt noch dorthin. Ausgenommen sind die Weiterleitung selbst, dieser Test und
 * die eingefrorenen Startwerte des Livegangs.
 */

const WURZEL = process.cwd();
const ZIEL = '/schliessanlagen/konfigurator';
const ALT = '/schliessanlagen/konfigurator/schliessplan';

type Weiterleitung = { source: string; destination: string; permanent?: boolean };

describe('Weiterleitung des Schließplan-Planers (REQ-36)', () => {
  beforeEach(() => {
    vi.stubEnv('SM24_SCHAUFENSTER_DATEI', undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('leitet Seite und PDF des Planers dauerhaft (308) in den Konfigurator, ohne Umweg', async () => {
    vi.resetModules();
    const { default: config } = await import('../../next.config');
    const liste = (await config.redirects!()) as Weiterleitung[];
    for (const quelle of [ALT, `${ALT}/pdf`]) {
      expect(liste.filter((r) => r.source === quelle), quelle).toEqual([{ source: quelle, destination: ZIEL, permanent: true }]);
    }
    expect(liste.map((r) => r.source)).not.toContain(ZIEL);
  });

  it('das Ziel gibt es, die alte Seite nicht mehr', () => {
    const seite = (adresse: string) => path.join(WURZEL, 'src', 'app', '(site)', ...adresse.split('/').filter(Boolean), 'page.tsx');
    expect(existsSync(seite(ZIEL))).toBe(true);
    expect(existsSync(seite(ALT))).toBe(false);
  });

  it('nirgends steht noch ein Einstieg „Schließplan selbst anlegen“ oder die alte Adresse', () => {
    // Die Seite Schließanlagen prüft selbst, dass beides fehlt, und nennt es deshalb.
    const ausgenommen = new Set(['src/app/schliessplan-weiterleitung.test.ts', 'src/app/(site)/schliessanlagen/page.test.tsx']);
    const dateien = ['src', 'content'].flatMap((ordner) =>
      (readdirSync(path.join(WURZEL, ordner), { recursive: true }) as string[]).map((datei) => `${ordner}/${datei.split(path.sep).join('/')}`),
    );
    const treffer = dateien
      .filter((datei) => /\.(?:tsx?|json|md|css)$/.test(datei) && !datei.startsWith('content/startwerte/') && !ausgenommen.has(datei))
      // `…/schliessplan.pdf` ist der Plan aus dem Konfigurator (REQ-37), nicht der alte Planer.
      .filter((datei) => /Schließplan selbst anlegen|schliessanlagen\/konfigurator\/schliessplan(?!\.pdf)/.test(readFileSync(path.join(WURZEL, datei), 'utf8')));
    expect(treffer).toEqual([]);
  });
});
