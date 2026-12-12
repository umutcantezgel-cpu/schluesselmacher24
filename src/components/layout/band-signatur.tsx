'use client';

import { usePathname } from 'next/navigation';
import { getImageProps, type StaticImageData } from 'next/image';

import federachseD from '@/bilder/signatur/federachse-desktop.webp';
import federachseM from '@/bilder/signatur/federachse-mobil.webp';
import guillocheD from '@/bilder/signatur/guilloche-desktop.webp';
import guillocheM from '@/bilder/signatur/guilloche-mobil.webp';
import kernD from '@/bilder/signatur/kern-desktop.webp';
import kernM from '@/bilder/signatur/kern-mobil.webp';
import profilnutenD from '@/bilder/signatur/profilnuten-desktop.webp';
import profilnutenM from '@/bilder/signatur/profilnuten-mobil.webp';
import raendelbandD from '@/bilder/signatur/raendelband-desktop.webp';
import raendelbandM from '@/bilder/signatur/raendelband-mobil.webp';
import rohlingsfaecherD from '@/bilder/signatur/rohlingsfaecher-desktop.webp';
import rohlingsfaecherM from '@/bilder/signatur/rohlingsfaecher-mobil.webp';
import schliessbartD from '@/bilder/signatur/schliessbart-desktop.webp';
import schliessbartM from '@/bilder/signatur/schliessbart-mobil.webp';
import stiftkreisD from '@/bilder/signatur/stiftkreis-desktop.webp';
import stiftkreisM from '@/bilder/signatur/stiftkreis-mobil.webp';
import stiftsaeulenD from '@/bilder/signatur/stiftsaeulen-desktop.webp';
import stiftsaeulenM from '@/bilder/signatur/stiftsaeulen-mobil.webp';
import { signaturFuer, type BandSignatur as Motiv } from '@/lib/visual/band-signatur';

const MOTIVE: Record<Motiv, [desktop: StaticImageData, mobil: StaticImageData]> = {
  federachse: [federachseD, federachseM],
  guilloche: [guillocheD, guillocheM],
  kern: [kernD, kernM],
  profilnuten: [profilnutenD, profilnutenM],
  raendelband: [raendelbandD, raendelbandM],
  rohlingsfaecher: [rohlingsfaecherD, rohlingsfaecherM],
  schliessbart: [schliessbartD, schliessbartM],
  stiftkreis: [stiftkreisD, stiftkreisM],
  stiftsaeulen: [stiftsaeulenD, stiftsaeulenM],
};

/** Ab dieser Breite liegt das Motiv rechts hinter dem Text, darunter steht es als Streifen unter dem Inhalt. */
const DESKTOP = '(min-width: 1024px)';

/**
 * Signaturmotiv des dunklen Bandes (DESIGN.md „Bildsprache“). Am Telefon ein Streifen 16:10 unter dem Inhalt (feste
 * Höhe, keine Verschiebung), ab 1024 px die ganze Bandfläche rechts hinter dem Text; die linke Bildhälfte ist schwarz
 * und verschwindet in der aufhellenden Mischung. Statisch, auch bei reduzierter Bewegung; rein schmückend.
 */
export function BandSignatur() {
  const motiv = signaturFuer(usePathname());
  if (!motiv) return null;
  const [desktop, mobil] = MOTIVE[motiv];
  const gemeinsam = { alt: '', quality: 70, loading: 'lazy' as const };
  const gross = getImageProps({ ...gemeinsam, src: desktop, sizes: '62vw' }).props;
  const { srcSet: klein, ...bild } = getImageProps({ ...gemeinsam, src: mobil, sizes: '100vw' }).props;

  return (
    <div
      aria-hidden="true"
      data-signatur={motiv}
      className="pointer-events-none relative -z-10 aspect-[16/10] w-full mix-blend-lighten lg:absolute lg:inset-y-0 lg:left-auto lg:right-0 lg:aspect-auto lg:w-[62%]"
    >
      <picture>
        <source media={DESKTOP} srcSet={gross.srcSet} sizes="62vw" />
        <img
          {...bild}
          srcSet={klein}
          alt=""
          decoding="async"
          className="h-full w-full object-cover opacity-80 lg:object-right lg:opacity-70"
        />
      </picture>
    </div>
  );
}

/** Ob der Bereich ein eigenes Motiv hat; dann entfällt die schwebende Zylinderzeichnung der Bühne. */
export function useHatSignatur(): boolean {
  return signaturFuer(usePathname()) !== null;
}
