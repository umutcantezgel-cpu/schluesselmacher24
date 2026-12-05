'use client';

import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { useHydrated } from '@/lib/client-state';
import { cn } from '@/lib/cn';

/*
 * Werkzeugleiste über Produktlisten (Dokument 04, Abschnitt 10.12; Fusionslauf F3 Paket B5).
 * Links die Trefferzahl (vom Aufrufer), rechts Sortierung und Ansicht. Alles ist ein GET-Formular: ohne JavaScript
 * steht der Knopf „Anwenden“; mit JavaScript sendet die Auswahl das Formular selbst. Mobil bricht die Leiste um.
 */

export type Ansicht = 'raster' | 'liste';

export interface WerkzeugleisteProps {
  /** Trefferzahl als Text, z. B. „24 Artikel“ (vom Aufrufer formatiert). */
  treffer: string;
  /** Sortierung; fehlt sie, entfällt das Feld. */
  sortierung?: {
    aktuell: string;
    optionen: { wert: string; label: string }[];
  };
  /** Ansicht Raster/Liste; fehlt sie, entfallen die Schalter. */
  ansicht?: { aktuell: Ansicht };
  /** Weitere Felder, die beim Absenden erhalten bleiben (z. B. Filter), Name → Wert. */
  versteckt?: Record<string, string>;
  /** Adresse des Formulars (Pfad der Liste). */
  action?: string;
  className?: string;
}

const SCHALTER = 'inline-flex h-11 min-w-11 items-center justify-center rounded-knopf px-3 text-small font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none';

export function Werkzeugleiste({ treffer, sortierung, ansicht, versteckt, action, className }: WerkzeugleisteProps) {
  // Vor dem Hydrieren steht der Knopf „Anwenden“ (ohne JavaScript); danach sendet die Auswahl selbst.
  const hydriert = useHydrated();

  const beiAuswahl = (event: FormEvent<HTMLSelectElement>) => {
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <form
      method="get"
      action={action}
      className={cn('flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4', className)}
    >
      {versteckt
        ? Object.entries(versteckt).map(([name, wert]) => <input key={name} type="hidden" name={name} value={wert} />)
        : null}
      <p role="status" className="text-body text-foreground-muted tabular-nums">
        {treffer}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        {sortierung ? (
          <>
            <label className="sr-only" htmlFor="werkzeugleiste-sortierung">
              Sortieren
            </label>
            <select
              id="werkzeugleiste-sortierung"
              name="sortierung"
              defaultValue={sortierung.aktuell}
              onChange={beiAuswahl}
              className="h-12 rounded-feld border border-input bg-surface px-3.5 text-eingabe text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              {sortierung.optionen.map((option) => (
                <option key={option.wert} value={option.wert}>
                  {option.label}
                </option>
              ))}
            </select>
          </>
        ) : null}
        {ansicht ? (
          <div className="inline-flex items-center gap-1 rounded-knopf border border-border p-0.5">
            <button
              type="submit"
              name="ansicht"
              value="raster"
              aria-pressed={ansicht.aktuell === 'raster'}
              className={cn(SCHALTER, ansicht.aktuell === 'raster' ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-surface-muted')}
            >
              Raster
            </button>
            <button
              type="submit"
              name="ansicht"
              value="liste"
              aria-pressed={ansicht.aktuell === 'liste'}
              className={cn(SCHALTER, ansicht.aktuell === 'liste' ? 'bg-accent text-accent-foreground' : 'text-foreground hover:bg-surface-muted')}
            >
              Liste
            </button>
          </div>
        ) : null}
        {hydriert ? null : (
          <Button type="submit" variant="outline" size="md">
            Anwenden
          </Button>
        )}
      </div>
    </form>
  );
}
