'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

import { useBewegung } from './use-bewegung';

export interface OscilloscopeCanvasProps {
  /** Kurz stärkere Modulation (Darüberfahren, Auswahl). */
  active?: boolean;
  /** Schwingungen über die Breite. */
  frequency?: number;
  /** Ausschlag als Anteil der Höhe. */
  amplitude?: number;
  className?: string;
}

/**
 * DE-MOTION-03 · Oszilloskop (M3): zwei gedämpfte Wellen in `--accent` und ein Messpunkt, der
 * über die Hauptwelle läuft. Schärfe nach `devicePixelRatio` (höchstens 2), Größe über
 * ResizeObserver, Pause außerhalb des Bildes. Bei „ruhig“ ein stehendes Bild ohne Schleife.
 * Rein schmückend (`aria-hidden`); ohne Verlauf und ohne Leuchten (Dokument 06, Abschnitt 14).
 */
export function OscilloscopeCanvas({
  active = false,
  frequency = 1.4,
  amplitude = 0.3,
  className,
}: OscilloscopeCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const aktivRef = useRef(active);
  const bewegung = useBewegung();

  useEffect(() => {
    aktivRef.current = active;
  }, [active]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    let breite = 0;
    let hoehe = 0;
    let bild = 0;
    let sichtbar = false;
    let modulation = 0;
    const start = performance.now();
    let farbe = { haupt: 'currentColor', neben: 'currentColor' };

    const farbenLesen = () => {
      const akzent = getComputedStyle(canvas).getPropertyValue('--accent').trim();
      farbe = akzent
        ? { haupt: `oklch(${akzent} / 0.9)`, neben: `oklch(${akzent} / 0.35)` }
        : { haupt: 'rgba(120,140,200,0.9)', neben: 'rgba(120,140,200,0.35)' };
    };
    const welleY = (u: number, t: number, phase: number, freq: number, daempfung: number) =>
      hoehe / 2 +
      Math.sin(u * Math.PI * 2 * freq * (1 + modulation * 0.5) - t * 2.2 + phase) *
        hoehe *
        amplitude *
        (1 + modulation * 0.6) *
        Math.exp(-daempfung * Math.abs(u - 0.5));
    const zeichneBild = (t: number) => {
      ctx.clearRect(0, 0, breite, hoehe);
      const linie = (phase: number, freq: number, daempfung: number, strich: string, staerke: number) => {
        ctx.beginPath();
        for (let x = 0; x <= breite; x += 2) {
          const y = welleY(x / Math.max(1, breite), t, phase, freq, daempfung);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = strich;
        ctx.lineWidth = staerke;
        ctx.stroke();
      };
      linie(0, frequency, 1.2, farbe.haupt, 1.5);
      linie(1.3, frequency * 1.7, 2.2, farbe.neben, 1);
      const u = (t * 0.25) % 1;
      const x = u * breite;
      const y = welleY(u, t, 0, frequency, 1.2);
      ctx.fillStyle = farbe.haupt;
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = farbe.neben;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(x, y, 7, 0, Math.PI * 2);
      ctx.stroke();
    };
    const schleife = (jetzt: number) => {
      bild = 0;
      if (!sichtbar) return;
      modulation += ((aktivRef.current ? 1 : 0) - modulation) * 0.08;
      zeichneBild((jetzt - start) / 1000);
      bild = requestAnimationFrame(schleife);
    };
    const groesse = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      breite = r.width;
      hoehe = r.height;
      canvas.width = Math.max(1, Math.round(breite * dpr));
      canvas.height = Math.max(1, Math.round(hoehe * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      farbenLesen();
      if (bewegung !== 'an') zeichneBild(0);
    };

    groesse();
    const beobachterGroesse = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(groesse);
    beobachterGroesse?.observe(canvas);
    if (bewegung !== 'an' || typeof IntersectionObserver === 'undefined') {
      return () => beobachterGroesse?.disconnect();
    }
    const beobachterSicht = new IntersectionObserver(([eintrag]) => {
      sichtbar = Boolean(eintrag?.isIntersecting);
      if (sichtbar && !bild) bild = requestAnimationFrame(schleife);
    });
    beobachterSicht.observe(canvas);
    return () => {
      beobachterGroesse?.disconnect();
      beobachterSicht.disconnect();
      if (bild) cancelAnimationFrame(bild);
    };
  }, [bewegung, frequency, amplitude]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-motion="DE-MOTION-03"
      className={cn('pointer-events-none block h-full w-full', className)}
    />
  );
}
