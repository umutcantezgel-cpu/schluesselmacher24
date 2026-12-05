import { cn } from '@/lib/cn';

/*
 * Bildrahmen des Fusionslaufs (Dokument 07, Abschnitt 20; F3 Paket B6).
 * Gerüst des Orchestrators: Schnittstelle fest, Inneres baut B6 (Register-Bild, Echtfoto, Platzhalter).
 */

/** Seitenverhältnisse der Bildstellen (Dokument 07, Abschnitt 20). */
export type Bildverhaeltnis = '16/10' | '4/3' | '3/2' | '16/9' | '1/1' | '21/9' | '8/3' | '15/26';

export interface BildrahmenProps {
  /** ID im Bildregister (`src/bilder/register.ts`), z. B. `A01`. Fehlt das Bild, zeigt der Rahmen den Platzhalter. */
  bildId?: string;
  /** Echtfoto mit Vorrang vor dem Register (Payload-Medien bzw. Bildstelle). */
  foto?: { url: string; alt: string; width?: number; height?: number };
  ratio: Bildverhaeltnis;
  /** Pflicht: Anzeigebreiten für `next/image` (Dokument 17, Abschnitt 5.5). */
  sizes: string;
  /** Größtes Bild im ersten Bildschirm: lädt sofort mit hoher Priorität. Höchstens eins je Seite. */
  lcp?: boolean;
  /** `cover` für Szenen, `contain` für Freisteller (A, K, F, DE-01 bis DE-10). */
  einpassen?: 'cover' | 'contain';
  /** `bild` für freistehende Bilder (12 px), `keiner` in Karten. */
  radius?: 'bild' | 'keiner';
  /** Kaufweg: Unter einem Produkt-Symbolbild steht die Zeile „Symbolbild“ (Fusionslauf). */
  kaufweg?: boolean;
  className?: string;
}

const VERHAELTNIS: Record<Bildverhaeltnis, string> = {
  '16/10': 'aspect-16/10',
  '4/3': 'aspect-[4/3]',
  '3/2': 'aspect-[3/2]',
  '16/9': 'aspect-video',
  '1/1': 'aspect-square',
  '21/9': 'aspect-[21/9]',
  '8/3': 'aspect-8/3',
  '15/26': 'aspect-15/26',
};

export function Bildrahmen({ ratio, radius = 'bild', className }: BildrahmenProps) {
  return (
    <div
      aria-hidden="true"
      className={cn('relative w-full overflow-hidden bg-surface-muted', VERHAELTNIS[ratio], radius === 'bild' && 'rounded-bild', className)}
    />
  );
}
