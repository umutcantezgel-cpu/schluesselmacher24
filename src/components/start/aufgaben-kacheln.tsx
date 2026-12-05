import Link from 'next/link';

import { Bildrahmen } from '@/components/ui/bildrahmen';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';
import type { Aufgabe } from '@/lib/start/aufgaben';

/*
 * Aufgaben-Kacheln (Dokument 07, Abschnitt 7; Dokument 08, Abschnitt 5; F3 Paket B2).
 * Sechs Kacheln, die überlappend in den Hero ragen. Die ganze Kachel ist der Link (Titel mit ::after).
 * Kachelpfeil in `primary` ist eine freigegebene Ausnahme (Handlungsfarbe der Kachel).
 */

export interface AufgabenKachelnProps {
  kacheln: readonly Aufgabe[];
  /** Ragt die Reihe in den Hero (`-mt-14`, ab lg `-mt-28`)? */
  ueberlappend?: boolean;
  className?: string;
}

export function AufgabenKacheln({ kacheln, ueberlappend = true, className }: AufgabenKachelnProps) {
  return (
    <ul
      className={cn(
        'grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6 lg:gap-6',
        ueberlappend && '-mt-14 lg:-mt-28',
        className,
      )}
    >
      {kacheln.map((kachel) => (
        <li key={kachel.id} className="h-full">
          <article className="relative h-full">
            <div className="group relative flex h-full flex-col rounded-karte border border-border bg-surface pt-6 px-5 pb-[22px] shadow-karte transition-colors duration-quick ease-standard zeiger:hover:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
              <Bildrahmen
                bildId={kachel.bildId}
                ratio="1/1"
                sizes="(min-width: 1024px) 112px, 88px"
                einpassen="contain"
                radius="keiner"
                className="w-[88px] shrink-0 lg:w-[112px]"
              />
              <h2 className="mt-4 text-lead leading-6 font-bold text-foreground lg:text-title lg:leading-[26px]">
                <Link href={kachel.href} className="after:absolute after:inset-0 focus-visible:outline-none">
                  {kachel.titel}
                </Link>
              </h2>
              <p className="mt-1 text-small leading-[22px] text-foreground-muted">{kachel.satz}</p>
              <GlyphPfeilRechts
                size={16}
                className="absolute top-[22px] right-5 text-primary transition-transform duration-quick ease-standard bewegt:zeiger:group-hover:translate-x-1"
              />
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
