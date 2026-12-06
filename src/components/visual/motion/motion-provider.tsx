'use client';

import { LazyMotion, MotionConfig } from 'framer-motion';
import type { ReactNode } from 'react';

import { EinBeobachter } from './ein-beobachter';
import { useBewegung } from './use-bewegung';

const ladeFunktionen = () => import('./motion-features').then((modul) => modul.default);

/**
 * Laufzeit für alle `m.*`-Bausteine (M0). Die Funktionen kommen asynchron nach; bis dahin
 * steht alles im Endbild. „ruhig“ (Schalter im Fuß, Systemeinstellung) schaltet jede
 * Transform- und Layout-Bewegung ab.
 */
export function MotionProvider({ children }: { children: ReactNode }) {
  const bewegung = useBewegung();
  return (
    <LazyMotion features={ladeFunktionen}>
      <MotionConfig reducedMotion={bewegung === 'ruhig' ? 'always' : 'user'}>
        <EinBeobachter />
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
