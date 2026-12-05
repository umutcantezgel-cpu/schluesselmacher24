'use client';

import { useState, type ChangeEvent } from 'react';

import { GlyphMinus } from '@/components/visual/glyphen/minus';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { cn } from '@/lib/cn';

/*
 * Mengenwähler (Dokument 04, Abschnitt 10.8; Dokument 07 F3 Paket B4).
 * Reine Darstellung: Der Wert kommt von außen, die Grenzen gelten für Knöpfe und Eingabe.
 * Minus und Plus je 44 × 44 px (lg 48 × 48); das Zahlfeld liest die Menge direkt.
 */

const knopf =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-knopf border border-input bg-surface ' +
  'text-foreground transition-colors duration-quick ease-standard zeiger:hover:bg-surface-muted ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ' +
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-foreground-subtle ' +
  'lg:h-12 lg:w-12';

export interface MengenWaehlerProps {
  /** Aktuelle Menge. */
  wert: number;
  /** Untergrenze, Standard 1. */
  min?: number;
  /** Obergrenze, z. B. die Höchstmenge des Artikels. Ohne Angabe keine Grenze nach oben. */
  max?: number;
  /** Wird nur mit einer gültigen, begrenzten Menge aufgerufen. */
  beiAenderung: (wert: number) => void;
  /** Feldname für Formulare. */
  name?: string;
  id?: string;
  className?: string;
}

export function MengenWaehler({ wert, min = 1, max, beiAenderung, name, id, className }: MengenWaehlerProps) {
  // Während der Eingabe zeigt das Feld, was der Mensch tippt; sonst die Menge aus den Daten.
  const [entwurf, setEntwurf] = useState<string | null>(null);
  const obergrenze = max ?? Number.POSITIVE_INFINITY;

  const begrenzen = (zahl: number) => Math.min(Math.max(Math.trunc(zahl), min), obergrenze);
  const aendern = (neu: number) => {
    const sauber = begrenzen(neu);
    if (sauber !== wert) beiAenderung(sauber);
  };

  const weniger = wert <= min;
  const mehr = wert >= obergrenze;

  function eingabe(event: ChangeEvent<HTMLInputElement>) {
    const roh = event.target.value.replace(/\D/g, '');
    setEntwurf(roh);
    if (roh !== '') aendern(Number(roh));
  }

  return (
    <div role="group" aria-label="Mengenwähler" className={cn('inline-flex items-center gap-2', className)}>
      <button
        type="button"
        aria-label="Menge verringern"
        disabled={weniger}
        onClick={() => aendern(wert - 1)}
        className={knopf}
      >
        <GlyphMinus size={20} />
      </button>
      <input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        aria-label="Menge"
        value={entwurf ?? String(wert)}
        onChange={eingabe}
        onBlur={() => setEntwurf(null)}
        className={cn(
          'h-11 w-14 rounded-feld border border-input bg-surface text-center text-eingabe font-semibold tabular-nums text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'lg:h-12',
        )}
      />
      <button
        type="button"
        aria-label="Menge erhöhen"
        disabled={mehr}
        onClick={() => aendern(wert + 1)}
        className={knopf}
      >
        <GlyphPlus size={20} />
      </button>
    </div>
  );
}
