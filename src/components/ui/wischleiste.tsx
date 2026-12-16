import { Children, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { motionStyle } from '@/components/visual/motion/motion-style';

import { WischFortschritt } from './wisch-fortschritt';

/*
 * Wischleiste mit Anschnitt (Dokument 07, Abschnitt 18; F3 Paket B3).
 * Unter 768 px eine Leiste zum Wischen: Karten 293 px, die nächste ist rechts angeschnitten.
 * Ab md dasselbe HTML als Raster. Keine Punkte, keine Pfeile, kein automatisches Weiterlaufen.
 * Motion-Paket M2: Karten blenden gestaffelt ein (`data-ein`), mobil zeigt eine 2-px-Spur den Fortschritt.
 */

export interface WischleisteProps {
  /** ID der Überschrift des Bereichs (`aria-labelledby`). */
  labelledBy: string;
  /** Anzahl der Spalten im Raster ab 768 px. */
  spalten?: 3 | 4;
  /** Die Karten; jede wird in ein Listenelement gelegt. */
  children: ReactNode;
  className?: string;
}

const RASTER: Record<3 | 4, string> = {
  3: 'md:grid-cols-3',
  4: 'md:grid-cols-2 lg:grid-cols-4',
};

export function Wischleiste({ labelledBy, spalten = 3, children, className }: WischleisteProps) {
  const karten = Children.toArray(children);

  return (
    <div
      role="region"
      aria-labelledby={labelledBy}
      tabIndex={0}
      className={cn('rounded-karte focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring', className)}
    >
      <ul
        className={cn(
          // Kein Einrasten (Querscroll-Befund 12/2026): `snap-mandatory` zog jede gehaltene Wischbewegung unter einem halben
          // Kartenabstand (158 px) zur vorigen Karte zurück. `overscroll-x-contain`: keine Zurück-Geste am Leistenende
          // (Dokument 11, Abschnitt 8). In der Leiste blenden die Karten nur auf; Versatz und Skalierung bleiben dem Raster.
          // Ohne Staffelung: Beim Wischen kommt eine Karte gerade in Sicht und soll nicht erst ihren Verzug abwarten
          // (`!`, weil motionStyle den Verzug inline setzt; A-118).
          '-mx-rand flex gap-6 overflow-x-auto overscroll-x-contain scroll-px-rand px-rand [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ruhig:scroll-auto',
          'max-md:[&>li]:[--ein-y:0px] max-md:[&>li]:[--ein-skala:1] max-md:[&>li]:![--sm24-delay:0s]',
          'md:mx-0 md:grid md:gap-6 md:overflow-visible md:px-0',
          RASTER[spalten],
        )}
        // Merkmal für Karten, die sich in der Leiste anders verhalten (Produktkarte behält ihr Bildfeld, A-177).
        data-wischleiste=""
      >
        {karten.map((karte, index) => (
          <li
            key={index}
            className="w-[293px] shrink-0 snap-start md:w-auto"
            data-ein="wait"
            style={motionStyle(Math.min(index, 7) * 0.075)}
          >
            {karte}
          </li>
        ))}
      </ul>
      <WischFortschritt />
    </div>
  );
}
