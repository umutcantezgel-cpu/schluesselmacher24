'use client';

import Image from 'next/image';
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';

import { useZeigerFein } from '@/components/visual/motion/use-zeiger-fein';
import type { MediaImage } from '@/lib/types';

/*
 * Detail-Lupe auf dem Produktfoto (Artikelseite). Bei feinem Zeiger (Maus, Stift) legt sich über das Foto dieselbe
 * Fläche in doppelter Größe, mit dem Ursprung am Zeiger; sie folgt dem Zeiger. Nur transform und opacity, der
 * Rahmen wird beim Eintritt gemessen und nach jedem Scrollen neu, nie pro Bewegung. Touch bekommt keinen Effekt.
 * Ruhig: die Lupe bleibt nutzbar, nur ohne Einblendung. Die Lupenschicht ist dekorativ (aria-hidden) und lädt dasselbe
 * Foto in höherer Auflösung erst beim ersten Überfahren; bis es geladen ist, bleibt sie unsichtbar und das Foto
 * sichtbar.
 */

/** Vergrößerung der Lupe, zweifach um den Zeiger. */
export const LUPE_ZOOM = 2;

/** Anzeigebreiten der Lupenschicht: das Doppelte des Hauptbilds (584 px), damit der Browser die höhere Auflösung wählt. */
export const LUPE_SIZES = '(min-width: 1024px) 1168px, 200vw';

/** Lage des Zeigers im Rahmen als CSS-Ursprung in Prozent, auf den Rahmen begrenzt. Ohne Fläche die Mitte. */
export function zeigerUrsprung(rahmen: Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>, x: number, y: number): string {
  if (rahmen.width <= 0 || rahmen.height <= 0) return '50% 50%';
  const anteil = (wert: number) => Math.min(100, Math.max(0, wert)).toFixed(2);
  return `${anteil(((x - rahmen.left) / rahmen.width) * 100)}% ${anteil(((y - rahmen.top) / rahmen.height) * 100)}%`;
}

export interface DetailLupeProps {
  /** Echtfoto, das vergrößert wird; Symbolbilder und Zeichnungen bekommen keine Lupe (Aufrufer entscheidet). */
  foto: MediaImage;
  /** Das Bild im Rahmen, unverändert; die Lupe legt sich darüber. */
  children: ReactNode;
}

export function DetailLupe({ foto, children }: DetailLupeProps) {
  const fein = useZeigerFein();
  // Die Lupenschicht entsteht erst beim ersten Eintritt des Zeigers; so lädt das große Bild nie vor dem Bedarf.
  const [geoeffnet, setGeoeffnet] = useState(false);
  const [zeigt, setZeigt] = useState(false);
  // Das Foto, dessen großes Format fertig geladen ist. Bei einem Fotowechsel passt es nicht mehr: „geladen“ gilt
  // dann automatisch als zurückgesetzt, bis das neue Foto geladen ist.
  const [geladenFuer, setGeladenFuer] = useState<string | null>(null);
  const geladen = geladenFuer === foto.url;
  const rahmen = useRef<DOMRect | null>(null);
  const zeiger = useRef<{ x: number; y: number } | null>(null);
  const bildAnfrage = useRef(0);
  const inhalt = useRef<HTMLDivElement>(null);

  useEffect(() => () => cancelAnimationFrame(bildAnfrage.current), []);

  // Solange die Lupe steht, verwirft Scrollen die gespeicherte Rahmenmessung; das nächste Pointer-Ereignis misst neu.
  useEffect(() => {
    if (!zeigt) return;
    const verwerfen = () => {
      rahmen.current = null;
    };
    window.addEventListener('scroll', verwerfen, { passive: true });
    return () => window.removeEventListener('scroll', verwerfen);
  }, [zeigt]);

  // Einmal je Bild: nur Stil schreiben, kein Layout lesen.
  const malen = () => {
    bildAnfrage.current = 0;
    const el = inhalt.current;
    const r = rahmen.current;
    const z = zeiger.current;
    if (!el || !r || !z) return;
    el.style.transformOrigin = zeigerUrsprung(r, z.x, z.y);
    el.style.transform = `scale(${LUPE_ZOOM})`;
  };

  const folgen = (e: PointerEvent<HTMLDivElement>) => {
    zeiger.current = { x: e.clientX, y: e.clientY };
    if (!bildAnfrage.current) bildAnfrage.current = requestAnimationFrame(malen);
  };

  const eintritt = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    rahmen.current = e.currentTarget.getBoundingClientRect();
    setGeoeffnet(true);
    setZeigt(true);
    folgen(e);
  };

  const bewegung = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch' || !zeigt) return;
    // Nach einem Scrollen ist die Messung verworfen; dieses Ereignis misst den Rahmen neu.
    if (!rahmen.current) rahmen.current = e.currentTarget.getBoundingClientRect();
    folgen(e);
  };

  const verlassen = () => {
    rahmen.current = null;
    setZeigt(false);
  };

  return (
    <div
      className="relative zeiger:cursor-zoom-in"
      onPointerEnter={fein ? eintritt : undefined}
      onPointerMove={fein ? bewegung : undefined}
      onPointerLeave={fein ? verlassen : undefined}
    >
      {children}
      {fein && geoeffnet && (
        <div
          aria-hidden="true"
          data-motion="B-42"
          data-lupe={zeigt && geladen ? '' : undefined}
          className="pointer-events-none absolute inset-0 overflow-hidden bg-surface opacity-0 data-[lupe]:opacity-100 bewegt:transition-opacity bewegt:duration-quick"
        >
          <div ref={inhalt} className="absolute inset-0">
            <Image
              src={foto.url}
              alt=""
              fill
              sizes={LUPE_SIZES}
              className="object-contain"
              onLoad={() => setGeladenFuer(foto.url)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
