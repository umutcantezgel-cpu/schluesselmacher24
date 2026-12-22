import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BusinessRecord } from '@/lib/types';

/* Name auf der Vorgangsseite (REQ-58): dieselbe Zeile wie in Zusammenfassung, PDF und Druck. Erfundene Daten (G4). */

const geladen = vi.hoisted(() => ({ vorgang: undefined as BusinessRecord | undefined }));

vi.mock('server-only', () => ({}));
vi.mock('next/server', async (original) => ({ ...(await original<typeof import('next/server')>()), connection: async () => {} }));
vi.mock('next/navigation', () => ({
  notFound: () => {
    throw new Error('nicht gefunden');
  },
  usePathname: () => '/bestellung/42',
  useRouter: () => ({ push: () => {}, refresh: () => {} }),
}));
vi.mock('@/lib/server/access-token', async (original) => ({
  ...(await original<typeof import('@/lib/server/access-token')>()),
  verifyAccessToken: (token: string) => token === 'schluessel',
}));

const konto = vi.hoisted(() => ({ an: false }));
vi.mock('@/lib/umgebung', async (original) => ({
  ...(await original<typeof import('@/lib/umgebung')>()),
  kundenkontoVerfuegbar: () => konto.an,
}));

const { defaults } = await import('@/lib/data/defaults');
vi.mock('@/lib/data', () => ({ getRecord: async () => geladen.vorgang, getSettings: async () => defaults.settings() }));

const { default: BestellungSeite } = await import('./page');

const seite = async (salutation: string | undefined) => {
  geladen.vorgang = {
    id: '42',
    reference: 'SM24-A-2026-0011',
    kind: 'anfrage',
    area: 'autoschluessel',
    process: 'gefuehrte-anfrage',
    status: 'neu',
    createdAt: '2026-12-21T10:00:00.000Z',
    updatedAt: '2026-12-21T10:00:00.000Z',
    contact: { salutation, firstName: 'Erika', lastName: 'Muster', email: 'erika@example.org', phone: '0301234567', country: 'Deutschland' },
    payload: {},
    summary: [],
    uploads: [],
    internalNotes: [],
    timeline: [],
  };
  const element = await BestellungSeite({ params: Promise.resolve({ id: '42' }), searchParams: Promise.resolve({ t: 'schluessel' }) });
  return renderToStaticMarkup(element);
};

beforeEach(() => {
  geladen.vorgang = undefined;
});

describe('Vorgangsseite: Name (REQ-58)', () => {
  it.each([
    ['Frau', 'Frau Erika Muster'],
    ['Divers', 'Erika Muster'],
    [undefined, 'Erika Muster'],
    ['Dr.', 'Dr. Erika Muster'],
  ])('Anrede %s: „%s“', async (anrede, name) => {
    const html = await seite(anrede);
    expect(html).toContain(`>${name}<`);
    if (anrede === 'Divers') expect(html).not.toContain('Divers');
  });
});

describe('Vorgangsseite: Hinweis aufs Kundenkonto (E-14)', () => {
  it('steht nur da, wenn es das Konto gibt', async () => {
    konto.an = false;
    expect(await seite(undefined)).not.toContain('href="/konto"');
    konto.an = true;
    expect(await seite(undefined)).toContain('href="/konto"');
    konto.an = false;
  });
});
