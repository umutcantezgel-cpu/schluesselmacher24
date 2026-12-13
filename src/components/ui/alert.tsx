import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphWaage } from '@/components/visual/glyphen/waage';
import { GlyphWarnung } from '@/components/visual/glyphen/warnung';

type Tone = 'info' | 'success' | 'warning' | 'danger' | 'legal' | 'nachweis';

/*
 * Ruhige Fläche mit 2-px-Leiste in der Tonfarbe statt getönter Kästen (KERN 1.10, sparsame
 * Flächen): Die Farbe trägt nur die Leiste und das Glyph, der Text steht auf Papier.
 */
const tones: Record<Tone, { box: string; icon: typeof GlyphInfo; farbe: string }> = {
  info: { box: 'border-l-info', icon: GlyphInfo, farbe: 'text-info' },
  success: { box: 'border-l-success', icon: GlyphHakenKreis, farbe: 'text-success' },
  warning: { box: 'border-l-warning', icon: GlyphWarnung, farbe: 'text-warning' },
  danger: { box: 'border-l-danger', icon: GlyphWarnung, farbe: 'text-danger' },
  legal: { box: 'border-l-border-strong', icon: GlyphWaage, farbe: 'text-foreground-muted' },
  // Hinweiskasten Berechtigungsnachweis (R13, Dokument 07, Abschnitt 21): Inhalt kommt vom Aufrufer.
  nachweis: { box: '', icon: GlyphInfo, farbe: 'text-accent' },
};

export interface AlertProps {
  tone?: Tone;
  title?: string;
  children: ReactNode;
  className?: string;
  /**
   * Rolle für Hilfsmittel. Standard `note` (ruhiger Hinweis). `alert` für Fehler,
   * die nach einer Aktion erscheinen (wird sofort angesagt), `status` für
   * Rückmeldungen wie „gespeichert“ (höflich angesagt).
   */
  role?: 'note' | 'alert' | 'status';
  /**
   * Nur `nachweis`: Zeichnung am rechten Rand, z. B. `<KleineZeichnung bildId="DE-10" className="ml-auto self-center" />`.
   * Der Aufrufer reicht sie herein, damit Alert ohne Bildregister bleibt: Alert steckt in Formularen und im
   * Berater auf jeder Seite, das Register gehört nicht in deren Bündel (A-160).
   */
  bild?: ReactNode;
}

export function Alert({ tone = 'info', title, children, className, role = 'note', bild }: AlertProps) {
  const { box, icon: Icon, farbe } = tones[tone];

  if (tone === 'nachweis') {
    return (
      <div
        className={cn('flex gap-4 rounded-feld border-l-4 border-accent bg-surface-muted px-5 py-4 text-foreground', className)}
        role={role}
      >
        <Icon size={20} className={cn('mt-1 shrink-0', farbe)} />
        <div className="min-w-0">
          {title && <p className="text-body font-bold leading-6">{title}</p>}
          <div className="text-body leading-[27px]">{children}</div>
        </div>
        {bild}
      </div>
    );
  }

  return (
    <div
      className={cn('flex gap-3 rounded-feld border border-l-2 border-border bg-surface p-4 text-foreground', box, className)}
      role={role}
    >
      <Icon size={18} className={cn('mt-0.5 shrink-0', farbe)} />
      <div className="min-w-0 text-small leading-relaxed">
        {title && <p className="mb-1 font-bold">{title}</p>}
        {children}
      </div>
    </div>
  );
}
