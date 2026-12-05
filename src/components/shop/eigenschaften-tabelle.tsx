import { cn } from '@/lib/cn';

/*
 * Eigenschaften-Tabelle eines Artikels (Dokument 04, Abschnitt 10.10; Dokument 07 F3 Paket B4).
 * Echte Tabelle mit Zeilenkopf (`th scope="row"`). Ja und Nein sind Text, nie nur eine Farbe.
 * Leere Liste: nichts rendern.
 */

export interface EigenschaftZeile {
  name: string;
  wert: string;
}

export interface EigenschaftenTabelleProps {
  zeilen: EigenschaftZeile[];
  /** Beschriftung oberhalb der Tabelle, links. */
  titel?: string;
  className?: string;
}

export function EigenschaftenTabelle({ zeilen, titel, className }: EigenschaftenTabelleProps) {
  if (zeilen.length === 0) return null;

  return (
    <table className={cn('w-full overflow-hidden rounded-bild text-left', className)}>
      {titel && <caption className="pb-3 text-left text-title font-bold text-foreground">{titel}</caption>}
      <tbody>
        {zeilen.map((zeile, index) => (
          <tr key={`${index}-${zeile.name}`} className="odd:bg-surface-muted">
            <th scope="row" className="w-2/5 px-4 py-3 align-top text-small font-semibold text-foreground">
              {zeile.name}
            </th>
            <td className="px-4 py-3 align-top text-small text-foreground-muted">{zeile.wert}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
