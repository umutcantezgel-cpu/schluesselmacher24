import { beforeEach, describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import type { Blatt } from '@/lib/pdf/blatt';
import { buildPayloadBase } from '@/lib/projektanfrage/schliessanlage';
import { LIMITS, resetRateLimits } from '@/lib/server/rate-limit';
import type { SchluesselprofilEinstellung } from '@/lib/types';
import { SCHLIESSANLAGE_EINGABE as EINGABE } from '@/test/projektanfrage-eingaben';

/* Schließplan als PDF vor dem Absenden (REQ-37): nur POST, nichts in der Adresse, nichts gespeichert. Daten erfunden (G4). */

vi.mock('next/headers', () => ({ headers: async () => new Headers({ 'x-forwarded-for': '203.0.113.37' }) }));

const stand = vi.hoisted(() => ({ keyProfile: undefined as SchluesselprofilEinstellung | undefined, blatt: null as Blatt | null }));
vi.mock('@/lib/data', () => ({
  getCollection: async (name: keyof typeof defaults) => defaults[name](),
  getSettings: async () => ({ ...defaults.settings(), keyProfile: stand.keyProfile }),
}));
// Das PDF entsteht wirklich; das Blatt dazu merken wir uns, weil sein Text im PDF gepackt ist.
vi.mock('@/lib/pdf/erzeuge-pdf', async (original) => {
  const { erzeugePdf } = await original<typeof import('@/lib/pdf/erzeuge-pdf')>();
  return { erzeugePdf: (blatt: Blatt) => erzeugePdf((stand.blatt = blatt)) };
});

const route = await import('./route');

const { desiredSystem, doors, groups, access } = buildPayloadBase(EINGABE);
const PLAN = JSON.stringify({ desiredSystem, doors, groups, access, contact: EINGABE.contact });

/** Wie das Formular im Abschluss: ein Feld `plan`, kodiert wie ein gewöhnliches Formular. */
const anfrage = (plan: string) =>
  new Request('https://test.example/schliessanlagen/konfigurator/schliessplan.pdf', { method: 'POST', body: new URLSearchParams({ plan }) });

beforeEach(() => resetRateLimits());

describe('POST /schliessanlagen/konfigurator/schliessplan.pdf (REQ-37)', () => {
  it('liefert das PDF als Datei, ohne Zwischenspeicher und ohne Aufnahme in Suchmaschinen', async () => {
    const antwort = await route.POST(anfrage(PLAN));
    expect(antwort.status).toBe(200);
    expect(Object.fromEntries(antwort.headers)).toMatchObject({
      'content-type': 'application/pdf',
      'content-disposition': 'attachment; filename="Schliessplan.pdf"',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    });
    const text = Buffer.from(await antwort.arrayBuffer()).toString('latin1');
    expect(text.startsWith('%PDF-')).toBe(true);
    expect(text).toContain('/Lang (de-DE)');
    expect(text).toContain('/StructTreeRoot');
  });

  it('nennt das Schlüsselprofil aus den Einstellungen, ohne gepflegten Text das Werksprofil (REQ-42)', async () => {
    const zeile = async (keyProfile?: SchluesselprofilEinstellung) => {
      stand.keyProfile = keyProfile;
      expect((await route.POST(anfrage(PLAN))).status).toBe(200);
      return stand.blatt!.kopf.find((z) => z.name === 'Schlüsselprofil')!.wert;
    };
    expect(await zeile()).toBe('Werksprofil des Herstellers');
    expect(await zeile({ profil: 'eigenprofil', eigenprofilText: '' })).toBe('Werksprofil des Herstellers');
    expect(await zeile({ profil: 'eigenprofil', eigenprofilText: 'Erfundener Testsatz.' })).toBe('Eigenprofil. Erfundener Testsatz.');
  });

  it('kennt kein GET: Der Plan steht nie in einer Adresse', () => {
    expect(Object.keys(route)).toEqual(['POST']);
  });

  it('lehnt unvollständige, unlesbare und zu große Eingaben mit 400 ab und sagt, was zu tun ist', async () => {
    const ohneName = JSON.stringify({ desiredSystem, doors: [{ ...doors[0], label: '' }], groups, access });
    for (const plan of ['', '{', ohneName, 'x'.repeat(600_000)]) {
      const antwort = await route.POST(anfrage(plan));
      expect(antwort.status, plan.slice(0, 20)).toBe(400);
      expect(await antwort.text()).toContain('prüfen Sie Türen und Schlüssel im Konfigurator');
    }
  });

  it('bremst zu viele Aufrufe mit 429', async () => {
    for (let i = 0; i < LIMITS.schliessplanPdf.limit; i++) await route.POST(anfrage(''));
    expect((await route.POST(anfrage(PLAN))).status).toBe(429);
  });
});
