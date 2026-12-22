'use client';

import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { GlyphMinus } from '@/components/visual/glyphen/minus';
import { GlyphPlus } from '@/components/visual/glyphen/plus';
import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';

/* Eingabefelder: 48 px hoch, Schrift 17 px, Radius `feld`. Der Fokusring kommt global (`:focus-visible`).
   Auswahlzustand und Felder wechseln Farbe, Rahmen und Fläche mit `duration-quick` (B-29). */
const control =
  'h-12 w-full rounded-feld border bg-surface px-3.5 text-eingabe text-foreground ' +
  'placeholder:text-foreground-subtle transition-colors duration-quick ' +
  'focus-visible:border-ring ' +
  'disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-foreground-subtle';

const ok = 'border border-input zeiger:hover:border-foreground-muted';
const bad = 'border-2 border-danger';
/** Fokusring innen: Der Rahmen der Stückzahl schneidet ab, was über ihn hinaussteht. Der Umriss gilt bei erzwungenen Farben. */
const ringInnen = 'focus-visible:ring-inset focus-visible:ring-offset-0 focus-visible:-outline-offset-2';

export interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  invalid?: boolean;
}

export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput(
  { invalid, className, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cn(control, invalid ? bad : ok, 'min-h-touch', className)}
      {...props}
    />
  );
});

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  invalid?: boolean;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { invalid, className, rows = 4, ...props },
  ref,
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cn(control, 'h-auto min-h-32 py-3', invalid ? bad : ok, 'resize-y', className)}
      {...props}
    />
  );
});

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  invalid?: boolean;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { invalid, className, children, ...props },
  ref,
) {
  return (
    <div className="relative w-full">
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(control, invalid ? bad : ok, 'sm24-auswahl min-h-touch appearance-none pr-11', className)}
        {...props}
      >
        {children}
      </select>
      <GlyphWinkelUnten
        size={20}
        aria-hidden="true"
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-foreground-muted"
      />
    </div>
  );
});

export interface QuantityInputProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label: string;
  id?: string;
  /**
   * Meldet einen Wunsch über `max` (getippt oder mit Plus), statt ihn still zu kappen; der Wert bleibt dabei auf
   * `max` (REQ-30). Ohne die Eigenschaft endet das Feld wie bisher bei `max`.
   */
  onUeberMax?: (wunsch: number) => void;
}

/** Stückzahl mit großen Schaltflächen — am Smartphone gut bedienbar. Nur ganze Zahlen: Aus 1,5 wird 1. */
export function QuantityInput({ value, onChange, min = 1, max = 99, label, id, onUeberMax }: QuantityInputProps) {
  const clamp = (next: number) => Math.min(max, Math.max(min, next));
  const setze = (next: number) => {
    onChange(clamp(next));
    if (next > max) onUeberMax?.(next);
  };

  return (
    <div className="inline-flex h-12 w-fit items-stretch overflow-hidden rounded-feld border border-input">
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        className={cn(
          'inline-flex min-h-touch min-w-touch w-12 items-center justify-center bg-surface-muted text-foreground-muted transition-colors duration-quick',
          'hover:bg-surface-sunken hover:text-foreground active:bg-surface-sunken',
          'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface-muted disabled:hover:text-foreground-muted',
          ringInnen,
        )}
      >
        <GlyphMinus size={18} />
        <span className="sr-only">{label} verringern</span>
      </button>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        value={value}
        min={min}
        max={max}
        aria-label={label}
        // Beim Fokus und bei jedem Klick markiert: Die neue Zahl ersetzt die alte, statt sich anzuhängen (aus 1 wird
        // 10, nicht 110; aus 10 und einem zweiten Klick wird 1, nicht 101; REQ-27).
        onFocus={(e) => e.target.select()}
        onClick={(e) => e.currentTarget.select()}
        onChange={(e) => setze(Math.trunc(Number(e.target.value)) || min)}
        className={cn('zahl-ohne-pfeile w-16 border-x border-input bg-surface text-center text-eingabe font-semibold tabular-nums text-foreground', ringInnen)}
      />
      <button
        type="button"
        onClick={() => setze(value + 1)}
        disabled={value >= max && !onUeberMax}
        className={cn(
          'inline-flex min-h-touch min-w-touch w-12 items-center justify-center bg-surface-muted text-foreground-muted transition-colors duration-quick',
          'hover:bg-surface-sunken hover:text-foreground active:bg-surface-sunken',
          'disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-surface-muted disabled:hover:text-foreground-muted',
          ringInnen,
        )}
      >
        <GlyphPlus size={18} />
        <span className="sr-only">{label} erhöhen</span>
      </button>
    </div>
  );
}
