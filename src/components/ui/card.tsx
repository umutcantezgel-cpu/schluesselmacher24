import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'default' | 'muted' | 'ink' | 'outline';

/* Ruhige Karte des Fusionslaufs (Dokument 07, Abschnitt 11): hellgraue Fläche ohne Rand und Schatten,
   Radius aus dem Token. `outline` bleibt für Karten auf hellgrauen Abschnitten. */
const variants: Record<Variant, string> = {
  default: 'bg-surface-muted',
  muted: 'bg-surface-muted',
  /* Dunkle Karte: die dunkle Fläche (Dokument 06, 2.5), Inhalte folgen den neu belegten Tokens */
  ink: 'flaeche-dunkel border border-border',
  outline: 'bg-transparent border border-border',
};

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: Variant;
  /**
   * Die ganze Karte ist bedienbar (enthält einen Link oder Knopf): Die Fläche antwortet auf Hover
   * (nur feiner Zeiger, B-06), ein Ring auf Tastaturfokus darin.
   */
  interaktiv?: boolean;
}

export function Card({ variant = 'default', interaktiv, className, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-karte',
        variants[variant],
        interaktiv &&
          'group relative transition-colors duration-quick ease-standard has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background zeiger:hover:bg-surface-sunken',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('border-b border-border px-5 py-4 md:px-6 md:py-5', className)} {...props}>
      {children}
    </div>
  );
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-5 py-4 md:px-6 md:py-5', className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('border-t border-border bg-surface-muted px-5 py-4 md:px-6 md:py-5', className)}
      {...props}
    >
      {children}
    </div>
  );
}
