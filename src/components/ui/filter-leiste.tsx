'use client';

import Link from 'next/link';
import { useState, type ChangeEvent, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { GlyphFilter } from '@/components/visual/glyphen/filter';
import { GlyphWinkelUnten } from '@/components/visual/glyphen/winkel-unten';

/*
 * Filter-Seitenleiste (Dokument 04, Abschnitt 10.19; Fusionslauf F3 Paket B5; A-110, Plan E1-03): Gruppen als
 * <details open>, Häkchen mit 44-px-Trefferzeile. Ab 1024 px steht die Leiste neben der Liste; darunter öffnet der
 * Knopf „Filter“ dieselbe Auswahl im Dialog. Die Optionen kommen vom Aufrufer, nichts wird erfunden.
 * Ohne `beiWahl` ist es ein GET-Formular (ohne JavaScript „Filter anwenden“). Mit `beiWahl` steuert der Aufrufer
 * die Auswahl ohne Seitenwechsel; dann gibt es kein Absenden und keinen Knopf „Filter anwenden“.
 * Im gesteuerten Modus steht das Feld oben (`kopf`, z. B. die Suche) unter 1024 px sichtbar über dem Knopf „Filter“
 * statt im Dialog (A-110), damit die Suche ohne Umweg erreichbar ist. Im GET-Modus bleibt es im Formular.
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
  /** Adresse, die alle Filter zurücksetzt (Textlink „Zurücksetzen“), ohne gesteuerten Modus. */
  zuruecksetzenHref?: string;
  /** Adresse des Formulars (Pfad der Liste), ohne gesteuerten Modus. */
  action?: string;
  /** Feld oben in der Auswahl, z. B. die Suche der Liste; steht vor allen Gruppen (A-110). */
  kopf?: ReactNode;
  /** Zahl der aktiven Filter; zeigt am Filter-Knopf eine Marke. */
  aktiv?: number;
  /** Gesteuerter Modus: jede Wahl geht an den Aufrufer (`an` = angekreuzt), ohne Absenden. */
  beiWahl?: (gruppeId: string, wert: string, an: boolean) => void;
  /** Gesteuerter Modus: „Zurücksetzen“ setzt alle Filter des Aufrufers zurück. */
  beiZuruecksetzen?: () => void;
  className?: string;
}

const TEXTLINK = 'inline-flex min-h-touch items-center justify-center text-body font-medium text-accent underline decoration-1 underline-offset-[3px] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden';

interface FilterFormularProps {
  gruppen: FilterGruppe[];
  zuruecksetzenHref?: string;
  action?: string;
  kopf?: ReactNode;
  beiWahl?: (gruppeId: string, wert: string, an: boolean) => void;
  beiZuruecksetzen?: () => void;
  /** Schließt den Dialog im gesteuerten Modus. */
  beiFertig?: () => void;
}

/** Das Formular mit allen Gruppen; es steht einmal in der Seitenleiste und einmal im mobilen Dialog. */
function FilterFormular({ gruppen, zuruecksetzenHref, action, kopf, beiWahl, beiZuruecksetzen, beiFertig }: FilterFormularProps) {
  const gesteuert = beiWahl !== undefined;
  return (
    <form
      method="get"
      action={action}
      onSubmit={gesteuert ? (event) => event.preventDefault() : undefined}
      className="flex flex-col gap-6"
    >
      {kopf}
      {gruppen.map((gruppe) => (
        <details key={gruppe.id} open className="group border-b border-border pb-5 last:border-b-0">
          <summary className="flex min-h-12 w-full cursor-pointer list-none items-center justify-between gap-3 text-body font-bold leading-6 text-foreground [&::-webkit-details-marker]:hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden">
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
                    {...(gesteuert
                      ? {
                          checked: option.gewaehlt,
                          onChange: (event: ChangeEvent<HTMLInputElement>) =>
                            beiWahl(gruppe.id, option.wert, event.currentTarget.checked),
                        }
                      : { defaultChecked: option.gewaehlt })}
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
        {gesteuert ? (
          <>
            <button type="button" className={TEXTLINK} onClick={beiZuruecksetzen}>
              Zurücksetzen
            </button>
            {beiFertig ? (
              <Button type="button" size="lg" fullWidth onClick={beiFertig}>
                Fertig
              </Button>
            ) : null}
          </>
        ) : (
          <>
            <Button type="submit" variant="outline" size="lg" fullWidth>
              Filter anwenden
            </Button>
            {zuruecksetzenHref ? (
              <Link href={zuruecksetzenHref} className={TEXTLINK}>
                Zurücksetzen
              </Link>
            ) : null}
          </>
        )}
      </div>
    </form>
  );
}

export function FilterLeiste({ gruppen, zuruecksetzenHref, action, kopf, aktiv, beiWahl, beiZuruecksetzen, className }: FilterLeisteProps) {
  const [mobilOffen, setMobilOffen] = useState(false);

  if (gruppen.length === 0 && !kopf) return null;

  const gesteuert = beiWahl !== undefined;
  // Gesteuert steht das Feld oben mobil außerhalb des Dialogs; im GET-Modus muss es im Formular mitgesendet werden.
  const kopfMobilDraussen = gesteuert && kopf !== undefined && kopf !== null;
  const formular = (fertig?: () => void, mitKopf = true) => (
    <FilterFormular
      gruppen={gruppen}
      zuruecksetzenHref={zuruecksetzenHref}
      action={action}
      kopf={mitKopf ? kopf : undefined}
      beiWahl={beiWahl}
      beiZuruecksetzen={beiZuruecksetzen}
      beiFertig={fertig}
    />
  );

  return (
    <div className={className}>
      {/* Ab 1024 px: feste Seitenleiste neben der Liste. */}
      <aside aria-label="Filter" className="hidden lg:block">
        {formular()}
      </aside>

      {/* Darunter: ein Knopf öffnet dieselbe Auswahl im Dialog; gesteuert steht das Feld oben sichtbar darüber. */}
      <div className="grid gap-4 lg:hidden">
        {kopfMobilDraussen ? <div>{kopf}</div> : null}
        {gruppen.length > 0 || !kopfMobilDraussen ? (
          <>
            <Button variant="outline" size="md" fullWidth onClick={() => setMobilOffen(true)} aria-haspopup="dialog">
              <GlyphFilter size={18} />
              Filter
              {aktiv ? <Badge tone="accent">{aktiv} aktiv</Badge> : null}
            </Button>
            <Dialog offen={mobilOffen} beiSchliessen={() => setMobilOffen(false)} titel="Filter">
              {formular(gesteuert ? () => setMobilOffen(false) : undefined, !kopfMobilDraussen)}
            </Dialog>
          </>
        ) : null}
      </div>
    </div>
  );
}
