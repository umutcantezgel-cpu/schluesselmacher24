import { GlyphVersand } from '@/components/visual/glyphen/versand';
import type { ShippingOption } from '@/lib/types';
import { versandpartnerSatz } from '@/lib/versand/versandpartner';

/**
 * Zeile „Wir versenden Ihre Bestellung mit DHL.“ am Kassenknopf in Warenkorb und Kasse (REQ-49), neben Werkstatt und
 * Zahlarten. Ohne gewählte Versandart und bei Abholung entfällt sie. Eigene Glyphe, kein Logo.
 */
export function VersandpartnerZeile({ versandart }: { versandart: Pick<ShippingOption, 'id'> | null }) {
  const satz = versandpartnerSatz(versandart ? [versandart] : []);
  if (!satz) return null;
  return (
    <p className="flex items-start gap-2 text-small leading-relaxed text-foreground-muted">
      <GlyphVersand size={16} className="mt-0.5 shrink-0" />
      <span className="min-w-0">{satz}</span>
    </p>
  );
}
