import { motionStyle } from '@/components/visual/motion/motion-style';
import { SM24_CADENCE } from '@/components/visual/motion/springs';
import { cn } from '@/lib/cn';

import { Zahlkreis } from './zahlkreis';

/*
 * Schrittpillen (Dokument 07, Abschnitt 10; F3 Paket B1): Ablauf als Reihe von Pillen mit Zahlkreis.
 * Reihenfolge trägt die Liste (`ol`), die sichtbare Ziffer ist dekorativ. Nicht bedienbar.
 * Motion-Paket M4: Die Pillen fahren gestaffelt ein (EinBeobachter, Takt `SM24_CADENCE.micro`).
 */

export interface SchrittPillenProps {
  /** Die Schritte in Reihenfolge, nur aus dem tatsächlichen Ablauf. */
  schritte: string[];
  className?: string;
}

export function SchrittPillen({ schritte, className }: SchrittPillenProps) {
  return (
    <ol className={cn('flex flex-wrap gap-2', className)}>
      {schritte.map((text, index) => (
        <li
          key={index}
          className="inline-flex h-9 items-center gap-2 rounded-knopf border border-border bg-surface pl-1 pr-3.5"
          data-ein="wait"
          style={motionStyle(Math.min(index, 8) * SM24_CADENCE.micro)}
        >
          <Zahlkreis n={index + 1} />
          <span className="text-caption font-semibold leading-5 text-foreground">{text}</span>
        </li>
      ))}
    </ol>
  );
}
