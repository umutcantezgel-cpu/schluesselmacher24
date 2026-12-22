import { readdirSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { istPrivaterPfad, PRIVATE_PFADE } from './google-analytics';

/** Alle Seiten unter src/app/(site), deren Adresse ein `[id]` trägt (Vorgangsnummer im Pfad). */
function routenMitId(ordner = path.resolve(__dirname, '../../app/(site)'), pfad = ''): string[] {
  const funde: string[] = [];
  for (const eintrag of readdirSync(ordner, { withFileTypes: true })) {
    if (!eintrag.isDirectory()) continue;
    const name = eintrag.name;
    // Routengruppen „(…)“ stehen nicht in der Adresse.
    const teil = /^\(.*\)$/.test(name) ? '' : `/${name}`;
    if (name === '[id]') funde.push(pfad || '/');
    else funde.push(...routenMitId(path.join(ordner, name), pfad + teil));
  }
  return funde;
}

describe('Google Analytics: private Seiten (A-168)', () => {
  it('misst keine Seite, deren Adresse eine Vorgangsnummer trägt', () => {
    const routen = routenMitId();
    expect(routen.length).toBeGreaterThanOrEqual(3);
    for (const route of routen) expect(istPrivaterPfad(`${route}/SM-2026-00042`), route).toBe(true);
  });

  it('nimmt Unterseiten mit, aber keine Seiten mit gleichem Anfang', () => {
    expect(istPrivaterPfad('/bestellung')).toBe(true);
    expect(istPrivaterPfad('/autoschluessel/termin-buchen/SM-1')).toBe(true);
    expect(istPrivaterPfad('/autoschluessel')).toBe(false);
    expect(istPrivaterPfad('/konto/anmelden')).toBe(true);
    expect(istPrivaterPfad('/bestellungen-info')).toBe(false);
    expect(PRIVATE_PFADE.every((p) => p.startsWith('/'))).toBe(true);
  });
});
