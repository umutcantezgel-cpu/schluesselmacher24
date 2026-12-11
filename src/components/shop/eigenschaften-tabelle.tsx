import { cn } from '@/lib/cn';

/*
 * Eigenschaften-Tabelle eines Artikels (Dokument 04, Abschnitt 10.10; Dokument 07 F3 Paket B4).
 * Echte Tabelle mit Zeilenkopf (`th scope="row"`). Ja und Nein sind Text, nie nur eine Farbe.
 * Leere Liste: nichts rendern. Codeangaben stehen mit `mono` in der Mono-Schrift (A-110).
 */

export interface EigenschaftZeile {
  name: string;
  wert: string;
  /** Wert in Mono, nur für Codeangaben wie Codebereich oder Codeformat (A-110). */
  mono?: boolean;
}

export interface EigenschaftenTabelleProps {
  zeilen: EigenschaftZeile[];
  /** Beschriftung oberhalb der Tabelle, links. */
  titel?: string;
  /** Beschriftung nur für Bildschirmleser, wenn die Überschrift schon auf der Seite steht (A-110). */
  titelVerborgen?: boolean;
  className?: string;
}

export function EigenschaftenTabelle({ zeilen, titel, titelVerborgen = false, className }: EigenschaftenTabelleProps) {
  if (zeilen.length === 0) return null;

  return (
    <table className={cn('w-full overflow-hidden rounded-bild text-left', className)}>
      {titel && (
        <caption
          className={cn(
            'pb-3 text-left text-title font-bold text-foreground',
            titelVerborgen && 'sr-only',
          )}
        >
          {titel}
        </caption>
      )}
      <tbody>
        {zeilen.map((zeile, index) => (
          <tr key={`${index}-${zeile.name}`} className="odd:bg-surface-muted">
            <th scope="row" className="w-2/5 px-4 py-3 align-top text-small font-semibold text-foreground">
              {zeile.name}
            </th>
            <td className={cn('px-4 py-3 align-top text-small tabular-nums text-foreground-muted', zeile.mono && 'font-mono')}>
              {zeile.wert}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
