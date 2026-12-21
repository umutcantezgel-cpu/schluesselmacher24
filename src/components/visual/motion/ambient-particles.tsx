'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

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

function verteilt(breite: number, hoehe: number): Punkt[] {
  return Array.from({ length: ANZAHL }, () => ({
    x: Math.random() * breite,
    y: Math.random() * hoehe,
    vx: (Math.random() - 0.5) * 14,
    vy: -4 - Math.random() * 8,
    r: 0.7 + Math.random() * 1.1,
    alpha: 0.08 + Math.random() * 0.2,
    akzent: Math.random() < 0.35,
    phase: Math.random() * Math.PI * 2,
  }));
}

/**
 * Leise Lichtpunkte für dunkle Flächen (Motion-Paket M6, Teil der Bandbühne B-44): 18 Mikropunkte in Vordergrund-
 * und Akzentton (Deckkraft 0,08 bis 0,28) driften langsam und atmen kaum merklich. Die Schleife ist eine
 * Dauerschleife: Sie läuft nur, solange `laeuft` gilt (aus `useDauerschleife` der Bühne), und fordert sonst kein
 * Bild an. Dann steht das letzte Bild still; die Punkte bleiben erhalten und ziehen beim Fortsetzen von dort weiter.
 */
export function AmbientParticles({ laeuft, className }: { laeuft: boolean; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const punkteRef = useRef<Punkt[]>([]);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return undefined;
    const punkte = punkteRef.current;
    let breite = 0;
    let hoehe = 0;
    let bild = 0;
    let zuletzt = 0;
    let farbeHell = '255 255 255';
    let farbeAkzent = '0.62 0.15 250';

    const zeichnen = () => {
      ctx.clearRect(0, 0, breite, hoehe);
      for (const p of punkte) {
        const a = Math.max(0.06, Math.min(0.28, p.alpha + Math.sin(p.phase) * 0.04));
        ctx.fillStyle = `oklch(${p.akzent ? farbeAkzent : farbeHell} / ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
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
      if (vorder) farbeHell = vorder;
      if (akzent) farbeAkzent = akzent;
      if (punkte.length === 0 && breite > 0) punkte.push(...verteilt(breite, hoehe));
      // Das Setzen der Größe leert die Fläche: das ruhende Bild sofort neu zeichnen.
      zeichnen();
    };
    const schleife = (jetzt: number) => {
      const dt = Math.min(0.05, zuletzt ? (jetzt - zuletzt) / 1000 : 0.016);
      zuletzt = jetzt;
      for (const p of punkte) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.phase += dt * 0.8;
        if (p.y < -4) p.y = hoehe + 4;
        if (p.x < -4) p.x = breite + 4;
        if (p.x > breite + 4) p.x = -4;
      }
      zeichnen();
      bild = requestAnimationFrame(schleife);
    };
    groesse();
    const groessenBeobachter = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(groesse);
    groessenBeobachter?.observe(canvas);
    if (laeuft) bild = requestAnimationFrame(schleife);
    return () => {
      groessenBeobachter?.disconnect();
      if (bild) cancelAnimationFrame(bild);
    };
  }, [laeuft]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 h-full w-full', className)}
    />
  );
}
