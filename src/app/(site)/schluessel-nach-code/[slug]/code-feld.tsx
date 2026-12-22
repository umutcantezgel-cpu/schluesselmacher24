'use client';

import type { Ref } from 'react';
import Link from 'next/link';

import type { CodeLine } from '@/lib/types';
import { cn } from '@/lib/cn';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
import { Alert } from '@/components/ui/alert';
import { GlyphHaken } from '@/components/visual/glyphen/haken';

export interface CodeFeldProps {
  line: CodeLine;
  code: string;
  /** Der Code passt zum Muster der Linie. */
  gueltig: boolean;
  fehler?: string;
  /** Unpassender Code: Weg in die Code-Anfrage (FA-11-17). */
  anfrageZeigen: boolean;
  /** Text zur Fundstelle des Codes für das Info-Feld. */
  fundstelle?: string;
  /** Kennung des Foto-Hinweises (REQ-16); mit Angabe steht er unter dem Feld und beschreibt es. */
  fotoHinweisId?: string;
  feldRef: Ref<HTMLInputElement>;
  onCode: (code: string) => void;
  onVerlassen: () => void;
}

/**
 * Schlüsselcode in der Bestellbox (A-110): freies Feld, Prüfung beim Tippen und darunter der Hinweis auf die
 * drei Fotos. Der Hinweis steht sichtbar im Fluss statt in einem Hover-Tooltip, damit ihn auch Telefon,
 * Tastatur und Screenreader erreichen (REQ-16).
 */
export function CodeFeld({
  line,
  code,
  gueltig,
  fehler,
  anfrageZeigen,
  fundstelle,
  fotoHinweisId,
  feldRef,
  onCode,
  onVerlassen,
}: CodeFeldProps) {
  return (
    <div>
      <Field
        label="Schlüsselcode"
        required
        error={fehler}
        hint={`So sieht der Code aus: ${line.codeFormatLabel}, zum Beispiel ${line.codeExample}.`}
        info={{
          title: 'Wo steht der Code?',
          body: fundstelle || line.codeHint,
          figure: line.codeLocationImage,
        }}
      >
        {({ id, describedBy, invalid }) => (
          <>
            <div className="relative">
              <TextInput
                ref={feldRef}
                id={id}
                aria-describedby={[describedBy, fotoHinweisId].filter(Boolean).join(' ') || undefined}
                invalid={invalid}
                value={code}
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                placeholder={line.codeExample}
                className={cn('font-mono', gueltig && 'pr-11')}
                onChange={(event) => onCode(event.target.value)}
                onBlur={onVerlassen}
              />
              {gueltig && (
                <span
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-success"
                  aria-hidden
                >
                  <GlyphHaken size={18} />
                </span>
              )}
            </div>

            {/* Dauerhafter Bereich, damit die Rueckmeldung vorgelesen wird. */}
            <div aria-live="polite">
              {gueltig && (
                <p className="text-small font-semibold text-success">
                  Der Code hat die richtige Form.
                </p>
              )}
            </div>
            {anfrageZeigen && (
              <p className="text-small text-foreground-muted">
                <Link
                  href={codeAnfragePfad({ code: code.trim(), schloss: line.name })}
                  prefetch={false}
                  className="inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
                >
                  Code anfragen
                </Link>
              </p>
            )}
          </>
        )}
      </Field>

      {/* Ebenso dauerhaft: Der Foto-Hinweis erscheint nach der Eingabe und wird angesagt. */}
      <div aria-live="polite">
        {fotoHinweisId && (
          <div id={fotoHinweisId} className="mt-3">
            <Alert tone="warning">
              <p>
                <strong>Bitte Bild machen:</strong> Mit drei Fotos prüfen wir, ob Code und Schlüssel zusammenpassen.
              </p>
            </Alert>
          </div>
        )}
      </div>
    </div>
  );
}
