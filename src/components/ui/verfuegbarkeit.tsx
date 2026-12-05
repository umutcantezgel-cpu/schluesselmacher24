import { VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';

/*
 * Verfügbarkeit mit Symbol, Farbe und Text (Dokument 04, Abschnitt 10.5; F3 Paket B1).
 * Gerüst des Orchestrators: Schnittstelle fest, Aussehen baut B1. Text nur aus den Daten (R4).
 */

export interface VerfuegbarkeitProps {
  wert: VerfuegbarkeitWert;
  /** Gepflegte Lieferzeit des Artikels, nur wenn vorhanden. */
  lieferzeit?: string;
  className?: string;
}

export function Verfuegbarkeit({ wert, lieferzeit, className }: VerfuegbarkeitProps) {
  return (
    <p className={className}>
      {VERFUEGBARKEIT_LABEL[wert]}
      {lieferzeit ? ` · ${lieferzeit}` : null}
    </p>
  );
}
