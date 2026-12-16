'use client';

import type { FormEvent, ReactNode, Ref } from 'react';
import { Button } from '@/components/ui/button';
import { useHydrated } from '@/lib/client-state';
import { cn } from '@/lib/cn';

/*
 * Werkzeugleiste über Produktlisten (Dokument 04, Abschnitt 10.12; Fusionslauf F3 Paket B5; A-110, Plan E1-03).
 * Links die Trefferzahl (vom Aufrufer), rechts Sortierung und Zusatz. Ohne `beiSortierung` ist alles ein GET-Formular:
 * ohne JavaScript steht der Knopf „Anwenden“; mit JavaScript sendet die Auswahl das Formular selbst.
 * Mit `beiSortierung` steuert der Aufrufer die Auswahl ohne Seitenwechsel; dann gibt es keinen Knopf und kein Absenden.
 * Mobil bricht die Leiste um (Trefferzahl und Sortierung in einer Zeile). Mit `trefferRef` ist die Trefferzeile ein Fokusziel (tabIndex -1), z. B. nach einem
 * Seitenwechsel (A-110): Der Screenreader liest dann nur die Trefferzahl, nicht die ganze Leiste.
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
  /** Gesteuerter Modus: die Auswahl der Sortierung geht an den Aufrufer, ohne Absenden (A-110). */
  beiSortierung?: (wert: string) => void;
  /** Zusatz rechts neben der Sortierung, z. B. ein Ankreuzfeld; nur im gesteuerten Modus sinnvoll. */
  zusatz?: ReactNode;
  /** Verweis auf die Trefferzeile; macht sie zum Fokusziel des Aufrufers (A-110), z. B. nach einem Seitenwechsel. */
  trefferRef?: Ref<HTMLParagraphElement>;
  /** Ansicht Raster/Liste; fehlt sie, entfallen die Schalter. */
  ansicht?: { aktuell: Ansicht };
  /** Weitere Felder, die beim Absenden erhalten bleiben (z. B. Filter), Name → Wert. */
  versteckt?: Record<string, string>;
  /** Adresse des Formulars (Pfad der Liste). */
  action?: string;
  className?: string;
}

const SCHALTER = 'inline-flex h-11 min-w-11 items-center justify-center rounded-knopf px-3 text-small font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden';

export function Werkzeugleiste({ treffer, sortierung, beiSortierung, zusatz, trefferRef, ansicht, versteckt, action, className }: WerkzeugleisteProps) {
  // Vor dem Hydrieren steht der Knopf „Anwenden“ (ohne JavaScript); danach sendet die Auswahl selbst.
  const hydriert = useHydrated();
  const gesteuert = beiSortierung !== undefined;

  const beiAuswahl = (event: FormEvent<HTMLSelectElement>) => {
    if (beiSortierung) {
      beiSortierung(event.currentTarget.value);
      return;
    }
    event.currentTarget.form?.requestSubmit();
  };

  return (
    <form
      method="get"
      action={action}
      onSubmit={gesteuert ? (event) => event.preventDefault() : undefined}
      className={cn('flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4', className)}
    >
      {versteckt
        ? Object.entries(versteckt).map(([name, wert]) => <input key={name} type="hidden" name={name} value={wert} />)
        : null}
      <p
        ref={trefferRef}
        role="status"
        aria-live="polite"
        tabIndex={trefferRef ? -1 : undefined}
        className="text-body text-foreground-muted tabular-nums outline-hidden"
      >
        {treffer}
      </p>
      {/* Unter 640 px löst sich die Gruppe auf (`contents`): Trefferzahl und Sortierung teilen sich die erste Zeile,
          der Zusatz folgt darunter (A-177). Vorher standen Trefferzahl, Sortierung und Zusatz auf drei Zeilen. */}
      <div className="flex flex-wrap items-center gap-3 max-sm:contents">
        {sortierung ? (
          <>
            <label className="sr-only" htmlFor="werkzeugleiste-sortierung">
              Sortieren
            </label>
            <select
              id="werkzeugleiste-sortierung"
              name="sortierung"
              value={gesteuert ? sortierung.aktuell : undefined}
              defaultValue={gesteuert ? undefined : sortierung.aktuell}
              onChange={beiAuswahl}
              className="h-12 rounded-feld border border-input bg-surface px-3.5 text-eingabe text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              {sortierung.optionen.map((option) => (
                <option key={option.wert} value={option.wert}>
                  {option.label}
                </option>
              ))}
            </select>
          </>
        ) : null}
        {zusatz}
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
        {!hydriert && !gesteuert ? (
          <Button type="submit" variant="outline" size="md">
            Anwenden
          </Button>
        ) : null}
      </div>
    </form>
  );
}
