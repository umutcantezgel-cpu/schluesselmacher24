'use client';

import { useEffect, useRef } from 'react';

import { cn } from '@/lib/cn';

export interface OscilloscopeCanvasProps {
  /** Die Schleife darf laufen (aus `useDauerschleife`); sonst steht das letzte Bild still. */
  laeuft: boolean;
  /** Kurz stärkere Modulation (Darüberfahren, Auswahl). */
  active?: boolean;
  /** Schwingungen über die Breite. */
  frequency?: number;
  /** Ausschlag als Anteil der Höhe. */
  amplitude?: number;
  className?: string;
}

/**
 * B-45 · Oszilloskop (M3, Herkunft DE-MOTION-03): zwei gedämpfte Wellen in `--accent` und ein Messpunkt, der
 * über die Hauptwelle läuft. Schärfe nach `devicePixelRatio` (höchstens 2), Größe über ResizeObserver.
 * Dauerschleife: Sie läuft nur, solange `laeuft` gilt (Bewegung „an“, Bühne im Bild, sichtbarer Tab, nicht
 * angehalten) und die Zeichenfläche selbst im Bild ist, und fordert sonst kein Bild an. Dann steht das letzte
 * Bild; die Zeit läuft nur in der Schleife weiter, so setzt die Welle ohne Sprung fort. Rein schmückend (`aria-hidden`); ohne Verlauf und ohne Leuchten (Dokument 06, 14).
 */
export function OscilloscopeCanvas({
  laeuft,
  active = false,
  frequency = 1.4,
  amplitude = 0.3,
  className,
}: OscilloscopeCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const aktivRef = useRef(active);
  /** Gezeigte Zeit in Sekunden und Ausschlag der Modulation: bleiben über Pausen erhalten. */
  const zeitRef = useRef(0);
  const modulationRef = useRef(0);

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
    let zuletzt = 0;
    // Eigene Sichtprüfung: Unter 1280 px blendet die Bandbühne das Oszilloskop aus (`display: none`).
    let sichtbar = typeof IntersectionObserver === 'undefined';
    let farbe = { haupt: 'currentColor', neben: 'currentColor' };

    const farbenLesen = () => {
      const akzent = getComputedStyle(canvas).getPropertyValue('--accent').trim();
      farbe = akzent
        ? { haupt: `oklch(${akzent} / 0.9)`, neben: `oklch(${akzent} / 0.35)` }
        : { haupt: 'rgba(120,140,200,0.9)', neben: 'rgba(120,140,200,0.35)' };
    };
    const welleY = (u: number, t: number, phase: number, freq: number, daempfung: number) =>
      hoehe / 2 +
      Math.sin(u * Math.PI * 2 * freq * (1 + modulationRef.current * 0.5) - t * 2.2 + phase) *
        hoehe *
        amplitude *
        (1 + modulationRef.current * 0.6) *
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
      if (!sichtbar) {
        zuletzt = 0;
        return;
      }
      zeitRef.current += Math.min(0.05, zuletzt ? (jetzt - zuletzt) / 1000 : 0.016);
      zuletzt = jetzt;
      modulationRef.current += ((aktivRef.current ? 1 : 0) - modulationRef.current) * 0.08;
      zeichneBild(zeitRef.current);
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
      // Das Setzen der Größe leert die Fläche: das ruhende Bild sofort neu zeichnen.
      zeichneBild(zeitRef.current);
    };

    groesse();
    const beobachterGroesse = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(groesse);
    beobachterGroesse?.observe(canvas);
    if (!laeuft) return () => beobachterGroesse?.disconnect();
    const beobachterSicht = sichtbar
      ? null
      : new IntersectionObserver(([eintrag]) => {
          sichtbar = Boolean(eintrag?.isIntersecting);
          if (sichtbar && !bild) bild = requestAnimationFrame(schleife);
        });
    beobachterSicht?.observe(canvas);
    if (sichtbar) bild = requestAnimationFrame(schleife);
    return () => {
      beobachterGroesse?.disconnect();
      beobachterSicht?.disconnect();
      if (bild) cancelAnimationFrame(bild);
    };
  }, [laeuft, frequency, amplitude]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      data-motion="B-45"
      className={cn('pointer-events-none block h-full w-full', className)}
    />
  );
}
