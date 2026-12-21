'use client';

import { m, useScroll, useSpring } from 'framer-motion';

/**
 * Rückfall der Scroll-Linie für Browser ohne `animation-timeline`: folgt dem Lesefortschritt über eine Feder
 * (Steifigkeit 300, Dämpfung 35). Eigenes Paket, das nur diese Browser nachladen (Z-09, A-164). Kennung B-64.
 */
export function ScrollHudLinie() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 35, restDelta: 0.001 });
  return (
    <m.div
      aria-hidden="true"
      data-nicht-drucken=""
      style={{ scaleX, originX: 0 }}
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 bg-accent"
    />
  );
}
