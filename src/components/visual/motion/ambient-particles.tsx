'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

import { useBewegung } from './use-bewegung';

interface Punkt {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  akzent: boolean;
  phase: number;
}

const ANZAHL = 18;

/**
 * Leise Lichtpunkte für dunkle Flächen (Motion-Paket M6): 18 Mikropunkte in Vordergrund- und Akzentton
 * (Deckkraft 0,08 bis 0,28) driften langsam und atmen kaum merklich. Die Schleife läuft nur, solange die
 * Fläche im Bild ist; bei Bewegung „ruhig“ und auf dem Server entsteht keine Zeichenfläche.
 */
export function AmbientParticles({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const bewegung = useBewegung();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || bewegung !== 'an') return undefined;
    let breite = 0;
    let hoehe = 0;
    let bild = 0;
    let zuletzt = 0;
    let sichtbar = false;
    let farbeHell = '255 255 255';
    let farbeAkzent = '0.62 0.15 250';
    let punkte: Punkt[] = [];

    const verteilen = () => {
      punkte = Array.from({ length: ANZAHL }, () => ({
        x: Math.random() * breite,
        y: Math.random() * hoehe,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 8,
        r: 0.7 + Math.random() * 1.1,
        alpha: 0.08 + Math.random() * 0.2,
        akzent: Math.random() < 0.35,
        phase: Math.random() * Math.PI * 2,
      }));
    };
    const groesse = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const neu = breite === 0;
      breite = r.width;
      hoehe = r.height;
      canvas.width = Math.max(1, Math.round(breite * dpr));
      canvas.height = Math.max(1, Math.round(hoehe * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const stil = getComputedStyle(canvas);
      const vorder = stil.getPropertyValue('--foreground').trim();
      const akzent = stil.getPropertyValue('--accent').trim();
      if (vorder) farbeHell = vorder;
      if (akzent) farbeAkzent = akzent;
      if (neu) verteilen();
    };
    const schleife = (jetzt: number) => {
      const dt = Math.min(0.05, zuletzt ? (jetzt - zuletzt) / 1000 : 0.016);
      zuletzt = jetzt;
      ctx.clearRect(0, 0, breite, hoehe);
      for (const p of punkte) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += dt * 0.8;
        if (p.y < -4) p.y = hoehe + 4;
        if (p.x < -4) p.x = breite + 4;
        if (p.x > breite + 4) p.x = -4;
        const a = Math.max(0.06, Math.min(0.28, p.alpha + Math.sin(p.phase) * 0.04));
        ctx.fillStyle = `oklch(${p.akzent ? farbeAkzent : farbeHell} / ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      bild = sichtbar ? requestAnimationFrame(schleife) : 0;
    };
    const starten = () => {
      if (!bild && sichtbar) {
        zuletzt = 0;
        bild = requestAnimationFrame(schleife);
      }
    };
    groesse();
    const groessenBeobachter = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(groesse);
    groessenBeobachter?.observe(canvas);
    const sicht =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(([eintrag]) => {
            sichtbar = Boolean(eintrag?.isIntersecting);
            starten();
          });
    if (sicht) sicht.observe(canvas);
    else {
      sichtbar = true;
      starten();
    }
    return () => {
      groessenBeobachter?.disconnect();
      sicht?.disconnect();
      if (bild) cancelAnimationFrame(bild);
    };
  }, [bewegung]);

  if (bewegung !== 'an') return null;
  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
