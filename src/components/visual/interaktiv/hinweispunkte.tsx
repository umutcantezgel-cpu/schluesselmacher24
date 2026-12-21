'use client';

import { useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react';

import { cn } from '@/lib/cn';

import {
  LINIEN_FELD,
  kartenLage,
  kartenSeite,
  kartenStil,
  linienEnde,
  umschalten,
  type Hinweispunkt,
} from './hinweispunkte-geometrie';

export type { Hinweispunkt } from './hinweispunkte-geometrie';

export interface HinweispunkteProps {
  /** Die Zeichnung. Ab 640 px füllt sie den Rahmen im Seitenverhältnis 16:9; darunter bestimmt sie ihre Höhe selbst. */
  children: ReactNode;
  punkte: Hinweispunkt[];
  /** Bezeichnung der Gruppe für Vorleseprogramme. */
  titel: string;
  /** Stabile Kennung; `HinweisListe` mit derselben Kennung liefert die Ziele für `aria-describedby`. */
  kennung: string;
  className?: string;
}

/**
 * Hinweispunkte über einer Zeichnung (nach dem Muster der Hotspots der Referenzseite). Ab 640 px
 * (`sm`) gibt es für jeden Punkt einen 44-px-Knopf mit kleinem Markenblau-Punkt; Tastaturfokus oder
 * Klick öffnet eine gepunktete Linie zu einer Beschriftung, ein zweiter Klick schließt sie. Escape
 * schließt; offen ist nur ein Punkt. Verlässt der Fokus die Gruppe, schließt die Karte.
 *
 * Unter 640 px gibt es keine Punkte (Finger und Schrift vertragen sich dort nicht). Dieselbe
 * Information steht als `HinweisListe` unter der Zeichnung, für Vorleser, Telefon und Menschen ohne
 * Zeigegerät. Die Knöpfe verweisen mit `aria-describedby` auf ihren Eintrag dort.
 */
export function Hinweispunkte({ children, punkte, titel, kennung, className }: HinweispunkteProps) {
  const [offen, setOffen] = useState<string | null>(null);
  const klickFokus = useRef(false);
  const aktiv = punkte.find((punkt) => punkt.id === offen);

  function beenden(ereignis: KeyboardEvent<HTMLDivElement>) {
    if (ereignis.key === 'Escape') setOffen(null);
  }

  /* Der Fokus wechselt nur innerhalb der Gruppe: Verlässt er sie, schließt die Karte. */
  function verlassen(ereignis: FocusEvent<HTMLDivElement>) {
    if (!ereignis.currentTarget.contains(ereignis.relatedTarget as Node | null)) setOffen(null);
  }

  /* Nur Tastaturfokus öffnet. Ein Mausklick fokussiert den Knopf vor dem Klick; der Klick soll aber umschalten. */
  function fokussieren(ereignis: FocusEvent<HTMLButtonElement>, id: string) {
    if (!klickFokus.current && ereignis.currentTarget.matches(':focus-visible')) setOffen(id);
  }

  return (
    <div
      role="group"
      aria-label={titel}
      onKeyDown={beenden}
      onBlur={verlassen}
      className={cn('relative w-full sm:aspect-video', className)}
    >
      <div className="sm:absolute sm:inset-0">{children}</div>

      <svg
        viewBox={`0 0 ${LINIEN_FELD.breite} ${LINIEN_FELD.hoehe}`}
        aria-hidden
        data-motion="B-41"
        className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
      >
        {punkte.map((punkt) => {
          const seite = kartenSeite(punkt.x);
          const ende = linienEnde(seite, kartenLage(punkt.y));
          const maske = `${kennung}-maske-${punkt.id}`;
          const linie = {
            x1: (punkt.x / 100) * LINIEN_FELD.breite,
            y1: (punkt.y / 100) * LINIEN_FELD.hoehe,
            x2: (ende.x / 100) * LINIEN_FELD.breite,
            y2: (ende.y / 100) * LINIEN_FELD.hoehe,
          };
          const zeigt = offen === punkt.id;
          return (
            <g key={punkt.id}>
              <mask id={maske} maskUnits="userSpaceOnUse" x={0} y={0} width={LINIEN_FELD.breite} height={LINIEN_FELD.hoehe}>
                <line
                  {...linie}
                  stroke="white"
                  strokeWidth={40}
                  pathLength={100}
                  strokeDasharray={100}
                  strokeDashoffset={zeigt ? 0 : 100}
                  className="bewegt:transition-[stroke-dashoffset] duration-slow ease-draw"
                />
              </mask>
              <line
                {...linie}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray="0 40"
                mask={`url(#${maske})`}
                className="stroke-accent"
              />
            </g>
          );
        })}
      </svg>

      {punkte.map((punkt) => (
        <button
          key={punkt.id}
          type="button"
          aria-label={punkt.titel}
          aria-describedby={`${kennung}-${punkt.id}`}
          onFocus={(ereignis) => fokussieren(ereignis, punkt.id)}
          onClick={(ereignis) => {
            // Safari und Firefox fokussieren Knöpfe beim Klick nicht; ohne Fokus wirkten Escape und Verlassen nicht.
            // Dieser Fokus kommt vom Klick und darf nicht selbst öffnen, sonst schlösse das Umschalten gleich wieder.
            klickFokus.current = true;
            ereignis.currentTarget.focus();
            klickFokus.current = false;
            setOffen((o) => umschalten(o, punkt.id));
          }}
          style={{ left: `${punkt.x}%`, top: `${punkt.y}%` }}
          className="absolute z-10 hidden min-h-touch min-w-touch -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full sm:flex focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <span aria-hidden className="block size-2.5 rounded-full bg-accent ring-2 ring-surface" />
        </button>
      ))}

      {aktiv && (
        <div
          aria-hidden
          style={kartenStil(kartenSeite(aktiv.x), kartenLage(aktiv.y))}
          className="pointer-events-none absolute z-20 hidden rounded-karte border border-border bg-surface p-4 sm:block"
        >
          <p className="font-semibold text-foreground">{aktiv.titel}</p>
          <p className="mt-1 text-small text-foreground-muted">{aktiv.text}</p>
        </div>
      )}
    </div>
  );
}

export interface HinweisListeProps {
  punkte: Hinweispunkt[];
  /** Dieselbe Kennung wie bei `Hinweispunkte`. */
  kennung: string;
  className?: string;
}

/** Jedes Bauteil mit seinem Satz als Liste. Sie steht unter der Zeichnung und gilt für jede Bildschirmbreite. */
export function HinweisListe({ punkte, kennung, className }: HinweisListeProps) {
  return (
    <dl className={cn('space-y-3', className)}>
      {punkte.map((punkt) => (
        <div key={punkt.id}>
          <dt className="font-semibold text-foreground">{punkt.titel}</dt>
          <dd id={`${kennung}-${punkt.id}`} className="text-foreground-muted">
            {punkt.text}
          </dd>
        </div>
      ))}
    </dl>
  );
}
