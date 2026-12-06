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
 * Bühne der Startseite (Motion-Paket M1): HUD-Raster (DE-MOTION-01), Transponder-Ring
 * (DE-FLY-04, dreht in 50 s) und der einfliegende Autoschlüssel (DE-FLY-01, weiche Kante im Bild selbst) mit Schweben,
 * Zeiger- und Scroll-Parallax, dazu der Glas-Chip (DE-MOTION-05). Rein schmückend
 * (`aria-hidden`), nur ab 1024 px im freien rechten Drittel und nur bei Bewegung „an“: Auf
 * dem Server, bei „ruhig“ und mobil bleibt der Hero, wie er ist (Text und Foto zuerst).
 */
export function StartHeroMotion() {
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
    if (!buehne) return undefined;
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
    buehne.addEventListener('pointermove', bewegen);
    buehne.addEventListener('pointerleave', verlassen);
    return () => {
      buehne.removeEventListener('pointermove', bewegen);
      buehne.removeEventListener('pointerleave', verlassen);
    };
  }, [aktiv, fein, zeigerX, zeigerY]);

  if (!aktiv) return null;
  const ring = bild(transponder, '420px');
  const schluessel = bild(autoschluessel, '(min-width: 1440px) 560px, 38vw');

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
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
          className="h-auto w-full"
          animate={{ rotate: 360 }}
          transition={{ duration: 50, ease: 'linear', repeat: Infinity }}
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
              className="h-auto w-full mix-blend-lighten"
              animate={{ y: [-4, 4] }}
              transition={{ duration: 5.5, ease: 'easeInOut', repeat: Infinity, repeatType: 'mirror' }}
            />
          </m.div>
        </m.div>
      </m.div>
      <div className="sm24-glass-pill absolute bottom-[208px] right-[7%] inline-flex items-center gap-2 rounded-full px-3 py-1.5 font-mono text-[14px] leading-5 text-foreground">
        <span className="sm24-puls h-2 w-2 rounded-full bg-accent" />
        Werkstatt in Wetzlar
      </div>
    </div>
  );
}
