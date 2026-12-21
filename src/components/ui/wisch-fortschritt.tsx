'use client';

import { useEffect, useRef } from 'react';

/**
 * Fortschrittsspur unter der Wischleiste (Motion-Paket M2): 2 px, zeigt mobil, wie viel der
 * Leiste schon gesehen ist (`scaleX` = sichtbares Ende / Gesamtbreite). Liest die Leiste als
 * vorheriges Geschwisterelement. Ab 768 px (Raster) und ohne Überlauf bleibt sie verborgen. Kennung B-64.
 */
export function WischFortschritt() {
  const ref = useRef<HTMLDivElement>(null);
  const balkenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const spur = ref.current;
    const balken = balkenRef.current;
    const leiste = spur?.previousElementSibling as HTMLElement | null;
    if (!spur || !balken || !leiste) return undefined;
    let bild = 0;
    const zeichnen = () => {
      bild = 0;
      const ueberlauf = leiste.scrollWidth - leiste.clientWidth > 4;
      if (!ueberlauf) {
        delete spur.dataset.bereit;
        return;
      }
      spur.dataset.bereit = 'ja';
      const anteil = Math.min(1, (leiste.scrollLeft + leiste.clientWidth) / leiste.scrollWidth);
      balken.style.transform = `scaleX(${anteil.toFixed(4)})`;
    };
    const planen = () => {
      if (!bild) bild = requestAnimationFrame(zeichnen);
    };
    zeichnen();
    leiste.addEventListener('scroll', planen, { passive: true });
    window.addEventListener('resize', planen);
    return () => {
      leiste.removeEventListener('scroll', planen);
      window.removeEventListener('resize', planen);
      if (bild) cancelAnimationFrame(bild);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-wischfortschritt=""
      className="mt-4 h-0.5 overflow-hidden rounded-full bg-border md:hidden"
    >
      <div
        ref={balkenRef}
        className="h-full origin-left rounded-full bg-accent transition-transform duration-instant ease-standard"
      />
    </div>
  );
}
