'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { cn } from '@/lib/cn';

import type { FilmHand } from './film-leinwand';

/** Nummer der Station an der Stelle `wo`: die letzte, deren Beginn erreicht ist. */
export function stationAn(wo: number, beginn: readonly number[]): number {
  let station = 0;
  beginn.forEach((ab, i) => {
    if (wo >= ab) station = i;
  });
  return station;
}

export interface ScrollWegProps {
  /** Film, der dem Blättern folgt. */
  handRef: RefObject<FilmHand | null>;
  /** Beginn jeder Station (0 bis 1); die laufende Nummer steht als `data-station` am Halt. */
  stationen: readonly number[];
  /** Länge des Weges in Bildschirmhöhen. */
  laenge?: number;
  className?: string;
  children: ReactNode;
}

/**
 * B-73 · Weg zum Film (A-197): Bei Bewegung „an“ bleibt der Halt stehen, während man durch die Länge des Weges blättert;
 * die Stelle geht weich an den Film. Bei „ruhig“ und ohne JavaScript ist es ein gewöhnlicher Abschnitt: Standbild und
 * alle Texte untereinander (schau.css).
 */
export function ScrollWeg({ handRef, stationen, laenge = 4, className, children }: ScrollWegProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [station, setStation] = useState(0);
  const bewegung = useBewegung();

  useEffect(() => {
    const weg = ref.current;
    if (!weg || bewegung !== 'an') return undefined;
    let bild = 0;
    let stelle = -1;
    const ziel = () => {
      const { top, height } = weg.getBoundingClientRect();
      return Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
    };
    const folge = () => {
      bild = 0;
      const soll = ziel();
      stelle = stelle < 0 ? soll : stelle + (soll - stelle) * 0.22;
      if (Math.abs(soll - stelle) < 0.0015) stelle = soll;
      handRef.current?.(stelle);
      setStation(stationAn(stelle, stationen));
      if (stelle !== soll) bild = requestAnimationFrame(folge);
    };
    const wecke = () => {
      bild ||= requestAnimationFrame(folge);
    };
    wecke();
    window.addEventListener('scroll', wecke, { passive: true });
    window.addEventListener('resize', wecke);
    return () => {
      cancelAnimationFrame(bild);
      window.removeEventListener('scroll', wecke);
      window.removeEventListener('resize', wecke);
    };
  }, [bewegung, handRef, stationen]);

  return (
    <div ref={ref} data-motion="B-73" className={cn('sm24-weg', className)} style={{ '--weg': laenge } as CSSProperties}>
      <div className="sm24-halt" data-station={station}>
        {children}
      </div>
    </div>
  );
}
