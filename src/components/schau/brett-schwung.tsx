'use client';

import { useEffect, useRef, type ReactNode } from 'react';

import { useBewegung } from '@/components/visual/motion/use-bewegung';
import { useRuheBereit } from '@/components/visual/motion/use-ruhe-bereit';

/**
 * B-48 · Schwung am Schlüsselbrett (A-197): Alles, was `data-pendel` trägt, hängt an seinem Haken. Es schwingt einmal
 * sanft an, sobald das Brett ins Bild kommt (A-201), weicht dem Zeiger aus und wippt beim Blättern nach. Gerechnet wird
 * nur, solange sich etwas bewegt, und nur `transform` ändert sich. Der Motor (`lib/schau/brett.ts`) lädt erst kurz vor dem
 * Brett; bei „ruhig“, mit „Daten sparen“ und ohne JavaScript hängen die Dinge still.
 */
export function BrettSchwung({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const bewegung = useBewegung();
  const bereit = useRuheBereit(ref);

  useEffect(() => {
    const flaeche = ref.current;
    if (!flaeche || !bereit || bewegung !== 'an') return undefined;
    let weg = false;
    let loese = () => {};
    void import('@/lib/schau/brett').then(({ haengeAuf }) => {
      if (!weg) loese = haengeAuf(flaeche);
    });
    return () => {
      weg = true;
      loese();
    };
  }, [bewegung, bereit]);

  return (
    <div ref={ref} data-motion="B-48" className={className}>
      {children}
    </div>
  );
}
