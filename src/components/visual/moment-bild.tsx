import Image, { type StaticImageData } from 'next/image';

import bestaetigt from '@/bilder/momente/bestaetigt.webp';
import keineTreffer from '@/bilder/momente/keine-treffer.webp';
import nichtGefunden from '@/bilder/momente/nicht-gefunden.webp';
import warenkorbLeer from '@/bilder/momente/warenkorb-leer.webp';
import { cn } from '@/lib/cn';

/*
 * Momente der Runde 7 (Teil 6, GE097 bis GE100): ein einzelnes Teil im Lichtkegel auf Schwarz, als ruhige Bühne
 * neben der Meldung. Die Bilder sind Graustufen und schmücken nur; die Meldung daneben trägt die Aussage, daher
 * `aria-hidden` und leerer Alternativtext. Ohne Bewegung, also auch bei reduzierter Bewegung gleich.
 */
export type Moment = 'nicht-gefunden' | 'bestaetigt' | 'warenkorb-leer' | 'keine-treffer';

export const MOMENTE: Record<Moment, { kennung: string; bild: StaticImageData }> = {
  /** Fehler 404: verlorener Schlüssel. */
  'nicht-gefunden': { kennung: 'GE097', bild: nichtGefunden },
  /** Bestätigung eines Weges: der Ring schließt sich um den Stift. */
  bestaetigt: { kennung: 'GE098', bild: bestaetigt },
  /** Leerer Warenkorb: leerer Schlüsselring. */
  'warenkorb-leer': { kennung: 'GE099', bild: warenkorbLeer },
  /** Suche ohne Treffer: ein Rohling wartet. */
  'keine-treffer': { kennung: 'GE100', bild: keineTreffer },
};

export function MomentBild({
  moment,
  groesse,
  sizes,
  className,
}: {
  moment: Moment;
  /** Feste Kantenlänge in px; ohne Angabe bestimmt `className` die Breite. */
  groesse?: number;
  /** Bildbreiten für `next/image`; ohne Angabe die feste Kantenlänge. */
  sizes?: string;
  className?: string;
}) {
  const { kennung, bild } = MOMENTE[moment];
  return (
    <div
      aria-hidden
      data-moment={kennung}
      className={cn('relative aspect-square shrink-0 overflow-hidden rounded-karte bg-black', className)}
      style={groesse ? { width: groesse } : undefined}
    >
      <Image src={bild} alt="" fill sizes={sizes ?? `${groesse ?? 160}px`} className="object-cover" />
    </div>
  );
}
