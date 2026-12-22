import 'server-only';

import { fehlerArt } from '@/lib/server/fehler-art';
import type { KontoSitzung } from '@/lib/server/konto';
import { kontoSitzung } from '@/lib/server/konto-cookie';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';

/** Wer die Seite aufruft: angemeldet, nicht angemeldet, oder das Konto ist gerade nicht erreichbar. */
export async function kontoZugang(): Promise<KontoSitzung | 'abgemeldet' | 'nicht-erreichbar'> {
  if (!kundenkontoVerfuegbar()) return 'nicht-erreichbar';
  try {
    return (await kontoSitzung()) ?? 'abgemeldet';
  } catch (error) {
    console.error('[konto] Anmeldung nicht lesbar:', fehlerArt(error));
    return 'nicht-erreichbar';
  }
}
