import Link from 'next/link';

import { Bildrahmen } from '@/components/ui/bildrahmen';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { TiltCard } from '@/components/visual/motion/tilt-card';
import { cn } from '@/lib/cn';
import type { Aufgabe } from '@/lib/start/aufgaben';
import { mitWortfugen } from '@/lib/wortfugen';

/*
 * Aufgaben-Kacheln (Dokument 07, Abschnitt 7; Dokument 08, Abschnitt 5; F3 Paket B2).
 * Sechs Kacheln, die ab 768 px überlappend in den Hero ragen; am Telefon folgen sie unter dem bildschirmfüllenden
 * Hero (A-176). Die ganze Kachel ist der Link (Titel mit ::after).
 * Kachelpfeil in `primary` ist eine freigegebene Ausnahme (Handlungsfarbe der Kachel).
 * Motion-Paket M1: gestaffelter Einflug (CSS, `.sm24-kachel-ein`), 3D-Neigung mit feinem Zeiger
 * (`TiltCard`, ±3,5°), Abheben beim Darüberfahren und ein Pfeil, der mit Federrückstoß vorzieht.
 */

export interface AufgabenKachelnProps {
  kacheln: readonly Aufgabe[];
  /** Ragt die Reihe ab 768 px in den Hero (`-mt-14`, ab lg `-mt-28`)? Am Telefon nie (A-176). */
  ueberlappend?: boolean;
  /** Beginn des gestaffelten Einflugs in Sekunden (Startseite: nach der Profillinie, `LADEBEWEGUNG`). */
  verzoegerung?: number;
  className?: string;
}

export function AufgabenKacheln({ kacheln, ueberlappend = true, verzoegerung = 0.08, className }: AufgabenKachelnProps) {
  return (
    <ul
      className={cn(
        'sm24-aufgaben grid grid-cols-2 gap-kachel md:grid-cols-3 lg:grid-cols-6 lg:gap-6',
        ueberlappend && 'md:-mt-14 lg:-mt-28',
        className,
      )}
    >
      {kacheln.map((kachel, index) => (
        <li key={kachel.id} className="sm24-kachel-ein h-full" style={motionStyle(verzoegerung + index * 0.055)}>
          <article className="relative h-full">
            <TiltCard className="h-full rounded-karte" maxGrad={3.5}>
              <div className="group relative flex h-full flex-col rounded-karte border border-border bg-surface pt-6 px-5 pb-[22px] shadow-karte transition-[color,background-color,border-color,transform] duration-quick ease-standard zeiger:hover:border-accent bewegt:zeiger:hover:-translate-y-1 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring">
                <Bildrahmen
                  bildId={kachel.bildId}
                  ratio="1/1"
                  sizes="(min-width: 1280px) 112px, (min-width: 1024px) 72px, 88px"
                  einpassen="contain"
                  radius="keiner"
                  className="w-[88px] shrink-0 lg:w-[72px] xl:w-[112px]"
                />
                {/* Trennung an der Wortfuge („Zutritts-lösungen“, „Auto-schlüssel“ statt „Autoschlüss-el“): weiche Trennstriche aus mitWortfugen, sonst nach dem Strich mindestens 7 Zeichen (A-177). */}
                <h2 className="mt-4 text-lead leading-6 font-bold text-foreground hyphens-auto [hyphenate-limit-chars:12_5_7] lg:text-title lg:leading-[26px]">
                  <Link href={kachel.href} className="after:absolute after:inset-0 focus-visible:outline-hidden">
                    {mitWortfugen(kachel.titel)}
                  </Link>
                </h2>
                <p className="mt-1 text-small leading-[22px] text-foreground-muted">{kachel.satz}</p>
                <GlyphPfeilRechts
                  size={16}
                  className="absolute top-[22px] right-5 text-primary transition-transform duration-base ease-[cubic-bezier(0.34,1.56,0.64,1)] bewegt:zeiger:group-hover:-translate-y-0.5 bewegt:zeiger:group-hover:translate-x-1"
                />
              </div>
            </TiltCard>
          </article>
        </li>
      ))}
    </ul>
  );
}
