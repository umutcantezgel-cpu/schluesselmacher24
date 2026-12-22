import type { Access } from 'payload';
import { describe, expect, it } from 'vitest';

import { Benutzer } from './Benutzer';

/*
 * Zugänge des Teams lesen und ändern (REQ-56, Stufe 0): Inhaber alle, Mitarbeiter nur den eigenen, Konten aus einer
 * anderen Sammlung keinen, auch nicht mit gleicher Nummer oder mit einem gleichnamigen Rollenfeld.
 */

const zugriff = (art: 'read' | 'update', user: unknown) =>
  (Benutzer.access![art] as Access)({ req: { user } } as Parameters<Access>[0]);

describe.each(['read', 'update'] as const)('Benutzer: %s', (art) => {
  it('Inhaber: alle; Mitarbeiter: nur das eigene Konto; ohne Anmeldung: nichts', () => {
    expect(zugriff(art, { id: 1, collection: 'benutzer', rollen: ['inhaber'] })).toBe(true);
    expect(zugriff(art, { id: 3, collection: 'benutzer', rollen: ['mitarbeiter'] })).toEqual({ id: { equals: 3 } });
    expect(zugriff(art, { id: 4, collection: 'benutzer', rollen: [] })).toEqual({ id: { equals: 4 } });
    expect(zugriff(art, null)).toBe(false);
  });

  it('gleiche Nummer aus einer anderen Sammlung: kein Zugriff', () => {
    for (const user of [
      { id: 3, collection: 'kunden' },
      { id: 3, collection: 'kunden', rollen: ['mitarbeiter'] },
      { id: 1, collection: 'kunden', rollen: ['inhaber'] },
      { id: 3 },
    ]) {
      expect(zugriff(art, user)).toBe(false);
    }
  });
});
