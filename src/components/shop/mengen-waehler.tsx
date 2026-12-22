'use client';

import { useRef, useState, type ChangeEvent } from 'react';

import { GlyphMinus } from '@/components/visual/glyphen/minus';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { cn } from '@/lib/cn';

/*
 * Mengenwähler (Dokument 04, Abschnitt 10.8; Dokument 07 F3 Paket B4).
 * Reine Darstellung: Der Wert kommt von außen, die Grenzen gelten für Knöpfe und Eingabe.
 * Minus und Plus je 44 × 44 px (lg 48 × 48); das Zahlfeld liest die Menge direkt.
 * Motion-Paket M4: Knöpfe federn beim Drücken; nach Plus/Minus rollt die Zahl wie eine Walze ein
 * (Web Animations, nur bei `html[data-bewegung="an"]`; Tippen bewegt nichts).
 *
 * Ausrichtung (REQ-17): Minus und Plus sind gleich breit und stehen gleich weit von der Mitte der Zahl. Unter
 * 454 px passt der Kaufknopf nicht mehr daneben (Kaufbox: 160 + 12 + 176 px in 348 px); dann füllt die Gruppe
 * ihre Zeile wie der Knopf darunter und ihre Mitte liegt auf der Mitte der Spalte, statt links zu hängen.
 */

const knopf =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-knopf border border-input bg-surface ' +
  'text-foreground transition-[color,background-color,border-color,transform] duration-quick ease-standard ' +
  'zeiger:hover:bg-surface-muted bewegt:active:scale-[0.92] ' +
  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ' +
  'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface-muted disabled:text-foreground-subtle ' +
  'lg:h-12 lg:w-12';

// Rahmen des Zahlfelds: trägt Maße, Rand, Hintergrund und Fokusring, damit die Walze darin stillsteht.
// Die durchsichtige Kontur zeigt den Fokus im Kontrastmodus (forced-colors), der den Ring entfernt.
const rahmen =
  'flex h-11 w-14 overflow-hidden rounded-feld border border-input bg-surface max-[454px]:flex-1 lg:h-12 ' +
  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background ' +
  'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-transparent';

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
  /** Zugänglicher Name des Zahlfelds, Standard „Menge“; in der Kaufbox „Stückzahl“ (A-110). */
  bezeichnung?: string;
  /** Kennung eines Hinweistexts, der das Zahlfeld beschreibt (A-110). */
  beschreibtVon?: string;
  className?: string;
}

export function MengenWaehler({
  wert,
  min = 1,
  max,
  beiAenderung,
  name,
  id,
  bezeichnung = 'Menge',
  beschreibtVon,
  className,
}: MengenWaehlerProps) {
  // Während der Eingabe zeigt das Feld, was der Mensch tippt; sonst die Menge aus den Daten.
  const [entwurf, setEntwurf] = useState<string | null>(null);
  const feldRef = useRef<HTMLInputElement>(null);
  const obergrenze = max ?? Number.POSITIVE_INFINITY;

  // Walze (B-75): Die neue Zahl kommt beim Erhöhen von unten, beim Verringern von oben. Das Zahlfeld
  // fährt per transform um 9 px auf 0 (wie der alte Innenabstand-Weg); der Rahmen darum schneidet ab
  // und steht still (K-007: nur transform).
  const rollen = (richtung: 1 | -1) => {
    const feld = feldRef.current;
    if (!feld || typeof feld.animate !== 'function') return;
    if (document.documentElement.dataset.bewegung !== 'an') return;
    feld.animate(
      [{ transform: `translateY(${richtung * 9}px)` }, { transform: 'translateY(0px)' }],
      { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    );
  };

  const begrenzen = (zahl: number) => Math.min(Math.max(Math.trunc(zahl), min), obergrenze);
  const aendern = (neu: number, richtung?: 1 | -1) => {
    const sauber = begrenzen(neu);
    if (sauber === wert) return;
    beiAenderung(sauber);
    if (richtung) rollen(richtung);
  };

  const weniger = wert <= min;
  const mehr = wert >= obergrenze;

  function eingabe(event: ChangeEvent<HTMLInputElement>) {
    const roh = event.target.value.replace(/\D/g, '');
    setEntwurf(roh);
    if (roh !== '') aendern(Number(roh));
  }

  return (
    <div role="group" aria-label="Mengenwähler" className={cn('inline-flex items-center gap-2 max-[454px]:w-full', className)}>
      <button
        type="button"
        aria-label="Menge verringern"
        disabled={weniger}
        onClick={() => aendern(wert - 1, -1)}
        className={knopf}
      >
        <GlyphMinus size={20} />
      </button>
      <span className={rahmen}>
        <input
          ref={feldRef}
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          aria-label={bezeichnung}
          aria-describedby={beschreibtVon}
          value={entwurf ?? String(wert)}
          // Beim Fokus und bei jedem Klick markiert wie im QuantityInput: Die neue Zahl ersetzt die alte (REQ-27).
          onFocus={(e) => e.target.select()}
          onClick={(e) => e.currentTarget.select()}
          onChange={eingabe}
          onBlur={() => setEntwurf(null)}
          className="h-full w-full border-0 bg-transparent text-center text-eingabe font-semibold tabular-nums text-foreground focus-visible:outline-hidden"
        />
      </span>
      <button
        type="button"
        aria-label="Menge erhöhen"
        disabled={mehr}
        onClick={() => aendern(wert + 1, 1)}
        className={knopf}
      >
        <GlyphPlus size={20} />
      </button>
    </div>
  );
}
