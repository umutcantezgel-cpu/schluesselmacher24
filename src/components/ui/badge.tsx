import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

/*
 * Statusabzeichen (Dokument 07, Abschnitt 12; F3 Paket B1): 28 px hoch, Glyphe 16 px und Text,
 * nie Farbe allein. Der Ton `primary` ist entfallen; Markenhinweise nutzen `accent`.
 */
type Tone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'outline';

const tones: Record<Tone, { farbe: string; icon: typeof GlyphInfo | null }> = {
  neutral: { farbe: 'bg-secondary text-foreground-muted', icon: null },
  accent: { farbe: 'bg-accent-soft text-accent', icon: null },
  success: { farbe: 'bg-success-soft text-success', icon: GlyphHakenKreis },
  warning: { farbe: 'bg-warning-soft text-warning', icon: GlyphWarnung },
  danger: { farbe: 'bg-danger-soft text-danger', icon: GlyphKreuz },
  info: { farbe: 'bg-info-soft text-info', icon: GlyphInfo },
  /* Umriss ohne Statusbedeutung (Schlagwort, Herkunft); Bestandsaufrufer nutzen ihn weiter. */
  outline: { farbe: 'border border-border-strong text-foreground-muted', icon: null },
};

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ tone = 'neutral', className, children, ...props }: BadgeProps) {
  const { farbe, icon: Icon } = tones[tone];
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-feld px-2.5 text-caption font-medium whitespace-nowrap',
        farbe,
        className,
      )}
      {...props}
    >
      {Icon && <Icon size={16} className="shrink-0" />}
      {children}
    </span>
  );
}
