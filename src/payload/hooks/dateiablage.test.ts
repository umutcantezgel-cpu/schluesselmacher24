import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PayloadRequest } from 'payload';

import { Kundendateien } from '../collections/Kundendateien';
import { InterneDateien } from '../collections/InterneDateien';
import { Medien } from '../collections/Medien';
import { MELDUNG_OHNE_DATEIABLAGE, dateiablagePruefen, hochladenMoeglich } from './dateiablage';

/* Hochladen im Backend ohne Dateiablage (FA-VORSCHAU-ADMIN): Auf Vercel ohne STORAGE_* sagt das Backend
 * verständlich, warum es nicht geht, statt mit einem allgemeinen Fehler zu scheitern. */

const ABLAGE = ['STORAGE_BUCKET', 'STORAGE_ACCESS_KEY', 'STORAGE_SECRET_KEY', 'SM24_STORAGE', 'VERCEL', 'SM24_READONLY_CONTENT'];

type HookArgs = Parameters<typeof dateiablagePruefen>[0];
const aufruf = (operation: HookArgs['operation'], mitDatei: boolean) =>
  dateiablagePruefen({
    operation,
    req: { file: mitDatei ? { name: 'foto.jpg', data: Buffer.from('x'), mimetype: 'image/jpeg', size: 1 } : undefined } as unknown as PayloadRequest,
    args: {},
    collection: Medien,
    context: {},
  } as unknown as HookArgs);

beforeEach(() => {
  for (const name of ABLAGE) vi.stubEnv(name, undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe('Dateiablage im Backend', () => {
  it('lokal (beschreibbare Festplatte) und mit Ablage ist Hochladen möglich', () => {
    expect(hochladenMoeglich()).toBe(true);
    vi.stubEnv('VERCEL', '1');
    expect(hochladenMoeglich()).toBe(false);
    vi.stubEnv('STORAGE_BUCKET', 'sm24-dateien');
    vi.stubEnv('STORAGE_ACCESS_KEY', 'erfunden');
    vi.stubEnv('STORAGE_SECRET_KEY', 'erfunden');
    expect(hochladenMoeglich()).toBe(true);
  });

  it('auf Vercel ohne Ablage: Anlegen und neue Datei scheitern mit klarer Meldung', async () => {
    vi.stubEnv('VERCEL', '1');
    for (const [operation, mitDatei] of [['create', true], ['create', false], ['update', true]] as const) {
      expect(() => aufruf(operation, mitDatei)).toThrow(MELDUNG_OHNE_DATEIABLAGE);
    }
    try {
      aufruf('create', true);
    } catch (fehler) {
      // Öffentlich (Status ≠ 500): Das Backend zeigt den Text, nicht „Etwas ist schiefgelaufen“.
      expect(fehler).toMatchObject({ status: 503, isPublic: true });
    }
    // Ohne neue Datei bleiben Änderungen, Lesen und Löschen möglich.
    expect(aufruf('update', false)).toBeUndefined();
    expect(aufruf('read', false)).toBeUndefined();
    expect(aufruf('delete', false)).toBeUndefined();
  });

  it('lokal und mit Ablage greift die Prüfung nicht', () => {
    expect(aufruf('create', true)).toBeUndefined();
    vi.stubEnv('VERCEL', '1');
    vi.stubEnv('STORAGE_BUCKET', 'sm24-dateien');
    vi.stubEnv('STORAGE_ACCESS_KEY', 'erfunden');
    vi.stubEnv('STORAGE_SECRET_KEY', 'erfunden');
    expect(aufruf('create', true)).toBeUndefined();
  });

  it('nennt den Weg zur Ablage und gilt für alle Upload-Sammlungen', () => {
    expect(MELDUNG_OHNE_DATEIABLAGE).toMatch(/STORAGE_\*/);
    expect(MELDUNG_OHNE_DATEIABLAGE).toMatch(/docs\/LIVEGANG\.md/);
    // Ein Doppelpunkt machte im Backend aus der Meldung eine zerstückelte Feldliste.
    expect(MELDUNG_OHNE_DATEIABLAGE).not.toContain(':');
    for (const sammlung of [Medien, InterneDateien, Kundendateien]) {
      expect(sammlung.upload).toBeTruthy();
      expect(sammlung.hooks?.beforeOperation).toContain(dateiablagePruefen);
    }
  });
});
