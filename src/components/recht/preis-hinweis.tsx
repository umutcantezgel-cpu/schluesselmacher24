import Link from 'next/link';

import { cn } from '@/lib/cn';

export const VERSAND_UND_ZAHLUNG_HREF = '/rechtliches/versand-und-zahlung';

const linkKlasse = 'underline decoration-border-strong underline-offset-2 hover:text-accent';

interface PreisHinweisProps {
  /**
   * `zzgl-versand` (Standard) an Produktpreisen, `mit-versand` dort, wo die
   * Versandkosten schon in der Summe stehen (Warenkorb).
   */
  variante?: 'zzgl-versand' | 'mit-versand';
  /** Für Listen: „Alle Preise inkl. …“ statt nur „inkl. …“. */
  alle?: boolean;
  className?: string;
}

/**
 * Pflichtangabe nach der Preisangabenverordnung an jedem Preis: Endpreis
 * inklusive Umsatzsteuer, Versandkosten mit Link auf „Zahlung und Versand“. Der Link lädt nicht vor
 * (E5-OPUS-04): Er steht oft im ersten Bildschirm, das Vorladen kostete dort rund 23 KiB vor dem
 * größten Element.
 * Ohne Browser-Logik — nutzbar in Server- und Client-Komponenten.
 */
/** „19&nbsp;%“: Zahl und Prozentzeichen brechen nie getrennt um (A-177, schmale Shop-Kacheln am Telefon). */
export function PreisHinweis({ variante = 'zzgl-versand', alle = false, className }: PreisHinweisProps) {
  return (
    <p className={cn('text-caption leading-snug text-foreground-muted', className)}>
      {variante === 'mit-versand' ? (
        <>
          Alle Preise inkl. 19&nbsp;% USt. Versandarten und Lieferzeiten:{' '}
          <Link href={VERSAND_UND_ZAHLUNG_HREF} prefetch={false} className={linkKlasse}>
            Zahlung und Versand
          </Link>
          .
        </>
      ) : (
        <>
          {alle ? 'Alle Preise inkl.' : 'inkl.'} 19&nbsp;% USt., zzgl.{' '}
          <Link href={VERSAND_UND_ZAHLUNG_HREF} prefetch={false} className={linkKlasse}>
            Versandkosten
          </Link>
        </>
      )}
    </p>
  );
}
