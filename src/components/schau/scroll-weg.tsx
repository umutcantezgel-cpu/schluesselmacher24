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

/** Füllt der Halt den Bildschirm? Der Weg hat oben begonnen und reicht unten noch fast bis zum Rand. */
export function haeltAn(oben: number, unten: number, hoehe: number): boolean {
  return oben < 0 && unten > hoehe * 0.95;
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
 * die Stelle geht an den Film, der ihr weich nachläuft (`spule.js`, A-200). Bei „ruhig“ und ohne JavaScript ist es ein gewöhnlicher Abschnitt: Standbild und
 * alle Texte untereinander (schau.css). `data-haelt` steht, solange der Halt den Bildschirm füllt: Dann treten die
 * Schwebeknöpfe auf Telefon und Tablet zurück (E-18, globals.css).
 */
export function ScrollWeg({ handRef, stationen, laenge = 4, className, children }: ScrollWegProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [station, setStation] = useState(0);
  const [haelt, setHaelt] = useState(false);
  const bewegung = useBewegung();

  useEffect(() => {
    const weg = ref.current;
    if (!weg || bewegung !== 'an') return undefined;
    let bild = 0;
    let vorher = '';
    const folge = () => {
      bild = 0;
      const { top, height } = weg.getBoundingClientRect();
      const stelle = Math.min(1, Math.max(0, -top / Math.max(1, height - window.innerHeight)));
      handRef.current?.(stelle);
      // React rechnet nur, wenn eine Station wechselt oder die Bühne ein- und ausrastet, nicht in jedem Bild.
      const nummer = stationAn(stelle, stationen);
      const steht = haeltAn(top, top + height, window.innerHeight);
      const stand = `${nummer} ${steht}`;
      if (stand === vorher) return;
      vorher = stand;
      setStation(nummer);
      setHaelt(steht);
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
      setHaelt(false);
    };
  }, [bewegung, handRef, stationen]);

  return (
    <div ref={ref} data-motion="B-73" className={cn('sm24-weg', className)} style={{ '--weg': laenge } as CSSProperties}>
      <div className="sm24-halt" data-station={station} data-haelt={haelt || undefined}>
        {children}
      </div>
    </div>
  );
}
