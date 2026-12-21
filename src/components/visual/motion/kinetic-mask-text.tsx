import type { ElementType } from 'react';

import { cn } from '@/lib/cn';

import { InView } from './in-view';
import { motionStyle } from './motion-style';
import { SM24_CADENCE } from './springs';

export interface KineticMaskTextProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  /** Wörter einzeln oder Zeilen (getrennt durch `\n`). */
  mode?: 'words' | 'lines';
  /** Verzögerung in Sekunden. */
  delay?: number;
  className?: string;
  id?: string;
  /** Sofort beim Laden (erster Bildschirm), sonst beim Sichtbarwerden (30 %). */
  immediate?: boolean;
}

/**
 * B-47 · Kinetische Maskentypografie (M0, Herkunft DE-MOTION-Text): Jedes Wort steigt aus einer harten
 * Maske empor (`translateY(108%) → 0`). Reines CSS an `html[data-bewegung="an"]`: Der Text
 * steht im HTML, ohne JavaScript und bei „ruhig“ sofort sichtbar; Leser und Suchmaschinen
 * lesen ihn unverändert (Leerzeichen zwischen den Wörtern bleiben echte Leerzeichen).
 */
export function KineticMaskText({
  text,
  as = 'span',
  mode = 'words',
  delay = 0,
  className,
  id,
  immediate = false,
}: KineticMaskTextProps) {
  const Tag = as as ElementType;
  const teile = mode === 'lines' ? text.split('\n') : text.split(/\s+/);
  const woerter = teile.filter((teil) => teil.length > 0);
  const inhalt = woerter.map((wort, index) => (
    <span key={`${index}-${wort}`}>
      <span className="sm24-maske">
        <span className="sm24-maske-wort" style={motionStyle(delay + index * SM24_CADENCE.micro)}>
          {wort}
        </span>
      </span>
      {index < woerter.length - 1 ? mode === 'lines' ? <br /> : ' ' : null}
    </span>
  ));

  return (
    <Tag id={id} className={cn('sm24-maske-text', className)}>
      {immediate ? (
        inhalt
      ) : (
        <InView as="span" threshold={0.3} kennung="B-47">
          {inhalt}
        </InView>
      )}
    </Tag>
  );
}
