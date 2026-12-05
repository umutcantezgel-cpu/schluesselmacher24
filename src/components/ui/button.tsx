'use client';

import Link from 'next/link';
import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { GlyphLaden } from '@/components/visual/glyphen/laden';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

/*
 * Zustände (KERN K-009): Ruhe, Hover, Fokus (global über `:focus-visible`),
 * gedrückt (B-05: leichtes Einsinken), deaktiviert, lädt.
 */
const base =
  'group inline-flex items-center justify-center gap-2 rounded-knopf font-semibold select-none text-center ' +
  'transition duration-quick ease-standard active:scale-druck ruhig:transform-none ' +
  'disabled:cursor-not-allowed disabled:opacity-55 disabled:active:scale-100 ' +
  'aria-disabled:cursor-not-allowed aria-disabled:opacity-55';

/*
 * Gesperrt (nicht lädt): ruhige Fläche mit Haarlinie statt eines blassen Hauptknopfs,
 * der wie defekt wirkt (Sichtabnahme E4-L-23). Lädt: Farbe bleibt, Spinner zeigt den Zustand.
 */
const gesperrt =
  'border-2 border-border bg-surface-muted text-foreground-muted shadow-none disabled:opacity-100 ' +
  'hover:border-border hover:bg-surface-muted hover:text-foreground-muted';
const laedt = 'disabled:cursor-wait disabled:opacity-100';

/*
 * Hauptknopf: Handlungsfarbe `primary` (nur hier und in Kachelpfeil und Zahlkreis).
 * Kontur (`secondary`, `outline`): 2 px Rand in `accent`, Grund transparent; auf dunkler Fläche
 * greifen dieselben Klassen über die Tokens von `flaeche-dunkel`.
 */
const variants: Record<Variant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary-hover bewegt:active:scale-[0.98]',
  secondary: 'border-2 border-accent bg-transparent text-foreground hover:bg-accent-soft',
  outline: 'border-2 border-accent bg-transparent text-foreground hover:bg-accent-soft',
  ghost: 'text-foreground-muted hover:bg-surface-muted hover:text-foreground',
  danger: 'bg-danger text-destructive-foreground hover:brightness-110',
};

// `lg` 48 px für jede Hauptaktion, `md` 44 px (Mindestziel am Smartphone), `sm` 40 px nur am
// Desktop neben Feldern. Mindesthöhen statt fester Höhen: Eine lange Beschriftung darf umbrechen,
// ohne aus dem Knopf zu laufen. Alle Größen tragen `rounded-knopf` (10 px).
const sizes: Record<Size, string> = {
  sm: 'min-h-touch-sm px-3.5 text-small',
  md: 'min-h-touch px-5 text-body',
  lg: 'min-h-12 px-6 text-body',
};

/** Pfeil, der bei feinem Zeiger auf Hover ein Stück nach rechts rückt (B-06). */
function Pfeil() {
  return (
    <GlyphPfeilRechts
      size={18}
      className="transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
    />
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
  /** Pfeil nach rechts hinter dem Text: „weiter zu …“. */
  pfeil?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, fullWidth, pfeil, className, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        base,
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        disabled && !loading && gesperrt,
        loading && laedt,
        className,
      )}
      {...props}
    >
      {loading && <GlyphLaden size={18} className="animate-spin ruhig:animate-none" />}
      {children}
      {pfeil && !loading && <Pfeil />}
    </button>
  );
});

export interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  /** Pfeil nach rechts hinter dem Text: „weiter zu …“. */
  pfeil?: boolean;
  /** Vorladen beim Erscheinen (`next/link`); `false` mit `SpaetVorladen` für Ziele im ersten Bildschirm (D-044). */
  prefetch?: boolean | null;
  children?: ReactNode;
}

export function ButtonLink({
  href,
  variant = 'primary',
  size = 'md',
  fullWidth,
  pfeil,
  prefetch,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const isExternal = href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:');
  const classes = cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);

  if (isExternal) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
        {pfeil && <Pfeil />}
      </a>
    );
  }

  return (
    <Link href={href} prefetch={prefetch} className={classes} {...props}>
      {children}
      {pfeil && <Pfeil />}
    </Link>
  );
}
