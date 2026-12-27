'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';

import type { BandDekor } from '@/components/layout/band-dunkel-buehne';

import { useBewegung } from './use-bewegung';
import { useRuheBereit } from './use-ruhe-bereit';

/**
 * Schmückende Bewegungsbühne als eigenes Paket (Z-09, A-164, A-194). Sie zeigt nur im Browser bei Bewegung „an“ etwas,
 * auf dem Server und beim Hydrieren nichts. Ihr Code (Scroll-Parallax, Lichtpunkte, Oszilloskop, HUD-Raster) lädt
 * erst, sobald das Band nahe am Bild ist und der Browser Leerlauf hat (`useRuheBereit`), mit „Daten sparen“ gar nicht.
 * Next lädt ein `dynamic`-Paket erst, wenn es gerendert wird (Leitfaden „Lazy Loading“).
 */
const BandBuehne = dynamic(
  () => import('@/components/layout/band-dunkel-buehne').then((modul) => modul.BandDunkelBuehne),
  { ssr: false },
);

/**
 * Bühne des dunklen Bandes (B-44); bei „ruhig“ wird ihr Code gar nicht geladen. Bis sie lädt, steht an ihrer
 * Stelle eine leere Messfläche (ohne eigenen Stapelkontext, damit die Bühne später wie bisher mit dem Band mischt).
 */
export function BandDunkelBuehneSpaet({ dekor }: { dekor: BandDekor }) {
  const ref = useRef<HTMLDivElement>(null);
  const bereit = useRuheBereit(ref);
  const bewegung = useBewegung();
  if (!bereit) return <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0" />;
  return bewegung === 'an' ? <BandBuehne dekor={dekor} /> : null;
}
