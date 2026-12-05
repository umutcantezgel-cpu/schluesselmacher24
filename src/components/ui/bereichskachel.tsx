import Link from 'next/link';
import type { ComponentType } from 'react';

import type { IconProps } from '@/components/visual/icons/icon-base';
import { GlyphWinkelRechts } from '@/components/visual/glyphen/winkel-rechts';
import { cn } from '@/lib/cn';

/*
 * Bereichskachel (Dokument 04, Abschnitt 10.1, übertragen auf SM24; Dokument 07, Abschnitt 0; F3 Paket B2).
 * Die ganze Kachel ist der Link. Symbolkasten 44 px mit Glyphe, Pfeil rückt bei feinem Zeiger 4 px.
 */

export interface BereichskachelProps {
  titel: string;
  text?: string;
  href: string;
  /** Glyphe aus src/components/visual/glyphen/ (immer `aria-hidden`). */
  glyph: ComponentType<IconProps>;
  className?: string;
}

export function Bereichskachel({ titel, text, href, glyph: Glyphe, className }: BereichskachelProps) {
  return (
    <div
      className={cn(
        'group relative flex min-h-[88px] items-start gap-4 rounded-karte border border-border bg-surface p-5 transition-colors duration-quick ease-standard zeiger:hover:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
        className,
      )}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-feld bg-accent-soft text-accent">
        <Glyphe size={24} />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-body leading-6 font-bold text-foreground">
          <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
            {titel}
          </Link>
        </h2>
        {text ? <p className="mt-1 text-small leading-[22px] text-foreground-muted">{text}</p> : null}
      </div>
      <GlyphWinkelRechts
        size={20}
        className="mt-1 shrink-0 text-accent transition-transform duration-quick ease-standard bewegt:zeiger:group-hover:translate-x-1"
      />
    </div>
  );
}
