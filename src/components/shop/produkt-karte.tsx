import Link from 'next/link';
import type { ReactNode } from 'react';

import { Bildrahmen, type BildrahmenProps } from '@/components/ui/bildrahmen';
import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { cn } from '@/lib/cn';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';

/*
 * Produktkarte für Produktlisten (Dokument 07, Abschnitt 11; Dokument 04, Abschnitt 10.2; F3 Paket B4).
 * Ruhige Karte auf hellgrauer Fläche, ohne Rand und Schatten. Kein Warenkorbknopf: der Kauf geschieht
 * auf der Artikelseite. Preis und Pflichtzusatz kommen fertig formatiert von außen (G9).
 */

export interface ProduktKarteProps {
  titel: string;
  href: string;
  /** Hersteller als Text, ohne Logo (R12). */
  hersteller?: string;
  artikelnummer?: string;
  /** Fertig formatierter Preis, z. B. aus `preisAbText`. */
  preis: string;
  /** Pflichtzusatz unter dem Preis, z. B. `<PreisHinweis alle />`. */
  preisHinweis?: ReactNode;
  verfuegbarkeit?: VerfuegbarkeitWert;
  lieferzeit?: string;
  bildId?: BildrahmenProps['bildId'];
  foto?: BildrahmenProps['foto'];
  className?: string;
}

export function ProduktKarte({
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
}: ProduktKarteProps) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-karte bg-surface-muted p-2',
        // Fokusring um die ganze Karte, sobald der Titellink den Fokus hat.
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
        className,
      )}
    >
      <Bildrahmen
        bildId={bildId}
        foto={foto}
        ratio="1/1"
        sizes="(min-width: 1280px) 330px, (min-width: 768px) 45vw, 100vw"
        einpassen="contain"
        radius="bild"
        kaufweg
        className="bg-surface"
      />

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        {hersteller && <p className="text-caption font-medium leading-5 text-foreground-muted">{hersteller}</p>}

        <h3 className="mt-1 text-lead font-bold leading-7 text-foreground">
          <Link
            href={href}
            className="text-foreground after:absolute after:inset-0 after:content-[''] focus-visible:outline-none zeiger:group-hover:underline"
          >
            {titel}
          </Link>
        </h3>

        {artikelnummer && (
          <p className="mt-2 font-mono text-caption leading-5 tabular-nums text-foreground-muted">{artikelnummer}</p>
        )}

        <div className="mt-auto pt-4">
          <p className="text-title font-bold tabular-nums text-foreground">{preis}</p>
          {preisHinweis && <div className="mt-1">{preisHinweis}</div>}
          {verfuegbarkeit && (
            <Verfuegbarkeit wert={verfuegbarkeit} lieferzeit={lieferzeit} className="mt-3" />
          )}
          {!verfuegbarkeit && lieferzeit && (
            <p className="mt-3 text-small text-foreground-muted">Lieferzeit {lieferzeit}</p>
          )}
        </div>
      </div>
    </article>
  );
}
