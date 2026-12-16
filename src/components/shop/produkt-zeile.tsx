import Link from 'next/link';
import type { ReactNode } from 'react';

import { Bildrahmen, type BildrahmenProps } from '@/components/ui/bildrahmen';
import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { cn } from '@/lib/cn';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';

/*
 * Produktzeile für Listenansichten (Dokument 04, Abschnitt 10.3; Dokument 07 F3 Paket B4).
 * Mobil: Bild links, Text rechts, Preis darunter. Ab Tablet: Bild, Text, Preis rechts.
 * Eine Zeile, ein Link im Titel; der übrige Bereich ist über `::after` anklickbar.
 */

export interface ProduktZeileProps {
  titel: string;
  href: string;
  hersteller?: string;
  artikelnummer?: string;
  /** Fertig formatierter Preis. */
  preis: string;
  /** Pflichtzusatz unter dem Preis. */
  preisHinweis?: ReactNode;
  verfuegbarkeit?: VerfuegbarkeitWert;
  lieferzeit?: string;
  bildId?: BildrahmenProps['bildId'];
  foto?: BildrahmenProps['foto'];
  className?: string;
}

export function ProduktZeile({
  titel,
  href,
  hersteller,
  artikelnummer,
  preis,
  preisHinweis,
  verfuegbarkeit,
  lieferzeit,
  bildId,
  foto,
  className,
}: ProduktZeileProps) {
  return (
    <div
      className={cn(
        'relative grid grid-cols-[88px_1fr] items-center gap-x-4 gap-y-2 border-b border-border py-4',
        'md:grid-cols-[120px_1fr_auto] md:gap-x-6 md:py-5',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
        className,
      )}
    >
      <div className="row-span-2 md:row-span-1">
        <Bildrahmen
          bildId={bildId}
          foto={foto}
          ratio="1/1"
          sizes="(min-width: 768px) 120px, 88px"
          einpassen="contain"
          radius="bild"
          kaufweg
          className="bg-surface"
        />
      </div>

      <div className="min-w-0">
        {hersteller && <p className="text-caption font-medium leading-5 text-foreground-muted">{hersteller}</p>}
        <h3 className="text-body font-semibold leading-snug text-foreground">
          <Link
            href={href}
            className="text-foreground after:absolute after:inset-0 after:content-[''] focus-visible:outline-hidden zeiger:group-hover:underline"
          >
            {titel}
          </Link>
        </h3>
        {artikelnummer && (
          <p className="mt-1 font-mono text-caption leading-5 tabular-nums text-foreground-muted">{artikelnummer}</p>
        )}
        {verfuegbarkeit && <Verfuegbarkeit wert={verfuegbarkeit} lieferzeit={lieferzeit} className="mt-2" />}
        {!verfuegbarkeit && lieferzeit && (
          <p className="mt-2 text-caption text-foreground-muted">Lieferzeit {lieferzeit}</p>
        )}
      </div>

      <div className="col-start-2 whitespace-nowrap md:col-start-3 md:text-right">
        <p className="text-lead font-bold tabular-nums text-foreground">{preis}</p>
        {preisHinweis && <div className="mt-1 whitespace-normal">{preisHinweis}</div>}
      </div>
    </div>
  );
}
