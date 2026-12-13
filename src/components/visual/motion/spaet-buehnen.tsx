'use client';

import dynamic from 'next/dynamic';
import { useSyncExternalStore } from 'react';

import type { BandDekor } from '@/components/layout/band-dunkel-buehne';

import { useBewegung } from './use-bewegung';

/**
 * Schmückende Bewegungsbühnen als eigene Pakete (Z-09, A-164). Sie zeigen nur im Browser bei Bewegung „an“
 * etwas, auf dem Server und beim Hydrieren nichts. Ihr Code (Scroll-Parallax, Lichtpunkte, Oszilloskop,
 * HUD-Raster) lädt deshalb erst, wenn sie wirklich erscheinen, und nicht mit dem ersten Bildschirm.
 */
const HeroBuehne = dynamic(
  () => import('@/components/start/start-hero-motion').then((modul) => modul.StartHeroMotion),
  { ssr: false },
);
const BandBuehne = dynamic(
  () => import('@/components/layout/band-dunkel-buehne').then((modul) => modul.BandDunkelBuehne),
  { ssr: false },
);

/** Ab hier zeigt der Hero seine Bühne (`hidden lg:block` in `StartHeroMotion`). */
const HERO_BREIT_AB = '(min-width: 1024px)';

function beobachteBreite(melden: () => void): () => void {
  if (typeof window.matchMedia !== 'function') return () => {};
  const liste = window.matchMedia(HERO_BREIT_AB);
  liste.addEventListener('change', melden);
  return () => liste.removeEventListener('change', melden);
}

const breitJetzt = () => typeof window.matchMedia === 'function' && window.matchMedia(HERO_BREIT_AB).matches;

/** Bühne des Startseiten-Heros: mobil und bei „ruhig“ wird ihr Code gar nicht geladen. */
export function StartHeroBuehne() {
  const bewegung = useBewegung();
  const breit = useSyncExternalStore(beobachteBreite, breitJetzt, () => false);
  return bewegung === 'an' && breit ? <HeroBuehne /> : null;
}

/** Bühne des dunklen Bandes; bei „ruhig“ wird ihr Code gar nicht geladen. */
export function BandDunkelBuehneSpaet({ dekor }: { dekor: BandDekor }) {
  return useBewegung() === 'an' ? <BandBuehne dekor={dekor} /> : null;
}
