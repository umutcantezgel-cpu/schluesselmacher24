'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { cn } from '@/lib/cn';
import { film, type Film } from '@/lib/schau/film';
import { bildAdresse, FOLGEN, SCHAU_QUER, type Folge, type FolgenName, type SchauFormat } from '@/lib/schau/folgen';

/** Stellt den Film auf eine Stelle zwischen 0 und 1; vor dem Laden merkt sich die Leinwand die Stelle. */
export type FilmHand = (wo: number) => void;

export interface FilmLeinwandProps {
  folge: FolgenName;
  /** Bekommt die Hand am Film, sobald die Leinwand da ist. */
  handRef: RefObject<FilmHand | null>;
  /** Bild, das ohne Film steht (0 bis 1). */
  standbild?: number;
  /** Auch bei „ruhig“ laden: Der Mensch führt den Film selbst (Regler, Auswahl). */
  selbstGefuehrt?: boolean;
  className?: string;
}

const datenSparen = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/**
 * B-65 · Film an der Hand (A-197): Das Standbild steht im HTML, die Leinwand liegt darüber und übernimmt mit dem ersten
 * geladenen Bild. Geladen wird erst eine Bildschirmhöhe vorher, auf hochkant stehenden Bildschirmen ein eigener Ausschnitt mit weniger Bildern. Mit
 * „Daten sparen“ bleibt das Standbild, außer der Mensch führt den Film selbst.
 */
export function FilmLeinwand({ folge, handRef, standbild = 0, selbstGefuehrt = false, className }: FilmLeinwandProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [laeuft, setLaeuft] = useState(false);
  const bewegung = useBewegung();
  const angaben: Folge = FOLGEN[folge];
  const hochkant: SchauFormat = angaben.hoch ? 'hoch' : 'quer';
  const stehend = (format: SchauFormat) => bildAdresse(folge, format, Math.round(standbild * ((angaben[format] ?? angaben.quer)[0] - 1)));

  useEffect(() => {
    const leinwand = ref.current;
    if (!leinwand || (!selbstGefuehrt && (bewegung !== 'an' || datenSparen()))) return undefined;
    const breit = window.matchMedia(SCHAU_QUER);
    let spieler: Film | null = null;
    let stelle = standbild;
    const starte = () => {
      spieler?.ende();
      setLaeuft(false);
      const format = breit.matches ? 'quer' : hochkant;
      spieler = film(leinwand, {
        anzahl: (angaben[format] ?? angaben.quer)[0],
        frei: angaben.frei,
        hole: (i) =>
          fetch(bildAdresse(folge, format, i)).then((r) => {
            if (!r.ok) throw new Error(String(r.status));
            return r.blob();
          }),
        aufErstesBild: () => setLaeuft(true),
      });
      spieler?.zeige(stelle);
    };
    handRef.current = (wo) => {
      stelle = wo;
      spieler?.zeige(wo);
    };
    starte();
    breit.addEventListener('change', starte);
    return () => {
      breit.removeEventListener('change', starte);
      handRef.current = null;
      spieler?.ende();
      setLaeuft(false);
    };
  }, [angaben, bewegung, folge, handRef, selbstGefuehrt, standbild, hochkant]);

  const passt = angaben.frei ? 'object-contain' : 'object-cover';
  const [, b, h] = angaben[hochkant] ?? angaben.quer;
  return (
    <div data-motion="B-65" aria-hidden="true" className={cn('relative h-full w-full', className)}>
      <picture>
        {angaben.hoch ? <source media={SCHAU_QUER} srcSet={stehend('quer')} /> : null}
        <img
          src={stehend(hochkant)}
          alt=""
          width={b}
          height={h}
          loading="lazy"
          decoding="async"
          className={cn('absolute inset-0 h-full w-full', passt, laeuft && 'opacity-0')}
        />
      </picture>
      {/* Eine deckende Leinwand ist schwarz, bis das erste Bild gemalt ist: So lange bleibt sie unsichtbar. */}
      <canvas ref={ref} className={cn('absolute inset-0 h-full w-full', !laeuft && 'opacity-0')} />
    </div>
  );
}
