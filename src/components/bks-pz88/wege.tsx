import { cn } from '@/lib/cn';
import { ButtonLink } from '@/components/ui/button';

import { SchliessungSchema } from './schliessung-schema';

/*
 * Die zwei Bestellwege für BKS PZ 88 (Paket B28-PZ88-01) als große Schaltflächen mit dem Unterschied in
 * einem Satz und dem Beispiel des Briefings. Auf der Übersicht `/bks-pz-88` mit Schema, auf der Seite
 * der gleichschließenden Zylinder kompakt. Ohne Preise und ohne Daten: Die Seite rechnet nichts.
 */

const WEGE = [
  {
    art: 'einzel' as const,
    nummer: 'Weg 1',
    titel: 'Einzelschließung',
    satz: 'Jeder Zylinder hat seine eigene Schließung. Zusatzschlüssel gehören zum jeweiligen Zylinder.',
    beispiel: 'Beispiel: Die Bürotür öffnet nicht mit dem Kellerschlüssel.',
    knopf: 'Einzelschließung zusammenstellen',
  },
  {
    art: 'sperr' as const,
    nummer: 'Weg 2',
    titel: 'Sperrschließung',
    satz:
      'Mehrere Zylinder einer Gruppe schließen mit demselben Schlüssel. Zusatzschlüssel gehören zur Gruppe; mehrere getrennte Gruppen sind möglich.',
    beispiel: 'Beispiel: Haustür, Garage und Nebentür mit einem Schlüssel.',
    knopf: 'Sperrschließung zusammenstellen',
  },
];

export function Pz88Wege({ mitSchema = false, className }: { mitSchema?: boolean; className?: string }) {
  return (
    <ul className={cn('grid gap-4 md:grid-cols-2 md:gap-gutter', className)}>
      {WEGE.map((weg) => (
        <li key={weg.art} className="flex flex-col rounded-lg border border-border bg-surface p-5">
          <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">{weg.nummer}</p>
          <h3 className="mt-1 text-title-sm font-semibold text-foreground">{weg.titel}</h3>
          <p className="mt-2 text-small leading-relaxed text-foreground-muted">{weg.satz}</p>
          <p className="mt-2 text-small leading-relaxed text-foreground">{weg.beispiel}</p>
          {mitSchema && <SchliessungSchema art={weg.art} className="mt-4" />}
          <div className="mt-auto pt-5">
            {weg.art === 'einzel' ? (
              <ButtonLink href="/bks-pz-88/einzelschliessung" size="lg" fullWidth pfeil className="justify-between text-left">
                {weg.knopf}
              </ButtonLink>
            ) : (
              <ButtonLink href="/bks-pz-88/sperrschliessung" size="lg" fullWidth pfeil className="justify-between text-left">
                {weg.knopf}
              </ButtonLink>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}
