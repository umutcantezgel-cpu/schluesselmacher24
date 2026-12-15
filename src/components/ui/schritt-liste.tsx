import type { ReactNode } from 'react';

import { motionStyle } from '@/components/visual/motion/motion-style';
import { SM24_CADENCE } from '@/components/visual/motion/springs';
import { cn } from '@/lib/cn';

import { Zahlkreis } from './zahlkreis';

/*
 * Schrittliste (A-177): Ablauf mit Erklärung, je Schritt Zahlkreis, darunter Titel und Erklärung. Sie ersetzt die
 * Schrittpillen über einer Erklärliste: Die Pillen doppelten die Titel und brachen bei vier Schritten 3 + 1 um, am
 * Telefon treppenartig. Ohne Erklärung bleiben die Pillen (`SchrittPillen`). Der Doppelpunkt nach dem Titel ist nur
 * unsichtbar (sr-only): Screenreader lesen „Schritt 1: Titel: Erklärung“. Die Zeilen fahren gestaffelt ein wie
 * vorher die Pillen (Motion-Paket M4).
 */

export interface SchrittListeProps {
  /** Die Schritte in Reihenfolge, nur aus dem tatsächlichen Ablauf. */
  schritte: { titel: string; text: ReactNode }[];
  className?: string;
}

export function SchrittListe({ schritte, className }: SchrittListeProps) {
  return (
    <ul className={cn('max-w-[797px] space-y-5', className)}>
      {schritte.map((schritt, index) => (
        <li
          key={`${index}-${schritt.titel}`}
          className="flex gap-3 text-body text-foreground-muted"
          data-ein="wait"
          style={motionStyle(Math.min(index, 8) * SM24_CADENCE.micro)}
        >
          <Zahlkreis n={index + 1} />
          <div className="min-w-0 pt-px">
            <span className="block font-semibold text-foreground">
              <span className="sr-only">Schritt {index + 1}: </span>
              {schritt.titel}
              <span className="sr-only">:</span>{' '}
            </span>
            {schritt.text}
          </div>
        </li>
      ))}
    </ul>
  );
}
