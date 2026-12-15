import { cn } from '@/lib/cn';
import { mitWortfugen, normenZusammen } from '@/lib/wortfugen';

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
            {/* Lange Bezeichnungen („Verschlusssicherheit“) trennen an der Wortfuge, sonst wächst die Kopfspalte am Telefon
                über 2/5 und drückt die Werte zusammen; Werte ohne einzelnes Wort in der letzten Zeile und mit Normen in
                einem Stück („DIN EN 1125“, A-177). */}
            <th scope="row" className="w-2/5 px-4 py-3 align-top text-small font-semibold text-foreground hyphens-auto">
              {mitWortfugen(zeile.name)}
            </th>
            <td className={cn('px-4 py-3 align-top text-pretty text-small tabular-nums text-foreground-muted', zeile.mono && 'font-mono')}>
              {normenZusammen(zeile.wert)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
