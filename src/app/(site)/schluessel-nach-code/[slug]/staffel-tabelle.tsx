import type { CodeLine } from '@/lib/types';
import { cn } from '@/lib/cn';
import { formatCents, formatNumber } from '@/lib/format';

export interface StaffelTabelleProps {
  /** Name der Linie für die verborgene Beschriftung. */
  name: string;
  /** Grundpreis und Staffel, nach Stückzahl sortiert. */
  stufen: NonNullable<CodeLine['bulkPrices']>;
  /** Stufe, die für die gewählte Stückzahl gilt. */
  aktiv: number;
}

/** Staffelpreise in der Bestellbox (A-110): Die Tabelle steht vollständig im Markup (Preis-Schnappschuss). */
export function StaffelTabelle({ name, stufen, aktiv }: StaffelTabelleProps) {
  return (
    <div>
      <p className="text-small font-semibold text-foreground">Staffelpreise</p>
      <p className="mb-2 mt-1 text-small leading-normal text-foreground-muted">
        Ab bestimmten Stückzahlen sinkt der Preis je Schlüssel. Die Zwischensumme passt sich sofort an.
      </p>
      <div className="table-scroll">
        <table className="w-full border-collapse text-small">
          <caption className="sr-only">
            Staffelpreise für {name}: Preis je Stück nach Stückzahl.
          </caption>
          <thead>
            <tr className="h-10 border-b border-border-strong text-left">
              <th scope="col" className="pr-4 font-semibold text-foreground-muted">
                Ab Stückzahl
              </th>
              <th scope="col" className="text-right font-semibold text-foreground-muted">
                Preis je Stück
              </th>
            </tr>
          </thead>
          <tbody>
            {stufen.map((stufe, index) => (
              <tr
                key={`${index}-${stufe.minQty}`}
                className={cn('h-10 border-b border-border last:border-0', index === aktiv && 'bg-accent-soft')}
              >
                <th
                  scope="row"
                  className={cn(
                    'pl-2 pr-4 text-left font-medium tabular-nums text-foreground-muted',
                    index === aktiv && 'font-bold text-accent',
                  )}
                >
                  {formatNumber(stufe.minQty)} Stück
                  {index === aktiv && <span className="sr-only">: gilt für Ihre Auswahl</span>}
                </th>
                <td
                  className={cn('pr-2 text-right tabular-nums text-foreground', index === aktiv && 'font-bold text-accent')}
                >
                  {formatCents(stufe.priceCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
