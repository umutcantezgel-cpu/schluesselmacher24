import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';
import { ButtonLink } from '@/components/ui/button';

import { SchliessungSchema } from './schliessung-schema';

/*
 * Die zwei Bestellwege eines Zylindersystems (Pakete B28-PZ88-01, B28-MAGTEC-01) als große Schaltflächen mit
 * dem Unterschied in einem Satz und dem Beispiel des Briefings. Einen Ab-Preis reicht die Seite fertig herein (`preis`); die Seite
 * rechnet nichts. Wortlaut und Ziele gibt das System mit (BKS PZ 88: `components/bks-pz88/wege.tsx`).
 */

export interface SystemWeg {
  art: 'einzel' | 'sperr';
  nummer: string;
  titel: string;
  satz: string;
  beispiel: string;
  knopf: string;
  href: string;
}

export function SystemWege({
  wege,
  mitSchema = false,
  gruppenWort,
  preis,
  className,
}: {
  wege: readonly SystemWeg[];
  mitSchema?: boolean;
  /** Name des Gruppenwegs in der Bildbeschreibung des Schemas. */
  gruppenWort?: string;
  /** Ab-Preis mit Pflichtzusatz über dem Knopf (Plan „Direkt kaufen“ 12/2026), fertig aus den Daten; sonst keiner. */
  preis?: ReactNode;
  className?: string;
}) {
  return (
    <ul className={cn('grid gap-4 md:grid-cols-2 md:gap-gutter', className)}>
      {wege.map((weg) => (
        <li key={weg.art} className="flex flex-col rounded-karte border border-border bg-surface p-5">
          <p className="text-caption font-semibold text-foreground-muted">{weg.nummer}</p>
          <h3 className="mt-1 text-title-sm font-semibold text-foreground">{weg.titel}</h3>
          <p className="mt-2 text-small leading-relaxed text-foreground-muted">{weg.satz}</p>
          <p className="mt-2 text-small leading-relaxed text-foreground">{weg.beispiel}</p>
          {mitSchema && <SchliessungSchema art={weg.art} gruppenWort={gruppenWort} className="mt-4" />}
          <div className="mt-auto pt-5">
            {preis && <div className="mb-4">{preis}</div>}
            <ButtonLink href={weg.href} size="lg" fullWidth pfeil className="justify-between text-left">
              {weg.knopf}
            </ButtonLink>
          </div>
        </li>
      ))}
    </ul>
  );
}
