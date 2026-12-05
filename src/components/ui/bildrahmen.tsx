import Image from 'next/image';

import { GlyphBildFehlt } from '@/components/visual/glyphen/bild-fehlt';
import { bildAusRegister } from '@/bilder/register';
import { cn } from '@/lib/cn';

/*
 * Bildrahmen des Fusionslaufs (Dokument 07, Abschnitt 20; F3 Paket B6).
 * Vorrang: (1) Echtfoto `foto`, (2) Register-Bild zu `bildId`, (3) ruhiger Platzhalter im Seitenverhältnis.
 * Kein Rückfall auf Fach-Icons oder Generatorgrafiken.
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

export function Bildrahmen({
  bildId,
  foto,
  ratio,
  sizes,
  lcp = false,
  einpassen = 'cover',
  radius = 'bild',
  kaufweg = false,
  className,
}: BildrahmenProps) {
  const rahmen = cn(
    'relative w-full overflow-hidden bg-surface-muted',
    VERHAELTNIS[ratio],
    radius === 'bild' && 'rounded-bild',
    className,
  );
  const ladeart = lcp
    ? { loading: 'eager' as const, fetchPriority: 'high' as const }
    : { loading: 'lazy' as const };
  const passform = einpassen === 'contain' ? 'object-contain' : 'object-cover';

  // Vorrang 1: Echtfoto. Bei Echtfotos gibt es nie die Zeile „Symbolbild“.
  if (foto) {
    return (
      <div className={rahmen}>
        {foto.width && foto.height ? (
          <Image
            src={foto.url}
            alt={foto.alt}
            width={foto.width}
            height={foto.height}
            sizes={sizes}
            className={cn('absolute inset-0 h-full w-full', passform)}
            {...ladeart}
          />
        ) : (
          <Image
            src={foto.url}
            alt={foto.alt}
            fill
            sizes={sizes}
            className={cn('absolute inset-0 h-full w-full', passform)}
            {...ladeart}
          />
        )}
      </div>
    );
  }

  // Vorrang 2: Bild aus dem Bildregister.
  const eintrag = bildId ? bildAusRegister(bildId) : undefined;
  if (eintrag) {
    const bild = (
      <div className={rahmen}>
        <Image
          src={eintrag.datei}
          alt={eintrag.alt}
          fill
          sizes={sizes}
          placeholder={einpassen === 'cover' ? 'blur' : 'empty'}
          className={cn('absolute inset-0 h-full w-full', passform)}
          {...ladeart}
        />
      </div>
    );
    if (kaufweg && eintrag.symbolbild) {
      return (
        <figure className="w-full">
          {bild}
          <figcaption className="mt-2 text-caption text-foreground-muted">Symbolbild</figcaption>
        </figure>
      );
    }
    return bild;
  }

  // Vorrang 3: ruhiger Platzhalter, dekorativ und ohne Alt-Text. Die Haarlinie innen hält die Fläche
  // auch auf getöntem Grund (`surface-muted`) sichtbar, damit das Layout ohne Bilder fertig aussieht.
  return (
    <div aria-hidden="true" className={cn(rahmen, 'flex items-center justify-center ring-1 ring-inset ring-border')}>
      <GlyphBildFehlt size={32} className="text-foreground-subtle" />
    </div>
  );
}
