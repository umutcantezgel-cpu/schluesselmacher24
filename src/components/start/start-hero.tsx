import { getImageProps } from 'next/image';
import type { ReactNode } from 'react';

import { bildAusRegister } from '@/bilder/register';
import { KineticMaskText } from '@/components/visual/motion/kinetic-mask-text';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { StartHeroBuehne } from '@/components/visual/motion/spaet-buehnen';
import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';
import { Profillinie } from '@/components/visual/profillinie';

/*
 * Hero der Startseite (Dokument 08, Abschnitt 4; D-HERO H01; Fusionslauf).
 * Desktop 8:3-Foto, ab 768 px über `<picture>` (Art Direction mit `getImageProps`, Next-Doku „Art
 * direction“), darunter das Hochformat 15:26. Nur dieses Bild lädt sofort (`eager`, `fetchPriority`
 * high); kein `priority`, kein Vorladen. Ohne freigegebenes Bild bleibt die Bildfläche leer
 * (Ausweichform, Dokument 07, Abschnitt 20): kein Platzhalter, keine Zeichnung als Bildersatz, kein Verlauf.
 * Die Profillinie unter der H1 gehört zur Ladebewegung und steht mit und ohne Bild gleich.
 * Unten bleibt Platz für die Aufgaben-Kacheln, die 112 px (mobil 56 px) in den Hero ragen; der Hero ist so
 * niedrig, dass die Kacheln bei 1440 × 900 ganz im ersten Bildschirm stehen (A-107, Nutzerwunsch 07.12.2026).
 * Die 36 px der Profillinie (Z5) gehen ab lg vom oberen Abstand ab (60 statt 96 px).
 * Motion-Paket M1: Die H1 steigt Wort für Wort aus der Maske, Lead und Aktionen folgen gestaffelt
 * (reines CSS, ohne JavaScript und bei „ruhig“ sofort da). Nur mit Bild kommt die Bühne dazu
 * (`StartHeroMotion`, im Leerlauf nachgeladen über `StartHeroBuehne`, die den Bildgrund mit Foto und Bühne
 * und den Pause-Knopf der Bühne setzt); ohne Bild bleibt die dunkle Fläche allein.
 * Ladebewegung (DESIGN.md, Bewegung; Z5): Unter der H1 zeichnet sich das Schlüsselprofil der Frage als Linie,
 * danach steigen die Aufgaben-Kacheln ein (`LADEBEWEGUNG`). Beides ist CSS und hält seinen Platz von Anfang an,
 * also ohne Layoutverschiebung; bei „ruhig“ und ohne JavaScript steht alles sofort da.
 * Telefon (A-176, unter 768 px): Die dunkle Fläche füllt den ersten Bildschirm unter Topbar, Kopf und Suchzeile
 * (zusammen 181 px); die Kacheln ragen nicht mehr hinein, sondern folgen darunter. Oben stehen Frage, Profil und
 * Satz, unten in der Daumenzone die Aktionen und der Hinweis `weiter` auf die Kacheln, frei über der
 * Aktionsleiste. Ab 768 px bleibt alles wie zuvor. `sm24-nach-vorhang` verschiebt die Ladebewegung hinter den
 * Eingangsvorhang, solange er läuft (globals.css).
 */

/** Takt der Ladebewegung in Sekunden: Beginn der Profillinie und der ersten Aufgaben-Kachel. */
export const LADEBEWEGUNG = { profil: 0.1, kacheln: 0.55 } as const;

export interface StartHeroProps {
  titel: string;
  lead?: string;
  /** Hauptknopf und Textlink (vom Aufrufer, damit Ziele und Vorladen in der Seite bleiben). */
  aktionen?: ReactNode;
  bildId?: string;
  titelId?: string;
  /** Hinweis am unteren Rand des Telefon-Heros auf den nächsten Abschnitt (A-176). */
  weiter?: { href: string; text: string };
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

export function StartHero({ titel, lead, aktionen, bildId = 'H01', titelId = 'start-titel', weiter }: StartHeroProps) {
  const mitBild = Boolean(bildAusRegister(bildId));
  return (
    <section aria-labelledby={titelId} className="sm24-nach-vorhang flaeche-dunkel relative isolate overflow-hidden">
      {mitBild ? (
        <StartHeroBuehne>
          <HeroBild bildId={bildId} />
        </StartHeroBuehne>
      ) : (
        <div className="absolute inset-0 -z-10" />
      )}
      <div className="shell flex min-h-[calc(100svh-181px)] flex-col pb-[calc(5rem+env(safe-area-inset-bottom))] pt-10 md:block md:min-h-0 md:pb-[80px] lg:min-h-[560px] lg:pb-[168px] lg:pt-[60px]">
        <div className="flex max-w-[695px] flex-1 flex-col md:block">
          <KineticMaskText
            as="h1"
            id={titelId}
            text={titel}
            immediate
            className="text-balance text-display font-bold text-foreground"
          />
          <Profillinie
            text={titel}
            groesse="gross"
            einschnitte={6}
            voll
            delay={LADEBEWEGUNG.profil}
            className="mt-3 max-w-[38rem] text-accent lg:mt-5"
          />
          {lead ? (
            <p
              className="sm24-reveal mt-3 max-w-[38rem] text-pretty text-lead text-foreground-muted lg:mt-5"
              style={motionStyle(0.18)}
            >
              {lead}
            </p>
          ) : null}
          {aktionen ? (
            <div
              className="sm24-reveal mt-auto flex flex-col items-stretch gap-3 pt-10 sm:flex-row sm:items-center sm:gap-6 md:mt-6 md:pt-0 lg:mt-8"
              style={motionStyle(0.28)}
            >
              {aktionen}
            </div>
          ) : null}
          {weiter ? (
            <a
              href={weiter.href}
              className="sm24-reveal group mt-6 inline-flex min-h-touch items-center gap-2 self-start text-small font-semibold text-foreground-muted underline-offset-[3px] zeiger:hover:underline md:hidden"
              style={motionStyle(0.4)}
            >
              {weiter.text}
              <GlyphWinkelUnten size={18} aria-hidden="true" className="sm24-weiter-pfeil shrink-0" />
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
