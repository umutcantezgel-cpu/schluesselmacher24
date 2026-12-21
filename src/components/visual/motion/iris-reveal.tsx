import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

export interface IrisRevealProps {
  children: ReactNode;
  className?: string;
  /**
   * `true`: öffnet beim ersten Bild, ohne auf den EinBeobachter zu warten, etwa für Kopfbilder über dem Falz,
   * die sonst bis zum Hydrieren verdeckt blieben. Sonst öffnet die Blende, sobald der Block ins Bild kommt.
   */
  sofort?: boolean;
}

/**
 * B-49 · Iris-Blende (Motion-Paket M6, Herkunft DE-MOTION-04): Der Inhalt öffnet sich als achteckige Blende von der Mitte
 * zur vollen Fläche (650 ms, Auslaufkurve), ein Bild darin entspannt sich von 1,06 auf 1. Reines CSS
 * (`globals.css`, `[data-ein-art='iris']`): ohne JavaScript und bei Bewegung „ruhig“ steht alles sofort offen.
 */
export function IrisReveal({ children, className, sofort = false }: IrisRevealProps) {
  return (
    <div
      data-ein={sofort ? undefined : 'wait'}
      data-ein-art="iris"
      data-motion="B-49"
      className={cn('sm24-iris', className)}
    >
      {children}
    </div>
  );
}
