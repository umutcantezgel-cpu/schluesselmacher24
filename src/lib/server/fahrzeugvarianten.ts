import 'server-only';

import { promises as fs } from 'node:fs';
import path from 'node:path';

import type { VariantenRoh } from '@/lib/fahrzeuge/varianten';

/**
 * Motorisierungen je Pkw-Reihe aus content/fahrzeugvarianten.json (FA-FAHRZEUGDB, A-089). Die Datei entsteht
 * aus KBA FZ 2.2 mit scripts/fahrzeuge-varianten-import.mjs; im Backend wird sie nicht gepflegt. Fehlt sie,
 * gibt es keine Motorisierungen: Die Auswahl bietet dann nur die freie Angabe (wie bisher).
 */
const DATEI = path.join(process.cwd(), 'content', 'fahrzeugvarianten.json');

let geladen: Promise<Record<string, VariantenRoh>> | null = null;

async function alleVarianten(): Promise<Record<string, VariantenRoh>> {
  geladen ??= fs
    .readFile(DATEI, 'utf8')
    .then((roh) => {
      const daten = JSON.parse(roh) as { reihen?: Record<string, VariantenRoh> };
      return daten.reihen && typeof daten.reihen === 'object' ? daten.reihen : {};
    })
    .catch(() => ({}));
  return geladen;
}

/** Motorisierungen einer Reihe (Kennung wie im Katalog) oder null, wenn die Reihe keine trägt. */
export async function variantenDerReihe(reiheId: string): Promise<VariantenRoh | null> {
  if (!/^[a-z0-9-]{1,120}$/.test(reiheId)) return null;
  const alle = await alleVarianten();
  return Object.hasOwn(alle, reiheId) ? alle[reiheId] : null;
}
