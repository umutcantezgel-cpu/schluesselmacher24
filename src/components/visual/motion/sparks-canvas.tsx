'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

import { useBewegung } from './use-bewegung';

export interface SparksCanvasProps {
  /** Späne fliegen, solange `true` (etwa während der Fräser fährt). */
  emitting: boolean;
  /** CSS-Selektor der Quelle im Elternblock (Mitte des Elements); ohne Treffer die Mitte des Blocks. */
  quelle?: string;
  className?: string;
}

interface Span {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alter: number;
  dauer: number;
  akzent: boolean;
}

const HOECHSTENS = 28;

/**
 * B-46 · Metallspäne (M3, Herkunft DE-MOTION-06): winzige Späne mit Schwerkraft, Streuung und Ausblenden, höchstens
 * 28 gleichzeitig, solange `emitting` gilt. Überlagert den Elternblock (`position: relative`), fängt
 * keine Klicks, `aria-hidden`. Nur bei Bewegung „an“; die Schleife ruht, sobald kein Span mehr fliegt.
 */
export function SparksCanvas({ emitting, quelle, className }: SparksCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const emittiertRef = useRef(emitting);
  const startenRef = useRef<() => void>(() => {});
  const bewegung = useBewegung();

  useEffect(() => {
    emittiertRef.current = emitting;
    if (emitting) startenRef.current();
  }, [emitting]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || bewegung !== 'an') return undefined;
    const spaene: Span[] = [];
    let bild = 0;
    let zuletzt = 0;
    let breite = 0;
    let hoehe = 0;
    let farbeGrau = 'rgba(90,100,120,0.7)';
    let farbeAkzent = 'rgba(60,90,180,0.9)';

    const groesse = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      breite = r.width;
      hoehe = r.height;
      canvas.width = Math.max(1, Math.round(breite * dpr));
      canvas.height = Math.max(1, Math.round(hoehe * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const stil = getComputedStyle(canvas);
      const vorder = stil.getPropertyValue('--foreground').trim();
      const akzent = stil.getPropertyValue('--accent').trim();
      if (vorder) farbeGrau = `oklch(${vorder} / 0.55)`;
      if (akzent) farbeAkzent = `oklch(${akzent} / 0.95)`;
    };
    const quellpunkt = () => {
      const eltern = canvas.parentElement;
      const r = canvas.getBoundingClientRect();
      const ziel = quelle ? eltern?.querySelector(quelle) : null;
      if (!ziel) return { x: breite / 2, y: hoehe / 2 };
      const z = ziel.getBoundingClientRect();
      return { x: z.left + z.width / 2 - r.left, y: z.top + z.height / 2 - r.top };
    };
    const schleife = (jetzt: number) => {
      const dt = Math.min(0.05, zuletzt ? (jetzt - zuletzt) / 1000 : 0.016);
      zuletzt = jetzt;
      if (emittiertRef.current && spaene.length < HOECHSTENS) {
        const p = quellpunkt();
        const neu = Math.random() < 0.6 ? 1 : 2;
        for (let i = 0; i < neu && spaene.length < HOECHSTENS; i += 1) {
          spaene.push({
            x: p.x,
            y: p.y,
            vx: -60 + Math.random() * 220,
            vy: -260 + Math.random() * 180,
            alter: 0,
            dauer: 0.45 + Math.random() * 0.4,
            akzent: Math.random() < 0.18,
          });
        }
      }
      ctx.clearRect(0, 0, breite, hoehe);
      for (let i = spaene.length - 1; i >= 0; i -= 1) {
        const s = spaene[i];
        s.alter += dt;
        if (s.alter >= s.dauer) {
          spaene.splice(i, 1);
          continue;
        }
        s.vy += 900 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        ctx.globalAlpha = 1 - s.alter / s.dauer;
        ctx.fillStyle = s.akzent ? farbeAkzent : farbeGrau;
        ctx.fillRect(s.x, s.y, s.akzent ? 2 : 1.5, s.akzent ? 2 : 1.5);
      }
      ctx.globalAlpha = 1;
      if (spaene.length > 0 || emittiertRef.current) {
        bild = requestAnimationFrame(schleife);
      } else {
        bild = 0;
        zuletzt = 0;
      }
    };
    startenRef.current = () => {
      if (!bild) bild = requestAnimationFrame(schleife);
    };
    groesse();
    const beobachter = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(groesse);
    beobachter?.observe(canvas);
    if (emittiertRef.current) startenRef.current();
    return () => {
      beobachter?.disconnect();
      if (bild) cancelAnimationFrame(bild);
      startenRef.current = () => {};
    };
  }, [bewegung, quelle]);

  if (bewegung !== 'an') return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-motion="B-46"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
