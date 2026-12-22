'use client';

import { useState, type ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { useHydrated } from '@/lib/client-state';

/*
 * Schnittansicht eines Zylinders (REQ-33; Kennung im Bewegungsregister vergibt der Orchestrator bei der Integration): zwei deckungsgleiche Bilder im Format 16:9,
 * unten die Außenansicht, oben der Schnitt. Zeigen mit der Maus oder Antippen deckt den Schnitt von links nach rechts
 * auf (clip-path und opacity, 400 ms, nur bei Bewegung „an“); die zwei Knöpfe darunter tun dasselbe für Tastatur und
 * Vorleseprogramme. Jede Ebene bringt ihren eigenen Alternativtext mit, die verdeckte ist für Vorleser verborgen.
 *
 * Ohne JavaScript (`data-bewegung` fehlt an `<html>`) stehen beide Bilder untereinander, die Knöpfe entfallen.
 * Die Ebenen kommen fertig vom Server: heute die eigenen Zeichnungen, nach der Lieferung die Bilder des Medien-Pakets
 * (`<Medienbild>` mit Z01 und Z01-X, Z02 und Z02-X), immer beide zusammen.
 */

export interface SchnittAnsichtProps {
  /** Außenansicht im Format 16:9, mit eigenem Alternativtext. */
  aussen: ReactNode;
  /** Schnitt mit derselben Kontur, ebenfalls 16:9 und mit eigenem Alternativtext. */
  schnitt: ReactNode;
  /** Bildunterschrift, etwa „Schema, nicht maßstäblich.“ */
  unterschrift: ReactNode;
  className?: string;
}

const SCHALTER =
  'min-h-touch rounded-knopf px-4 text-small font-semibold transition-colors duration-quick ease-standard ruhig:transition-none';

export function SchnittAnsicht({ aussen, schnitt, unterschrift, className }: SchnittAnsichtProps) {
  const bereit = useHydrated();
  const [gewaehlt, setGewaehlt] = useState(false);
  const [zeiger, setZeiger] = useState(false);
  const zeigtSchnitt = gewaehlt || zeiger;

  return (
    <figure className={className}>
      <div
        data-schnittansicht
        data-motion="B-77"
        // Die Maus zeigt nur, solange sie über dem Bild steht; ein Tipp oder Klick hält die Ansicht fest.
        onPointerEnter={(ereignis) => ereignis.pointerType === 'mouse' && setZeiger(true)}
        onPointerLeave={() => setZeiger(false)}
        onClick={() => setGewaehlt((vorher) => !vorher)}
        // `sm24-ruhig`: Die Zeichnungen stehen sofort; hier bewegt sich nur das Aufdecken.
        className="sm24-ruhig relative overflow-hidden rounded-karte border border-border bg-surface"
      >
        <div aria-hidden={bereit ? zeigtSchnitt : undefined} className="aspect-video">
          {aussen}
        </div>
        <div
          aria-hidden={bereit ? !zeigtSchnitt : undefined}
          className={cn(
            'absolute inset-0 bg-surface duration-slow ease-enter bewegt:transition-[clip-path,opacity]',
            '[:root:not([data-bewegung])_&]:static [:root:not([data-bewegung])_&]:opacity-100 [:root:not([data-bewegung])_&]:[clip-path:none]',
            zeigtSchnitt ? 'opacity-100 [clip-path:inset(0)]' : 'opacity-0 [clip-path:inset(0_100%_0_0)]',
          )}
        >
          <div className="aspect-video">{schnitt}</div>
        </div>
      </div>

      <div
        role="group"
        aria-label="Ansicht des Zylinders"
        className="mt-3 inline-flex items-center gap-1 rounded-knopf border border-border p-0.5 [:root:not([data-bewegung])_&]:hidden"
      >
        {[
          { text: 'Außenansicht', an: !zeigtSchnitt, wahl: false },
          { text: 'Schnitt', an: zeigtSchnitt, wahl: true },
        ].map(({ text, an, wahl }) => (
          <button
            key={text}
            type="button"
            aria-pressed={an}
            onClick={() => setGewaehlt(wahl)}
            className={cn(SCHALTER, an ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-surface-muted')}
          >
            {text}
          </button>
        ))}
      </div>
      <figcaption className="mt-3 text-small leading-relaxed text-foreground-muted">{unterschrift}</figcaption>
    </figure>
  );
}
