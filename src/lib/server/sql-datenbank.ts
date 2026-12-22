import 'server-only';

import type { PostgresAdapter } from '@payloadcms/db-postgres';

import type { SqlAusfuehrer } from './ratenzaehler';

/** Direkter Weg zur Datenbank für einzelne SQL-Anweisungen, die in einem Zug laufen müssen (Zähler, Einmal-Links). */
export async function sqlDatenbank(): Promise<SqlAusfuehrer> {
  // Dynamisch: Die Payload-Konfiguration verlangt Geheimnisse, die es ohne
  // Datenbank (z. B. in Einheitstests) nicht gibt.
  const { payloadInstanz } = await import('@/lib/data/payload-adapter');
  const payload = await payloadInstanz();
  return (payload.db as unknown as PostgresAdapter).drizzle as unknown as SqlAusfuehrer;
}
