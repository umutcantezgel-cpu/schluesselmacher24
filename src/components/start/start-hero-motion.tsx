'use client';

import { m, useScroll, useSpring, useTransform } from 'framer-motion';
import { getImageProps } from 'next/image';
import { useEffect, useRef } from 'react';

import autoschluessel from '@/bilder/motion/de-fly-01-autoschluessel.webp';
import transponder from '@/bilder/motion/de-fly-04-transponder-kern.webp';
import { HudReticle } from '@/components/visual/motion/hud-reticle';
import { SM24_SPRINGS } from '@/components/visual/motion/springs';
import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { useZeigerFein } from '@/components/visual/motion/use-zeiger-fein';

const PARALLAX_FEDER = {
  stiffness: SM24_SPRINGS.glide.stiffness,
  damping: SM24_SPRINGS.glide.damping,
  mass: SM24_SPRINGS.glide.mass,
};

function bild(src: typeof autoschluessel, sizes: string) {
  const { props } = getImageProps({ src, alt: '', sizes, quality: 75 });
  return { src: props.src, srcSet: props.srcSet, sizes: props.sizes, width: props.width, height: props.height };
}

/**
 * B-48 · Bühne der Startseite (Motion-Paket M1): HUD-Raster (B-43), Transponder-Ring
 * (DE-FLY-04, dreht in 50 s) und der einfliegende Autoschlüssel (DE-FLY-01, weiche Kante im Bild selbst) mit Schweben,
 * Zeiger- und Scroll-Parallax. Den Glas-Chip (DE-MOTION-05) hat der Nutzer am 07.12.2026 aus dem Hero
 * genommen, damit die Aufgaben-Kacheln höher stehen (A-107). Rein schmückend
 * (`aria-hidden`), nur ab 1024 px im freien rechten Drittel und nur bei Bewegung „an“: Auf
 * dem Server, bei „ruhig“ und mobil bleibt der Hero, wie er ist (Text und Foto zuerst).
 * Ring und Schweben sind Dauerschleifen: `laeuft` kommt aus `useDauerschleife` in `StartHeroBuehne`, die
 * Hülle trägt es als `data-schleife`, und globals.css hält beide CSS-Animationen bei „aus“ an. Einflug (< 5 s)
 * und Parallax folgen Zeiger und Scrollen und laufen nicht von selbst weiter.
 */
export function StartHeroMotion({ laeuft }: { laeuft: boolean }) {
  const bewegung = useBewegung();
  const fein = useZeigerFein();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const ringY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const schluesselY = useTransform(scrollYProgress, [0, 1], [0, -70]);
  const schluesselSkala = useTransform(scrollYProgress, [0, 1], [1, 1.04]);
  const zeigerX = useSpring(0, PARALLAX_FEDER);
  const zeigerY = useSpring(0, PARALLAX_FEDER);
  const aktiv = bewegung === 'an';

  useEffect(() => {
    if (!aktiv || !fein) return undefined;
    const buehne = ref.current?.parentElement;
    // Der Text der Shell liegt über dem Bildgrund und fängt den Zeiger; dessen Ereignisse steigen nur bis zur
    // section auf, nie zum Grund. Deshalb hört die section zu, gemessen wird am gleich großen Grund.
    const ziel = ref.current?.closest('section') ?? buehne;
    if (!buehne || !ziel) return undefined;
    const bewegen = (event: PointerEvent) => {
      const r = buehne.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      zeigerX.set(((event.clientX - r.left) / r.width - 0.5) * 24);
      zeigerY.set(((event.clientY - r.top) / r.height - 0.5) * 24);
    };
    const verlassen = () => {
      zeigerX.set(0);
      zeigerY.set(0);
    };
    ziel.addEventListener('pointermove', bewegen);
    ziel.addEventListener('pointerleave', verlassen);
    return () => {
      ziel.removeEventListener('pointermove', bewegen);
      ziel.removeEventListener('pointerleave', verlassen);
    };
  }, [aktiv, fein, zeigerX, zeigerY]);

  if (!aktiv) return null;
  const ring = bild(transponder, '420px');
  const schluessel = bild(autoschluessel, '(min-width: 1440px) 560px, 38vw');

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-motion="B-48"
      data-schleife={laeuft ? 'an' : 'aus'}
      className="pointer-events-none absolute inset-0 hidden lg:block"
    >
      <HudReticle />
      <m.div
        className="absolute right-[7%] top-[6%] w-[min(28vw,400px)] opacity-60 mix-blend-lighten"
        style={{ y: ringY }}
      >
        <m.img
          {...ring}
          alt=""
          loading="lazy"
          decoding="async"
          className="sm24-dreh-langsam h-auto w-full"
        />
      </m.div>
      <m.div
        className="absolute right-[3%] top-[20%] w-[min(38vw,560px)]"
        style={{ x: zeigerX, y: schluesselY, scale: schluesselSkala }}
      >
        <m.div style={{ y: zeigerY }}>
          <m.div
            initial={{ opacity: 0, x: 96, y: 28, rotate: 7, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, y: 0, rotate: -2, scale: 1 }}
            transition={SM24_SPRINGS.hero}
          >
            <m.img
              {...schluessel}
              alt=""
              loading="lazy"
              decoding="async"
              className="sm24-schweben h-auto w-full mix-blend-lighten"
            />
          </m.div>
        </m.div>
      </m.div>
    </div>
  );
}
