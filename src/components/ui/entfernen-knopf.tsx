import type { ButtonHTMLAttributes } from 'react';

import { Button } from '@/components/ui/button';
import { GlyphPapierkorb } from '@/components/visual/glyphen/papierkorb';
import { cn } from '@/lib/cn';

export interface EntfernenKnopfProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Was entfernt wird, z. B. der Artikelname: Zusatz nur für Hilfsmittel („Position entfernen: BKS PZ 88“). */
  gegenstand: string;
  /** Sichtbarer Text. */
  text?: string;
  /** 44 px hoch und nur so breit wie der Text, für Zeilen mit wenig Platz (Schublade, Kartenkopf). */
  kompakt?: boolean;
}

/**
 * Entfernen-Knopf (REQ-47): Papierkorb und Text in der Kontur des Designsystems, 48 px hoch, am Telefon über die volle
 * Breite. Beim Zeigen wird er rot. Für Warenkorb, Schublade und die Übersichten der Konfiguratoren.
 */
export function EntfernenKnopf({ gegenstand, text = 'Entfernen', kompakt = false, className, ...props }: EntfernenKnopfProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size={kompakt ? 'md' : 'lg'}
      className={cn(
        'hover:border-danger hover:bg-danger-soft hover:text-danger',
        kompakt ? 'px-3 text-small' : 'w-full sm:w-auto',
        className,
      )}
      {...props}
    >
      <GlyphPapierkorb size={kompakt ? 18 : 20} className="shrink-0" />
      {text}
      <span className="sr-only">: {gegenstand}</span>
    </Button>
  );
}
