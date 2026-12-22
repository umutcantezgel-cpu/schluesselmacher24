'use client';

import { useState, type ReactNode } from 'react';

import { Button } from '@/components/ui/button';

const KOPIERT = 'Die Nummer ist kopiert.';
const NICHT_KOPIERT = 'Kopieren hat nicht geklappt. Bitte markieren Sie die Nummer und kopieren Sie sie von Hand.';

export interface VorgangsnummerProps {
  reference: string;
  /** Wozu die Nummer dient; ohne Angabe: Stand abrufen. */
  hinweis?: ReactNode;
  /** Kennung für Beschriftung und Nummer, damit eine Überschrift auf beides verweisen kann (`aria-describedby`). */
  nummerId?: string;
  /** Weitere Wege neben dem Knopf, etwa „Stand ansehen“. */
  children?: ReactNode;
}

/**
 * Vorgangsnummer nach dem Absenden (REQ-11), auf jeder Bestätigung gleich: groß, mit einem Klick markierbar und
 * kopierbar. Fläche und Rand gibt die Ansicht vor.
 */
export function Vorgangsnummer({
  reference,
  hinweis = 'Bitte heben Sie diese Nummer auf. Mit ihr und Ihrer E-Mail-Adresse sehen Sie jederzeit den Stand nach.',
  nummerId,
  children,
}: VorgangsnummerProps) {
  const [meldung, setMeldung] = useState('');

  async function kopieren() {
    try {
      await navigator.clipboard.writeText(reference);
      setMeldung(KOPIERT);
    } catch {
      // Ohne Freigabe des Browsers oder ohne sichere Verbindung: sagen, wie es trotzdem geht.
      setMeldung(NICHT_KOPIERT);
    }
  }

  return (
    <>
      <div id={nummerId}>
        <p className="text-caption font-semibold text-foreground-muted">Ihre Vorgangsnummer</p>
        <p className="mt-1 select-all break-words font-mono text-headline tabular-nums text-foreground">{reference}</p>
      </div>
      <p className="mt-2 text-small leading-relaxed text-foreground-muted">{hinweis}</p>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <Button type="button" variant="outline" onClick={kopieren} data-nicht-drucken="">
          Nummer kopieren
        </Button>
        {children}
      </div>
      <p role="status" aria-live="polite" className="mt-3 min-h-6 text-small font-semibold text-foreground">
        {meldung}
      </p>
    </>
  );
}
