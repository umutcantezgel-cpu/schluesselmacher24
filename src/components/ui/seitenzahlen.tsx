import Link from 'next/link';
import type { MouseEvent } from 'react';
import { GlyphPfeilLinks } from '@/components/visual/glyphen/pfeil-links';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';

/*
 * Seitenzahlen (Dokument 04, Abschnitt 10.13; Fusionslauf F3 Paket B5): Zahlen als Links, die aktuelle Seite
 * als `aria-current`. Die Handlungsfarbe bleibt Knöpfen vorbehalten; hier steht Markenblau (`accent`).
 */

export interface SeitenzahlenProps {
  /** Aktuelle Seite, ab 1. */
  aktuell: number;
  /** Anzahl der Seiten insgesamt. */
  gesamt: number;
  /** Adresse einer Seite; der Aufrufer baut sie aus Pfad und Filtern. */
  hrefFuer: (seite: number) => string;
  /** Gesteuerter Modus (A-110): die Wahl einer Seite geht an den Aufrufer, ohne Seitenwechsel der Adresse. */
  beiSeite?: (seite: number) => void;
  className?: string;
}

/** Eintrag der Leiste: eine Seitenzahl oder eine Auslassung. */
type Eintrag = number | 'auslassung';

/** Seitenzahlen mit Auslassung: Anfang, Umgebung der aktuellen Seite, Ende. */
export function seitenEintraege(aktuell: number, gesamt: number): Eintrag[] {
  if (gesamt <= 7) return Array.from({ length: gesamt }, (_, i) => i + 1);
  const zahlen = new Set<number>([1, gesamt, aktuell - 1, aktuell, aktuell + 1].filter((n) => n >= 1 && n <= gesamt));
  const sortiert = [...zahlen].sort((a, b) => a - b);
  const eintraege: Eintrag[] = [];
  sortiert.forEach((n, i) => {
    if (i > 0 && n - sortiert[i - 1] > 1) eintraege.push('auslassung');
    eintraege.push(n);
  });
  return eintraege;
}

const KNOPF = 'inline-flex h-11 min-w-11 items-center justify-center rounded-knopf px-2 text-small font-semibold tabular-nums';

export function Seitenzahlen({ aktuell, gesamt, hrefFuer, beiSeite, className }: SeitenzahlenProps) {
  if (gesamt < 2) return null;
  const seite = Math.min(Math.max(aktuell, 1), gesamt);
  // Mit `beiSeite` bleibt die Adresse des Links als Ziel erhalten (Mitteltaste, Kopieren), die Wahl läuft im Aufrufer.
  const klick = (ziel: number) =>
    beiSeite
      ? (event: MouseEvent<HTMLAnchorElement>) => {
          event.preventDefault();
          beiSeite(ziel);
        }
      : undefined;

  return (
    <nav aria-label="Seiten" className={cn('w-full', className)}>
      <ul className="flex flex-wrap items-center justify-center gap-2">
        {seite > 1 ? (
          <li>
            <Link
              href={hrefFuer(seite - 1)}
              onClick={klick(seite - 1)}
              aria-label="Vorherige Seite"
              className={cn(KNOPF, 'w-11 px-0 text-foreground hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden')}
            >
              <GlyphPfeilLinks size={20} />
            </Link>
          </li>
        ) : null}
        {seitenEintraege(seite, gesamt).map((eintrag, index) =>
          eintrag === 'auslassung' ? (
            <li key={`auslassung-${index}`} aria-hidden="true" className="inline-flex h-11 w-8 items-center justify-center text-small text-foreground-muted">
              …
            </li>
          ) : eintrag === seite ? (
            <li key={eintrag}>
              <span aria-current="page" className={cn(KNOPF, 'border-2 border-accent bg-accent text-accent-foreground')}>
                {eintrag}
              </span>
            </li>
          ) : (
            <li key={eintrag}>
              <Link
                href={hrefFuer(eintrag)}
                onClick={klick(eintrag)}
                className={cn(KNOPF, 'border-2 border-transparent text-foreground hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden')}
              >
                {eintrag}
              </Link>
            </li>
          ),
        )}
        {seite < gesamt ? (
          <li>
            <Link
              href={hrefFuer(seite + 1)}
              onClick={klick(seite + 1)}
              aria-label="Nächste Seite"
              className={cn(KNOPF, 'w-11 px-0 text-foreground hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden')}
            >
              <GlyphPfeilRechts size={20} />
            </Link>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
