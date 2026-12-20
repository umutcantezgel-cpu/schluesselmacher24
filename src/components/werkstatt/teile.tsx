import type { CSSProperties } from 'react';

import {
  FUNKEN,
  SCHLUESSEL_BUNTBART,
  SCHLUESSEL_WENDE,
  WANDLESER,
  type PixelFigur as Figur,
} from '@/components/pixel/figuren';
import { PixelFigur } from '@/components/pixel/pixel-figur';
import {
  BRIEFKASTEN,
  ELEKTRONIKSCHLOSS,
  FUNKSCHLUESSEL,
  HAUSTUER,
  LUPE,
  PROFILZYLINDER,
  ROHLING,
  SCHILD,
  WERKZEUGKASTEN,
} from '@/components/pixel/werkstatt-figuren';
import { cn } from '@/lib/cn';
import type { FundId, TeilId } from '@/lib/werkstatt/plan';

/*
 * Bausteine des Werkstatt-Spiels (A-190): Figuren je Teil und Fundstück, das Brett mit zwei Konsolen, auf dem jede
 * Figur steht, und die Funken. Maße und Farben in pixel.css (Abschnitt Werkstatt-Spiel); Bewegung nur bei
 * `html[data-bewegung='an']`.
 */

export const TEIL_FIGUREN: Record<TeilId, Figur> = {
  buntbart: SCHLUESSEL_BUNTBART,
  wende: SCHLUESSEL_WENDE,
  profilzylinder: PROFILZYLINDER,
  rohling: ROHLING,
  wandleser: WANDLESER,
  funk: FUNKSCHLUESSEL,
};

export const FUND_FIGUREN: Record<FundId, Figur> = {
  werkzeugkasten: WERKZEUGKASTEN,
  lupe: LUPE,
  schild: SCHILD,
  haustuer: HAUSTUER,
  elektronikschloss: ELEKTRONIKSCHLOSS,
  briefkasten: BRIEFKASTEN,
};

/** Gefüllte Fläche einer Figur (Zellen): Leere Ränder fallen weg, damit die Figur genau auf dem Brett steht. */
export function huelle(figur: Figur): { x: number; y: number; b: number; h: number } {
  let x0 = figur.b;
  let y0 = figur.h;
  let x1 = 0;
  let y1 = 0;
  for (const [, d] of figur.ebenen) {
    for (const [, x, y, n, k] of d.matchAll(/M(\d+) (\d+)h(\d+)v(\d+)/g)) {
      x0 = Math.min(x0, Number(x));
      y0 = Math.min(y0, Number(y));
      x1 = Math.max(x1, Number(x) + Number(n));
      y1 = Math.max(y1, Number(y) + Number(k));
    }
  }
  return x1 > x0 && y1 > y0 ? { x: x0, y: y0, b: x1 - x0, h: y1 - y0 } : { x: 0, y: 0, b: figur.b, h: figur.h };
}

/**
 * Figur auf ihre gefüllte Fläche zugeschnitten. Die Kantenlänge einer Zelle setzt pixel.css über `--z` (Bühne: die
 * größte ganze Zahl, die passt; Regal: `--u`); `zelle` ist der Wert ohne diese Rechnung.
 */
export function StandFigur({
  figur,
  label,
  zelle = 2,
  className,
}: {
  figur: Figur;
  label?: string;
  zelle?: number;
  className?: string;
}) {
  const { x, y, b, h } = huelle(figur);
  return (
    <svg
      viewBox={`${x} ${y} ${b} ${h}`}
      width={b * zelle}
      height={h * zelle}
      shapeRendering="crispEdges"
      className={cn('sm24-pixel sm24-stand-figur', className)}
      style={{ '--b': b, '--h': h } as CSSProperties}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
    >
      {figur.ebenen.map(([rolle, d]) => (
        <path key={rolle} className={`px-${rolle}`} d={d} />
      ))}
    </svg>
  );
}

/** Brett mit zwei Konsolen im Abstand des goldenen Schnitts; trägt Figur (Bühne) oder Fächer (Regal). Schmuck. */
export function Brett({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('sm24-brett', className)}>
      <span className="sm24-brett-platte" />
      <span className="sm24-brett-konsole sm24-brett-konsole-links" />
      <span className="sm24-brett-konsole sm24-brett-konsole-rechts" />
    </div>
  );
}

/** Funken spiegelbildlich um die Figur (Prozent der Bühne): zwei Paare auf den Linien des goldenen Schnitts. */
const FUNKEN_LAGE = [
  { x: 19.1, y: 23.6, form: 0, verzug: 0 },
  { x: 80.9, y: 23.6, form: 0, verzug: 0 },
  { x: 30.9, y: 61.8, form: 5, verzug: 140 },
  { x: 69.1, y: 61.8, form: 5, verzug: 140 },
] as const;

export function WerkstattFunken() {
  return (
    <div aria-hidden="true" className="sm24-spiel-funken pointer-events-none absolute inset-0">
      {FUNKEN_LAGE.map((lage, i) => (
        <span key={i} className="sm24-werkstatt-funke-ort absolute" style={{ left: `${lage.x}%`, top: `${lage.y}%` }}>
          <PixelFigur figur={FUNKEN[lage.form]} zelle={2} className="sm24-spiel-funke block" style={{ animationDelay: `${lage.verzug}ms` }} />
        </span>
      ))}
    </div>
  );
}
