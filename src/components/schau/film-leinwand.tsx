'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { cn } from '@/lib/cn';
import { bildAdresse, FOLGEN, SCHAU_QUER, type Folge, type FolgenName, type SchauFormat } from '@/lib/schau/folgen';
import type { Hand } from '@/lib/schau/spule';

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
  /** Der Hand weich nachlaufen (Blättern, Regler); `false`, wenn die Seite die Stelle schon Bild für Bild vorgibt. */
  weich?: boolean;
  className?: string;
}

const datenSparen = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/**
 * B-65 · Film an der Hand (A-197): Das Standbild steht im HTML, die Leinwand liegt darüber und übernimmt mit dem ersten
 * Bild. Dekodiert und gemalt wird in einem eigenen Rechenfaden (`spule.ts`, A-200): Das Blättern bleibt flüssig, auch auf
 * schwachen Geräten. Kann der Browser das nicht oder scheitert der Film, laufen die Einzelbilder (`buehne.ts`). Geladen wird
 * erst kurz vorher, auf hochkant stehenden Bildschirmen ein eigener Ausschnitt. Mit „Daten sparen“ bleibt das Standbild,
 * außer der Mensch führt den Film selbst. Auch der Spieler kommt erst nach dem Start der Seite (JS-Budget); kommt er
 * nicht, bleibt das Standbild.
 */
export function FilmLeinwand({ folge, handRef, standbild = 0, selbstGefuehrt = false, weich = true, className }: FilmLeinwandProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [laeuft, setLaeuft] = useState(false);
  const bewegung = useBewegung();
  const angaben: Folge = FOLGEN[folge];
  const hochkant: SchauFormat = angaben.hoch ? 'hoch' : 'quer';
  const stehend = (format: SchauFormat) => bildAdresse(folge, format, Math.round(standbild * ((angaben[format] ?? angaben.quer)[0] - 1)));
  const passt = angaben.frei ? 'object-contain' : 'object-cover';

  useEffect(() => {
    const feld = ref.current;
    if (!feld || (!selbstGefuehrt && (bewegung !== 'an' || datenSparen()))) return undefined;
    let film: Hand | null = null;
    let vorbei = false;
    let stelle = standbild;
    handRef.current = (wo) => {
      stelle = wo;
      film?.zeige(wo);
    };
    // Kommt der Spieler nicht, bleibt das Standbild.
    import('@/lib/schau/buehne').then(
      ({ setzeFilm }) => {
        if (vorbei) return;
        film = setzeFilm(feld, { folge, weich, wo: stelle, klassen: `absolute inset-0 h-full w-full ${passt}`, aufLauf: setLaeuft });
      },
      () => undefined,
    );
    return () => {
      vorbei = true;
      handRef.current = null;
      film?.ende();
    };
  }, [bewegung, folge, handRef, passt, selbstGefuehrt, standbild, weich]);

  const [, b, h] = angaben[hochkant] ?? angaben.quer;
  return (
    <div ref={ref} data-motion="B-65" aria-hidden="true" className={cn('relative h-full w-full', className)}>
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
    </div>
  );
}
