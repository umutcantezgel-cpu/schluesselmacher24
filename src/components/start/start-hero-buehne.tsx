'use client';

import dynamic from 'next/dynamic';
import { useRef, useSyncExternalStore, type ReactNode } from 'react';

import { PauseKnopf, useDauerschleife } from '@/components/visual/motion/dauerschleife';
import { useRuheBereit } from '@/components/visual/motion/use-ruhe-bereit';

/** Eigenes Paket wie die Bandbühne (`spaet-buehnen.tsx`), aber eigene Datei: So trägt nur die Startseite diesen Code. */
const HeroBuehne = dynamic(() => import('./start-hero-motion').then((modul) => modul.StartHeroMotion), { ssr: false });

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
 * Bildgrund des Startseiten-Heros mit seiner Bühne (B-78). Der Grund (`children`, das Foto) steht sofort da;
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
