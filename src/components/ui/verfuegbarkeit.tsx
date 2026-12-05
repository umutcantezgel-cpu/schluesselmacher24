import { GlyphHakenKreis } from '@/components/visual/glyphen/haken-kreis';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';
import { GlyphVerbot } from '@/components/visual/glyphen/verbot';
import { VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import { cn } from '@/lib/cn';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';

/*
 * Verfügbarkeit mit Symbol, Farbe und Text (Dokument 04, Abschnitt 10.5; F3 Paket B1).
 * Immer Glyphe + Text (nie Farbe allein), `role="status"`. Text nur aus den Daten (R4).
 */

const zustaende: Record<VerfuegbarkeitWert, { farbe: string; icon: typeof GlyphHakenKreis }> = {
  lieferbar: { farbe: 'text-success', icon: GlyphHakenKreis },
  'auf-anfrage': { farbe: 'text-info', icon: GlyphUhr },
  'nicht-lieferbar': { farbe: 'text-foreground-muted', icon: GlyphVerbot },
};

export interface VerfuegbarkeitProps {
  wert: VerfuegbarkeitWert;
  /** Gepflegte Lieferzeit des Artikels, nur wenn vorhanden. */
  lieferzeit?: string;
  className?: string;
}

export function Verfuegbarkeit({ wert, lieferzeit, className }: VerfuegbarkeitProps) {
  const { farbe, icon: Icon } = zustaende[wert];
  return (
    <p role="status" className={cn('flex items-center gap-2 text-small font-medium', farbe, className)}>
      <Icon size={16} className="shrink-0" />
      <span>
        {VERFUEGBARKEIT_LABEL[wert]}
        {lieferzeit ? ` · ${lieferzeit}` : null}
      </span>
    </p>
  );
}
