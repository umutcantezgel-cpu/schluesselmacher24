'use client';

import { useSyncExternalStore } from 'react';

import { zeigerFein } from '@/lib/bewegung';

const ANFRAGE = '(hover: hover) and (pointer: fine)';

function abonnieren(rueckruf: () => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const anfrage = window.matchMedia(ANFRAGE);
  anfrage.addEventListener?.('change', rueckruf);
  return () => anfrage.removeEventListener?.('change', rueckruf);
}

/** Ob ein feiner Zeiger (Maus, Stift) da ist; auf dem Server und beim Hydrieren nein. */
export function useZeigerFein(): boolean {
  return useSyncExternalStore(abonnieren, zeigerFein, () => false);
}
