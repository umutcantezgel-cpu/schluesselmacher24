import { getImageProps } from 'next/image';

import { bildAusRegister } from '@/bilder/register';
import { cn } from '@/lib/cn';

/**
 * Kopfbild der Startseite und der dunklen Themenwelten mit Art Direction (`<picture>`, Next-Doku „Art direction“): ab 768 px das Querformat,
 * sonst das Hochformat. Es lädt als einziges Bild sofort; ohne freigegebenes Bild bleibt die Fläche leer.
 * `lage` verschiebt den Ausschnitt (Standard: rechts, mittig).
 */
export function HeroBild({ bildId, lage = 'object-[right_center]' }: { bildId: string; lage?: string }) {
  const eintrag = bildAusRegister(bildId);
  if (!eintrag) return null;
  const gemeinsam = { alt: eintrag.alt, sizes: '100vw', quality: 60 } as const;
  const desktop = getImageProps({ ...gemeinsam, src: eintrag.datei }).props;
  const schmal = eintrag.mobil ? getImageProps({ ...gemeinsam, src: eintrag.mobil }).props : desktop;
  const { srcSet: schmalSrcSet, ...img } = schmal;
  return (
    <picture>
      {eintrag.mobil ? <source media="(min-width: 768px)" srcSet={desktop.srcSet} sizes="100vw" /> : null}
      <img
        {...img}
        srcSet={schmalSrcSet}
        alt={eintrag.alt}
        loading="eager"
        fetchPriority="high"
        decoding="async"
        className={cn('absolute inset-0 h-full w-full object-cover', lage)}
      />
    </picture>
  );
}
