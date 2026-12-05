import Link from 'next/link';
import type { ReactNode } from 'react';

import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';

/*
 * Textlink mit Pfeil (Dokument 07, Abschnitt 5; F3 Paket B1).
 * Gerüst des Orchestrators: Schnittstelle fest, Aussehen und Zustände baut B1.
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

export function PfeilLink({ href, children, variante = 'karte', flaeche = false, className }: PfeilLinkProps) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex min-h-[44px] items-center gap-2', variante === 'karte' ? 'font-semibold text-accent' : 'font-medium text-foreground underline', flaeche && 'after:absolute after:inset-0', className)}
    >
      {children}
      <GlyphPfeilRechts size={16} aria-hidden="true" />
    </Link>
  );
}
