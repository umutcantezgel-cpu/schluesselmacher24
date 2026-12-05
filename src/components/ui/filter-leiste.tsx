'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { GlyphFilter } from '@/components/visual/glyphen/filter';
import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';

/*
 * Filter-Seitenleiste (Dokument 04, Abschnitt 10.19; Fusionslauf F3 Paket B5): Gruppen als <details open>,
 * Häkchen mit 44-px-Trefferzeile. Ab 1024 px steht die Leiste neben der Liste; darunter öffnet der Knopf „Filter“
 * dieselbe Auswahl im Dialog. Reine Darstellung: die Optionen kommen vom Aufrufer, nichts wird erfunden.
 */

export interface FilterOption {
  wert: string;
  label: string;
  /** Trefferzahl; fehlt sie, bleibt die Anzahl weg. */
  anzahl?: number;
  gewaehlt: boolean;
}

export interface FilterGruppe {
  id: string;
  titel: string;
  optionen: FilterOption[];
}

export interface FilterLeisteProps {
  gruppen: FilterGruppe[];
  /** Adresse, die alle Filter zurücksetzt (Textlink „Zurücksetzen“). */
  zuruecksetzenHref: string;
  /** Adresse des Formulars (Pfad der Liste). */
  action?: string;
  className?: string;
}

/** Das Formular mit allen Gruppen; es steht einmal in der Seitenleiste und einmal im mobilen Dialog. */
function FilterFormular({ gruppen, zuruecksetzenHref, action }: Omit<FilterLeisteProps, 'className'>) {
  return (
    <form method="get" action={action} className="flex flex-col gap-6">
      {gruppen.map((gruppe) => (
        <details key={gruppe.id} open className="group border-b border-border pb-5 last:border-b-0">
          <summary className="flex min-h-12 w-full cursor-pointer list-none items-center justify-between gap-3 text-body font-bold leading-6 text-foreground [&::-webkit-details-marker]:hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
            {gruppe.titel}
            <GlyphWinkelUnten size={18} className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard group-open:rotate-180" />
          </summary>
          <ul className="mt-1 flex flex-col">
            {gruppe.optionen.map((option) => (
              <li key={option.wert}>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 py-2.5 text-body text-foreground zeiger:hover:underline">
                  <input
                    type="checkbox"
                    name={gruppe.id}
                    value={option.wert}
                    defaultChecked={option.gewaehlt}
                    className="h-6 w-6 shrink-0 accent-accent"
                  />
                  <span className="min-w-0 flex-1">{option.label}</span>
                  {option.anzahl !== undefined ? (
                    <span className="shrink-0 text-small text-foreground-muted tabular-nums">({option.anzahl})</span>
                  ) : null}
                </label>
              </li>
            ))}
          </ul>
        </details>
      ))}
      <div className="flex flex-col gap-3">
        <Button type="submit" variant="outline" size="lg" fullWidth>
          Filter anwenden
        </Button>
        <Link
          href={zuruecksetzenHref}
          className="inline-flex min-h-touch items-center justify-center text-body font-medium text-accent underline decoration-1 underline-offset-[3px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          Zurücksetzen
        </Link>
      </div>
    </form>
  );
}

export function FilterLeiste({ gruppen, zuruecksetzenHref, action, className }: FilterLeisteProps) {
  const [mobilOffen, setMobilOffen] = useState(false);

  if (gruppen.length === 0) return null;

  return (
    <div className={className}>
      {/* Ab 1024 px: feste Seitenleiste neben der Liste. */}
      <aside aria-label="Filter" className="hidden lg:block">
        <FilterFormular gruppen={gruppen} zuruecksetzenHref={zuruecksetzenHref} action={action} />
      </aside>

      {/* Darunter: ein Knopf öffnet dieselbe Auswahl im Dialog. */}
      <div className="lg:hidden">
        <Button variant="outline" size="md" fullWidth onClick={() => setMobilOffen(true)} aria-haspopup="dialog">
          <GlyphFilter size={18} />
          Filter
        </Button>
        <Dialog offen={mobilOffen} beiSchliessen={() => setMobilOffen(false)} titel="Filter">
          <FilterFormular gruppen={gruppen} zuruecksetzenHref={zuruecksetzenHref} action={action} />
        </Dialog>
      </div>
    </div>
  );
}
