import Link from 'next/link';
import type { ReactNode } from 'react';

import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';

/*
 * Textlink mit Pfeil (Dokument 07, Abschnitt 5; F3 Paket B1).
 * Varianten: `sektion` 18 / 28 px, 500, Grundfarbe, unterstrichen (Sektionslink „Alle … →“);
 * `karte` 18 px, 600, Markenfarbe `accent` (Kartenaktion „… →“). Der Pfeil ist immer `accent`,
 * nie die Handlungsfarbe. Bei feinem Zeiger rückt er auf Hover 4 px nach rechts.
 */

export interface PfeilLinkProps {
  href: string;
  children: ReactNode;
  /** `sektion`: „Alle … →“ im Sektionskopf (18 px, 500, Grundfarbe, unterstrichen); `karte`: Kartenaktion (18 px, 600, Akzent). */
  variante?: 'sektion' | 'karte';
  /** Macht per `::after` die ganze umgebende Karte klickbar (die Karte braucht `relative`). */
  flaeche?: boolean;
  className?: string;
}

const varianten = {
  sektion: 'font-medium text-foreground underline decoration-1 underline-offset-[3px] hover:decoration-2',
  karte: 'font-semibold text-accent',
} as const;

export function PfeilLink({ href, children, variante = 'karte', flaeche = false, className }: PfeilLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        'group inline-flex min-h-[44px] items-center gap-2 text-lead leading-7',
        varianten[variante],
        flaeche && 'after:absolute after:inset-0',
        className,
      )}
    >
      {children}
      <GlyphPfeilRechts
        size={16}
        className="shrink-0 text-accent transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
      />
    </Link>
  );
}
