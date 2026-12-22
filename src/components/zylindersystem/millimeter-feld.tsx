'use client';

import { useState } from 'react';

import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';

/**
 * Eingabe ganzer Millimeter für Sondermaße und die Länge der alten Stulpschraube. Ein leeres Feld meldet 0. Der Fehler
 * erscheint erst nach dem Verlassen des Feldes: Beim Tippen der „6“ von „60“ ist noch nichts falsch.
 */
export function MillimeterFeld({
  label,
  hint,
  wert,
  fehler,
  pflicht = false,
  onChange,
}: {
  label: string;
  hint?: string;
  /** Millimeter; 0 heißt noch leer. */
  wert: number;
  /** Was an der Zahl nicht stimmt; steht auch am Knopf „Weiter“. */
  fehler?: string | null;
  pflicht?: boolean;
  onChange: (mm: number) => void;
}) {
  const [verlassen, setVerlassen] = useState(false);
  return (
    <Field label={label} hint={hint} error={(verlassen && fehler) || undefined} required={pflicht}>
      {({ id, describedBy, invalid }) => (
        <TextInput
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          aria-describedby={describedBy}
          invalid={invalid}
          className="font-mono font-semibold tabular-nums"
          value={wert ? String(wert) : ''}
          onFocus={() => setVerlassen(false)}
          onBlur={() => setVerlassen(true)}
          onChange={(event) => onChange(Number(event.target.value.replace(/\D/g, '')))}
        />
      )}
    </Field>
  );
}
