import Link from 'next/link';
import type { ReactNode } from 'react';
import { InView } from '@/components/visual/motion/in-view';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';

/** Sektionslink „Alle … →“ (Dokument 07, Abschnitt 17): 18 / 28 px, 500, unterstrichen. */
export interface SektionsLink {
  href: string;
  label: string;
}

function SektionsLinkKnopf({ link, className }: { link: SektionsLink; className?: string }) {
  return (
    <Link
      href={link.href}
      className={cn(
        'group inline-flex min-h-touch items-center gap-2 text-[1.125rem] leading-7 font-medium text-foreground underline decoration-1 underline-offset-[3px] transition-colors duration-quick hover:decoration-2',
        className,
      )}
    >
      {link.label}
      {/* Pfeil in Akzentfarbe: Links tragen `accent`, nicht die Handlungsfarbe (Farbrollen, Dokument 06). */}
      <GlyphPfeilRechts
        size={20}
        className="shrink-0 text-accent transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
      />
    </Link>
  );
}

export interface SectionProps {
  children: ReactNode;
  className?: string;
  /**
   * Hintergrundvariante. Getönte Flächen (`muted`, `sunken`) setzen sich mit
   * Haarlinien ab: Tiefe durch Flächenstufen, nicht durch Schatten (KERN K-003.5).
   */
  tone?: 'default' | 'muted' | 'sunken' | 'ink';
  /** Weniger vertikaler Abstand. */
  tight?: boolean;
  id?: string;
  /** Beschriftung des Abschnitts für Screenreader (verweist auf die Überschrift). */
  labelledBy?: string;
  /**
   * Sektionslink „Alle … →“. Am Telefon steht er unter dem Inhalt; auf dem Desktop setzt
   * `SectionHeading` denselben Link neben die Überschrift (Prop `link` dort).
   */
  link?: SektionsLink;
}

/**
 * Abschnitt mit fließendem Rhythmus (`py-section`). Der Inhalt liegt in einem
 * `InView`: Einstiegsbewegungen darin (`sm24-*`) starten erst, wenn der Abschnitt
 * ins Bild kommt (KERN K-007).
 */
export function Section({ children, className, tone = 'default', tight, id, labelledBy, link }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={labelledBy}
      className={cn(
        tight ? 'section-tight' : 'section',
        /* `-mt-px`: Trifft die Haarlinie auf eine Kante davor, liegt sie darauf statt daneben. */
        (tone === 'muted' || tone === 'sunken') && '-mt-px border-y border-border',
        tone === 'default' && 'bg-surface',
        tone === 'muted' && 'bg-surface-muted',
        tone === 'sunken' && 'bg-surface-sunken',
        /* Dunkles Band: die dunkle Fläche (Dokument 06, 2.5), Inhalte folgen den neu belegten Tokens */
        tone === 'ink' && 'flaeche-dunkel',
        className,
      )}
    >
      <InView className="shell">
        {children}
        {link && (
          <div className="mt-8 md:hidden">
            <SektionsLinkKnopf link={link} />
          </div>
        )}
      </InView>
    </section>
  );
}

export interface SectionHeadingProps {
  /**
   * @deprecated Wird nicht mehr gezeichnet (Dokument 07, Abschnitt 17: Sektionsköpfe ohne Kicker).
   * Die Angabe bleibt, damit bestehende Seiten unverändert kompilieren.
   */
  eyebrow?: string;
  /**
   * @deprecated Wird nicht mehr gezeichnet (keine Nummer im Sektionskopf).
   */
  nummer?: string;
  title: string;
  lead?: string;
  align?: 'left' | 'center';
  className?: string;
  /**
   * Veraltet: Auf dunklem Grund (dunkle Fläche, `Section tone="ink"`) folgen Überschrift und
   * Einleitung den neu belegten Tokens von selbst; die Angabe ändert nichts mehr.
   */
  inverse?: boolean;
  /**
   * @deprecated Wird nicht mehr gezeichnet (keine Profillinie im Sektionskopf).
   */
  profillinie?: boolean;
  /** Kennung der Überschrift, etwa für `aria-labelledby` des Abschnitts. */
  id?: string;
  /** Sektionslink „Alle … →“ rechts neben der Überschrift, nur auf dem Desktop (ab 768 px). */
  link?: SektionsLink;
}

/**
 * Sektionskopf: links Überschrift (H2) und Unterzeile, rechts optional der Sektionslink.
 * Kopf zu Inhalt 32 px (`mb-8`).
 */
export function SectionHeading({ title, lead, align = 'left', className, id, link }: SectionHeadingProps) {
  return (
    <div
      className={cn(
        'mb-8',
        link ? 'md:flex md:items-end md:justify-between md:gap-8' : 'max-w-2xl',
        align === 'center' && 'mx-auto text-center',
        className,
      )}
    >
      <div className={cn(link ? 'min-w-0 md:max-w-[797px] md:flex-1' : 'max-w-2xl')}>
        <h2 id={id} className="text-headline font-bold text-foreground">
          {title}
        </h2>
        {lead && (
          <p className={cn('mt-3 max-w-measure text-lead text-foreground-muted', align === 'center' && 'mx-auto')}>
            {lead}
          </p>
        )}
      </div>
      {link && (
        <div className="hidden md:flex md:w-[387px] md:shrink-0 md:justify-end">
          <SektionsLinkKnopf link={link} />
        </div>
      )}
    </div>
  );
}
