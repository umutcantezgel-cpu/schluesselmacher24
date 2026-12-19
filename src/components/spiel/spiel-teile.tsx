import {
  BRETT,
  FUNKEN,
  SCHLOSS_PHASEN,
  SCHLUESSEL_BUNTBART,
  SCHLUESSEL_PROFIL,
  SCHLUESSEL_WENDE,
  WANDLESER,
  type PixelFigur as Figur,
} from '@/components/pixel/figuren';
import { PixelEbenen, PixelFigur } from '@/components/pixel/pixel-figur';
import { cn } from '@/lib/cn';
import type { GegenstandId } from '@/lib/spiel/runden';

/*
 * Bausteine des Spiels am Schlüsselbrett (A-187): Brett mit Haken, Gegenstand auf dem Tresen, Vorhangschloss in
 * vier Phasen und Funken. Bewegung nur über Klassen in pixel.css, die an `html[data-bewegung='an']` hängen.
 */

/** Pixelgröße je Gegenstand: ganzzahlig und so, dass alle etwa gleich viel Fläche bekommen. */
const AUF_DEM_TRESEN: Record<Exclude<GegenstandId, 'vorhangschloss'>, { figur: Figur; zelle: number }> = {
  buntbart: { figur: SCHLUESSEL_BUNTBART, zelle: 4 },
  profilzylinder: { figur: SCHLUESSEL_PROFIL, zelle: 4 },
  wende: { figur: SCHLUESSEL_WENDE, zelle: 3 },
  wandleser: { figur: WANDLESER, zelle: 6 },
};

/** Figur eines Gegenstands; das Vorhangschloss zeigt die Phase `phase` (0 zu bis 3 offen). */
export function GegenstandFigur({
  id,
  label,
  phase = 0,
  klein = false,
  className,
}: {
  id: GegenstandId;
  label?: string;
  phase?: number;
  klein?: boolean;
  className?: string;
}) {
  if (id === 'vorhangschloss') return <Vorhangschloss phase={phase} label={label} zelle={klein ? 2 : 5} className={className} />;
  const { figur, zelle } = AUF_DEM_TRESEN[id];
  return <PixelFigur figur={figur} zelle={klein ? Math.max(1, Math.round(zelle / 2)) : zelle} label={label} className={className} />;
}

/** Vorhangschloss: alle vier Phasen liegen übereinander, sichtbar ist nur `phase`. */
export function Vorhangschloss({
  phase,
  label,
  zelle = 5,
  className,
}: {
  phase: number;
  label?: string;
  zelle?: number;
  className?: string;
}) {
  const { b, h } = SCHLOSS_PHASEN[0];
  return (
    <svg
      viewBox={`0 0 ${b} ${h}`}
      width={b * zelle}
      height={h * zelle}
      shapeRendering="crispEdges"
      className={cn('sm24-pixel', className)}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true, focusable: false })}
    >
      {SCHLOSS_PHASEN.map((figur, i) => (
        <g key={i} visibility={i === Math.min(3, Math.max(0, phase)) ? 'visible' : 'hidden'}>
          <PixelEbenen figur={figur} />
        </g>
      ))}
    </svg>
  );
}

/**
 * Das Brett mit fünf Haken. `belegt[j]` hängt am Haken j einen Messingschlüssel auf; `neu` ist der Haken, an dem
 * gerade einer ankommt (er fällt kurz und pendelt aus). Schmuck: Den Stand nennt der Text daneben.
 */
export function Brett({ belegt, neu, zelle = 4 }: { belegt: readonly boolean[]; neu?: number; zelle?: number }) {
  const { b, h } = BRETT.leer;
  return (
    <svg
      viewBox={`0 0 ${b} ${h}`}
      width={b * zelle}
      height={h * zelle}
      shapeRendering="crispEdges"
      className="sm24-pixel block max-w-full"
      aria-hidden
      focusable={false}
    >
      <PixelEbenen figur={BRETT.leer} />
      {BRETT.platz.map((platz, j) =>
        belegt[j] ? (
          <g key={j} transform={`translate(${platz.x} ${platz.y})`}>
            <g className={cn(j === neu && 'sm24-spiel-ankunft')}>
              <PixelEbenen figur={BRETT.schluessel} />
            </g>
          </g>
        ) : null,
      )}
    </svg>
  );
}

/** Lage der Funken um den Gegenstand (Prozent der Fläche) und ihre Form. */
const FUNKEN_LAGE = [
  { x: 8, y: 14, form: 0, verzug: 0 },
  { x: 84, y: 8, form: 2, verzug: 90 },
  { x: 90, y: 70, form: 5, verzug: 160 },
  { x: 4, y: 78, form: 3, verzug: 230 },
  { x: 48, y: 0, form: 1, verzug: 300 },
] as const;

/** Funken um den Tresen bei einem Treffer; nur bei Bewegung „an“ sichtbar (pixel.css). */
export function Funken({ schluessel }: { schluessel: number }) {
  return (
    <div key={schluessel} aria-hidden className="sm24-spiel-funken pointer-events-none absolute inset-0">
      {FUNKEN_LAGE.map((lage, i) => (
        <PixelFigur
          key={i}
          figur={FUNKEN[lage.form]}
          zelle={3}
          className="sm24-spiel-funke absolute"
          style={{ left: `${lage.x}%`, top: `${lage.y}%`, animationDelay: `${lage.verzug}ms` }}
        />
      ))}
    </div>
  );
}
