'use client';

import { useRef } from 'react';
import { getImageProps } from 'next/image';
import { m, useScroll, useTransform } from 'framer-motion';

import zylinder from '@/bilder/motion/de-fly-02-zylinder-explosion.webp';
import fraeser from '@/bilder/motion/de-fly-03-fraeser-modul.webp';
import { AmbientParticles } from '@/components/visual/motion/ambient-particles';
import { HudReticle } from '@/components/visual/motion/hud-reticle';
import { OscilloscopeCanvas } from '@/components/visual/motion/oscilloscope-canvas';
import { useBewegung } from '@/components/visual/motion/use-bewegung';

import { useHatSignatur } from './band-signatur';

/**
 * Schwebende Tiefenebene im dunklen Band: Explosionszeichnung des Zylinders, Fräsmodul, Signal (Oszilloskop
 * DE-MOTION-03, für elektronische Zutrittslösungen) oder keine.
 */
export type BandDekor = 'zylinder' | 'fraeser' | 'signal' | 'keiner';

const BILDER = { zylinder, fraeser } as const;
const SIZES = '(min-width: 1280px) 560px, 0px';

/**
 * Bühne des dunklen Bandes (Motion-Paket M6): HUD-Raster (DE-MOTION-01) und leise Lichtpunkte als
 * Hintergrund, dazu ab 1280 px die schwebende Hardware (DE-FLY-02 bzw. DE-FLY-03, weiche Kante im Bild)
 * mit Scroll-Parallax. Rein schmückend (`aria-hidden`), hinter dem Text (`-z-10`), nur bei Bewegung „an“. Die ganze
 * Ebene mischt sich aufhellend mit dem Band (die Hülle erbt dessen Hintergrund), so verschwindet der dunkle Bildgrund.
 */
export function BandDunkelBuehne({ dekor }: { dekor: BandDekor }) {
  const bewegung = useBewegung();
  // Trägt der Bereich ein Signaturmotiv (Runde 7), ersetzt es die Zylinderzeichnung; Raster und Lichtpunkte bleiben.
  const signatur = useHatSignatur();
  if (bewegung !== 'an') return null;
  return <Buehne dekor={dekor === 'zylinder' && signatur ? 'keiner' : dekor} />;
}

function Buehne({ dekor }: { dekor: BandDekor }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const skala = useTransform(scrollYProgress, [0, 0.45], [0.94, 1]);
  const deckkraft = useTransform(scrollYProgress, [0, 0.3], [0, 0.85]);
  const quelle = dekor === 'zylinder' || dekor === 'fraeser' ? BILDER[dekor] : null;
  const bild = quelle ? getImageProps({ src: quelle, alt: '', sizes: SIZES, quality: 75 }).props : null;

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden mix-blend-lighten">
      <HudReticle className="opacity-70" zeiger={false} />
      <AmbientParticles />
      {bild ? (
        <div className="absolute inset-y-0 right-0 hidden w-[42%] items-center xl:flex">
          <m.img
            src={bild.src}
            srcSet={bild.srcSet}
            sizes={bild.sizes}
            width={bild.width}
            height={bild.height}
            alt=""
            decoding="async"
            loading="lazy"
            style={{ y, scale: skala, opacity: deckkraft }}
            className="h-auto w-full max-w-[640px]"
          />
        </div>
      ) : null}
      {dekor === 'signal' ? (
        <div className="absolute inset-y-0 right-0 hidden w-[38%] items-center pr-10 xl:flex">
          <m.div style={{ y, opacity: deckkraft }} className="h-44 w-full">
            <OscilloscopeCanvas frequency={1.8} amplitude={0.26} />
          </m.div>
        </div>
      ) : null}
    </div>
  );
}
