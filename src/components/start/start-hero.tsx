import { getImageProps } from 'next/image';
import type { ReactNode } from 'react';

import { bildAusRegister } from '@/bilder/register';

/*
 * Hero der Startseite (Dokument 08, Abschnitt 4; D-HERO H01; Fusionslauf).
 * Desktop 8:3-Foto, ab 768 px über `<picture>` (Art Direction mit `getImageProps`, Next-Doku „Art
 * direction“), darunter das Hochformat 15:26. Nur dieses Bild lädt sofort (`eager`, `fetchPriority`
 * high); kein `priority`, kein Vorladen. Ohne freigegebenes Bild bleibt die dunkle Fläche allein
 * (Ausweichform, Dokument 07, Abschnitt 20): kein Platzhalter, keine Zeichnung, kein Verlauf.
 * Unten bleibt Platz für die Aufgaben-Kacheln, die 112 px (mobil 56 px) in den Hero ragen.
 */

export interface StartHeroProps {
  titel: string;
  lead?: string;
  /** Hauptknopf und Textlink (vom Aufrufer, damit Ziele und Vorladen in der Seite bleiben). */
  aktionen?: ReactNode;
  bildId?: string;
  titelId?: string;
}

/** Bild der Hero-Familie mit Art Direction (Desktop ab 768 px, sonst Hochformat); auch für dunkle Themenwelt-Köpfe. */
export function HeroBild({ bildId }: { bildId: string }) {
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
        className="absolute inset-0 h-full w-full object-cover object-[center_bottom] md:object-[right_center]"
      />
    </picture>
  );
}

export function StartHero({ titel, lead, aktionen, bildId = 'H01', titelId = 'start-titel' }: StartHeroProps) {
  return (
    <section aria-labelledby={titelId} className="flaeche-dunkel relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <HeroBild bildId={bildId} />
      </div>
      <div className="shell pb-[104px] pt-14 lg:min-h-[680px] lg:pb-[184px] lg:pt-24">
        <div className="max-w-[695px]">
          <h1 id={titelId} className="text-balance text-display font-bold text-foreground">
            {titel}
          </h1>
          {lead ? <p className="mt-4 max-w-[38rem] text-pretty text-lead text-foreground-muted lg:mt-5">{lead}</p> : null}
          {aktionen ? (
            <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-6 lg:mt-8">{aktionen}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
