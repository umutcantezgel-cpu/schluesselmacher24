'use client';

import { create } from 'zustand';

/**
 * KI-Berater als Seitenleiste (A-166): rechts auf jeder Seite. `geladen` bleibt nach dem ersten Öffnen stehen, damit
 * das eingebettete Fenster (und mit ihm das Gespräch) bei Seitenwechseln und beim Schließen erhalten bleibt.
 */
interface BeraterState {
  offen: boolean;
  geladen: boolean;
  oeffnen: () => void;
  schliessen: () => void;
}

export const useBeraterSchublade = create<BeraterState>((set) => ({
  offen: false,
  geladen: false,
  oeffnen: () => set({ offen: true, geladen: true }),
  schliessen: () => set({ offen: false }),
}));

/** Nachrichten des eingebetteten Beraters an die Seite (postMessage, nur gleiche Herkunft). */
export const BERATER_NACHRICHT = { navigation: 'sm24-berater-navigation', schliessen: 'sm24-berater-schliessen' } as const;

/** Adresse des eingebetteten Beraters (eigenes Wurzel-Layout, eigene Sicherheitsrichtlinie, noindex). */
export const BERATER_FENSTER = '/berater-fenster';

/**
 * Ziel einer Navigation aus dem eingebetteten Berater: nur eigene Pfade („/…“, nicht „//…“, keine Steuerzeichen),
 * sonst null. Schützt die Seite davor, auf fremde Adressen umgeleitet zu werden.
 */
export function navigationsZiel(daten: unknown): string | null {
  if (!daten || typeof daten !== 'object') return null;
  const { typ, href } = daten as { typ?: unknown; href?: unknown };
  if (typ !== BERATER_NACHRICHT.navigation || typeof href !== 'string') return null;
  if (!/^\/(?![/\\])/.test(href) || /[\u0000-\u001f\s]/.test(href) || href.length > 500) return null;
  return href;
}

/** Ob die Nachricht das Schließen verlangt. */
export function willSchliessen(daten: unknown): boolean {
  return Boolean(daten && typeof daten === 'object' && (daten as { typ?: unknown }).typ === BERATER_NACHRICHT.schliessen);
}
