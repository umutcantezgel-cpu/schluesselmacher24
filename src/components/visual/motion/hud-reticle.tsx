'use client';

import { useEffect, useId, useRef } from 'react';

import { cn } from '@/lib/cn';

import { useBewegung } from './use-bewegung';
import { useZeigerFein } from './use-zeiger-fein';

export interface HudReticleProps {
  className?: string;
  /** Vier Eckklammern (12 px). */
  ecken?: boolean;
  /** Fadenkreuz, das dem Zeiger folgt (nur mit feinem Zeiger). */
  zeiger?: boolean;
}

/**
 * B-43 · HUD-Raster für dunkle Flächen (M0, Herkunft DE-MOTION-01): feines Punktraster im 24-px-Takt (SVG-Muster),
 * vier Eckklammern und bei feinem Zeiger ein Fadenkreuz, das dem Zeiger folgt (`translate3d`).
 * Ohne Verlauf (Dokument 06, Abschnitt 14). Rein schmückend (`aria-hidden`), fängt keine Klicks.
 * Der Elternblock braucht `position: relative`. Bei „ruhig“ steht das Raster still, ohne Fadenkreuz.
 */
export function HudReticle({ className, ecken = true, zeiger = true }: HudReticleProps) {
  const ref = useRef<HTMLDivElement>(null);
  const zeigerRef = useRef<HTMLDivElement>(null);
  const musterId = `sm24-hud-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const bewegung = useBewegung();
  const fein = useZeigerFein();
  const zeigerAn = zeiger && fein && bewegung === 'an';

  useEffect(() => {
    if (!zeigerAn) return undefined;
    const flaeche = ref.current;
    // Liegt Inhalt über dem Raster (Hero), steigen dessen Zeiger-Ereignisse nur bis zur section auf.
    const ziel = flaeche?.closest('section') ?? flaeche?.parentElement;
    const kreuz = zeigerRef.current;
    if (!flaeche || !ziel || !kreuz) return undefined;
    let bild = 0;
    let x = 0;
    let y = 0;
    const zeichnen = () => {
      bild = 0;
      kreuz.style.transform = `translate3d(${Math.round(x - 14)}px, ${Math.round(y - 14)}px, 0)`;
      kreuz.style.opacity = '1';
    };
    const bewegen = (event: PointerEvent) => {
      const r = flaeche.getBoundingClientRect();
      x = event.clientX - r.left;
      y = event.clientY - r.top;
      if (!bild) bild = requestAnimationFrame(zeichnen);
    };
    const verlassen = () => {
      kreuz.style.opacity = '0';
    };
    ziel.addEventListener('pointermove', bewegen);
    ziel.addEventListener('pointerleave', verlassen);
    return () => {
      ziel.removeEventListener('pointermove', bewegen);
      ziel.removeEventListener('pointerleave', verlassen);
      if (bild) cancelAnimationFrame(bild);
    };
  }, [zeigerAn]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-motion="B-43"
      className={cn('sm24-hud pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <svg className="sm24-hud-raster absolute inset-0 h-full w-full" focusable="false">
        <defs>
          <pattern id={musterId} width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="1" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${musterId})`} />
      </svg>
      {ecken ? (
        <>
          <span className="sm24-hud-ecke" data-ecke="lo" />
          <span className="sm24-hud-ecke" data-ecke="ro" />
          <span className="sm24-hud-ecke" data-ecke="lu" />
          <span className="sm24-hud-ecke" data-ecke="ru" />
        </>
      ) : null}
      {zeigerAn ? <div ref={zeigerRef} className="sm24-hud-zeiger" /> : null}
    </div>
  );
}
