import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { BusinessRecord } from '@/lib/types';

/* Name auf der Vorgangsseite (REQ-58): dieselbe Zeile wie in Zusammenfassung, PDF und Druck. Erfundene Daten (G4). */

const geladen = vi.hoisted(() => ({ vorgang: undefined as BusinessRecord | undefined }));

vi.mock('server-only', () => ({}));
// Das Formular lädt im Browser nach; das statische Rendern im Test wartet nicht darauf.
vi.mock('./nachweis-formular-spaet', async () => ({ NachweisFormularSpaet: (await import('./nachweis-formular')).NachweisFormular }));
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
// Mit Dateiablage; der Fall ohne steht im Test.
const ablage = vi.hoisted(() => ({ configured: true }));
vi.mock('@/lib/integrations', async (original) => ({ ...(await original<typeof import('@/lib/integrations')>()), storageStatus: () => ablage }));
vi.mock('@/lib/data', () => ({ getRecord: async () => geladen.vorgang, getSettings: async () => defaults.settings() }));

const { default: BestellungSeite } = await import('./page');

const seite = async (salutation: string | undefined, teil: Partial<BusinessRecord> = {}) => {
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
    ...teil,
  };
  const element = await BestellungSeite({ params: Promise.resolve({ id: '42' }), searchParams: Promise.resolve({ t: 'schluessel' }) });
  return renderToStaticMarkup(element);
};

beforeEach(() => {
  ablage.configured = true;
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

describe('Vorgangsseite: Nachweis nachreichen (E-07)', () => {
  const offen: Partial<BusinessRecord> = { payload: { quelle: 'autoschluessel-anfrage', workingKeys: 1, unterlagenNachreichen: true }, nachweis: 'fehlt' };
  const bereich = (html: string) => /<section id="nachweis"[\s\S]*?<\/section>/.exec(html)?.[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') ?? null;

  it('nennt den fehlenden Fahrzeugschein und bietet das Hochladen an', async () => {
    const html = await seite(undefined, offen);
    expect(bereich(html)).toContain('Uns fehlt noch der Fahrzeugschein (Zulassungsbescheinigung Teil I). Ohne diesen Nachweis fertigen wir keinen Schlüssel.');
    expect(bereich(html)).toContain('Nachweis absenden');
    expect(html).toMatch(/<option value="fahrzeugschein" selected="">Fahrzeugschein<\/option>/);
    expect(html).not.toMatch(/Antworten Sie (dafür|einfach)/);
  });

  it('„Weiß ich nicht“ zur Sicherungskarte: Der Kunde muss nichts tun (E-06)', async () => {
    const code: Partial<BusinessRecord> = { kind: 'bestellung', area: 'schluessel-nach-code', payload: { items: [{ sicherungskarte: 'unklar' }] }, nachweis: 'fehlt' };
    expect(bereich(await seite(undefined, code))).toContain('Sonst müssen Sie nichts tun.');
    // Fragt das Team ausdrücklich nach, gilt das nicht mehr.
    expect(bereich(await seite(undefined, { ...code, status: 'wartet-auf-kunde' }))).toContain('Uns fehlt noch die Sicherungskarte');
  });

  it('nach dem Hochladen: liegt vor, weitere Datei auf Wunsch; nach „geprüft“ und am Ende nichts mehr', async () => {
    const schein = { id: 'u1', fileName: 's.jpg', sizeBytes: 1, mimeType: 'image/jpeg', uploadedAt: '2026-12-22T10:00:00.000Z', category: 'fahrzeugschein' as const, steckplatz: 'fahrzeugschein' as const, storageKey: '7' };
    const text = bereich(await seite(undefined, { ...offen, nachweis: 'liegt-vor', uploads: [schein] }));
    expect(text).toContain('Ihr Nachweis liegt uns vor. Wir prüfen ihn.');
    expect(text).toContain('Weitere Datei hochladen');
    expect(text).not.toContain('Nachweis absenden');
    expect(bereich(await seite(undefined, { ...offen, nachweis: 'geprueft' }))).toBeNull();
    expect(bereich(await seite(undefined, { ...offen, status: 'storniert' }))).toBeNull();
    expect(bereich(await seite(undefined))).toBeNull();
  });

  it('ohne Dateiablage: Weg zur Kontaktseite statt eines Formulars, das nichts annimmt', async () => {
    ablage.configured = false;
    const html = await seite(undefined, offen);
    expect(bereich(html)).toContain('Hier können gerade keine Dateien angenommen werden.');
    expect(bereich(html)).not.toContain('Nachweis absenden');
    expect(html).toContain('href="/service-und-termin/kontakt"');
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
