'use client';

import dynamic from 'next/dynamic';
import { useRef, useSyncExternalStore, type ReactNode } from 'react';

import type { BandDekor } from '@/components/layout/band-dunkel-buehne';

import { PauseKnopf, useDauerschleife } from './dauerschleife';
import { useBewegung } from './use-bewegung';
import { useRuheBereit } from './use-ruhe-bereit';

/**
 * Schmückende Bewegungsbühnen als eigene Pakete (Z-09, A-164, A-194). Sie zeigen nur im Browser bei
 * Bewegung „an“ etwas, auf dem Server und beim Hydrieren nichts. Ihr Code (Scroll-Parallax, Lichtpunkte,
 * Oszilloskop, HUD-Raster) lädt erst, wenn sie wirklich erscheinen: die Bandbühne, sobald das Band nahe am
 * Bild ist, beide erst im Leerlauf des Browsers (`useRuheBereit`) und mit „Daten sparen“ gar nicht.
 * Next lädt ein `dynamic`-Paket erst, wenn es gerendert wird (Leitfaden „Lazy Loading“).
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

/**
 * Bildgrund des Startseiten-Heros mit seiner Bühne (B-48). Der Grund (`children`, das Foto) steht sofort da;
 * die Bühne kommt ab 1024 px bei „an“ im Leerlauf dazu, mobil und bei „ruhig“ wird ihr Code gar nicht geladen.
 * Ring und Schweben sind Dauerschleifen (`useDauerschleife` am Grund): Der Pause-Knopf steht oben rechts
 * außerhalb des Grundes, denn dessen `-z-10` läge unter dem Text und finge keinen Klick.
 */
export function StartHeroBuehne({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { laeuft, pausiert, bewegung, umschalten } = useDauerschleife(ref);
  const breit = useSyncExternalStore(beobachteBreite, breitJetzt, () => false);
  const bereit = useRuheBereit();
  const zeigen = bewegung === 'an' && breit && bereit;
  return (
    <>
      <div ref={ref} className="absolute inset-0 -z-10">
        {children}
        {zeigen ? <HeroBuehne laeuft={laeuft} /> : null}
      </div>
      {zeigen ? (
        <PauseKnopf
          pausiert={pausiert}
          onUmschalten={umschalten}
          bewegung={bewegung}
          was="Animation im Kopfbild"
          flaeche="dunkel"
          className="pointer-events-auto absolute right-rand top-6"
        />
      ) : null}
    </>
  );
}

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
