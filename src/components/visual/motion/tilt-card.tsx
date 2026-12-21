'use client';

import { m, useSpring } from 'framer-motion';
import type { PointerEvent, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { SM24_SPRINGS } from './springs';
import { useBewegung } from './use-bewegung';
import { useZeigerFein } from './use-zeiger-fein';

export interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Größte Neigung in Grad (Standard 4). */
  maxGrad?: number;
}

const FEDER = {
  stiffness: SM24_SPRINGS.glide.stiffness,
  damping: SM24_SPRINGS.glide.damping,
  mass: SM24_SPRINGS.glide.mass,
};

/**
 * 3D-Neigung (M0): Die Karte kippt höchstens ±4° zum Zeiger (`perspective(1100px)`) und federt beim
 * Verlassen zurück. Nur mit feinem Zeiger und Bewegung „an“; auf Touch-Geräten und bei „ruhig“ ruht
 * sie. Kein Lichtglanz, weil Dokument 06 (Abschnitt 14) keine Verläufe zulässt.
 */
// Kennung B-65 (Register K-007): 3D-Neigung der Karte, Feder der Gleitfeder.
export function TiltCard({ children, className, maxGrad = 4 }: TiltCardProps) {
  const bewegung = useBewegung();
  const fein = useZeigerFein();
  const aktiv = fein && bewegung === 'an';
  const rotateX = useSpring(0, FEDER);
  const rotateY = useSpring(0, FEDER);

  const bewegen = (event: PointerEvent<HTMLDivElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    rotateY.set(((event.clientX - r.left) / r.width - 0.5) * 2 * maxGrad);
    rotateX.set(-((event.clientY - r.top) / r.height - 0.5) * 2 * maxGrad);
  };
  const verlassen = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <m.div
      className={cn('relative', className)}
      style={aktiv ? { rotateX, rotateY, transformPerspective: 1100 } : undefined}
      onPointerMove={aktiv ? bewegen : undefined}
      onPointerLeave={aktiv ? verlassen : undefined}
    >
      {children}
    </m.div>
  );
}
