'use client';

import { ANREDEN, istAnrede } from '@/lib/anrede';

import { Select } from './controls';
import { Field } from './field';

export interface AnredeFeldProps {
  /** Gewählte Anrede; leer heißt „Keine Angabe“. */
  wert: string;
  onAendern: (wert: string) => void;
  className?: string;
}

/**
 * Anrede als freiwillige Auswahl, in jedem Formular gleich (REQ-58): Beschriftung, Reihenfolge und Wortlaut stehen
 * nur hier und in `src/lib/anrede.ts`.
 */
export function AnredeFeld({ wert, onAendern, className }: AnredeFeldProps) {
  // Zwischenstand von vor der Auswahl (freier Text, etwa „Dr.“): sichtbar halten, sonst zeigte das Feld etwas
  // anderes, als gesendet wird.
  const altwert = wert !== '' && !istAnrede(wert);
  return (
    <Field label="Anrede (freiwillig)" className={className}>
      {({ id, describedBy }) => (
        <Select
          id={id}
          aria-describedby={describedBy}
          autoComplete="honorific-prefix"
          value={wert}
          onChange={(event) => onAendern(event.target.value)}
        >
          <option value="">Keine Angabe</option>
          {ANREDEN.map((anrede) => (
            <option key={anrede} value={anrede}>
              {anrede}
            </option>
          ))}
          {altwert && <option value={wert}>{wert}</option>}
        </Select>
      )}
    </Field>
  );
}
