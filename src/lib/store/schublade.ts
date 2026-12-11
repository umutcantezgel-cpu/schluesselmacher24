'use client';

import { create } from 'zustand';

/**
 * Warenkorb-Schublade (Fusionslauf F2): fährt von rechts herein. Der Kopf öffnet sie über den Warenkorbknopf,
 * die Schublade selbst steht einmal im Layout. Ohne JavaScript führt der Knopf als Link zu `/warenkorb`.
 */
interface SchubladeState {
  offen: boolean;
  oeffnen: () => void;
  schliessen: () => void;
}

export const useWarenkorbSchublade = create<SchubladeState>((set) => ({
  offen: false,
  oeffnen: () => set({ offen: true }),
  schliessen: () => set({ offen: false }),
}));

/**
 * Positionen, die seit dem letzten Stand neu im Warenkorb liegen (A-110, Plan E1-08). Die Schublade merkt
 * sich die bekannten Kennungen und zeigt nur die neuen mit „Neu“. Der Warenkorb selbst bleibt unverändert.
 */
export function neuePositionen(bekannt: ReadonlySet<string>, positionen: readonly { uid: string }[]): string[] {
  return positionen.filter((position) => !bekannt.has(position.uid)).map((position) => position.uid);
}
