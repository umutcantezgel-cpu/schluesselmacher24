import type { ReactNode } from 'react';
import { ButtonLink } from '@/components/ui/button';
import { cn } from '@/lib/cn';

export interface HinweisLeisteProps {
  /** Überschrift der Leiste, etwa „Zylinderlänge nicht sicher?“. */
  titel: string;
  /** Ein Satz unter der Überschrift. */
  text: string;
  /** Glyphe links, dekorativ (etwa `<GlyphLineal size={24} aria-hidden="true" />`). */
  glyphe: ReactNode;
  /** Sekundärer Knopf rechts; ohne Angabe entfällt er. */
  aktion?: { href: string; label: string };
  /** Ebene der Überschrift im Dokument. */
  titelEbene?: 'h2' | 'h3' | 'p';
  className?: string;
}

/**
 * Hinweis-Leiste mit Knopf (Messhilfe-Leiste nach Dokument 03, Abschnitt 4.9).
 * Mobil gestapelt mit vollbreitem Knopf, ab `sm` nebeneinander. Nur Kontur-Knopf (`secondary`),
 * nie die Handlungsfarbe.
 */
export function HinweisLeiste({ titel, text, glyphe, aktion, titelEbene = 'h3', className }: HinweisLeisteProps) {
  const Titel = titelEbene;

  return (
    <div
      className={cn(
        'flex flex-col items-start gap-4 rounded-karte border border-border bg-surface px-6 py-5',
        'sm:flex-row sm:items-center sm:gap-5',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-feld bg-accent-soft text-accent"
      >
        {glyphe}
      </span>

      <div className="min-w-0 sm:flex-1">
        <Titel className="text-body font-bold text-foreground">{titel}</Titel>
        <p className="text-body text-foreground-muted">{text}</p>
      </div>

      {aktion && (
        <ButtonLink
          href={aktion.href}
          variant="secondary"
          size="lg"
          className="w-full sm:ml-auto sm:w-auto"
        >
          {aktion.label}
        </ButtonLink>
      )}
    </div>
  );
}
