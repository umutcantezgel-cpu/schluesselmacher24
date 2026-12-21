'use client';

import { m, useSpring } from 'framer-motion';
import type { PointerEvent, ReactNode } from 'react';

import { cn } from '@/lib/cn';

import { SM24_SPRINGS } from './springs';
import { useBewegung } from './use-bewegung';
import { useZeigerFein } from './use-zeiger-fein';

export interface MagneticSlotProps {
  children: ReactNode;
  className?: string;
  /** Größter Weg zum Zeiger in px (Standard 5). */
  staerke?: number;
}

const FEDER = {
  stiffness: SM24_SPRINGS.magnetic.stiffness,
  damping: SM24_SPRINGS.magnetic.damping,
  mass: SM24_SPRINGS.magnetic.mass,
};

/**
 * Magnetischer Halter (M0): Knopf oder Link folgt dem Zeiger höchstens 5 px und federt beim
 * Verlassen zurück. Nur mit feinem Zeiger und Bewegung „an“, sonst ruht es.
 */
// Kennung B-66 (Register K-007): magnetischer Halter am Zeiger, Feder magnetic.
export function MagneticSlot({ children, className, staerke = 5 }: MagneticSlotProps) {
  const bewegung = useBewegung();
  const fein = useZeigerFein();
  const x = useSpring(0, FEDER);
  const y = useSpring(0, FEDER);

  const aktiv = fein && bewegung === 'an';

  const bewegen = (event: PointerEvent<HTMLSpanElement>) => {
    const r = event.currentTarget.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return;
    const dx = (event.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (event.clientY - (r.top + r.height / 2)) / (r.height / 2);
    x.set(Math.max(-1, Math.min(1, dx)) * staerke);
    y.set(Math.max(-1, Math.min(1, dy)) * staerke);
  };
  const verlassen = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <m.span
      className={cn('inline-flex', className)}
      style={aktiv ? { x, y } : undefined}
      onPointerMove={aktiv ? bewegen : undefined}
      onPointerLeave={aktiv ? verlassen : undefined}
    >
      {children}
    </m.span>
  );
}
