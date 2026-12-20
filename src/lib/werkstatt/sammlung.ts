import { useSyncExternalStore } from 'react';

import { RAETSEL_IDS, type RaetselId } from './plan';

/*
 * Werkstatt-Sammlung (A-190): welche Rätsel in diesem Besuch gelöst sind. Der Stand liegt nur im Arbeitsspeicher der
 * Seite und gilt über Seitenwechsel hinweg, nichts kommt in den Speicher des Geräts (kein Eintrag für
 * Cookie-Einstellungen und Datenschutz nötig); Neuladen beginnt die Sammlung neu. Rätselbrett im Kopf und Regal im
 * Fuß lesen denselben Stand.
 */

const LEER: readonly RaetselId[] = [];
let stand: readonly RaetselId[] = LEER;
const hoerer = new Set<() => void>();

function abonnieren(rueckruf: () => void): () => void {
  hoerer.add(rueckruf);
  return () => hoerer.delete(rueckruf);
}

/** Rätsel als gelöst eintragen; liefert die neue Zahl gelöster Rätsel. */
export function loesen(id: RaetselId): number {
  if (!stand.includes(id)) {
    stand = RAETSEL_IDS.filter((r) => r === id || stand.includes(r));
    hoerer.forEach((rueckruf) => rueckruf());
  }
  return stand.length;
}

/** Gelöste Rätsel in Seitenfolge; auf dem Server und beim Hydrieren leer. */
export function useSammlung(): readonly RaetselId[] {
  return useSyncExternalStore(
    abonnieren,
    () => stand,
    () => LEER,
  );
}

/** Nur für Tests: Sammlung leeren. */
export function sammlungLeeren(): void {
  stand = LEER;
  hoerer.forEach((rueckruf) => rueckruf());
}
