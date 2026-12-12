import type { CityPage } from '@/lib/types';

import { hubGruende } from './pruefung';
import { STADT_HUBS } from './staedte';
import type { StadtHub } from './typen';

/*
 * Bereitschaft eines Stadt-Hubs für Suchmaschinen (ML-001, ML-010). Diese Funktion schaltet nichts frei: Ob und wie
 * sie in `src/lib/rechtliches/indexierung.ts` wirkt, entscheidet der Orchestrator. Sie meldet nur, ob zur Ortsseite
 * ein Hub mit gleichem Gemeindeschlüssel gehört und ob die Hub-Prüfung Gründe findet. `stadtIndexierbar` und
 * `ortsseiteGruende` bleiben davon unberührt (G8).
 */

export interface HubBereitschaft {
  bereit: boolean;
  gruende: string[];
}

type Ort = Pick<CityPage, 'slug' | 'city' | 'gemeindeschluessel'>;

/**
 * Prüft den Hub zur Ortsseite `ort`. `alleOrte` liefert die Ortsnamen, die beim Textvergleich herausfallen, damit zwei
 * Hubs nicht nur durch den Stadtnamen verschieden wirken.
 */
export function hubBereitschaft(ort: Ort, alleOrte: readonly Pick<CityPage, 'slug' | 'city'>[], hubs: readonly StadtHub[] = STADT_HUBS): HubBereitschaft {
  const hub = hubs.find((kandidat) => kandidat.slug === ort.slug);
  if (!hub) return { bereit: false, gruende: ['Zu dieser Adresse gibt es keinen Hub.'] };
  if (!ort.gemeindeschluessel || ort.gemeindeschluessel !== hub.gemeindeschluessel) {
    return { bereit: false, gruende: ['Gemeindeschlüssel von Ortsseite und Hub stimmen nicht überein.'] };
  }
  const ortsnamen = (kandidat: StadtHub) => alleOrte.filter((eintrag) => eintrag.slug === kandidat.slug).map((eintrag) => eintrag.city);
  const gruende = hubGruende(hub, hubs, ortsnamen);
  return { bereit: gruende.length === 0, gruende };
}
