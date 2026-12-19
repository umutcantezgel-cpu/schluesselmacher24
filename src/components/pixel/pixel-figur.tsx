import type { CSSProperties } from 'react';

import { cn } from '@/lib/cn';

import type { PixelFigur as Figur } from './figuren';

/*
 * Pixelfigur (A-187): eine Figur aus `figuren.ts` als SVG, eine Zelle = eine Einheit der viewBox. Die Farben kommen
 * über die Klassen `px-<rolle>` aus pixel.css (Tokens `--px-*`), so folgen sie dem Designsystem und der dunklen
 * Fläche. `zelle` setzt die Kantenlänge einer Zelle in px; ganzzahlige Werte halten die Kanten scharf. Mit `label`
 * ist die Figur ein Bild mit Namen für Screenreader, sonst Schmuck (`aria-hidden`).
 */
export function PixelFigur({
  figur,
  zelle = 4,
  label,
  className,
  style,
}: {
  figur: Figur;
  zelle?: number;
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      viewBox={`0 0 ${figur.b} ${figur.h}`}
      width={figur.b * zelle}
      height={figur.h * zelle}
      shapeRendering="crispEdges"
      className={cn('sm24-pixel', className)}
      style={style}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
    >
      {figur.ebenen.map(([rolle, d]) => (
        <path key={rolle} className={`px-${rolle}`} d={d} />
      ))}
    </svg>
  );
}

/** Nur die Pfade einer Figur, zum Einsetzen in ein umgebendes SVG (Schlüssel am Brett, Schlossphasen). */
export function PixelEbenen({ figur }: { figur: Figur }) {
  return (
    <>
      {figur.ebenen.map(([rolle, d]) => (
        <path key={rolle} className={`px-${rolle}`} d={d} />
      ))}
    </>
  );
}
