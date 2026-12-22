import type { ReactNode } from 'react';

import { artikelAnfragePfad } from '@/lib/artikel';
import { cn } from '@/lib/cn';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';

import { SchliessungSchema } from './schliessung-schema';

/*
 * Die zwei Bestellwege eines Zylindersystems (Pakete B28-PZ88-01, B28-MAGTEC-01) als große Schaltflächen mit
 * dem Unterschied in einem Satz und dem Beispiel des Briefings. Einen Ab-Preis reicht die Seite fertig herein (`preis`); die Seite
 * rechnet nichts. Wortlaut und Ziele gibt das System mit (BKS PZ 88: `components/bks-pz88/wege.tsx`).
 */

export interface SystemWeg {
  art: 'einzel' | 'sperr';
  /** Kleine Zeile über dem Titel, z. B. „Weg 2“; ohne Angabe entfällt sie. */
  nummer?: string;
  titel: string;
  satz: string;
  beispiel: string;
  knopf: string;
  href: string;
}

/** Anfrage zu einer vorhandenen Sicherungskarte, ohne Hersteller: Welcher es ist, steht auf der Karte des Kunden. */
export const SICHERUNGSKARTE_ANFRAGE = artikelAnfragePfad(
  'Schlüssel zur Sicherungskarte',
  '/service-und-termin/anfrage?thema=gleichschliessende-zylinder',
);

/**
 * Erklärung für Laien vor den Bestellwegen (REQ-22, E-04): was eine Sperrschließung ist, wozu die Sicherungskarte dient und
 * welcher Weg mit und ohne Karte gilt. `zusatz` sagt, ob das System der Seite mit Karte kommt; `anfrage` ist der Weg
 * für vorhandene Karten, nur auf der Seite eines Systems mit Karte mit dessen Namen vorbelegt.
 */
export function SperrschliessungErklaerung({
  zusatz,
  anfrage = SICHERUNGSKARTE_ANFRAGE,
  className,
}: {
  zusatz?: string;
  anfrage?: string;
  className?: string;
}) {
  return (
    <div className={cn('max-w-[797px] border-l-2 border-accent pl-5', className)}>
      <h3 className="text-title-sm font-semibold text-foreground">Haben Sie eine Sperrschließung mit Sicherungskarte?</h3>
      <p className="mt-2 text-small leading-relaxed text-foreground-muted">
        Sperrschließung heißt: Ein Schlüssel öffnet mehrere Türen, und zu den Zylindern gehört eine Sicherungskarte, etwa
        bei ABUS Magtec. Mit der Karte weisen Sie bei einer Nachbestellung Ihre Berechtigung nach. Ohne Karte heißt das
        Gleichschließung.{zusatz ? ` ${zusatz}` : ''}
      </p>
      <p className="mt-2 text-small leading-relaxed text-foreground-muted">
        Haben Sie schon eine Karte und brauchen weitere Schlüssel? Dann stellen Sie bitte eine Anfrage. Haben Sie keine
        Karte, stellen Sie hier neue Zylinder zusammen.
      </p>
      <PfeilLink href={anfrage} className="mt-1">
        Schlüssel zu meiner Sicherungskarte anfragen
      </PfeilLink>
    </div>
  );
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
          {weg.nummer && <p className="mb-1 text-caption font-semibold text-foreground-muted">{weg.nummer}</p>}
          <h3 className="text-title-sm font-semibold text-foreground">{weg.titel}</h3>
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
