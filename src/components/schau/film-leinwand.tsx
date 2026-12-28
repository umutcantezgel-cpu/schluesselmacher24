'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { cn } from '@/lib/cn';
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
  /** Der Hand weich nachlaufen (Blättern, Regler); `false`, wenn die Seite die Stelle schon Bild für Bild vorgibt. */
  weich?: boolean;
  className?: string;
}

const datenSparen = () => Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);

/**
 * B-65 · Film an der Hand (A-197): Das Standbild steht im HTML, die Leinwand liegt darüber und übernimmt mit dem ersten
 * Bild. Dekodiert und gemalt wird in einem eigenen Rechenfaden (`spule.ts`, A-200): Das Blättern bleibt flüssig, auch auf
 * schwachen Geräten. Kann der Browser das nicht oder scheitert der Film, laufen die Einzelbilder (`film.ts`). Geladen wird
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

  useEffect(() => {
    const feld = ref.current;
    if (!feld || (!selbstGefuehrt && (bewegung !== 'an' || datenSparen()))) return undefined;
    const breit = window.matchMedia(SCHAU_QUER);
    const { frei = false } = angaben;
    let leinwand: HTMLCanvasElement | null = null;
    let spieler: { zeige(wo: number): void; ende(): void } | null = null;
    let stelle = standbild;
    let lauf = 0;
    const halt = () => {
      lauf += 1;
      spieler?.ende();
      spieler = null;
      leinwand?.remove();
      leinwand = null;
      setLaeuft(false);
    };
    /** Jeder Lauf bekommt seine eigene Leinwand: Einmal an den Rechenfaden gegeben, kommt sie nicht zurück. */
    const starte = async (einzelbilder = false) => {
      halt();
      const nummer = lauf;
      const format = breit.matches ? 'quer' : hochkant;
      const { spule, spuleMoeglich } = await import('@/lib/schau/spule');
      const film = !einzelbilder && spuleMoeglich(folge, format) ? null : (await import('@/lib/schau/film')).film;
      if (nummer !== lauf) return;
      const neu = document.createElement('canvas');
      neu.className = cn('absolute inset-0 h-full w-full opacity-0', frei ? 'object-contain' : 'object-cover');
      feld.append(neu);
      leinwand = neu;
      const aufErstesBild = () => {
        neu.classList.remove('opacity-0');
        setLaeuft(true);
      };
      spieler = film
        ? film(neu, {
            anzahl: (angaben[format] ?? angaben.quer)[0],
            frei,
            weich,
            hole: (i) =>
              fetch(bildAdresse(folge, format, i)).then((r) => {
                if (!r.ok) throw new Error(String(r.status));
                return r.blob();
              }),
            aufErstesBild,
          })
        : spule(neu, { folge, format, frei, weich, wo: stelle, aufErstesBild, aufAus: () => starten(true) });
      spieler?.zeige(stelle);
    };
    // Kommt der Spieler nicht, bleibt das Standbild.
    const starten = (einzelbilder?: boolean) => void starte(einzelbilder).catch(() => undefined);
    const neuesFormat = () => starten();
    handRef.current = (wo) => {
      stelle = wo;
      spieler?.zeige(wo);
    };
    starten();
    breit.addEventListener('change', neuesFormat);
    return () => {
      breit.removeEventListener('change', neuesFormat);
      handRef.current = null;
      halt();
    };
  }, [angaben, bewegung, folge, handRef, selbstGefuehrt, standbild, hochkant, weich]);

  const passt = angaben.frei ? 'object-contain' : 'object-cover';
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
