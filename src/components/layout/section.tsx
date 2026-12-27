import type { ReactNode } from 'react';
import { InView } from '@/components/visual/motion/in-view';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { cn } from '@/lib/cn';
import { formatNumber } from '@/lib/format';

/** Sektionslink „Alle … →“ (Dokument 07, Abschnitt 17): 18 / 28 px, 500, unterstrichen. */
export interface SektionsLink {
  href: string;
  label: string;
  /** Zähler hinter dem Linktext, z. B. „Alle Artikel (8)“ (E2-07, A-110). Ohne Angabe bleibt der Text wie er ist. */
  anzahl?: number;
}

/** Linktext mit Zähler, wenn `anzahl` gesetzt ist; Mobil und Desktop zeigen denselben Text. */
export function sektionsLinkText(link: SektionsLink): string {
  return link.anzahl === undefined ? link.label : `${link.label} (${formatNumber(link.anzahl)})`;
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
  /** `shop`: Inhaltsbreite der Shop-Listen (1440 px, Dokument 10, Abschnitt 2); sonst die Seitenbreite. */
  breite?: 'standard' | 'shop';
  id?: string;
  /** Beschriftung des Abschnitts für Screenreader (verweist auf die Überschrift). */
  labelledBy?: string;
  /**
   * Sektionslink „Alle … →“. Am Telefon steht er unter dem Inhalt; auf dem Desktop setzt
   * `SectionHeading` denselben Link neben die Überschrift (Prop `link` dort).
   */
  link?: SektionsLink;
  /** Abschnitt auf der Mittelachse (A-197): Der Sektionslink steht auf allen Breiten mittig unter dem Inhalt. */
  mittig?: boolean;
}

/**
 * Wechselnde Flächen (Leistungsseiten, Dokument 09, Abschnitt 2.2: zwei gleiche Flächen stehen nie nebeneinander):
 * Töne für eine Folge von Abschnitten, von denen manche fehlen können. Nur sichtbare Abschnitte wechseln den Ton;
 * `vorher` ist der Ton des Abschnitts davor. Der Ton eines fehlenden Abschnitts ist ohne Bedeutung (A-118).
 */
export function wechselndeFlaechen(
  sichtbar: readonly boolean[],
  vorher: 'default' | 'muted' = 'default',
): ('default' | 'muted')[] {
  let ton = vorher;
  return sichtbar.map((da) => {
    const naechster = ton === 'default' ? 'muted' : 'default';
    if (da) ton = naechster;
    return naechster;
  });
}

/**
 * Abschnitt mit fließendem Rhythmus (`py-section`). Der Inhalt liegt in einem
 * `InView`: Einstiegsbewegungen darin (`sm24-*`) starten erst, wenn der Abschnitt
 * ins Bild kommt (KERN K-007).
 */
export function Section({ children, className, tone = 'default', tight, breite = 'standard', id, labelledBy, link, mittig }: SectionProps) {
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
      <InView className={breite === 'shop' ? 'shell-shop' : 'shell'}>
        {children}
        {link && (
          <div className={mittig ? 'mt-[2.618rem] text-center' : 'mt-8 md:hidden'}>
            <PfeilLink href={link.href} variante="sektion">{sektionsLinkText(link)}</PfeilLink>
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
 * Kopf zu Inhalt 32 px (`mb-8`). Ist der Kopf selbst eine Rasterzelle oder steht er als Letztes in einer (Kopf links,
 * Inhalt rechts ab 1024 px), trennt darunter schon der Rasterabstand; am Telefon kämen sonst beide zusammen (72 px, A-177).
 */
export function SectionHeading({ title, lead, align = 'left', className, id, link }: SectionHeadingProps) {
  // Motion-Paket M6: Titel steigt hinter einer Maske auf, Einleitung und Rechts-Link folgen um 90 ms versetzt
  // (`data-ein-art="titel"`, reines CSS über den EinBeobachter); das Markup der Überschrift bleibt unverändert.
  return (
    <div
      data-ein="wait"
      data-ein-art="titel"
      className={cn(
        'mb-8 [.grid>&]:mb-0 [.grid>*>&:last-child]:mb-0',
        link ? 'md:flex md:items-end md:justify-between md:gap-8' : 'max-w-2xl',
        align === 'center' && 'mx-auto text-balance text-center lg:mb-[2.618rem]',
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
          <PfeilLink href={link.href} variante="sektion">{sektionsLinkText(link)}</PfeilLink>
        </div>
      )}
    </div>
  );
}
