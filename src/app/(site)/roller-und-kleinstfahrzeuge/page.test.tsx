import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Rubrik } from '@/lib/types';

/*
 * Seite Roller und Kleinstfahrzeuge (FZ-27, A-119): Verweis auf die Kraftrad-Übersicht der Seite Motorradschlüssel
 * statt einer eigenen Liste, ehrlich zu Rollern mit Versicherungskennzeichen. Asynchrone Bausteine sind ersetzt, weil
 * die Seite hier ohne Server rendert; der Ablauf wird so gezeigt, wie die Einstiegsseite ihn einsetzt.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/roller-und-kleinstfahrzeuge',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/components/seo/passt-dazu', () => ({ PasstDazu: () => null }));
vi.mock('@/components/seo/seiten-daten', () => ({ KlassenSeitenDaten: () => null }));
vi.mock('@/components/fahrzeug-anfrage/einstieg', async (original) => ({
  ...(await original<typeof import('@/components/fahrzeug-anfrage/einstieg')>()),
  EinstiegSeite: ({ ablauf }: { ablauf?: ReactNode }) => <main>{ablauf}</main>,
}));

const zustand: { motorrad: Rubrik['status']; ohneAblauf: boolean } = { motorrad: 'live', ohneAblauf: false };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getPageContent: async () => null,
    getRubrik: async (id: string) => {
      const rubrik = defaults.rubriken().find((r) => r.id === id) ?? null;
      if (!rubrik) return null;
      if (id === 'motorradschluessel') return { ...rubrik, status: zustand.motorrad };
      return zustand.ohneAblauf ? { ...rubrik, ablauf: [] } : rubrik;
    },
  };
});

const { default: Seite } = await import('./page');

async function html(): Promise<string> {
  return renderToStaticMarkup(await Seite());
}

beforeEach(() => {
  zustand.motorrad = 'live';
  zustand.ohneAblauf = false;
});

describe('/roller-und-kleinstfahrzeuge: Verweis auf die Kraftrad-Übersicht', () => {
  it('verweist im Ablauf auf den Abschnitt der Seite Motorradschlüssel', async () => {
    const seite = await html();
    expect(seite).toContain('So läuft Ihre Anfrage ab');
    expect(seite).toContain('href="/motorradschluessel#fahrzeug-finder"');
    expect(seite).toContain('Motorrad oder Roller nachschlagen');
    expect(seite).toContain('Roller mit Versicherungskennzeichen stehen dort nicht.');
  });

  it('zeigt den Verweis als eigenen Abschnitt, wenn die Rubrik keinen Ablauf hat', async () => {
    zustand.ohneAblauf = true;
    const seite = await html();
    expect(seite).not.toContain('So läuft Ihre Anfrage ab');
    expect(seite).toMatch(/<section[^>]*aria-labelledby="roller-nachschlagen-titel"/);
    expect(seite).toContain('href="/motorradschluessel#fahrzeug-finder"');
  });

  it('lässt den Verweis weg, solange die Rubrik Motorradschlüssel nicht läuft', async () => {
    zustand.motorrad = 'spaeter';
    const seite = await html();
    expect(seite).not.toContain('fahrzeug-finder');
    expect(seite).toContain('So läuft Ihre Anfrage ab');
  });
});
