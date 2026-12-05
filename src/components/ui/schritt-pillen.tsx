import { cn } from '@/lib/cn';

/*
 * Schrittpillen (Dokument 07, Abschnitt 10; F3 Paket B1): Ablauf als Reihe von Pillen mit Zahlkreis.
 * Reihenfolge trägt die Liste (`ol`), die sichtbare Ziffer ist dekorativ. Nicht bedienbar.
 */

export interface SchrittPillenProps {
  /** Die Schritte in Reihenfolge, nur aus dem tatsächlichen Ablauf. */
  schritte: string[];
  className?: string;
}

export function SchrittPillen({ schritte, className }: SchrittPillenProps) {
  return (
    <ol className={cn('flex flex-wrap gap-2', className)}>
      {schritte.map((text, index) => (
        <li
          key={index}
          className="inline-flex h-9 items-center gap-2 rounded-full border border-border bg-surface pl-1 pr-3.5"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-semibold leading-none text-primary-foreground tabular-nums"
          >
            {index + 1}
          </span>
          <span className="text-caption font-semibold leading-5 text-foreground">{text}</span>
        </li>
      ))}
    </ol>
  );
}
