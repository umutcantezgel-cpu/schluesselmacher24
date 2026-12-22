'use client';

import { useState } from 'react';

import { emailFehler, telefonFehler } from '@/lib/kontaktangaben';

import { TextInput } from './controls';
import { Field } from './field';

export interface KontaktFeldProps {
  wert: string;
  onAendern: (wert: string) => void;
  hint?: string;
}

/**
 * Meldung beim Verlassen des Felds, nicht schon beim ersten Zeichen. Steht die ungültige Angabe beim Öffnen schon da
 * (Zwischenstand, Rückkehr in den Schritt), erscheint sie sofort: Sonst wäre „Weiter“ ohne Grund am Feld gesperrt.
 */
function useMeldung(fehler: string | undefined) {
  const [verlassen, setVerlassen] = useState(fehler !== undefined);
  return { fehler: verlassen ? fehler : undefined, onBlur: () => setVerlassen(true) };
}

/** Pflichtfeld E-Mail mit Meldung am Feld, in jedem Anfrage-Formular gleich (REQ-08). */
export function EmailFeld({ label = 'E-Mail', wert, onAendern, hint }: KontaktFeldProps & { label?: string }) {
  const { fehler, onBlur } = useMeldung(emailFehler(wert));
  return (
    <Field label={label} required hint={hint} error={fehler}>
      {({ id, describedBy, invalid }) => (
        <TextInput
          id={id}
          type="email"
          inputMode="email"
          autoComplete="email"
          aria-describedby={describedBy}
          invalid={invalid}
          value={wert}
          onChange={(event) => onAendern(event.target.value)}
          onBlur={onBlur}
        />
      )}
    </Field>
  );
}

/** Pflichtfeld Telefon mit Meldung am Feld (REQ-08). */
export function TelefonFeld({ wert, onAendern, hint }: KontaktFeldProps) {
  const { fehler, onBlur } = useMeldung(telefonFehler(wert));
  return (
    <Field label="Telefon" required hint={hint} error={fehler}>
      {({ id, describedBy, invalid }) => (
        <TextInput
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          aria-describedby={describedBy}
          invalid={invalid}
          value={wert}
          onChange={(event) => onAendern(event.target.value)}
          onBlur={onBlur}
        />
      )}
    </Field>
  );
}
