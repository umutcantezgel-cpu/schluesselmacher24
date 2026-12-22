import Image from 'next/image';

import { GlyphBildFehlt } from '@/components/visual/glyphen/bild-fehlt';
import type { BildEintrag } from '@/bilder/register';
import { cn } from '@/lib/cn';

/*
 * Anzeige des Bildrahmens ohne Bildregister, für Client-Bausteine (Warenkorb, Artikelliste, Galerie, Codelinien).
 * Der Server schlägt das Registerbild nach (`registerbild` in `bildstelle-register.ts`) und reicht nur dieses eine
 * Bild als Daten; so lädt der Browser nicht das Verzeichnis aller Bilder (`src/bilder/register-grenze.test.ts`).
 * Server-Bausteine nehmen `Bildrahmen`: Er schlägt die `bildId` selbst nach.
 */

/** Was die Anzeige von einem Bild aus dem Register braucht; reicht der Server als Daten an Client-Bausteine. */
export type Registerbild = Pick<BildEintrag, 'id' | 'datei' | 'alt' | 'symbolbild'>;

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
  /**
   * `cover` für Szenen, `contain` für Freisteller (A, K, F, DE-01 bis DE-10). Ohne Angabe folgt die Einpassung
   * der Bildfamilie der `bildId` (`istFreisteller`), damit ein Freisteller nie beschnitten als weißes Kästchen steht.
   */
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

/**
 * Bilder der Familie K, die als Szenenfoto geliefert wurden: Ihr Rand ist nicht weiß (gemessen, A-177). Eingepasst
 * stünden sie mit weißen Bändern im quadratischen Rahmen; sie füllen ihn deshalb. `src/bilder/register.test.ts` misst nach.
 */
export const SZENENFOTOS: ReadonlySet<string> = new Set(['K25', 'K28', 'K30', 'K32', 'K33', 'K34', 'K35', 'K37']);

/** Freisteller nach Dokument 17 (Familien A, K, F und DE-01 bis DE-10): Motiv auf weißem Grund, wird eingepasst statt beschnitten. */
export function istFreisteller(bildId?: string): boolean {
  return bildId !== undefined && !SZENENFOTOS.has(bildId) && /^(?:[AKF]\d{2}|DE-(?:0[1-9]|10))$/.test(bildId);
}

export interface BildAnsichtProps extends BildrahmenProps {
  /** Das Bild zur `bildId`, vom Server nachgeschlagen. Ohne es (und ohne `foto`) steht der Platzhalter. */
  registerbild?: Registerbild;
}

export function BildAnsicht({
  registerbild: eintrag,
  bildId = eintrag?.id,
  foto,
  ratio,
  sizes,
  lcp = false,
  einpassen = istFreisteller(bildId) ? 'contain' : 'cover',
  radius = 'bild',
  kaufweg = false,
  className,
}: BildAnsichtProps) {
  const rahmen = cn(
    // `sm24-bildrahmen`: Passmarken der Werkstatt-Ansicht (werkstatt-ansicht.css, A-191)
    'sm24-bildrahmen relative w-full overflow-hidden bg-surface-muted',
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

  // Vorrang 2: Bild aus dem Bildregister. Freisteller (A, K, F, DE-01 bis DE-10) liegen als Master auf
  // weißem Grund; `mix-blend-multiply` lässt das Weiß in der getönten Fläche des Rahmens aufgehen, statt
  // ein weißes Kästchen zu zeigen (Dokument 17, Abschnitt 5.4, Rückfall ohne Freistellung).
  // Bei erzwungenen Farben wird die Fläche zur Systemfarbe, in dunklen Kontrastthemen Schwarz; multipliziert
  // mit Schwarz verschwände das Bild. Dort mischt es normal und steht als helles Kästchen da (A-137).
  if (eintrag) {
    // Unschärfe-Platzhalter nur bei Szenen und nur, wenn der statische Import einen mitbringt (Next erzeugt
    // ihn beim Build für WebP; ohne ihn würde `placeholder="blur"` einen Fehler werfen).
    const unschaerfe = einpassen === 'cover' && typeof eintrag.datei === 'object' && Boolean(eintrag.datei.blurDataURL);
    const bild = (
      <div className={rahmen}>
        <Image
          src={eintrag.datei}
          alt={eintrag.alt}
          fill
          sizes={sizes}
          placeholder={unschaerfe ? 'blur' : 'empty'}
          className={cn('absolute inset-0 h-full w-full', passform, einpassen === 'contain' && 'mix-blend-multiply forced-colors:mix-blend-normal')}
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
  // `data-bild-id` nennt die fehlende ID, damit Prüfungen jede Lücke ihrem Bildauftrag zuordnen (BP-JSON).
  return (
    <div
      aria-hidden="true"
      className={cn(rahmen, 'flex items-center justify-center ring-1 ring-inset ring-border')}
      data-bild-id={bildId}
    >
      <GlyphBildFehlt size={32} className="text-foreground-subtle" />
    </div>
  );
}
