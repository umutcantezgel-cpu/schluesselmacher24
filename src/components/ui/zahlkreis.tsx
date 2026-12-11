import { cn } from '@/lib/cn';

/*
 * Zahlkreis (Dokument 07, Abschnitt 10; D-FARBE Variante A): Handlungsfarbe nur auf Hauptknopf,
 * Kachelpfeil und Zahlkreis. Für Schrittpillen und nummerierte Listen. Die Ziffer ist dekorativ,
 * die Reihenfolge trägt die Liste (`ol`).
 */
export function Zahlkreis({ n, className }: { n: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-caption font-semibold leading-none text-primary-foreground tabular-nums',
        className,
      )}
    >
      {n}
    </span>
  );
}
