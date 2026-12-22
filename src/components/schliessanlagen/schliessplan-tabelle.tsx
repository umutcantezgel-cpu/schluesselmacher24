import { cn } from '@/lib/cn';
import { mitWortfugen } from '@/lib/wortfugen';

/** Bis zu so vielen Schlüsseln passt die Tabelle ab 360 px Fensterbreite ohne Rollen. */
const SPALTEN_OHNE_ROLLEN = 4;

/**
 * Schließplan als Tabelle (REQ-37, REQ-38): Zeilen sind Türen, Spalten sind Schlüssel, ein Punkt heißt „öffnet“.
 * Genutzt vom Muster auf /schliessanlagen und vom Abschluss des Konfigurators (dort der eigene Plan). `tueren`
 * im Schlüssel sind Nummern ab 1 in der Reihenfolge der Türliste. Der Text für Vorlesegeräte steht in jeder
 * Zelle; mehr als vier Schlüssel rollen im eigenen Rahmen, nie die Seite.
 */
export function SchliessplanTabelle({
  tueren,
  schluessel,
  beschriftung,
  className,
}: {
  tueren: string[];
  schluessel: Array<{ name: string; tueren: number[] }>;
  beschriftung: string;
  className?: string;
}) {
  const rollt = schluessel.length > SPALTEN_OHNE_ROLLEN;
  return (
    <div
      className={cn(
        // `relative`: Die unsichtbaren Texte der Zellen bleiben im Rahmen, sonst dehnen sie die Seite in die Breite.
        'relative overflow-x-auto rounded-feld border border-border bg-surface',
        rollt && 'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
      {...(rollt ? { role: 'region', 'aria-label': beschriftung, tabIndex: 0 } : {})}
    >
      <table className={cn('w-full border-collapse text-caption sm:text-small', !rollt && 'table-fixed')}>
        <caption className="sr-only">{beschriftung}</caption>
        <thead>
          <tr className="bg-surface-muted align-bottom">
            <th scope="col" className={cn('sticky left-0 bg-surface-muted px-2 py-2.5 text-left font-semibold text-foreground sm:px-3', !rollt && 'w-[28%]')}>
              Tür
            </th>
            {schluessel.map((s, i) => (
              <th
                key={i}
                scope="col"
                className={cn('hyphens-manual break-words px-1 py-2.5 text-center font-semibold leading-snug text-foreground sm:px-2', rollt && 'min-w-24')}
              >
                {mitWortfugen(s.name)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tueren.map((tuer, zeile) => (
            <tr key={zeile} className="border-t border-border">
              <th
                scope="row"
                className={cn('sticky left-0 max-w-40 hyphens-manual break-words bg-surface px-2 py-2.5 text-left font-semibold text-foreground sm:px-3', rollt && 'min-w-24')}
              >
                {mitWortfugen(tuer)}
              </th>
              {schluessel.map((s, i) => {
                const oeffnet = s.tueren.includes(zeile + 1);
                return (
                  <td key={i} className="px-1 py-2.5 text-center">
                    <span
                      aria-hidden
                      className={cn('inline-block rounded-full align-middle', oeffnet ? 'h-4 w-4 bg-accent' : 'h-1.5 w-1.5 bg-border-strong')}
                    />
                    <span className="sr-only">{oeffnet ? 'öffnet' : 'öffnet nicht'}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
