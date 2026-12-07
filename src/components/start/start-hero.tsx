import { getImageProps } from 'next/image';
import type { ReactNode } from 'react';

import { bildAusRegister } from '@/bilder/register';
import { KineticMaskText } from '@/components/visual/motion/kinetic-mask-text';
import { motionStyle } from '@/components/visual/motion/motion-style';

import { StartHeroMotion } from './start-hero-motion';

/*
 * Hero der Startseite (Dokument 08, Abschnitt 4; D-HERO H01; Fusionslauf).
 * Desktop 8:3-Foto, ab 768 px über `<picture>` (Art Direction mit `getImageProps`, Next-Doku „Art
 * direction“), darunter das Hochformat 15:26. Nur dieses Bild lädt sofort (`eager`, `fetchPriority`
 * high); kein `priority`, kein Vorladen. Ohne freigegebenes Bild bleibt die dunkle Fläche allein
 * (Ausweichform, Dokument 07, Abschnitt 20): kein Platzhalter, keine Zeichnung, kein Verlauf.
 * Unten bleibt Platz für die Aufgaben-Kacheln, die 112 px (mobil 56 px) in den Hero ragen; der Hero ist so
 * niedrig, dass die Kacheln bei 1440 × 900 ganz im ersten Bildschirm stehen (A-107, Nutzerwunsch 07.12.2026).
 * Motion-Paket M1: Die H1 steigt Wort für Wort aus der Maske, Lead und Aktionen folgen gestaffelt
 * (reines CSS, ohne JavaScript und bei „ruhig“ sofort da). Nur mit Bild kommt die Bühne dazu
 * (`StartHeroMotion`); ohne Bild bleibt die dunkle Fläche allein.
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
  const mitBild = Boolean(bildAusRegister(bildId));
  return (
    <section aria-labelledby={titelId} className="flaeche-dunkel relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <HeroBild bildId={bildId} />
        {mitBild ? <StartHeroMotion /> : null}
      </div>
      <div className="shell pb-[80px] pt-10 lg:min-h-[560px] lg:pb-[168px] lg:pt-24">
        <div className="max-w-[695px]">
          <KineticMaskText
            as="h1"
            id={titelId}
            text={titel}
            immediate
            className="text-balance text-display font-bold text-foreground"
          />
          {lead ? (
            <p
              className="sm24-reveal mt-4 max-w-[38rem] text-pretty text-lead text-foreground-muted lg:mt-5"
              style={motionStyle(0.18)}
            >
              {lead}
            </p>
          ) : null}
          {aktionen ? (
            <div
              className="sm24-reveal mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-6 lg:mt-8"
              style={motionStyle(0.28)}
            >
              {aktionen}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
