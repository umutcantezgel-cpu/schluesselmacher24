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
