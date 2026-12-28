'use client';

import { useEffect, useMemo, useRef, useState, type RefObject } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { cn } from '@/lib/cn';
import type { FolgenName } from '@/lib/schau/folgen';

import { FilmLeinwand, type FilmHand } from './film-leinwand';

/** Die fünf Türen von links nach rechts; die Haustür steht in der Mitte und ist die breiteste. */
const TUEREN = [
  { name: 'Büro', folge: 'tuer-buero' },
  { name: 'Werkstatt', folge: 'tuer-werkstatt' },
  { name: 'Haustür', folge: 'tuer-haustuer' },
  { name: 'Lager', folge: 'tuer-lager' },
  { name: 'Keller', folge: 'tuer-keller' },
] as const satisfies readonly { name: string; folge: FolgenName }[];

type Tuer = (typeof TUEREN)[number]['name'];

/** Die drei Schlüssel des Beispiels und ihre Türen. */
const SCHLUESSEL: readonly { name: string; oeffnet: readonly Tuer[] }[] = [
  { name: 'Hauptschlüssel', oeffnet: ['Büro', 'Werkstatt', 'Haustür', 'Lager', 'Keller'] },
  { name: 'Werkstatt', oeffnet: ['Haustür', 'Werkstatt', 'Lager'] },
  { name: 'Büro', oeffnet: ['Haustür', 'Büro'] },
];

/** So lange dauert der Weg von zu bis offen, und so viel später folgt jede Tür weiter außen. */
const DAUER_MS = 1100;
const VERSATZ_MS = 110;

/**
 * „Ein Schlüssel. Die richtigen Türen.“ (A-197): Schlüssel wählen, er fährt in die passenden Schlösser und die Türen
 * gehen auf, die übrigen bleiben zu. Jede Tür ist ein kurzer Film an der Hand (B-65). Mit Bewegung öffnen sie sich,
 * sobald der Abschnitt im Bild steht; bei „ruhig“ und ohne JavaScript springt das Bild direkt um.
 */
export function TuerenWahl() {
  const ref = useRef<HTMLUListElement>(null);
  const haende = useMemo<RefObject<FilmHand | null>[]>(() => TUEREN.map(() => ({ current: null })), []);
  const stand = useRef<number[]>(TUEREN.map(() => 1));
  const [wahl, setWahl] = useState(0);
  const [gesehen, setGesehen] = useState(false);
  const bewegung = useBewegung();
  const offen = (name: Tuer) => SCHLUESSEL[wahl].oeffnet.includes(name);

  useEffect(() => {
    const liste = ref.current;
    if (!liste || bewegung !== 'an' || gesehen) return undefined;
    // Vor dem ersten Blick stehen alle Türen zu.
    stand.current = TUEREN.map(() => 0);
    haende.forEach((h) => h.current?.(0));
    const sicht = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setGesehen(true), { threshold: 0.45 });
    sicht.observe(liste);
    return () => sicht.disconnect();
  }, [bewegung, gesehen, haende]);

  useEffect(() => {
    const ziele = TUEREN.map((t) => (SCHLUESSEL[wahl].oeffnet.includes(t.name) ? 1 : 0));
    if (bewegung !== 'an') {
      stand.current = ziele;
      haende.forEach((h, i) => h.current?.(ziele[i]));
      return undefined;
    }
    if (!gesehen) return undefined;
    const beginn = performance.now();
    let zuletzt = beginn;
    let bild = 0;
    const laufe = (jetzt: number) => {
      const schritt = Math.min(50, jetzt - zuletzt) / DAUER_MS;
      zuletzt = jetzt;
      let weiter = false;
      ziele.forEach((ziel, i) => {
        const ist = stand.current[i];
        if (ist === ziel) return;
        weiter = true;
        if (jetzt - beginn < Math.abs(i - 2) * VERSATZ_MS) return;
        stand.current[i] = ziel > ist ? Math.min(ziel, ist + schritt) : Math.max(ziel, ist - schritt * 1.6);
        haende[i].current?.(stand.current[i]);
      });
      if (weiter) bild = requestAnimationFrame(laufe);
    };
    bild = requestAnimationFrame(laufe);
    return () => cancelAnimationFrame(bild);
  }, [bewegung, gesehen, haende, wahl]);

  return (
    <div>
      <div role="group" aria-label="Schlüssel wählen" className="mt-[1.618rem] flex flex-wrap justify-center gap-2">
        {SCHLUESSEL.map((s, i) => (
          <button
            key={s.name}
            type="button"
            aria-pressed={wahl === i}
            onClick={() => {
              setGesehen(true);
              setWahl(i);
            }}
            className={cn(
              'inline-flex min-h-touch items-center rounded-knopf border px-3 text-small font-semibold md:px-5 md:text-body transition-colors duration-quick focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring',
              wahl === i ? 'border-foreground bg-foreground text-background' : 'border-border-strong text-foreground zeiger:hover:border-foreground',
            )}
          >
            {s.name}
          </button>
        ))}
      </div>
      <ul ref={ref} aria-live="polite" className="sm24-tueren">
        {TUEREN.map((t, i) => (
          <li key={t.name} data-mitte={t.name === 'Haustür' || undefined} className="sm24-tuer">
            <FilmLeinwand folge={t.folge} handRef={haende[i]} standbild={1} selbstGefuehrt weich={false} className="sm24-tuer-bild" />
            <p className="text-body text-foreground">
              <span className="font-bold">{t.name}</span> <span className="block text-small text-foreground-muted">{offen(t.name) ? 'geht auf' : 'bleibt zu'}</span>
            </p>
          </li>
        ))}
      </ul>
      <p className="sm24-symbolbild">Symbolbilder</p>
    </div>
  );
}
