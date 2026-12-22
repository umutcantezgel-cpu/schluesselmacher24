import Image from 'next/image';

import { ratios } from './bild-flaeche';
import { ImagePlaceholder, type ImagePlaceholderProps } from './image-placeholder';
import { cn } from '@/lib/cn';

/**
 * Bildstelle im Kopf der Seite (Paket FA-INHALT-04, Punkt 5 Ladezeit): Das größte Bild im ersten Bildschirm.
 * Mit Foto lädt der Browser es sofort und mit hoher Priorität (Next.js 16: `loading="eager"` und
 * `fetchPriority="high"` statt des abgelösten `priority`; React setzt dazu einen Vorlade-Hinweis in den Kopf).
 * Ohne Foto genau wie `ImagePlaceholder`: Zeichnung, sonst Fach-Icon.
 *
 * Nur in Serverbausteinen (Seiten) verwenden. `ImagePlaceholder` und `FotoFlaeche` bleiben unverändert, weil
 * Client-Bausteine die Fotofläche laden (InfoTip, Upload-Feld) und jede Zeile dort im Browser landet (A-071).
 * Alle anderen Fotos lädt next/image erst, wenn sie in die Nähe des Bildschirms kommen.
 */
export function KopfBildstelle(props: ImagePlaceholderProps) {
  const { slot, className, sizes = '(min-width: 1024px) 50vw, 100vw' } = props;
  if (!slot.bild?.url) return <ImagePlaceholder {...props} />;
  return (
    <div className={cn('relative w-full overflow-hidden rounded-lg bg-surface-muted', ratios[slot.ratio], className)}>
      <Image
        src={slot.bild.url}
        alt={slot.bild.alt || slot.motif}
        fill
        sizes={sizes}
        className="object-cover"
        loading="eager"
        fetchPriority="high"
      />
    </div>
  );
}
